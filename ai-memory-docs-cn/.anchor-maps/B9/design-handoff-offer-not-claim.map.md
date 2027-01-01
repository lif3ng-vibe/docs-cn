# B9 锚点映射——design-handoff-offer-not-claim.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按成品页实测提取，标题内行内代码反引号被去除）。
上游 docs/design-handoff-offer-not-claim.md（256 行英文，段落硬换行）为新增页：H1 `Design proposal: offer, don't claim, at session start (#959)` 落进 frontmatter title「设计提案：会话启动时提供而不认领（#959）」，H1 不在正文重复。结构 = 页首状态粗体长段 1 段 + 4 个 ## 顶层节（问题 1 段 + 3 项列表 + 实测段；基线 6 项长列表；非目标 4 项；验证计划 5 项）+ 提出的模型节（1 段引导 + 3 个 ###：选项 1 含 1 段引导 + 1 个 `[handoff]` toml 代码块 + 5 段 + 1 个通知 text 代码块；选项 2 含 1 段引导 + 4 项列表 + 1 段；选项 3 含 4 项列表）+ 供评审的开放问题 5 项编号，全部逐段完整翻译，无跳段、无删行；上游无 `---` 分节横线、无 mermaid 图。
代码块 2 处原样保留不译：`[handoff] claim_on_session_start = true   # default: unchanged behavior`（toml，TOML 示例不译）与 `📬 ai-memory: a pending handoff ...`（text，服务器渲染的通知模板原文）。
本页自锚链接 0 处（「见开放问题」「见上方过期一节」为行文指称）。站内出链 0 处：上游无 markdown 站内链接；`crates/...` 源码路径、`reader.rs`、`router.rs`、`ops.rs`、`install_hooks.rs` 等均为行内代码，按现网 design 系口径不做链接。
术语：提供而不认领（offer, don't claim）、提供模式（offer mode）、认领（claim）／认领一次（claim-once）、交接（handoff）／接力棒（baton）、收件箱通知（inbox notice）、准入链（admission chain）、owner 过滤、手工交接（manual handoff）、自动交接、逐执行退出（per-execution opt-out）、选择启用／退出（opt-in/opt-out）、托管运行（managed run）／连续性数据包（continuity packet）、台账（ledger）、简报（brief）、前门（front door）、夹具（fixture）、测量框架（harness）、外壳（harness）、正交过滤器、短路（short-circuit）、落穿（fall-through）、定向（targeting）、竞速（race）；`fetch_and_accept_handoff_at`/`latest_open_handoff`/`OwnerFilter::User`/`Unattributed`/`is_handoff_candidate`/`prefer_handoff`/`HandoffOrigin::is_manual`/`memory_handoff_begin`/`memory_handoff_accept`/`memory_handoff_cancel`/`memory_message_pop`/`startup_handoff`/`LIVE_BATON_QUIET_PERIOD`/`expire_same_cwd_auto_handoffs`/`row_to_agent_message`/`HandoffBeginArgs`/`to_agent`/`render_inbox_notice`/`render_handoff_notice`/`inbox_notice_is_count_only_and_empty_at_zero`/`AutoImproveSettings`/`capture_policy`/`--no-autowire`/`AI_MEMORY_RUN_AUTOWIRE`/`AI_MEMORY_HANDOFF=off`/`--no-handoff`/`install-hooks --apply`/`--capture-assistant`/`experimental.chat.system.transform`/`fetchHandoff`/`[handoff] claim_on_session_start`/`state='open'`/`expired`/`cancelled: false, state: accepted`/`managed_md`/`handoff_id`/`from_agent`/`None`/`Some(x)`/`hooks/<agent>/session-start.sh`/`.ps1`/`opencode run`/`ai-memory run` 等符号、配置键与命令不译；#959/#1032/#16、V64、2.4.1、`433a19f3`、`release/2.6`、2026-10-01/2026-10-02、13:53:04Z/14:17:07Z、10 minutes（10 分钟）、v1、TUI、POSIX、PowerShell、MCP、webhook、CHANGELOG/changelog 不译；not being pursued 译「不再推进」。
粗体闭合红线核对：状态段「**状态：已接受的设计（维护者评审已并入，2026-10-01）。选项 1（提供模式）已在 `release/2.6` 实现并解决 #959。选项 2 与 3 不再 pursue**（2026-10-02 定）：」闭合 ** 前为汉字、后接全角括号（合法）；基线列表引导粗体（「**认领点**：」「**选择**：」「**过期**：」「**`to_agent`**：」「**逐执行退出**：」）闭合后接全角冒号（标点，合法）；收件箱通知引文粗体「**「这里只携带一个静态整数计数——……注入启动上下文。」**」整句在粗体内、闭合后接空格再接正文（合法）；「**开关放在哪里。** 初始实现……」「**托管运行台账。** 今天……」闭合后接半角空格再接正文（合法）；开放问题列表粗体（「**通知带摘要摘录还是只带元数据？**」「**退出与 `claim_on_session_start = false` 的相互作用**：」等）闭合后接空格或全角冒号（合法）；无 `**……。**后文` 违规。

## Problem | 问题 | 问题
## Baseline before implementation | 实现之前的基线 | 实现之前的基线
## Proposed model | 提出的模型 | 提出的模型
### 1. Offer, don't claim (config-gated, default unchanged) | 1. 提供而不认领（配置门控，默认不变） | 1-提供而不认领配置门控默认不变
### 2. Per-execution opt-out (additive, no schema change) | 2. 逐执行退出（增量添加，无 schema 变更） | 2-逐执行退出增量添加无-schema-变更
### 3. Make `to_agent` load-bearing | 3. 让 `to_agent` 承重 | 3-让-to_agent-承重
## Open questions for review | 供评审的开放问题 | 供评审的开放问题
## Non-goals (v1) | 非目标（v1） | 非目标v1
## Verification plan (when approved) | 验证计划（批准之后） | 验证计划批准之后
