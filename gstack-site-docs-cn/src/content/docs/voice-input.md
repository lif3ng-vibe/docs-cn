---
title: "语音输入（AquaVoice、Whisper 等）"
---


许多 gstack 技能在模板中列出了语音转文字别名（`voice-triggers:`）：`/qa` 对应 "run QA" 或 "test the app"，`/plan-eng-review` 对应 "tech review"。只要自然地说出其中一句，即使不喊 slash command 名称也能选中正确的技能。在 Claude Code 上，这些别名是根 `/gstack` 路由技能中的路由行；在 Codex 及其他宿主上，它们被追加到各技能的 description 末尾，宿主正是凭它来匹配。

技能 frontmatter 中单独的 `triggers:` 列表是 gstack 元数据，并不参与匹配。Claude Code 与 Codex 依据技能的名称和 description 来挑选技能，因此只出现在 `triggers:` 之下的短语不会激活该技能（Codex 的产出会丢弃该字段；GBrain 宿主则保留）。四个核心技能（/office-hours、/review、/qa、/gstack-ship）把各自的 `triggers:` 短语直接写进完整 description 本身。在 Claude Code 上，多数技能的单行目录条目还会以一个简短的“何时使用”从句收尾，它由前几个 `triggers:` 短语构成（"Use for: qa test this, find bugs on site, test the site."），没有触发器列表的技能则改用它的 "Use when" 句子；`--catalog-mode=full` 与其他宿主拿不到这个从句。
