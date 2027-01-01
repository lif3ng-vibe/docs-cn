# B9 锚点映射——design-opencode-v2-profile-capture.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按成品页实测提取，标题内行内代码反引号被去除）。
上游 docs/design-opencode-v2-profile-capture.md（268 行英文，段落硬换行）为新增页：H1 `OpenCode V2 capture for server-profile repositories (#2122)` 落进 frontmatter title「OpenCode V2 对服务器 profile 仓库的捕获（#2122）」，H1 不在正文重复。结构 = 4 个 ## 顶层节（问题 4 段；目标 3 段；现有架构 1 句 + 7 项列表；安全边界 1 段 + 3 项列表 + 1 段）+ 设计节（1 段引导 + 7 个 ###：一句话 1 段、TS 无凭据 1 段、守卫 3 段、烘焙 1 段、事件路由 1 段 + 1 个伪代码 text 代码块（原样保留，块内注释不译）+ 3 段、交接 2 段、会话生命周期 1 段）+ 阶段 5 项编号 + 验收测试 5 项列表 + 开放问题 2 项编号，全部逐段完整翻译，无跳段、无删行；上游无 `---` 分节横线、无 mermaid 图。
本页自锚链接 0 处。站内出链 0 处：`docs/marker-file.md`、`docs/install.md`、security-boundaries 第 11d 行为上游行内代码/指名（security-boundaries 站内有 slug，但此处为「第 11d 行」的表格行指名，沿用现网 design-file-path-index.md 对 `docs/security-boundaries.md` 第 N 行的行内代码口径，不作链接）；`hooks/_lib.sh`、`docs/design-windows-ci.md`（见现网 security-boundaries 11c 行引用）等均为行内代码。
术语：服务器 profile／server-profile 路由（沿用现网 security-boundaries 11d 行、marker-file.md 口径，profile 不译）、前门（front door）、捕获前奏（capture prelude）、孵化（spawn）、烘焙（baked）、丢弃（drop）、失败即拒绝（fail-closed）、守卫（guard）、交接（handoff）、认领一次（claim-once）、暂存（spool）/排放（drain）、选择启用（opt-in）、智能体外壳（harness）、对照（control）、对抗性测试（adversarial test）、垂直切片（vertical slice）、标记树（marker tree）、符号链接（symlink）、会话移动（session move）、改基（rebase）；`ai_memory_server_routed`/`Test-AiMemoryServerRouted`/`ts_capture_policy_v1`/`captureServerRouted`/`disposition: "drop"`/`serverRoutedProfile`/`CAPTURE_POLICY_V1`/`applyMarkerParams`/`capturePolicy`/`enqueueHook`/`postHook`/`fetchHandoff`/`spawnNativeHook`/`postStop`/`build_opencode2_plugin`/`OPENCODE2_BINDING`/`NATIVE_HOOK`/`capture_assistant`/`resolve_hook_route`/`server_profiles::route_for_cwd`/`HookRoute::Profile`/`InstallDefault`/`Rejected`/`ProfileName`/`hook_spool.rs`/`routed_to`/`ProfileTokens`/`AgentKind::OpenCode`/`tool_payload_fields`/`callID`/`AI_MEMORY_AUTH_TOKEN`/`windowsHide`/`unload`/`--expected-profile`/`--capture-assistant`/`--capture-mode`/`--project-strategy`/`--server-url`/`auth-tokens/<name>`/`owned-externally`/`metadata-only→drop`/`server =`/`server-routed-*`/`private/**`/`session.created`/`startSession`/`session.deleted`/`endSession`/`session.moved`/`session.compaction.*`/`event.system`/`*_session_start_prints_handoff*` 等符号、旗标与事件名不译；#2122/#992/#2016、`release/3.5`、11d、pt-BR、V1/V2、Node、PowerShell、OpenCode/Codex/Claude Code 不译；5 s（5 秒）、exit 0（退出码 0）为语义翻译。
粗体闭合红线核对：无页首状态粗体段（上游 H1 后直接进 ## 问题）；正文粗体均为行内强调且闭合 ** 后接空格或标点：「**V1 与 V2 两者**。」（句号在闭合 ** 之后，合法）、「**V2 插件生成。** `build_opencode2_plugin`…」「**共享的 `postHook`。** …」等列表引导粗体闭合后接半角空格（合法）、「**丢弃**（今天的安全行为）」闭合后接全角括号（标点，合法）、「**security-boundaries 第 11d 行**（…）」闭合后接全角括号（合法）、「跨项目读取**与**写入都被拒绝」闭合前后均为汉字（合法）、「**原生 `--expected-profile`。** …」「**`capturePolicy` 报告被路由的 profile 名。** …」等阶段编号粗体闭合后接空格（合法）；「**范围（已解决）。** …」闭合后空格（合法）；无 `**……。**后文` 违规。

## Problem | 问题 | 问题
## Goal | 目标 | 目标
## Current architecture (grounding) | 现有架构（对照代码核实） | 现有架构对照代码核实
## Design | 设计 | 设计
### One sentence | 一句话 | 一句话
### Why the TS side stays credential-free | 为什么 TS 侧保持无凭据 | 为什么-ts-侧保持无凭据
### The fail-closed guard: `--expected-profile <name>` | 失败即拒绝的守卫：`--expected-profile <name>` | 失败即拒绝的守卫--expected-profile-name
### Baking `NATIVE_HOOK` for V2 | 为 V2 烘焙 `NATIVE_HOOK` | 为-v2-烘焙-native_hook
### Event routing | 事件路由 | 事件路由
### Handoff | 交接 | 交接
### Session lifecycle | 会话生命周期 | 会话生命周期
## Security boundary | 安全边界 | 安全边界
## Phases (each a vertical slice with tests) | 阶段（每段都是带测试的垂直切片） | 阶段每段都是带测试的垂直切片
## Acceptance tests (issue's matrix, mapped) | 验收测试（issue 的矩阵，逐一映射） | 验收测试issue-的矩阵逐一映射
## Open questions for sign-off | 供签核的开放问题 | 供签核的开放问题
