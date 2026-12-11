# 本地资源与许可证

## 插画

首页横幅文件 `public/fuchun-mountains.jpg` 为黄公望《富春山居图》局部，约 1350 年，取自浙江省博物馆藏品的数字图像。文件页将图像标为 Public Domain，并标示无需署名。本项目仍在图片下保留来源链接，方便读者核对作品与版本。

- 作品文件页：[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dwelling_in_the_Fuchun_Mountains_(first_half).JPG)
- 数字图像署名：Huang Gongwang（黄公望）
- 原作藏地：浙江省博物馆
- 数字图像权利声明：Public Domain（Commons 文件页标注）

## 字体

- `wenlan-cjk-serif.woff2`：基于 Google Fonts 的 Noto Serif SC 子集，字体本体按 SIL Open Font License 1.1 分发。原许可证副本保存在 `public/fonts/OFL-NotoSerifSC.txt`。
- `source-serif-regular.woff2`：Adobe Fonts 的 Source Serif 4 Regular 网页字体，按 SIL Open Font License 1.1 分发。许可证副本保存在 `public/fonts/OFL-SourceSerif.md`。
- `public/fonts/OFL-SourceHanSerif.txt`：Source Han Serif 字体文件页返回的 OFL 许可证副本；当前构建使用 Noto Serif SC 与 Source Serif 4 的子集。
- `OFL-NotoSansSC.txt`：Noto Sans SC 字体许可证副本，当前界面优先使用设备系统无衬线字体，未打包这款完整字体。

原始 CJK 字库体积较大，不随本项目分发。维护者需要安装 Python fonttools 与 Brotli、取得 Noto Serif SC 字体后，运行：

```sh
python3 scripts/build-cjk-font.py /path/to/NotoSerifSC.ttf
```

该脚本从当前作品与作者 JSON 统计本地所需字符，再生成 `public/fonts/wenlan-cjk-serif.woff2` 子集。增加新的中文作品后应重新生成子集，并检查新字符没有退回到系统默认缺字方框。
