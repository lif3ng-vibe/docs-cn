# B8 锚点映射——capture-and-dedup.md（B8 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/desktop/capture-and-dedup.md（142 行英文）为新增页：H1 `Capture & dedup without lifecycle hooks — and what actually has hooks (research)` 落进 frontmatter title「无生命周期钩子的捕获与去重——哪些应用真正有钩子」，H1 不在正文重复。结构 = 引言 blockquote 1 段 + 3 个 ## 节（修订后的捕获地图：1 个引导段 + 1 张 3 列 × 7 行表（Effort 列取值 `0`/`verify`/`adapter polish`/`RFC Phase 1`/`new surface` 按取值列口径保留原文）+ 2 个 ### 节；会话身份与去重设计：4 个 ### 节，其中 Claude 节含 2 个嵌套编号列表与子选项；开放问题：6 项编号列表），全部逐段翻译，无跳段、无删行。
本页自锚链接 0 处。站内出链 0 处：上游以行内代码指名的同批页（`claude-desktop.md`、`verification-2026-10.md`）与 companion 路径（`companions/ai-memory-importer`）均按原文保留为行内代码、不做链接。
术语：捕获（capture）、去重（dedup）、观察（observation）、转录（transcript）、作用域解析（scope resolution）、自动作用域隔离（auto-scope）、模型自主（model-discretion）、暂存冲刷标记（flush marker）、带内路径（in-band path）、监视器（watcher）、导入信封（importer envelope）、碎片化（fragmentation）、富化（enrich）；`sanitize()`、`/hook`、`/hook/batch`、`(agent, session_id)`、`session_id`、`conversationId`、`transcriptPath`、`workspacePaths[]`、`toolCall`、`local_*`、`cliSessionId`、`invocationNum`、`munged-cwd`、rollout、TUI、`memory_capture_conversation`、`install-hooks --agent antigravity-cli`、`desktop/claude-scratch`、`codex-cloud`、各路径与事件名（SessionStart/SessionEnd/Stop）不译；Claude CLI、Codex、Antigravity、Zed、Grok Bot、QEMU/KVM、ACP 不译。
粗体闭合红线核对：全页粗体句读均在闭合 ** 之外（「**零新代码** |」「**一个会话**，」「**不要**在」等），无 `**……。**后文` 违规。

## 1. Revised capture map | 1. 修订后的捕获地图 | 1-修订后的捕获地图
### What the MCP server can see server-side (all apps) | MCP 服务器能在服务器侧看到什么（所有应用） | mcp-服务器能在服务器侧看到什么所有应用
### Local-store watchers (option c) — status | 本地存储监视器（方案 c）——现状 | 本地存储监视器方案-c现状
## 2. Session identity & dedup design | 2. 会话身份与去重设计 | 2-会话身份与去重设计
### Claude CLI ↔ Desktop (the case that prompted this) | Claude CLI ↔ Desktop（促成这一节的情况） | claude-cli--desktop促成这一节的情况
### Codex | Codex | codex
### Antigravity | Antigravity | antigravity
### General rule | 一般规则 | 一般规则
## 3. Open questions | 3. 开放问题 | 3-开放问题
