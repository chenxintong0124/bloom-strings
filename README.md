# 弦上花开 · Bloom Strings

[开始弹奏](https://chenxintong0124.github.io/bloom-strings/) · [备用入口](https://xianshang-huakai.chen740888876.chatgpt.site/)

向下拉动花铃，或按回车键进入。点击花铃弹奏，按住拖动连弹。自由弹奏的工具栏会在本次拨响第一音后出现。切换到「选曲跟弹」可以试听并跟随曲目演奏。

## 版本与资源

默认入口为「渐变 02」第 144 版。网页无需登录，演奏与历史版本只保存在当前浏览器和当前网址下，两个入口的记录各自独立。

- `docs/` 是可直接发布的完整网站，含原琴及四种盛开图、叶芽和花头、入场音乐、琴音采样、曲谱、图标及字体。
- `docs/gradient-01/` 保留「渐变 01」旧版入口，共用上一级的图像与入场音乐。
- `src/` 是可编辑的第 144 版源码。琴音采样来自 Versilian Studios 的 VCSL 音源库，出处和许可见 `src/audio.js`。字体和图标许可保存在 `src/files/`。

## 本地运行与迁移

下载仓库并解压，在仓库根目录运行以下命令，使用浏览器访问 <http://localhost:8080/>。

```sh
python3 -m http.server 8080 --directory docs
```

如果编辑了源码，用 Node.js（脚本运行环境）执行以下命令重新生成网页和演奏脚本。无需额外下载依赖。

```sh
node src/build.cjs
```

将整个 `docs/` 目录内的文件和子目录原样复制到任意静态网站空间即可迁移。本仓库的 GitHub Pages（静态网页托管）使用 `main` 主分支下的 `/docs` 目录。
