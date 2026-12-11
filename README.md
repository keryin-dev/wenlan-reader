# 文澜选读 · Wenlan Reader

一个中外文学作品纯前端阅读站。中文古典作品配逐字拼音与词语注释，英文原作和经授权的外文译本配折叠中文译文。全文、目录、作者资料与来源均由本地内容文件维护；构建生成可独立访问的静态作品页，无运行时服务端。

## 启动

需要 Node.js 22.13 或更高版本与 pnpm。

```sh
pnpm install
pnpm dev
```

开发服务器端口默认从 4174 开始；若被占用，Vite 会自动选择下一个空闲端口并在终端显示地址。生产构建为 `pnpm build`，本地预览为 `pnpm preview`。`pnpm validate` 校验作品和作者条目；`pnpm test` 运行行为回归。

## 技术

Vue 3 Composition API + JavaScript + Vite。没有 TypeScript、后端、数据库、UI 框架或运行时字体请求。`pinyin-pro` 只在构建时使用，生成逐字拼音后不进入浏览器包。

## 目录

```text
src/
  App.vue                    # 书房、导航、筛选和阅读状态
  components/catalog/        # 作品目录与作者卡片
  components/reader/         # 作品阅读器与氛围动效层
  content/works/*.json       # 一篇作品一个文件
  content/authors.json       # 作者档案与生平时间线
  lib/reading.js             # 搜索、正文拆分和阅读估算
  styles/                    # 颜色、字体和响应布局
scripts/
  site-plugin.mjs            # 内容轻索引、按篇 JSON 与静态页面
  build-pinyin.mjs           # 逐字拼音构建步骤
  build-cjk-font.py          # 更新作品所需字形的本地中文字体子集
  validate.mjs               # 来源、译者、作者、注释等内容门禁
```

首屏只加载目录所需的轻索引；打开作品后才请求对应正文，进行全文搜索时才读取本地完整搜索索引。构建还会为每篇作品输出 `/works/<id>/` 静态页。读者设置保存在本机浏览器。

## 内容规则

先阅读 [内容与来源规范](docs/content-sources.md)，并完整填写作品来源、权利信息与译者信息。中文古典作品原文需保留完整句行；正文拼音默认关闭，读者可自行开启，偏好保存在本机浏览器。拼音由 `pnpm build` 自动生成，人工读音用注释条目的 `reading` 字段按原文位置校正。`notes[].line` 从 0 开始，`quote` 必须原样出现在该行，`occurrence` 用于重复词语定位。

中国古文白话说明由本项目编写。所有非原作者文本均记录译者或译写者；古典原文为公版不自动代表现代译本、注释、赏析、插图和录音可转载。版权或版本边界不清的作品可做目录型推荐，但不展示未经确认的全文。

中文散文全文上限参考 10,000 个汉字，英文散文 / 短篇参考 5,000 个词，以约 20 分钟阅读量控制全文篇幅；诗词优先全文展示。超长作品改用 `mode: "catalog"`，正文用简介与目录，不以截断正文充作全文。

## 本地图像与字体

封面横幅使用元代黄公望《富春山居图》局部的公有领域数字图像。字体来自 Google Fonts / Adobe Fonts 项目，原始许可证和精简步骤见 [资源与授权](docs/assets-and-licenses.md)。构建后字体使用子集以避免打包整套 CJK 字库。

本站编辑说明、译写文本与界面代码不得与古典作品的公版状态混为一谈。
