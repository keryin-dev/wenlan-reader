<h1 align="center">文澜选读 · Wenlan Reader</h1>

<p align="center">
  在原文、译文与注释之间，慢读中外诗词、散文与短篇。<br>
  <a href="https://wenlan.keryin.top/">wenlan.keryin.top</a>
</p>

![文澜选读的作品目录与杜甫《春望》阅读界面](public/introduce.png)

## 阅读特色

- **选篇** · 默认列出中文作品，隐藏目录推荐。「更多筛选」可切换到「仅看站内全文」「仅看外部版本」「仅看推荐」或「全部作品」。搜索支持作者、异名、诗句和导读内容。
- **对读** · 本地中文全文支持竖排和拼音，点击标注词可查看注释。站内收录的英文全文可与中文译文逐行或逐段对照。
- **意境** · 水墨山色随篇目变换。可关闭风雨、落雪等动效，也可开启夜读，调整字号和行距。

## 作品与版本

目前 138 份作者档案关联 428 条作品。265 条附站内全文，76 条可联网分章阅读。另有 87 条尚未确认全文转载授权，提供导读及相应的原文、朗读或书目入口。作者页另列延伸书目与待考篇目，单独统计。

「荐」「原文 ↗」和「朗读」先展示作品分类、内容梗概、作品主旨和推荐理由。阅读链接默认折叠。标「荐」的长篇也可以附全文，点击「阅读正文」或「在线阅读」即可进入。联网版本按章加载，来源服务不可用时可重试或打开来源页。

本站仅供学习交流使用。页眉「版权说明」可查看当前作品的权利与使用说明，未确认原作或译本转载授权的条目会单独提示。具体底本、译者及覆盖范围见作品页和[来源说明](docs/content-sources.md)。

## 本地开发

使用 Node.js 22.13 或更高版本及 pnpm 10。运行 `pnpm install --frozen-lockfile` 安装依赖，`pnpm dev` 启动开发服务，`pnpm build` 生成静态站点，`pnpm preview` 预览构建结果。

首页和 `/works/<id>/` 页面内嵌当前作品。浏览器并行加载 `/data/catalog.json`，首次输入搜索词时请求 `/data/search.json`，切换作品或查看作者生平时按需加载对应 JSON。目录只渲染可见区域和邻近行。聚焦作品按钮后可用方向键移动，`Home` 和 `End` 跳到首尾。

`src/content/featured.json` 配置首页和今日荐读。修改中文内容或选篇后，按[字体说明](docs/assets-and-licenses.md#字体)检查两个字库。提交前运行 `pnpm lint`、`pnpm test`、`pnpm validate` 和 `pnpm build`。

## 下一步计划

我们将继续收录中国历代诗文，也会选译更多来自世界各地的诗歌、散文与短篇小说。

你还想读哪篇作品？欢迎[提交 Issue](https://github.com/keryin-dev/wenlan-reader/issues/new) 推荐篇目、指出错漏，或分享改进阅读体验的建议。

## 内容与许可

添加[作品](src/content/works/)或[作者](src/content/authors.json)前，请查阅[维护约定](AGENTS.md)和[来源规范](docs/content-sources.md)。

代码与原创编辑文本采用 [MIT 许可](LICENSE)。原典、字体与图片的授权见[资源说明](docs/assets-and-licenses.md)。
