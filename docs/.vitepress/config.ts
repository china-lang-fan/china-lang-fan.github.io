import { defineConfig } from 'vitepress'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const fanGrammar = JSON.parse(
  readFileSync(resolve(__dirname, 'fan.tmLanguage.json'), 'utf-8')
)

export default defineConfig({
  lang: 'zh-CN',
  title: '凡语言',
  description: '凡语言（fan）—— 中文通用脚本语言官方文档',
  base: '/',
  lastUpdated: true,
  cleanUrls: true,
  markdown: {
    languages: [fanGrammar],
    theme: { light: 'github-light', dark: 'github-dark' }
  },
  themeConfig: {
    nav: [
      { text: '指南', link: '/guide/introduction', activeMatch: '/guide/' },
      { text: '标准库', link: '/sdk/', activeMatch: '/sdk/' },
      { text: '示例', link: '/examples/hello-world', activeMatch: '/examples/' },
      { text: '参考', link: '/reference/cheatsheet', activeMatch: '/reference/' },
      { text: '迭代计划', link: '/roadmap/', activeMatch: '/roadmap/' }
    ],
    sidebar: {
      '/guide/': [
        {
          text: '开始',
          items: [
            { text: '介绍', link: '/guide/introduction' },
            { text: '安装与使用', link: '/guide/getting-started' },
            { text: '编辑器与语言服务器', link: '/guide/editor' }
          ]
        },
        {
          text: '语言基础',
          items: [
            { text: '语法风格', link: '/guide/style' },
            { text: '关键字介绍', link: '/guide/keywords' },
            { text: '基本类型', link: '/guide/basic-types' },
            { text: '类型系统', link: '/guide/types' },
            { text: '变量与常量', link: '/guide/variables' },
            { text: '运算', link: '/guide/operators' },
            { text: '函数', link: '/guide/functions' }
          ]
        },
        {
          text: '逻辑控制',
          items: [
            { text: '条件控制', link: '/guide/conditionals' },
            { text: '判断', link: '/guide/switch' },
            { text: '循环', link: '/guide/loops' }
          ]
        },
        {
          text: '基础类型',
          items: [
            { text: '字符串', link: '/guide/strings' },
            { text: '数组', link: '/guide/arrays' },
            { text: '字典', link: '/guide/dicts' }
          ]
        },
        {
          text: '模型与接口',
          items: [
            { text: '模型', link: '/guide/models' },
            { text: '接口', link: '/guide/interfaces' },
            { text: '继承', link: '/guide/inheritance' },
            { text: '原生类型方法', link: '/guide/primitive-methods' },
            { text: '宿主值编解码', link: '/guide/host-value-codec' }
          ]
        },
        {
          text: '其他',
          items: [
            { text: '错误处理', link: '/guide/errors' },
            { text: '并发编程', link: '/guide/concurrency' },
            { text: '模块', link: '/guide/modules' },
            { text: '包管理（fan 模块）', link: '/guide/package-manager' },
            { text: '标签', link: '/guide/tags' },
            { text: '测试', link: '/guide/testing' }
          ]
        }
      ],
      '/sdk/': [
        {
          text: '标准库',
          items: [
            { text: '总览', link: '/sdk/' },
            { text: '内建函数', link: '/sdk/builtins' }
          ]
        },
        {
          text: '基础',
          items: [
            { text: '系统', link: '/sdk/system' },
            { text: '测试框架', link: '/sdk/testing' },
            { text: '模块工具', link: '/sdk/module-tools' },
            { text: '标签工具', link: '/sdk/tag-tools' }
          ]
        },
        {
          text: '数学',
          items: [
            { text: '数学', link: '/sdk/math' },
            { text: '随机', link: '/sdk/random' }
          ]
        },
        {
          text: '文本',
          items: [
            { text: '字符串', link: '/sdk/strings' },
            { text: '正则', link: '/sdk/regex' }
          ]
        },
        {
          text: '集合',
          items: [
            { text: '数组与字典', link: '/sdk/collections' }
          ]
        },
        {
          text: '时间',
          items: [
            { text: '时间与日期', link: '/sdk/time' },
            { text: '日期（已并入时间模块）', link: '/sdk/date' }
          ]
        },
        {
          text: '输入输出',
          items: [
            { text: '文件', link: '/sdk/files' },
            { text: '进程', link: '/sdk/process' },
            { text: '网络', link: '/sdk/network' }
          ]
        },
        {
          text: '编解码',
          items: [
            { text: '编解码', link: '/sdk/encoding' },
            { text: '类型转换（已并入编解码）', link: '/sdk/conversion' }
          ]
        },
        {
          text: '外部接口',
          items: [
            { text: '动态库 FFI', link: '/sdk/dynamic-library' }
          ]
        },
        {
          text: '并发',
          items: [
            { text: '并发（协程与管道）', link: '/sdk/concurrency' }
          ]
        }
      ],
      '/examples/': [
        {
          text: '示例',
          items: [
            { text: 'Hello World', link: '/examples/hello-world' },
            { text: '条件与循环', link: '/examples/control-flow' },
            { text: '数组与字典', link: '/examples/collections' },
            { text: '函数与多返回值', link: '/examples/functions' },
            { text: '模型与错误', link: '/examples/models' },
            { text: '模块', link: '/examples/modules' }
          ]
        }
      ],
      '/roadmap/': [
        {
          text: '迭代计划',
          items: [
            { text: '仓库分工关系', link: '/roadmap/' }
          ]
        }
      ],
      '/reference/': [
        {
          text: '参考',
          items: [
            { text: '语法速查', link: '/reference/cheatsheet' },
            { text: '关键字', link: '/reference/keywords' },
            { text: '与其他语言的差异', link: '/reference/language-differences' },
            { text: '内建函数', link: '/sdk/builtins' }
          ]
        }
      ]
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/china-lang-fan' }
    ],
    outline: {
      level: [2, 3],
      label: '本页目录'
    },
    docFooter: {
      prev: '上一页',
      next: '下一页'
    },
    lastUpdatedText: '最后更新',
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式'
  }
})
