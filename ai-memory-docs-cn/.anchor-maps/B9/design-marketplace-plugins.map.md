# B9 锚点映射——design-marketplace-plugins.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按页实测）。
上游 docs/design-marketplace-plugins.md（1088 行英文，段落硬换行）为新增页：H1 `Design proposal: ai-memory as marketplace plugins (#1166)` 落进 frontmatter title「ai-memory 作为市场插件（#1166）」，H1 不在正文重复。结构 = 页首状态粗体段 1 段 + 28 个标题（上游 `---` 分节横线按现网口径省略），全部逐段完整翻译，无跳段、无删行；12 行 × 8 列逐应用能力表、5 行配置面表、10 行测试映射表、6 行分阶段计划表与 2 段 JSON/3 段 JSON 清单代码块、原型启动器 shell 代码块、CI bash 代码块原样保留（代码与取值列不译，表头与说明列翻译）。
本页自锚链接 3 处：`[Implementation notes](#implementation-notes-30)` → `#实现注记30`、`[Sources](#sources)` → `#来源`、`[Tests](#tests)` → `#测试`。站内出链 2 处：`desktop/verification-2026-10.md` → `/desktop/verification-2026-10/`、`desktop/extensions.md` → `/desktop/extensions/`（desktop 子页 slug，已落地）；`[`docs/desktop/`](desktop/)` 为目录目标（清单外）→ 上游 GitHub blob 绝对链接 `https://github.com/akitaonrails/ai-memory/blob/main/docs/desktop/`。
术语：市场插件（marketplace plugin）、插件市场（marketplace）、启动器（launcher）、智能体外壳（harness）、捕获策略（capture policy）、允许清单（allowlist）、暂存（spool）、排放（drain）、去重（de-duplication）、前门（front door）、托管技能（managed skills）、路由技能（routing skills）、fail open（不译）、沙箱、版本偏差（version skew）、自动接线（auto-wire）、交接（handoff）、净化（sanitized）、转录、夹具（fixture）、金样文件（golden-file）、漂移（drift）、探针（spike）、面包屑；Claude Code/Cowork/Chat 标签页、Codex、Cursor、Gemini CLI、Antigravity CLI、Copilot CLI、Factory Droid、OpenCode、Kimi Code、Zed、Git Bash、PowerShell、Bun、npm、shellcheck、Homebrew、AUR、RPM、Docker、AGPL 等产品名不译；`hooks/hooks.json`/`.mcp.json`/`mcp.json`/`plugin.json`/`marketplace.json`/`.claude-plugin/`/`.agents/plugins/`/`.cursor-plugin/`/`.factory-plugin/`/`.codex-plugin/`/`gemini-extension.json`/`mcp_config.json` 等路径与清单键、`SessionStart`/`UserPromptSubmit`/`PreToolUse`/`PostToolUse`/`PreCompact`/`Stop`/`SessionEnd`/`SubagentStart`/`SubagentStop`/`PostToolUseFailure` 事件名、`CLAUDE_PLUGIN_ROOT`/`${PLUGIN_ROOT}`/`${CURSOR_PLUGIN_ROOT}`/`${user_config.*}`/`CLAUDE_PLUGIN_OPTION_<KEY>`/`CLAUDE_CODE_SESSION_ID`/`AI_MEMORY_HOOK_ORIGIN`/`AI_MEMORY_HOOK_URL`/`CLAUDE_CONFIG_DIR`/`CODEX_HOME` 等变量、`install-hooks`/`install-mcp`/`install-skills`/`setup`/`doctor`/`upgrade`/`uninstall`/`render-plugins`/`hook`/`mcp-bridge` 等命令、#1166/#721/#661/#668 等编号均不译。

## Summary | 摘要 | 摘要
## How this was checked | 本设计如何核查 | 本设计如何核查
## Per-app capability table | 逐应用能力表 | 逐应用能力表
## Design | 设计 | 设计
### 1. What the plugin is, and what it is not | 1. 插件是什么、不是什么 | 1-插件是什么不是什么
### 2. The launcher | 2. 启动器 | 2-启动器
### 3. Changes to the binary (small, all in existing modules) | 3. 二进制的改动（小改动，全部在既有模块内） | 3-二进制的改动小改动全部在既有模块内
### 4. Configuration surface | 4. 配置面 | 4-配置面
### 5. Trust and security | 5. 信任与安全 | 5-信任与安全
### 6. Other harnesses reading our Claude files | 6. 读取我们 Claude 文件的其他外壳 | 6-读取我们-claude-文件的其他外壳
## Repository layout | 仓库布局 | 仓库布局
## Manifests | 清单（manifests） | 清单manifests
### Phase 1: Claude Code | Phase 1：Claude Code | phase-1claude-code
### Phase 2: Codex | Phase 2：Codex | phase-2codex
### Phase 3: Cursor | Phase 3：Cursor | phase-3cursor
### Later: Antigravity, Gemini CLI, Copilot CLI, Droid | 后续：Antigravity、Gemini CLI、Copilot CLI、Droid | 后续antigravitygemini-clicopilot-clidroid
## Automation | 自动化 | 自动化
### On pull requests (`.github/workflows/plugins.yml`, path-filtered) | 在拉取请求上（`.github/workflows/plugins.yml`，按路径过滤） | 在拉取请求上githubworkflowspluginsyml按路径过滤
### On release | 发布时 | 发布时
## Tests | 测试 | 测试
## Phased plan for 3.0 | 3.0 的分阶段计划 | 30-的分阶段计划
## Open questions for the maintainer | 给维护者的开放问题 | 给维护者的开放问题
## Implementation notes (3.0) | 实现注记（3.0） | 实现注记30
## Still unverified, and how to check | 仍未验证的项目与核查方法 | 仍未验证的项目与核查方法
## What we borrowed and what we avoided | 借鉴了什么、避免了什么 | 借鉴了什么避免了什么
## Appendix: the prototype launcher | 附录：原型启动器 | 附录原型启动器
## Sources | 来源 | 来源
