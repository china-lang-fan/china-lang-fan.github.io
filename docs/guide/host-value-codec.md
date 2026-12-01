# 宿主值编解码

凡语言的模型实例可以**直接穿越原生边界**：脚本把模型实例作为实参传给原生函数，宿主代码（Rust / Go）按一份「名称契约」把实例读成宿主结构体、处理后再编码回实例返回。整个过程凡侧只有声明，没有任何转换代码。

## 名称契约

凡侧与宿主侧靠**相同的字符串**对齐，这个字符串叫契约键，分两级：

- **模型级**：`定义 原生("codec.user") 模型 用户 …`，声明模型 `用户` 对应宿主类型契约名 `codec.user`。
- **字段级**：`原生("name") 属性 字符串 姓名`，声明凡字段 `姓名` 的宿主契约键是 `name`；不写时契约键就是凡字段名本身。

契约键只是字符串，解释器不维护「宿主类型注册表」。模型实例自带类结构（含模型契约名与每个字段的契约键），宿主据此完成读写；两侧字符串是否一致由共享测试对拍兜底，写错会在类型名或字段校验处立即报错，不会静默错位。

## 凡侧：只声明、直传实例

```凡
# 绑定一个宿主原生函数（宿主未注册时静默回退函数体）。
定义 原生("codec.echoUser") 函数 回声用户(任意 入参)
    返回 入参
结束

# 模型级契约名 + 字段级契约键。
定义 原生("codec.user") 模型 用户
    原生("name") 属性 字符串 姓名
    属性 整数 年龄
结束

变量 某人 = 用户{姓名: "凡", 年龄: 3}
变量 回来的 = 回声用户(某人)   # 直接传实例，无任何转换调用
回来的.姓名                    # 返回值仍是同模型实例，可直接点访问
```

语法规则：

- 模型级写法为 `定义 [可见性] 原生("宿主类型") 模型 名字 … 结束`，顶层必须由 `定义` 引导。
- 字段级写法为在 `属性` 前加可选的 `原生("契约键")`；`原生` 后必须紧跟括号，括号内只能是单个字符串字面量。
- 两个模型声明相同的模型级契约名会在静态检查期报错（禁止后定义覆盖）。

## Rust 宿主：trait 与 derive

Rust 侧在 `fan-object` 提供两个 trait，方法签名只依赖类结构 `&Class`，不依赖 `Runtime`，也不引入注册表：

```rust
pub trait IntoFan {
    fn into_fan(self, class: &Class) -> Object;
}
pub trait TryFromFan: Sized {
    fn try_from_fan(obj: &Object) -> Result<Self, String>;
}
```

用 `fan-derive` 的过程宏在结构体上自动实现，契约键用 `#[fan(...)]` 对齐：

```rust
use fan_object::{Class, Object, codec::{IntoFan, TryFromFan}};

#[derive(fan_object::IntoFan, fan_object::TryFromFan)]
#[fan(type_name = "codec.user")]          // 对应模型级契约名
struct EchoUser {
    #[fan(rename = "name")]               // 对应字段 姓名 的契约键
    name: String,
    #[fan(rename = "年龄")]               // 凡字段无别名，契约键即「年龄」
    age: i64,
    #[fan(skip)]                          // 跳过：不参与编解码
    ignored: bool,
}
```

在原生闭包里，解码所需蓝图从实例自带的 `class` 取，编码再用同一蓝图回填：

```rust
Rc::new(|_rt, args| {
    let user = EchoUser::try_from_fan(&args[0])?;
    let Object::Instance(inst) = &args[0] else {
        return Err("需要模型实例".to_string());
    };
    Ok(vec![user.into_fan(&inst.class)])
})
```

基础类型（整数、浮点、布尔、字符串）、`Option`、`Vec`、`HashMap` 已内置实现，可直接作为结构体字段类型。枚举、元组结构体、union 不支持，derive 会在编译期拒绝。

## Go 宿主：reflect 与 tag

Go 没有过程宏，对等机制是标准库 `reflect` + struct tag。编解码函数位于 `internal/evaluator`，直接读写 `*Instance`，同样不引入注册表：

```go
type echoUser struct {
    Name string `fan:"name"`   // 对应字段 姓名 的契约键
    Age  int64  `fan:"年龄"`   // 凡字段无别名，契约键即「年龄」
}

func nativeCodecEchoUser(_ *Runtime, args []object.Object) ([]object.Object, error) {
    inst, err := asInstance(args[0])
    if err != nil {
        return nil, object.NewError("codec.echoUser：" + err.Error())
    }
    var user echoUser
    if err := DecodeFromInstance(args[0], "codec.user", &user); err != nil {
        return nil, object.NewError(err.Error())
    }
    out, err := EncodeToInstance(user, inst.Class)
    if err != nil {
        return nil, object.NewError(err.Error())
    }
    return []object.Object{out}, nil
}
```

tag 规则：

| tag | 含义 |
| --- | --- |
| `fan:"name"` | 用 `name` 作为契约键 |
| `fan:"-"` | 跳过该字段 |
| 无 tag | 用 Go 字段名作为契约键 |

需要自定义编解码的类型实现 `FanEncoder` / `FanDecoder` 接口，即可覆盖默认反射：

```go
type FanEncoder interface {
    EncodeToFan(class *Class) (*Instance, error)
}
type FanDecoder interface {
    DecodeFromFan(inst *Instance) error
}
```

## 错误语义

三端（Rust tree、Rust VM、Go）对同一脚本与同一组实例输入，往返结果与错误语义一致。以下情况返回含模型名、契约键与类型信息的中文错误：

- 传给解码的不是模型实例；
- 实例的模型契约名与目标类型不一致；
- 结构体声明的契约键在模型字段中找不到（缺键）；
- 字段值类型与宿主字段类型不符（错类型）。

## 与 FFI 的区别

本特性解决的是**同一进程内**凡模型实例与宿主结构体之间、按名称契约的实例级编解码，承载类型是凡模型实例，不涉及内存布局。

跨语言 C ABI、不透明句柄与结构体内存布局属于独立的 FFI 议题（动态库扩展机制），不在本特性范围内；两者正交，可分别演进。

## Non-Goals

当前**不**覆盖：枚举与元组结构体、引用环、模型方法的原生分派、嵌入提升字段的自动映射规则。这些待出现真实用例后再补充。存量以字典（Dict）为载体的原生函数不受影响，也不强制迁移。
