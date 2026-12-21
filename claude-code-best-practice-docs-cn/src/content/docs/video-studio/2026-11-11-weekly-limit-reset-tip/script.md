---
title: 视频脚本：周额度触顶的两条技巧
description: LinkedIn 短视频口播脚本：周额度触顶时的两条技巧——免费重置额度与每月 API 积分，由像素版 Claude 吉祥物朗读，约 19.5 秒。
---

旁白：像素版 Claude 吉祥物（素材来自 `/!/claude-speaking.svg` 与 `/!/claude-jumping.svg`）。语音：Kokoro `af_heart`，语速 1.08（见 `video.json`）。浅色主题，16:9，约 19.5 秒。

构建：在本文件夹内执行 `node ../engine/build.cjs . tts && node ../engine/build.cjs . video`（构建方法见 [视频工作间引擎](/video-studio/engine)）。

事实已对照 Anthropic 帮助页面核实（2026 年 11 月 11 日）：
- 额度重置：https://support.claude.com/en/articles/17007452-what-is-a-limit-reset
- Fable 5.2 发布福利：https://support.claude.com/en/articles/17506494
- 每月 API 积分：https://support.claude.com/en/articles/17154008-monthly-api-credits-for-max-ultra-and-team-plans
- 2026 年 11 月 10 日面向所有 Pro、Max、Ultra 与 Team 订阅者的全额重置，可使用至 12 月 10 日下午 2:00（太平洋时间）（由 @ClaudeDevs 在 X 上宣布；报道见 https://cellcog.ai/blog/claude-free-usage-reset/）

每个场景标题下的旁白行由引擎朗读，因此语音与字幕始终与本文件保持一致。每个场景一行；句子以 `.`、`!` 或 `?` 结尾。

**1. 你好**（吉祥物放大并挥手；屏幕出现 "Weekly limit hit?" 与两条技巧）
Hi Claudians! Hit your weekly limit? Here are two tips.

**2. 免费重置额度**（Settings › Usage 卡片；光标点击 "Reset for free"；进度条从 100% 排空到 0%）
One: open Settings, Usage. You may have a free limit reset. One click, and your week is back.

**3. 每月 API 积分**（Settings › Billing 卡片；计数器滚动到 $200；金币动画）
Two: on Max or Ultra, keep building with the API. Monthly API credits, up to $200.

**4. 收尾**（吉祥物跳跃；屏幕出现 "Use it or lose it."；仓库名）
They don't roll over. Use them!
