# B8 锚点映射——desktop-landscape.md（B8 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/desktop/desktop-landscape.md（52 行英文）为新增页：H1 `Desktop landscape — apps × capabilities (research matrix)` 落进 frontmatter title「桌面端全景：应用 × 能力（调研矩阵）」，H1 不在正文重复。结构 = 引言 blockquote 1 段 + 1 张 8 列 × 8 行大表（应用 × 能力矩阵；表头 8 列全译，单元格内产品名、路径、命令、`entrypoint`/`hostSessionId` 等键名保留，说明文字翻译）+ 2 个 ## 节（相对 RFC #878 假设的变化：1 个引导段 + 2 项粗体子列表 + 3 项编号列表；有序捕获机会：5 项编号列表），全部逐段翻译，无跳段、无删行。
本页自锚链接 0 处。站内出链 0 处；逐应用笔记一律按原文保留为行内代码（`<app>.md`、`verification-2026-10.md` 等未被上游链接者不做链接），RFC #878 保留原文。外链 0 处。
术语：捕获（capture）、生命周期钩子（lifecycle hook）、转录（transcript）、会话桥（session bridge）、连接器（connector）、插件市场（marketplace）、信任评审（trust review）、scratch workspace、模型自主（model-discretion）、垫片（shim）、机会式（opportunistic）；Claude Desktop、Codex、ChatGPT、Antigravity、Cursor、Zed、Grok、Cowork、Dispatch、ACP、WASM、leveldb、OAuth/CIMD/DCR/SIWC、npx、TUI 等产品/协议/技术名不译；事件名 PreToolUse/PostToolUse/PreInvocation/PostInvocation/Stop 等保留。
粗体闭合红线核对：全页粗体句读均在闭合 ** 之外（「**Code 标签页有**——」「**开源**（」「**Grok Bot 是 Cursor 的产品**（」等），无 `**……。**后文` 违规。

## Highlights vs RFC #878's assumptions (what changed) | 相对 RFC #878 假设的要点变化（改变了什么） | 相对-rfc-878-假设的要点变化改变了什么
## Ordered capture opportunity (auto-capture without new product code) | 有序的捕获机会（无需新产品代码的自动捕获） | 有序的捕获机会无需新产品代码的自动捕获
