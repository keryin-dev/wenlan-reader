# 文澜选读 · Wenlan Reader

中外诗词、散文与短篇的纯前端阅读站。中文古典作品配古风字体、可选拼音和逐词注释；英文作品提供原文与独立编译的中文译文。作者生平、国家与时期、主题分类及作品来源均可检索。

Vue 3 + JavaScript + Vite，无运行时服务端。作品按需载入，构建生成可独立访问的 `/works/<id>/` 静态页。

## 本地运行

需要 Node.js 22.13+ 与 pnpm。

```sh
pnpm install
pnpm dev
```

常用检查：`pnpm lint`、`pnpm test`、`pnpm validate`、`pnpm build`。
构建产物位于 `dist/`，可部署到静态托管；`pnpm preview` 在本地预览。

## 内容与阅读

- 大类：诗词、散文、文学作品，提供细分体裁、原作语言、作者、国家/地区、朝代/时代、作品时期、19 个主题域及书签筛选。
- 中文作品用本地古风衬线字体；拼音默认关闭，点击标注词可查看释义。
- 英文原作显示英文；中文译文可折叠。译文由项目独立编译，不复制未经授权的现代译本；非英语原作记录英译者与版本。
- 中文散文/短篇约 2,000 汉字、英文约 2,000 词为全文参考上限；诗词保留全篇，超长作品提供目录与原典链接。
- 诗句背后的风、雨、雪、远雷与月色依作品设定，可关闭并记住选择，尊重系统减少动态效果选项。适配手机，提供字号、行距与夜读模式。

## 维护内容

作品 JSON 位于 `src/content/works/`，作者档案位于 `src/content/authors.json`。新增条目时补齐正文、完整译文、分类与来源，运行上述四项检查；增加汉字后按[字体说明](docs/assets-and-licenses.md)更新本地字库。

内容与贡献约定见[来源规范](docs/content-sources.md)、[竞品研究](docs/competitor-research.md) 与 [`AGENTS.md`](AGENTS.md)。代码和本站原创编辑文本采用 [MIT](LICENSE)；原典、字体与图片按各自[权利说明](docs/assets-and-licenses.md)使用。
