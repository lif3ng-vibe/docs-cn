---
title: "Cinetic 2 · Remotion 环境搭建"
---

# Cinetic 2 · Remotion 环境搭建

如果要使用独立的 Cinetic v3 技能，请参阅 [Studio 安装指南](/#install-studio)。本页介绍的是较早的 Remotion 项目工具包。

cinetic 2 需要 **Node 22+**、**ffmpeg 6+**（含 ffprobe），首次渲染时还需要 Remotion 自带的无头 Chromium（会自动下载）。除此之外别无其他。

## 1. 安装技能

```bash
npx skills add Leonxlnx/cinetic --skill cinetic            # 适用于 skills CLI 所支持的全部智能体
npx skills add Leonxlnx/cinetic --skill cinetic -g -a claude-code -y   # 全局安装，仅 Claude Code
```

### Claude Code 插件

先运行 `/plugin marketplace add Leonxlnx/cinetic`，再运行 `/plugin install cinetic@cinetic`。要更新时，运行
`/plugin marketplace update cinetic`，然后打开 `/plugin` > Installed > cinetic > Update now。

## 2. 检查工具

```bash
node --version      # v22 或更新
ffmpeg -version     # 6 或更新，需带 libx264
```

macOS：`brew install node ffmpeg`。Ubuntu/Debian：`sudo apt install ffmpeg`，Node 22 则从 nodesource 或 nvm 获取。
Windows：`winget install OpenJS.NodeJS.LTS Gyan.FFmpeg`；这些脚本都是纯 Node 脚本，所以 PowerShell、cmd 和 Git Bash 都可以使用。

## 3. 用第一部影片检验机器

```bash
node ~/.claude/skills/cinetic/kit/scripts/new-film.mjs ~/films/probe --name Probe
cd ~/films/probe
node scripts/frames.mjs sheet        # out/main-sheet.png：空白影片的 36 帧
node scripts/frames.mjs render       # out/main-preview.mp4，半尺寸
```

如果缩略印样能正常渲染出来，机器就准备就绪了。向你的智能体要一部影片吧；它会以同样的方式搭建自己的项目。

## 4. 在较弱或不稳定的 GPU 上渲染

Remotion 在无头 Chromium 中渲染。如果渲染会导致显示驱动崩溃，就改用 CPU 渲染（更慢，但安全）：

```bash
CINETIC_GL=swangle node scripts/frames.mjs render
```

一次只保留一个渲染任务，预览用半尺寸（默认值），并把较长的成片拆成多个部分：

```bash
node scripts/frames.mjs render --final --muted --range 0-449   --out out/part-a.mp4
node scripts/frames.mjs render --final --muted --range 450-899 --out out/part-b.mp4
node scripts/frames.mjs audio                     # 生成 out/audio.wav
node scripts/frames.mjs mux out/part-a.mp4 out/part-b.mp4 --audio out/audio.wav --out out/main.mp4
```

`CINETIC_CONCURRENCY`（默认为 2）设置同时并行渲染的帧数。

## 5. 音效、配乐与标识

这些资源会按影片逐一抓取到 `public/` 目录，且从不提交进仓库：

```bash
node scripts/sfx.mjs roles                 # 按角色列出评选过的音效
node scripts/sfx.mjs get mixkit-3124 ...   # 下载到 public/sfx，并在 src/sfx.ts 生成带类型的索引
node scripts/sfx.mjs shortlist --mood "<the film's world in words>"
node scripts/sfx.mjs music <shortlist id>  # 铺底配乐，附带其授权记录
node scripts/logos.mjs get openai --film . # 获取 Simple Icons 无法承载的官方标识
node scripts/sfx.mjs credits > CREDITS.md
```

配乐候选清单（`kit/scripts/music-shortlist.json`）列出了已获授权的曲目及其节奏、时长，以及每首从第几秒开始进入。

## 6. Remotion 许可证

cinetic 采用 MIT 许可证。它的引擎 Remotion 对个人及 3 人以下的公司免费；更大的公司需要 Remotion 公司许可证（https://www.remotion.dev/license）。
