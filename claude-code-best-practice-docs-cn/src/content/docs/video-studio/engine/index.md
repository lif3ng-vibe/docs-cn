---
title: 视频工作间引擎
description: 用像素版 Claude 吉祥物制作配音短视频的本地引擎：Kokoro 本地语音、烧录字幕、随语音开合的嘴部动画，以及由 HTML 逐帧渲染的场景。
---

用像素版 Claude 吉祥物制作带旁白的短视频：本地 Kokoro 语音、烧录字幕、随语音开合的嘴部动画，以及由 HTML 逐帧渲染的场景。

## 流水线

```
script.md ──► tts.mjs (Kokoro) ──► build.cjs tts ──► timeline.json + narration.wav + <name>.srt
                                                          │
scenes.html.tpl ◄─────────────── window.render(frame) ◄───┘
        │
        └──► build.cjs video ──► headless Chrome (Playwright) ──► ffmpeg ──► <name>.mp4
```

- **语音**：每句话单独合成、去除静音并测量时长，场景动画因此可以精确对齐到词语。
- **嘴部**：嘴型等级按旁白响度为每一帧单独计算，吉祥物只在有语音时开口。
- **渲染**：页面仅凭帧号即可画出任意一帧，因此每次渲染结果完全一致。

## 环境准备

需要 Node 20+、ffmpeg 与 Google Chrome。

```bash
cd video-studio/engine && npm install
```

Kokoro 模型（约 90 MB）会在首次运行时下载。若想完全离线运行，可将 `KOKORO_CACHE` 指向一个已存放 `onnx-community/Kokoro-82M-v1.0-ONNX` 的文件夹。

## 制作视频

1. 创建 `video-studio/<yyyy-mm-dd>-<slug>/`，包含：
   - `script.md`：每个场景一个 `**N. 场景标题**（画面备注）` 标题，旁白写在下一行
   - `video.json`：语音、语速、各场景时长与发音修正（复制一份现有的即可）
   - `scenes.html.tpl`：画面部分；必须定义 `window.READY` 与 `window.render(frame)`，并从 `__TL__` 读取时间线
2. 在视频文件夹内执行构建：

```bash
node ../engine/build.cjs . tts                       # narration, timeline, subtitles
node ../engine/build.cjs . still 3.5 /tmp/frame.png  # check one frame
node ../engine/build.cjs . video                     # render the MP4
```

中间产物写入 `video-studio/.build/<video>/`（已被 git 忽略）。MP4 与 SRT 则写入视频文件夹本身。

## video.json

| 字段 | 含义 |
|---|---|
| `name` | 输出文件名（默认：文件夹名去掉日期前缀） |
| `voice`、`speed` | Kokoro 语音与语速，例如 `af_heart` 和 `1.08` |
| `gap` | 句与句之间的静音时长，单位为秒 |
| `lead`、`tail` | 每个场景首句之前、末句之后的静音时长，按场景编号指定 |
| `leadDefault`、`tailDefault` | 用于未在 `lead` 或 `tail` 中列出的场景 |
| `sayAs` | `[regex, spoken]` 配对，例如 `["\\$200", "two hundred dollars"]`；字幕仍保留书面写法 |

## 视频列表

| 视频 | 时长 |
|---|---|
| [2026-11-11-weekly-limit-reset-tip](/video-studio/2026-11-11-weekly-limit-reset-tip/script) | 19.5 秒 |
