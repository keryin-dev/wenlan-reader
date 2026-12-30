# 维护约定

## 技术栈与结构

- 本项目使用 Vue 3、JavaScript 与 Vite；保持纯前端，不引入 TypeScript、服务端或新的运行时依赖。
- `src/components/ReadingExperience.vue` 管理目录筛选、选篇、抽屉、分享与快捷键；`catalog/CatalogSidebar.vue` 是作品目录；`reader/ReaderView.vue` 是正文阅读（拼音、译文、竖排、注释、阅读设置、翻页）；`InkScenery.vue` 是全站山水背景与天气动效；`ui/AppIcon.vue` 存放线条图标。
- 筛选、注释切分等纯逻辑放在 `src/lib/`，并在 `tests/` 写 `node --test` 用例。阅读偏好统一由 `src/lib/preferences.js` 校验，新增字段要补默认值、非法值回退和测试。
- `scripts/site-plugin.mjs` 生成作品索引、按需载入的 JSON 和 `/works/<id>/` 静态页；`scripts/validate.mjs` 校验内容。

## 内容

- 每篇作品独立存放于 `src/content/works/`，作者资料存放于 `src/content/authors.json`。原文、译文、作者、国家/地区、时期、主题、氛围和来源要一致并可追溯。
- 英文作品译文按原文逐行或逐段完整翻译，中文表达自然、有文学性；不得把内容提要标成译文，也不得复制未获授权的现代译本。非英语原作须记录英译版本与译者。
- 中文古典作品保留原文全文；拼音默认关闭。注释用 `notes[].line`、`quote` 和可选 `occurrence` 精确定位。诗歌分节用空行表示，原文与译文的空行位置要对应。
- 诗词、散文、文学作品为目录大类；主题要归入 `src/lib/reading.js` 中维护的主题域。中国作者标朝代，外国作者标国家与地区/时代。
- 为控制项目体积，新增站内全文（`mode: 'full'`，含诗词）单篇不超过 2,000 汉字或 2,000 英文词（按 `countText` 计，上限为 `src/lib/reading.js` 的 `fullTextLimit`），由 `pnpm validate` 检查；超过的改为目录推荐。

## 界面

- 颜色、阴影和缓动写成 `src/styles/main.css` 顶部的变量，日间与夜读两套都要定义；新样式沿用这些变量，不写死颜色。
- 界面说明文字一般不小于 11px，手机端可点区域不小于 30px。图标按钮要有 `aria-label`；开关按钮用 `aria-pressed` 表示状态，按钮文字保持不变。
- 古风字体 `public/fonts/wenlan-cjk-serif.woff2` 是按内容和界面源码统计的子集。新增中文文案（包括 `.vue`、`.js` 里的字）后运行 `python3 scripts/build-cjk-font.py --check`；缺字时换用已收录的字，或按 `docs/assets-and-licenses.md` 重新生成字库。
- 诗词正文统一居中，长诗、短诗及开启译文时保持一致；内容超出阅读区时从首句正常滚动。横排五言、七言诗在宽度足够时每行两句，窄屏或大字号时按整句换行，保留分节、注释、拼音和译文的原行对应关系。
- 目录默认显示全部作品（含推荐）；筛选提供全部作品、不含推荐和仅看推荐。推荐作品在列表标题右侧标“荐”，阅读区也要简短说明仅提供简介、目录及在线版本。
- 界面调整只修改需求涉及的部分，保留其他现有样式。

## 山水背景与动效

- 作品的 `mood`（still、wind、rain、snow、moon、thunder、off）决定背景古画和天气效果。意境不明或兼有多种意境的作品用 `still`，即《富春山居图》通用背景。
- 背景图放在 `public/scenery/`，只用公版或开放授权（如 CC0）的古画，由 `scripts/build-scenery.py` 提取墨色生成透明蒙版；来源和权利写进 `docs/assets-and-licenses.md`。不使用商业素材站或带水印的图片。
- 动效要缓、要淡、要自然：界面过渡约 0.4–1.2 秒，背景循环可以更长；用 `--ease-soft` 这类柔和缓动，只动 `opacity` 和 `transform`，位移控制在几像素内，避免闪烁和突然出现。
- 动效必须可关闭。阅读设置“山水”为静止或关闭时，`html[data-motion='quiet']` 停掉装饰动画；“氛围”为关闭时不显示天气和逐行晕开；系统开启减少动态效果时全部停用。新增动画要同时照顾这三种情况。
- 雨、雪、落叶、雁群和光束放在前景层 `.ink-front`：位于阅读框之上、工具栏与弹层之下，中央用遮罩减淡，不能妨碍读正文；月轮、薄云、闪电和水纹留在背景层。手机端粒子每种不超过 40 个。
- 静景中的雁群以多只成队呈现，飞行时由大到小逐渐远去，只通过 `opacity` 和 `transform` 平缓变化，并遵守上述动效关闭规则。

## 检查与提交

- 对话核验优先用文本和 DOM。传入对话的截图等图片须先检查大小，单张小于 800 KiB，超出时改用局部截图或文本结果。
- 改动后运行 `pnpm lint`、`pnpm test`、`pnpm validate` 和 `pnpm build`。界面改动还要在桌面与手机宽度、日间与夜读下各看一遍。
- 不要提交生成的 `dist/`。提交信息沿用 `feat:`、`fix:`、`chore:` 前缀。
