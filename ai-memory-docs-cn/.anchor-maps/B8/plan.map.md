# B8 锚点映射——plan.md（B8 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按页实测）。
上游 docs/desktop/plan.md（173 行英文，段落硬换行）为新增页：H1 `Desktop support — phased plan (research output, reconciled with RFC #878)` 落进 frontmatter title「桌面端支持——分阶段计划（与 RFC #878 对账的调研产出）」，H1 不在正文重复。结构 = 页首引语块 1 段 + 8 个 ## 节（无 ###），含 2 组编号清单、1 组 `- [x] / - [ ]` 任务清单、4 组项目符号清单，全部逐段完整翻译，无跳段、无删行。
链接处理：`verification-2026-10.md` → `/desktop/verification-2026-10/`、`capture-and-dedup.md` §2 → `/desktop/capture-and-dedup/`、`installer-and-coexistence.md` → `/desktop/installer-and-coexistence/`、`extensions.md` → `/desktop/extensions/`（均为本同步新增页）；`../security-boundaries.md` → `/security-boundaries/`；`docs/mcp-install.md`（2 处）→ `/mcp-install/`；`docs/support-matrix.md` → `/support-matrix/`；#1415/#1416 维持上游 GitHub issue/PR 绝对链接；#1273、#1166、#721 及 RFC #878 上游即纯文本保持原样；developers.openai.com 为外链保持原样。
粗体引导句按 CJK 粗体闭合红线改写：`**"Most desktop chat apps expose no hook/event surface"** is now false …` → `**「多数桌面聊天应用不暴露任何钩子/事件面」对*编码类*桌面面而言已不再成立**：…`（谓语并入粗体、冒号移出）；`**"Claude Desktop .mcpb bundle"** as the Phase-1 one-click route:` → `**Claude Desktop 的 `.mcpb` 包**作为 Phase 1 的一键路线：…`（闭合 ** 前的全角引号/括注移出粗体，经 remark 实测原形不渲染）；`**done**` → `**已完成**`（无全角标点紧贴粗体闭合）。
术语：交接（handoff）、接力棒（baton）、回合检查点（checkpoint）、暂存（spool）、游标（cursor）、整编（consolidation）、提示面（prompt surface）、包（bundle）、插件市场（marketplace）、对抗性边界测试；Phase 0–4、Tauri v2、egui、detect-before-spawn、`server_profiles`、`injectSteps` `systemMessage`/`ephemeralMessage`、`briefed/agy-start-<conversationId>`、`NO_TOOL_CALL`/`model_stop`、`fullyIdle`、`personal/desktop-chat`、`desktop/claude-scratch`、MEMORY_INSTRUCTIONS/SNIPPET_BODY、`~/.config/Claude/...` 路径、cc-socks IPC、Cowork、Flatpak 均不译。

## What the research changed vs the RFC | 这次调研相对 RFC 改变了什么 | 这次调研相对-rfc-改变了什么
## Phase 0 — docs + verify the free wins (ship anytime) | Phase 0——文档 + 核实零成本的收益（随时可发） | phase-0文档--核实零成本的收益随时可发
## Phase 1 — Antigravity IDE capture parity (smallest new-code step) | Phase 1——Antigravity IDE 捕获对齐（最小新代码步骤） | phase-1antigravity-ide-捕获对齐最小新代码步骤
## Phase 2 — scope & dedup polish for desktop-originated sessions | Phase 2——桌面来源会话的作用域与去重打磨 | phase-2桌面来源会话的作用域与去重打磨
## Phase 3 — explicit capture for hookless surfaces (RFC Phase 1, adjusted) | Phase 3——无钩子表面的显式捕获（RFC Phase 1，调整后） | phase-3无钩子表面的显式捕获rfc-phase-1调整后
## Phase 4 — the non-dev tray installer (RFC Phase 2, refined) | Phase 4——面向非开发者的托盘安装器（RFC Phase 2，细化） | phase-4面向非开发者的托盘安装器rfc-phase-2细化
## Explicitly deferred / rejected | 明确推迟/否决的事项 | 明确推迟否决的事项
## Open questions (research-level, blocking nothing) | 开放问题（调研层面，不阻塞任何事） | 开放问题调研层面不阻塞任何事
