# 本地资源与许可证

## 插画

站点标识文件 `public/fuchun-mountains.jpg` 为黄公望《富春山居图》局部，约 1350 年，取自浙江省博物馆藏品的数字图像。文件页将图像标为 Public Domain，并标示无需署名。本项目在本文保留来源链接，方便核对作品与版本。

- 作品文件页：[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dwelling_in_the_Fuchun_Mountains_(first_half).JPG)
- 数字图像署名：Huang Gongwang（黄公望）
- 原作藏地：浙江省博物馆
- 数字图像权利声明：Public Domain（Commons 文件页标注）

全站山水背景 `public/ink-landscape.webp` 由同一图像派生：裁去左侧题跋与右侧锦边，去除朱印，只保留墨色明暗作为透明蒙版，再由样式着色和淡化。原图更换后运行 `python3 scripts/build-ink-backdrop.py` 重新生成（需要 Pillow）。

## 字体

- `wenlan-cjk-serif.woff2`：基于 Google Fonts 的 Noto Serif SC 子集，字体本体按 SIL Open Font License 1.1 分发。原许可证副本保存在 `public/fonts/OFL-NotoSerifSC.txt`。
- `source-serif-regular.woff2`：Adobe Fonts 的 Source Serif 4 Regular 网页字体，按 SIL Open Font License 1.1 分发。许可证副本保存在 `public/fonts/OFL-SourceSerif.md`。
- `public/fonts/OFL-SourceHanSerif.txt`：Source Han Serif 字体文件页返回的 OFL 许可证副本；当前构建使用 Noto Serif SC 与 Source Serif 4 的子集。
- `OFL-NotoSansSC.txt`：Noto Sans SC 字体许可证副本，当前界面优先使用设备系统无衬线字体，未打包这款完整字体。

原始 CJK 字库体积较大，不随本项目分发。维护者需要安装 Python fonttools 与 Brotli、取得 Noto Serif SC 字体后，运行：

```sh
python3 scripts/build-cjk-font.py /path/to/NotoSerifSC.ttf
```

该脚本从当前内容 JSON 和界面源码统计本地所需字符，再生成 `public/fonts/wenlan-cjk-serif.woff2` 子集。增加新的中文作品、译文或界面文案后应重新生成子集；可运行 `python3 scripts/build-cjk-font.py --check` 检查当前收录字符的覆盖。原字库来源为 [Google Fonts · Noto Serif SC](https://github.com/google/fonts/tree/main/ofl/notoserifsc)。

## 项目许可

界面代码和本站原创简介、注释及译文采用根目录的 MIT 许可证。原典文本及其他第三方资源仍按各自权利状态使用；单篇底本和英译版本记录在 `src/content/works/*.json`，来源规则见 [content-sources.md](content-sources.md)。
