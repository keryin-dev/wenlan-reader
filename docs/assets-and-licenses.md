# 本地资源与许可证

## 站点标识

`public/icons/wenlan.svg` 是为文澜选读绘制的朱印，取“文”字、月轮与水纹为形，按项目 MIT 许可证使用。页面通过 `#seal` 引用同一份图形，印色随日间与夜读主题切换。浏览器标签使用 SVG 和 `public/favicon.ico`（16、32、48 像素）。`public/icons/` 下的 PNG 均由 SVG 导出，其中 180 像素版用于 Apple 主屏幕。

## 插画

静景底图 `public/fuchun-mountains.jpg` 为黄公望《富春山居图》局部，约 1350 年，取自浙江省博物馆藏品的数字图像。文件页将图像标为 Public Domain，并标示无需署名。本项目在本文保留来源链接，方便核对作品与版本。

- 作品文件页：[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dwelling_in_the_Fuchun_Mountains_(first_half).JPG)
- 数字图像署名：Huang Gongwang（黄公望）
- 原作藏地：浙江省博物馆
- 数字图像权利声明：Public Domain（Commons 文件页标注）

## 意境山水背景

`public/scenery/*.webp` 是按作品意境切换的背景蒙版。脚本裁去题跋、锦边，去除朱印和绢色，只保留墨色明暗作为透明蒙版，再由样式着色、淡化。运行 `python3 scripts/build-scenery.py [scene ...]` 重新生成（需要 Pillow；远程原图从 Wikimedia Commons 下载并缓存在系统临时目录）。

| 文件 | 意境 | 原作 | 文件页与权利 |
|---|---|---|---|
| `still.webp` | 静景（通用） | 黄公望《富春山居图》局部，元，浙江省博物馆藏 | 同上方插画，Public Domain |
| `snow.webp` | 落雪 | 马远《寒江独钓图》，南宋，东京国立博物馆藏 | [Commons](https://commons.wikimedia.org/wiki/File:Angler_on_a_Wintry_Lake,_by_Ma_Yuan,_1195.jpg)，Public Domain |
| `wind.webp` | 清风 | 郭熙《窠石平远图》，北宋，故宫博物院藏 | [Commons](https://commons.wikimedia.org/wiki/File:%E9%83%AD%E7%86%99%E7%AA%A0%E7%9F%B3%E5%B9%B3%E8%BF%9C%E5%9B%BE%E8%BD%B4.png)，Public Domain |
| `rain.webp` | 疏雨 | 戴进《风雨归舟图》，明，台北故宫博物院藏 | [Commons](https://commons.wikimedia.org/wiki/File:%E9%A3%8E%E9%9B%A8%E5%BD%92%E8%88%9F%E5%9B%BE%E8%BD%B4.%E6%98%8E.%E6%88%B4%E8%BF%9B%E7%BB%98.%E7%BB%A2%E6%9C%AC%E6%B5%85%E8%AE%BE%E8%89%B2.%E5%8F%B0%E5%8C%97%E6%95%85%E5%AE%AB%E5%8D%9A%E7%89%A9%E9%99%A2%E8%97%8F.tif)，Public Domain |
| `moon.webp` | 月色 | 马远《月下赏梅图》团扇，南宋，大都会艺术博物馆藏 | [Commons](https://commons.wikimedia.org/wiki/File:%E5%8D%97%E5%AE%8B_%E9%A6%AC%E9%81%A0_%E6%9C%88%E4%B8%8B%E8%B3%9E%E6%A2%85%E5%9C%96_%E5%9C%98%E6%89%87-Viewing_plum_blossoms_by_moonlight_MET_DP160432.jpg)，大都会艺术博物馆 Open Access，CC0 |
| `thunder.webp` | 远雷 | 米友仁《云山图》卷，南宋，大都会艺术博物馆藏 | [Commons](https://commons.wikimedia.org/wiki/File:%E5%8D%97%E5%AE%8B_%E7%B1%B3%E5%8F%8B%E4%BB%81_%E9%9B%B2%E5%B1%B1%E5%9C%96_%E5%8D%B7-Cloudy_Mountains_MET_DP212993.jpg)，大都会艺术博物馆 Open Access，CC0 |

落雪、细雨、落叶、月晕、水纹等动效由样式绘制，不使用外部素材。

## 字体

- `wenlan-cjk-serif.woff2` 与 `wenlan-cjk-text.woff2` 均为 Google Fonts 的 Noto Serif SC 子集，字体本体按 SIL Open Font License 1.1 分发。原许可证副本保存在 `public/fonts/OFL-NotoSerifSC.txt`。
- `source-serif-regular.woff2`：Adobe Fonts 的 Source Serif 4 Regular 网页字体，按 SIL Open Font License 1.1 分发。许可证副本保存在 `public/fonts/OFL-SourceSerif.md`。
- `public/fonts/OFL-SourceHanSerif.txt`：Source Han Serif 字体文件页返回的 OFL 许可证副本；当前构建使用 Noto Serif SC 与 Source Serif 4 的子集。
- `OFL-NotoSansSC.txt`：Noto Sans SC 字体许可证副本，当前界面优先使用设备系统无衬线字体，未打包这款完整字体。

原始 CJK 字库体积较大，不随本项目分发。维护者需要安装 Python fonttools 与 Brotli、取得 Noto Serif SC 字体后，运行：

```sh
python3 scripts/build-cjk-font.py /path/to/NotoSerifSC.ttf
```

脚本从作品、作者资料和界面源码统计用字，生成两个互补的字库。脚本检查界面、正文、译文、注释及全部汉字的字形覆盖。仅用于多语种书目和作者资料的扩展拉丁字母，按 Source Serif 4 实际覆盖的字形回退。阿拉伯文、孟加拉文、西里尔字母、天城文、希腊文、韩文、希伯来文、平假名、片假名和泰文等书目文字可使用设备字体。`wenlan-cjk-serif.woff2` 在页面中预加载，覆盖界面、作品标题、首页作品及其作者姓名、今日荐读的首行预览。其余字形放入 `wenlan-cjk-text.woff2`，由浏览器在正文、译文或作者介绍需要时加载。首页和荐读列表取自 `src/content/featured.json`。

增改作品、作者、选篇或界面文案后，运行 `python3 scripts/build-cjk-font.py --check`。该命令分别检查首屏字符和剩余字符，避免首页因个别缺字下载补充字库。缺字时用上述命令重新生成两个文件。原字库来源为 [Google Fonts · Noto Serif SC](https://github.com/google/fonts/tree/main/ofl/notoserifsc)。

## 项目许可

界面代码和本站原创简介、注释及译文采用根目录的 MIT 许可证。原典文本及其他第三方资源仍按各自权利状态使用；单篇底本和英译版本记录在 `src/content/works/*.json`，来源规则见 [content-sources.md](content-sources.md)。
