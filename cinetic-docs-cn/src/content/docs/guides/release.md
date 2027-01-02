---
title: "构建并验证发布版本"
---

# 构建并验证发布版本

Studio 下载包只包含一个文件夹，即 `cinetic-studio/`。[Jump 示例](/examples/jump)、[loop](/examples/loop)、插件清单文件和 Cinetic 2 工具包仍保留在仓库里。发布影片、英文字幕、署名信息和 README 预览则放在单独的 `media` 分支上。常规安装只需要 Studio 文件夹。

## 本地检查

请从一个干净的 3.1 检出开始，并使用 Python 3.10 或更高版本。传给打包器的版本号必须与两份插件清单一致。这些命令会创建新的输出目录，不影响任何已有构建。所有路径均相对于仓库根目录。

```sh
python evals/release.py --tag v3.1.0 --out dist/package --package-only
(cd dist/package/assets && sha256sum --check SHA256SUMS.txt)
```

打包器只使用 Python 标准库。便携版安装检查还需要 FFmpeg、ffprobe 和 [Studio 依赖](/#install-studio)。

```sh
python evals/studio.py --pack dist/tested.zip
python -m unittest discover -s evals -p 'test_*.py'
cmp dist/tested.zip dist/package/assets/cinetic-studio.zip
cmp dist/tested.zip dist/package/assets/cinetic-studio.skill
```

两个下载内容是完全相同的 ZIP 压缩包。它们的文件列表是显式声明的，且每个路径都以 `cinetic-studio/` 开头。要校验某个具体的下载文件，可将它的 SHA-256 与发布版本中 `SHA256SUMS.txt` 的对应条目比对。在 macOS 上使用 `shasum -a 256 -c SHA256SUMS.txt`。在 Windows 上对每个文件使用 `Get-FileHash -Algorithm SHA256`，再把结果与清单比对。

要试用离线播放器和 Canvas 导出器，可在安装[可选的浏览器依赖](/guides/studio#check-the-standalone-pages)后运行 `python evals/studio_browser.py --export`。这些检查使用本地浏览器和临时项目。

## 验证 3.1 更新影片

影片、预览、WebVTT 字幕和署名信息请使用 [3.1 媒体清单](https://github.com/Leonxlnx/cinetic/blob/main/docs/release/v3.1.0.sha256)以及 media 分支上的文件。可编辑的影片工程是单独的发布资产。把素材和录音留在安装包之外，以保持安装包小巧。

```sh
python evals/release.py --tag v3.1.0 --media ../release-media --out dist/complete-31
(cd dist/complete-31/assets && sha256sum --check SHA256SUMS.txt)
```

## 验证最初的 v3 发布影片

要复现 **3.0.0** 的媒体检查，请在原始 `v3.0.0` 标签的独立检出中运行以下命令。提供一个目录，其中包含 [v3 媒体清单](https://github.com/Leonxlnx/cinetic/blob/main/docs/release/v3.0.0.sha256)所列的四个文件。字节必须完全一致，包括字幕和署名信息文件的 LF 换行符。

```sh
python evals/release.py --tag v3.0.0 --media ../release-media --out dist/complete
(cd dist/complete/assets && sha256sum --check SHA256SUMS.txt)
```

该命令会先校验每个媒体文件，再写出最终目录。阅读 `dist/complete/RELEASE_NOTES.md`，测试两个下载文件，把 MP4 从头播放到尾，并在静音状态下检查字幕。无论把影片发布到哪里，都要附上署名信息文件中的配乐与录音署名、许可链接和剪辑说明。

## 触发发布的条件

本地构建不发起任何网络请求，也不创建 Git 引用。[发布工作流](https://github.com/Leonxlnx/cinetic/blob/main/.github/workflows/release.yml)会在推送版本标签或手动触发时运行。如果本次发布包含媒体，请先把校验过的文件放到 `media` 分支上。确认发布提交已通过 CI，[Codex](https://github.com/Leonxlnx/cinetic/blob/main/plugin.json) 和 [Claude Code](https://github.com/Leonxlnx/cinetic/blob/main/.claude-plugin/plugin.json) 清单中的版本号与拟发布的标签一致，并且 [changelog](https://github.com/Leonxlnx/cinetic/blob/main/CHANGELOG.md) 中有一个匹配的标题。

工作流会检出所选的提交，打包 Studio，对照该提交中的清单校验媒体，把署名信息追加到发布说明，然后连同各自的哈希一起发布资产。预发布版本只获得安装包。v3.0.0 之后，不含独立媒体的发布可以省略清单。

对已有标签手动运行时，会使用该标签对应的提交，并替换匹配的发布资产。若标签不存在，它可以在所提供的提交处或工作流当前 SHA 处创建标签。要重建较早的发布版本，请从对应标签选择该工作流，以便使用合适的打包器。
