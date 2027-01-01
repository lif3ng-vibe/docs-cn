---
title: "ai-memory 作为市场插件（#1166）"
description: "把 ai-memory 作为各编码应用的插件发布：插件保持薄，只带清单、路由技能、一个 `ai-memory mcp-bridge` 的 MCP 入口与一个把每个生命周期事件交给已安装二进制原生 `ai-memory hook` 的小型 POSIX 启动器；插件市场就在本仓库。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-marketplace-plugins.md"
---

**状态：3.0 已实现（Claude Code 与 Codex 插件），2026-10-13。Cursor、Cowork 捕获、Antigravity 与 Gemini 仍是后续工作**。下文各节保留调研与推理；已发布代码与原提案不同的地方，正文会说明，且[实现注记](#实现注记30)列出每一处变化。`plugins/` 下生成的文件与渲染器（`crates/ai-memory-cli/src/commands/render_plugins.rs`）比这里列出的清单更有权威性。
本设计建立在 RFC #1166、其反馈评论，以及 [`docs/desktop/`](https://github.com/akitaonrails/ai-memory/blob/main/docs/desktop/) 笔记（尤其 [`verification-2026-10.md`](/desktop/verification-2026-10/) 与 [`extensions.md`](/desktop/extensions/)）之上。

## 摘要

把 ai-memory 作为插件装进每个编码应用的插件系统，从 Claude Code 开始。插件保持薄。它装着清单、路由技能、一个运行 `ai-memory mcp-bridge` 的 MCP 入口，以及一个小型 POSIX 启动器，把每个生命周期事件交给已安装二进制的原生 `ai-memory hook` 命令。服务器与二进制仍单独安装。插件绝不经 curl 脚本包捕获，所以捕获策略（`ignore_paths`、允许清单模式、服务器 profile）保持在客户端强制执行，与今天 `install-hooks` 的做法完全一致。二进制缺失时，插件什么都不捕获，在会话启动打印一行指引，并以 0 退出。

插件市场就在本仓库。目录文件放在仓库根，并把每个插件钉到发布标签上，所以 `/plugin marketplace add akitaonrails/ai-memory` 只会安装已发布的插件内容。

推荐的 3.0 范围：Claude Code 插件（CLI 与桌面端 Code 标签页）、它的插件市场、CI 校验、一个沙箱化端到端测试，以及 `setup`/`doctor`/`upgrade` 的集成。Codex 在下述信任问题干净解决的话于 3.0 跟进。Cursor、Cowork 捕获、Antigravity 与 Gemini 更晚。

## 本设计如何核查

两类证据，正文会说明每条主张由哪一类支撑：

- **文档**。2026-10-13 抓取的官方文档。URL 列在[来源](#来源)。
- **本机运行**。2026-10-13 用 Claude Code 2.1.296、Codex CLI 0.162.1、Gemini CLI 0.63.0 与 `cursor-agent` 2026.10.01 做的实验，各自在一个临时配置目录里（`CLAUDE_CONFIG_DIR`、`CODEX_HOME`）。操作者自己的智能体配置未被触碰。一个带本文清单的原型 Claude 插件通过了校验、装进沙箱，并用 `claude -p` 驱动。

本机运行显示：

1. `claude plugin validate --strict <dir>` 检查的不止 JSON 语法。它对未知钩子事件（`hooks.PostToolUze: unknown hook event; entry ignored at runtime`）、未知清单键、以及没有 `description` 的插件市场都会失败。退出码可在 CI 里用。
2. 沙箱化安装可离线工作：`claude plugin marketplace add <path>`、`claude plugin install ai-memory@ai-memory`、`claude plugin details`。
3. **插件钩子在 `claude -p` 里无需登录即触发**。没有凭据时，`claude -p "say ok"` 打印 `Not logged in`，但仍运行了插件的 `SessionStart`、`UserPromptSubmit` 与 `SessionEnd` 钩子。经原型启动器与 2.6.6 原生二进制，三个事件都落进一个临时暂存（spool）（`SessionStart` 38-63 ms 含一次失败的交接抓取，`UserPromptSubmit` 8-12 ms）。最后一次运行用的正是本文的 Claude 清单，以 `--plugin-dir` 加载。因此 CI 可以在没有 API key 的情况下测试真实的钩子接线。工具事件需要一次模型回合，无法这样驱动。
4. **shell 形式钩子拒绝 `${user_config.*}`**。Claude Code 以「references ${user_config.*} in a shell-form command. … Use exec form instead … or read $CLAUDE_PLUGIN_OPTION_<KEY> from the hook's environment.」为由拒绝该钩子。
5. **选项默认值不在钩子里生效**。一个选项未设置时，引用它的 exec 形式钩子失败（"Plugin option "server_url" isn't set"），且钩子环境里没有 `CLAUDE_PLUGIN_OPTION_SERVER_URL`。同一个未设选项在 MCP 服务器的 `args` 里*却*被默认值替换了。因此钩子绝不能依赖选项已设置；启动器提供自己的默认值。
6. 用户一旦设置选项，`CLAUDE_PLUGIN_OPTION_<KEY>` 就会导出给钩子进程（shell 与 exec 形式）。它不会导出给 MCP 服务器。
7. 插件的 stdio MCP 服务器收到 `CLAUDE_CODE_SESSION_ID`，所以会话感知的 `ai-memory mcp-bridge` 原样工作。服务器名为 `plugin:ai-memory:ai-memory`，其工具是 `mcp__plugin_ai-memory_ai-memory__<tool>`。代码库没有任何地方匹配 `mcp__ai-memory__` 前缀，所以改名无害。
8. 二进制缺失的 exec 形式钩子在每个事件上以非阻塞的 "Executable not found in $PATH" 错误失败。
9. **Docker 宿主包装器在容器里跑 `ai-memory hook`**。`bin/ai-memory` 把 `mcp-bridge`、`install-hooks` 与少数其他命令转给原生宿主客户端，但不转 `hook`。一个在 `PATH` 上找到包装器的启动器每个事件多花约 280 ms（一次 `docker run`），且容器里的 `127.0.0.1` 是容器自己。原生客户端每个事件约 5 ms。包装器必须先把 `hook` 路由到原生客户端，插件才能依赖 `PATH`（Phase 1 第 2 项）。
10. Codex 0.162.1 从本地 `.agents/plugins/marketplace.json` 接受了可移植布局的插件（根 `plugin.json`、`mcp.json`、`hooks/hooks.json`）：在临时 `CODEX_HOME` 里 `codex plugin marketplace add` 与 `codex plugin add ai-memory@ai-memory` 都成功。**Phase 0 已更正**：安装成功不等于加载成功。用 Agent Plugins 的根 `plugin.json`（设了 `$schema`），经 `codex app-server` 的 `plugin/read` 报告了技能与 MCP 服务器，但**没有钩子**——无论钩子是默认发现，还是用 `hooks` 或 `extensions."com.openai".hooks` 命名。用 Codex 自己的 `.codex-plugin/plugin.json`，全部七个钩子、七个技能，以及（清单写上 `"mcpServers": "./mcp.json"` 之后的）MCP 服务器都加载了。已发布的 Codex 插件用的就是那个布局。

Phase 0 运行（2026-10-13，Claude Code 2.1.296 与 Codex 0.162.1，临时 `HOME`/`CLAUDE_CONFIG_DIR`/`CODEX_HOME`，操作者配置未动）：

11. **Claude 选项存储**。`claude plugin install` 把插件记进 `<config dir>/plugins/installed_plugins.json`（`version: 2`，`plugins."ai-memory@ai-memory"[]` 带 `scope`、`installPath`、`version`），并在用户 `settings.json` 的 `enabledPlugins` 里启用它。`claude plugin configure --values-stdin` 把选项值存在同一文件的 `pluginConfigs."ai-memory@ai-memory".options` 下，空字符串清除一个选项。
12. **默认值为 `""` 的选项在 MCP `args` 里替换为空参数**（`mcp-bridge --server-url ""`），而钩子环境仍没有 `CLAUDE_PLUGIN_OPTION_SERVER_URL`。钩子拿到 `CLAUDE_PROJECT_DIR`。
13. **Codex 信任在升级后幸存**。Codex 以 `ai-memory@ai-memory:hooks/hooks.json:<event>:<group>:<handler>` 作为插件钩子信任键，并在 `${PLUGIN_ROOT}` 展开*之前*对命令做哈希：同一插件装进两个不同路径的 `CODEX_HOME` 报告了相同的 `currentHash`；一个已信任的钩子在版本提升加重装后仍是 `trusted`，本地插件市场与移动过 `ref` 的 `git-subdir` 来源都是如此。Codex 冒烟测试还会重装进新的 `cache/ai-memory/ai-memory/<version>` 目录，每个钩子保持受信。编辑 `scripts/ai-memory-hook` 本身不改变哈希。
14. **Codex 插件钩子无凭据即触发**。一旦受信，经 `codex app-server` 的 `thread/start` 加 `turn/start` 跑了插件的 `SessionStart` 与 `UserPromptSubmit` 钩子，经启动器进入真实二进制，后者以智能体 `codex` 把两者暂存进夹具标记的作用域。模型提供方指向一个关闭的环回端口，没有请求离开本机。钩子文件里的 `commandWindows` 被接受（无 `hooks/list` 错误）；它没有运行过。

## 逐应用能力表

2026-10-13 抓取文档，另有标注除外。「本机」指在上面这些运行里核实过。

| 应用 | 插件内的钩子 | 插件内的 MCP | 技能 | 配置与机密 | 更新 | 分发 | 评审 / 提交 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Claude Code**（CLI、桌面端 Code 标签页） | 有，`hooks/hooks.json`；与用户/项目钩子合并；没有逐钩子批准提示（只有安装警告与 workspace 信任规则） | 有，`.mcp.json` 或 `mcpServers`；stdio/http/sse/ws | 有，`skills/`（以 `/ai-memory:<skill>` 加命名空间） | `userConfig`；`sensitive: true` 进 OS 凭据存储；MCP 配置与 exec 形式钩子参数里的 `${user_config.KEY}`；钩子环境里的 `CLAUDE_PLUGIN_OPTION_<KEY>`（本机核实：仅已设置时存在） | `version` 钉住用户；第三方插件市场的后台自动更新默认**关**；`claude plugin update` | 自有插件市场（`/plugin marketplace add owner/repo`）、目录门户（`<name>@synced`）、社区插件市场 | 目录门户需要付费计划、README、许可证、文件里无机密；`claude-plugins-official` 不接受门户提交 |
| **Claude Cowork** | 有（会加载） | 仅本地 stdio，「当 Cowork 会话跑在你的电脑上时」；远程以连接器（connector）列出 | 有 | MCP 里的 `${user_config.*}`：「引用的选项没有默认值时被忽略；Cowork 不提示」 | 随账号同步 | Customize > Plugins、zip 上传 | 同上；顶层 `bin/` 让插件不可安装 |
| **Claude Chat 标签页** | 被忽略 | 仅远程 | 有 | 带 `${user_config.*}` 的远程 URL 被忽略 | 随账号同步 | Customize > Plugins | 同上 |
| **Codex**（CLI + 桌面端） | 有，`hooks/hooks.json` 或 `extensions."com.openai".hooks`；逐钩子哈希信任：「安装或启用插件不会自动信任其钩子」 | 有，可移植的 `mcp.json`（必填 `type`）或旧式 `.mcp.json` | 有 | 仅 MCP 认证类型；没有文档化的逐插件用户设置 | `codex plugin marketplace upgrade`；没有文档化的自动更新 | 仓库内或 `~/.agents/plugins/` 的 `.agents/plugins/marketplace.json`；旧式 `.claude-plugin/marketplace.json` | 公共目录：「含生命周期钩子的插件不合格」；MCP 必须是公网 HTTPS |
| **Cursor** | 仅 Cursor Plugin 格式（`.cursor-plugin/plugin.json` + `hooks/hooks.json`）；Agent Plugin（根 `plugin.json`）只带技能与 MCP | 有，`mcp.json`；在 MCP 字段里展开 `${CURSOR_PLUGIN_ROOT}` 与 `${CLAUDE_PLUGIN_ROOT}`（不是 `${PLUGIN_ROOT}`） | 有 | `variables` schema，值在仪表盘里填，在 `mcp.json` 里作 `${VAR}` 使用 | GitHub 导入自动刷新（≤10 分钟）或手动 Refresh | cursor.com/marketplace、团队插件市场、仓库根的 `.cursor-plugin/marketplace.json` | 「每个插件上架前都经人工评审」；没有文档化的插件钩子批准环节 |
| **Gemini CLI** | 有，扩展里的 `hooks/hooks.json`（超时以 ms 计） | 有，`gemini-extension.json` 的 `mcpServers` | 有 | 带 `envVar` 的 `settings[]`；`sensitive: true` 用系统钥匙串 | Git HEAD 或发布标签；`gemini extensions update` | `gemini extensions install <git url>`；gallery 爬取带 topic `gemini-cli-extension` 与根清单的仓库 | 自动校验。注意：对未付费与 Google One 用户，「Gemini CLI 已于 2026 年 6 月 18 日被 Antigravity CLI 取代」 |
| **Antigravity** | 有，根 `hooks.json`，仅对 CLI 有文档；没有 SessionEnd 或提示词事件 | 有，`mcp_config.json`（`serverUrl`，不是 `url`） | 有 | 未文档化 | 「自动更新」（2.0） | `agy plugin install <name>@antigravity-plugins-official`、GitHub URL、本地目录 | 未文档化；没有文档化的插件根变量 |
| **Copilot CLI** | 有 | 有 | 有 | 未文档化 | `copilot plugin update` | 插件市场仓库；也会把 `.claude-plugin/plugin.json` 与 `.claude-plugin/marketplace.json` 读作回退 | 未文档化 |
| **Factory Droid** | 有，Claude 式 `hooks/hooks.json`，`${DROID_PLUGIN_ROOT}` 或 `${CLAUDE_PLUGIN_ROOT}` | 有，`mcp.json`（无机密） | 有 | 未文档化 | `droid plugin marketplace update` | 读 `.factory-plugin/marketplace.json`，回退 `.claude-plugin/marketplace.json` | 未文档化 |
| **OpenCode** | 代码级插件（JS/TS 事件），不是钩子文件 | 来自配置，不是插件 | — | 配置 | 启动时经 Bun 的 npm | npm 或本地 | 无。ai-memory 已生成这个插件（`install-hooks --agent opencode`） |
| **Kimi Code** | 无（插件是工具包） | 无 | — | `config_file`/`inject` | 重装 | 本地、zip、git | 无 |
| **Zed** | 无 | MCP 扩展，「我们计划废弃 MCP 服务器扩展，改用官方 MCP 注册表」 | — | — | 注册表 | 扩展注册表 | 注册表 PR |

对 RFC #1166 表格的更正：

- **Codex**。带钩子的插件进不了公共目录，所以捕获型 Codex 插件经我们自己的插件市场文件发布。装上之后每个钩子仍不受信，直到用户在 `/hooks` 里批准。
- **Cursor**。钩子要求 `.cursor-plugin/` 格式。Agent Plugin 或 `cursor://` MCP 深链不加钩子，因此不触发 #721 去重。
- **Antigravity** 可以捆绑 MCP（`mcp_config.json`）。
- **Gemini CLI** 对大多数免费用户已被 Antigravity CLI 取代，所以排序靠后。
- **Claude**。anthropic-official 上架实际上够不着。除了没有提交通道，其评审提示词（`anthropics/claude-plugins-official/.github/policy/prompt.md`，2026-10-13 读取）会让任何 `UserPromptSubmit`、`PreToolUse` 或 `PostToolUse` 钩子「runs without a project-relevance gate」的插件不过审。捕获钩子按设计就是无门的。自托管插件市场才是通道；目录门户可选（见开放问题）。
## 设计

### 1. 插件是什么、不是什么

- **清单、技能、一个启动器脚本**。没有 Node 或 Python，没有编译产物，没有首次运行下载。这保住了「核心只用 Rust」的规则，过了 Claude 目录清单里「binary that isn't an image or font」的卡点，并避开让其他记忆插件变脆弱的模式（claude-mem 的 Bun bootstrap、cognee 的 120 秒阻塞 venv 安装、hindsight 未钉版本的 `uvx …@latest`）。
- **没有顶层 `bin/`**。Claude 拒绝在 Chat 与 Cowork 里安装这样的插件。启动器住在 `scripts/`。
- **二进制单独装一次**（install.sh、Homebrew、AUR、RPM、Docker 包装器、macOS 应用）。插件假定它存在，缺失时直说。
- **原生钩子是唯一捕获路径**。插件绝不发布也不调用 `hooks/<agent>/*.sh`。那些脚本用 curl POST，处在捕获策略 v1 之外（`security-boundaries.md` 第 11h 行）。如果插件在二进制缺失时回退到它们，`ignore_paths` 与允许清单模式就会被提供却不被强制执行。没有二进制，插件什么都不捕获。

### 2. 启动器

一个 POSIX `sh` 脚本 `scripts/ai-memory-hook`，所有插件共用，以 `ai-memory-hook <agent> <event>` 调用。它：

1. 选服务器 URL：插件选项（Claude 上的 `CLAUDE_PLUGIN_OPTION_SERVER_URL`）已设置则用之，否则空值，二进制把空值读作「用我配置里的 `server_url`」（第 3 节）。它不能依赖 `userConfig` 默认值，钩子收不到（本机发现 5）。*与提案不同地发布*：提案会回退到 `AI_MEMORY_HOOK_URL` 再回退到环回；那会把配置里写了远程服务器的用户送到 `127.0.0.1`，除非他们还设置了插件选项；
2. 找二进制：设了 `ai_memory_bin` 选项则用之，否则 `command -v ai-memory`，否则找 GUI 拉起的应用可能不在 `PATH` 上的安装位置（`$HOME/.local/bin`、`$HOME/.cargo/bin`、`/opt/homebrew/bin`、`/usr/local/bin`、`/usr/bin`）；
3. 什么都找不到：读入并丢弃 stdin，在 `session-start` 打印 `{"systemMessage": "ai-memory: the ai-memory binary was not found, so this session is not captured. Install it and run ai-memory setup: <url>"}`，在其他每个事件上打印 `{}`，以 0 退出。这正是 Anthropic 自家 `claude-security` 插件对缺失 Python 的处理模式；
4. 否则运行 `exec "$bin" hook --event <event> --agent <agent> --server-url <url> [--data-dir <dir>]`，环境里带 `AI_MEMORY_HOOK_ORIGIN=<agent>-plugin`。子命令放最前，Docker 包装器才能拦截它。

原型在缺二进制路径上每次调用约 2 ms。脚本短到可以整篇读完，这一点很重要，因为插件钩子以用户的完整权限运行。

为什么是脚本而不是 exec 形式直连 `ai-memory`：

- 二进制缺失时，exec 形式会在每次工具调用上给出一个生硬的 "Executable not found" 错误（本机发现 8）；
- 它够不到 GUI 应用 `PATH` 之外的二进制；
- exec 形式配 `${user_config.server_url}` 在选项未设置时直接失败（发现 5）。

脚本的成本是 Windows。Claude Code 在 Windows 上经 Git Bash 跑 shell 形式钩子，装了 Git Bash 启动器就能用，没装就失败（Claude 随后回退到 PowerShell）。Codex 有逐钩子的 `commandWindows` 覆盖，可以直接调 `ai-memory.exe`。见开放问题 4。

### 3. 二进制的改动（小改动，全部在既有模块内）

- **`hook`：来源感知的去重**。Claude 把插件的钩子与一个相同的 settings 文件钩子分开运行（"A plugin's or skill's copy of the same handler stays separate"）。已经装好 `install-hooks` 的用户再加插件就会被捕获两次。当 `AI_MEMORY_HOOK_ORIGIN=claude-plugin`（经可注入的读取，不变量 1）且 Claude settings 文件已带 ai-memory 钩子（用户文件上的 `settings_file_carries_ai_memory_hooks`，尊重 `CLAUDE_CONFIG_DIR`；以及仓库的 `.claude/settings.local.json`）时，丢弃插件副本并打印 `{}`。这与 `is_redundant_cursor_copy`（#721）同型。settings 钩子赢，因为它们带插件没有的旗标（`--capture-assistant`、烘焙好的 `--project-strategy`）。用环境变量而不是旗标，可以让旧二进制配新插件继续工作；只是跳过去重。*已发布*为 `AI_MEMORY_HOOK_ORIGIN=<agent>-plugin`（`claude-code-plugin`、`codex-plugin`），逐事件检查：只有当某个 settings 文件为*该*事件带 ai-memory 钩子时才丢弃插件副本，所以接线较少事件的旧安装仍从插件拿到其余事件。检查的检出是 Claude 设置时的 `CLAUDE_PROJECT_DIR`，否则用 payload 的 `cwd`。Codex 插件事件绝不去重：Codex 无声跳过不受信的 settings 钩子，钩子时刻无法区分受信与被跳过，丢弃插件副本可能丢事件。`setup` 与 `doctor` 改为处理 Codex 的双重安装。同一来源检查还跳过**无目录会话**（决策 8）：没有 `cwd`，或 cwd 在 Claude 桌面端 `…/Claude/scratch-workspaces/…` 目录内，按词法匹配。
- **`hook` 与 `mcp-bridge`：空的 `--server-url` 表示未设**。这让 `.mcp.json` 传 `${user_config.server_url}`，而配置了 `server_url` 的用户保留自己的值。
- **Docker 包装器：把 `hook` 路由到原生宿主客户端**，就像它已经对 `mcp-bridge` 做的那样（本机发现 9）。没有这个，Docker 包装器用户的插件钩子会跑进容器，超预算且指向错误的环回。
- **`setup`、`install-hooks`、`install-skills`**：检测到已启用的 ai-memory Claude 插件（`installed_plugins.json` 加用户 settings 里的 `enabledPlugins`）时，停止写并行的 Claude settings 钩子、技能与 MCP 条目，并打印跳过了什么。*已发布*：`setup` 与 `ai-memory run` 的自动接线跳过插件已启用的智能体（Claude Code 或 Codex）。显式的 `install-hooks`、`install-mcp`、`install-skills` 被要求时仍然写；它们是覆盖手段，所以没有加 `--force` 旗标（`install-skills --force` 已有别的含义）。`setup` 没有 `--server-url`，也不需要：插件的 `server_url` 选项默认为空，钩子与 MCP 都跟随 ai-memory 配置里的服务器，什么都不用复制进 Claude 的插件选项。
- **`doctor`**：报告插件（版本、启用状态、选项）、与二进制的版本偏差（version skew）、重复接线（插件加 settings 钩子、插件技能加已安装技能），以及 `PATH` 上没有路由修复的 Docker 包装器。对 Codex，把 `codex_hook_trust.rs` 扩展到插件钩子。*已发布*：插件、版本、启用状态、偏差、settings 钩子、已安装技能、第二个 MCP 条目、`disableAllHooks`/`allowManagedHooksOnly`，以及 Codex 会跳过的 Codex 插件钩子（按 `pluginId` 匹配）。插件选项不报告，Docker 包装器也不报告：把 `hook` 路由到原生客户端的包装器修复单独落在 `main`，而包装器里跑的 `doctor` 在容器内执行，看不见宿主 `PATH`。
- **`upgrade`**：插件已安装时，在替换二进制之后运行 `claude plugin marketplace update ai-memory` 与 `claude plugin update ai-memory@ai-memory`，因为第三方插件市场的后台自动更新是关的。这让二进制与插件同步，而不要求用户选择启用自动更新。*已发布*，二进制已是最新时也运行。对 Codex，`upgrade` 打印 `codex plugin marketplace upgrade ai-memory` 与 `codex plugin add ai-memory@ai-memory` 而不代跑。包管理器安装的二进制（Homebrew、AUR、RPM）永远到不了这条路径，那些用户自己跑插件更新（`docs/install.md` 有说明）。
- **`uninstall`**：提供 `claude plugin uninstall ai-memory@ai-memory`。

这些都没有触碰 MCP 工具面，所以那次实现把当时的工具数保持在 23。

### 4. 配置面

零必填设置。默认值复现一次本地 `ai-memory setup` 安装。

| 旋钮 | Claude 插件 | 默认 | 备注 |
| --- | --- | --- | --- |
| 服务器 URL | `userConfig.server_url`（字符串） | 空（已发布；提案是 `http://127.0.0.1:49374`） | 启动器从 `CLAUDE_PLUGIN_OPTION_SERVER_URL` 读；MCP 拿 `${user_config.server_url}`。空表示 ai-memory 配置里的 `server_url`，钩子与 MCP 一致 |
| 二进制路径 | `userConfig.ai_memory_bin`（字符串） | `ai-memory` | 给不在 `PATH` 上的安装 |
| 数据目录 | `userConfig.data_dir`（字符串） | 空 | 仅非默认数据目录时 |
| token | **插件里没有** | — | 钩子读 `<data_dir>/auth-token`、OIDC 的 `auth.json` 或服务器 profile；`mcp-bridge` 用配置好的认证，然后同一个已存的钩子键，然后仅环回发现的 root 认证。发现的 root 键绝不离开环回。与 `setup`、`install-hooks --auth-token`、`auth login` 已写的同一批文件 |
| 项目覆盖、捕获模式、`ignore_paths`、简报、服务器路由 | `.ai-memory.toml` 标记文件、持久化的捕获模式、`servers.toml` profile | 与今天一致 | 原生钩子已强制执行所有这些。什么都不复制进插件设置 |

把 token 留在插件之外，钩子、MCP 与 CLI 共用一个凭据存储。它也避开 Anthropic 目录扫描会标记的模式：一条 Arroway 来源注释记录过一次早期构建因从环境读 token 被标记。`sensitive` token 选项是开放问题 6。

Cowork：MCP 条目里未设的选项只有在有默认值时才能在那里加载，而 Cowork 从不提示。上面每个选项都有默认值。

### 5. 信任与安全

- **Claude**。插件钩子没有逐钩子批准；安装插件就是信任决定，交互式会话里另加 workspace 信任。插件钩子在 Claude 沙箱之外以完整用户权限运行。README 与插件市场描述必须精确说明运行什么、发送什么：生命周期 payload，由服务器净化，只发往配置的 ai-memory 服务器；无遥测。`disableAllHooks` 也禁用插件钩子，`allowManagedHooksOnly` 会挡住它们，除非插件在托管设置里被强制启用。`doctor` 两者都报告。
- **Codex**。每个插件钩子在 `/hooks` 批准之前保持不受信，被改动的处理器会被无声跳过。安装文档必须写明这一点，`doctor` 必须检测不受信或被改动的插件钩子。钩子命令跨发布保持逐字节一致（它们引用 `${PLUGIN_ROOT}`，绝不引用带版本号的路径），信任才能跨升级幸存。Codex 在变量展开之前还是之后对处理器做哈希未经验证（开放问题 2）。
- **插件文件里无机密**。CI 在插件树里 grep bearer 形状的字符串，`claude plugin validate` 已会对看似凭据的头值与非环回 `http://` URL 警告。
- **捕获策略对齐**。每个事件都走原生钩子，它在暂存与网络之前执行捕获策略（第 11b、11g、11k 行）。启动器没有自己的捕获逻辑。

**第三个前门**。shell 钩子、原生客户端与生成的 TypeScript 集成是既有的三个放标记、作用域与捕获逻辑的地方，修复不得不三处都覆盖（#661、#668）。插件是第四个入口。它保持安全的条件是：不添加自己的逻辑，且下面每条保持为真，每条都有一个测试支撑（见[测试](#测试)）：

1. 带着命中 `ignore_paths` 的插件发起事件绝不到达暂存；
2. 允许清单捕获模式下，没有标记文件的仓库什么都不发；
3. 标记 `workspace`/`project` 与 `servers.toml` 路由对插件发起事件与对 settings 发起事件完全一样适用；
4. 同一事件的插件副本与 settings 副本只产出一条观察，被丢弃的是插件副本；
5. 没有二进制时，什么都不发往任何地方，智能体也不被阻塞。

实现为插件前门在 `docs/security-boundaries.md` 加一行，引用这些测试，同一改动内完成。

### 6. 读取我们 Claude 文件的其他外壳

Copilot CLI 把 `.claude-plugin/plugin.json` 与 `.claude-plugin/marketplace.json` 读作回退，Droid 回退到 `.claude-plugin/marketplace.json`。不存在 `.agents/plugins/marketplace.json` 时 Codex 也回退到它。把其中一个指向我们仓库的用户会装上 Claude 插件，并以服务器不预期的 payload 方言发送标着 `claude-code` 的事件。两道守卫：

- 启动器识别其他外壳的标记（`DROID_PLUGIN_ROOT`、Codex 的 `PLUGIN_ROOT`、Cursor 的 `CURSOR_VERSION`）。存在匹配的 ai-memory 智能体就把事件交给它，否则打印 `{}` 退出。*已发布*：`DROID_PLUGIN_ROOT` → `droid`；有 `PLUGIN_ROOT` 而无 `CLAUDE_PLUGIN_ROOT` → `codex`；两者皆无 → `{}`。Droid 发起的事件带 `AI_MEMORY_HOOK_ORIGIN=droid-plugin`，得到与 Claude Code 插件相同的无目录跳过与去重，对照的是 Droid 读钩子的那一个文件（`~/.factory/hooks.json`，否则 `~/.factory/settings.json` 的 `hooks` 键）。Cursor 不改道：Cursor 跑 Claude 钩子时事件已经以 `claude-code` 带 `cursor_version` 进入既有 #721 路径，而 Cursor 到底跑不跑*插件*钩子属于 Cursor 的未知项。*已发布*：Meta Muse Code 为它加载的 Claude 插件设置 `CLAUDE_PLUGIN_ROOT`，所以用 `MUSE_PLUGIN_ID` 加 `MUSE_SESSION_ID`（两者都在一次 Muse Code 1.4.7 插件钩子里见过）区分 → `muse`，带 `AI_MEMORY_HOOK_ORIGIN=muse-plugin`、无目录跳过、对照 `${XDG_CONFIG_HOME:-~/.config}/muse/settings.json` 的 `hooks` 键去重，并丢弃该插件的 subagent 事件。Muse Code 1.4.7 拒绝安装已发布的插件，因为它的 `.mcp.json` 用了 `${user_config.*}` 占位符，所以这条路径只用一个没有 `.mcp.json` 的副本演练过；
- 我们为支持的每个外壳发布原生目录，所以回退永远不会被用到。

服务器 `agent_from_payload` 的改名仍是最后一道防线。

## 仓库布局

建议：把插件与插件市场目录**放在本仓库**，目录条目钉到发布标签。

```
.claude-plugin/marketplace.json        Claude catalog (also read by Droid)
.agents/plugins/marketplace.json       Codex catalog
.cursor-plugin/marketplace.json        Cursor catalog (phase 3)
plugins/
  README.md                            what each plugin runs and sends
  claude-code/
    .claude-plugin/plugin.json
    hooks/hooks.json
    .mcp.json
    scripts/ai-memory-hook             generated copy of the shared launcher
    skills/<six routing skills>/SKILL.md
    skills/status/SKILL.md
    README.md  LICENSE
  codex/
    plugin.json  mcp.json  hooks/hooks.json  scripts/  skills/
  cursor/
    .cursor-plugin/plugin.json  mcp.json  hooks/hooks.json  scripts/  skills/
```

*已发布布局*：如上但无 `cursor/`，且 Codex 的清单是 `plugins/codex/.codex-plugin/plugin.json`（Phase 0 发现 10）。插件模板（启动器、README、`status` 技能）住在 `crates/ai-memory-cli/templates/plugin/`。

每个外壳有自己的目录：事件名、`--agent` 值与 MCP 旗标（除 Claude 外都用 `--no-session-id`）都不同，且 Claude 会剥掉它不认识的清单键、同时仍加载 `hooks/hooks.json`。这排除了在一个目录里共用钩子文件的可能（Arroway 与 claude-mem 出于同样原因保有分开命名的钩子文件）。技能是从同一来源生成的副本，不是符号链接；符号链接会破坏 zip 上传与 Windows 检出。

`plugins/` 下每个文件都由 Rust 代码从已经喂 `install-hooks` 与 `install-skills` 的那些来源**生成**：`render_shared.rs` 里的 `CLAUDE_CODE_EVENTS`、`CODEX_EVENTS`、`CURSOR_EVENTS`，以及 `ai-memory-core::routing_skills` 的 `MANAGED_SKILLS`。提交树与渲染器输出不一致时，一个 CLI 套件测试失败。这就是插件安装与 CLI 安装不漂移的方式——RFC 声明的目标。渲染器是一个隐藏的 `ai-memory render-plugins --out <dir>` 子命令，只有两个调用方：漂移测试与 `bin/release`。带环境开关的金样文件测试也可行；子命令手工跑更方便。

**为什么放在本仓库**：

- 插件文件与其依赖的 Rust 代码和测试在同一个 PR 里变更，受同样的 CI 与评审。
- Claude（带 `ref` 的 `git-subdir`）与 Codex（带 `ref` 或 `sha` 的 `git-subdir`）可以把每个目录条目钉到 `vX.Y.Z`。`main` 上未发布的改动到不了用户，`main` 上的目录始终指向最新发布。Cognee 的 Codex 目录已经以这种方式指回自己的仓库。
- `bin/release` 在发布 commit 里盖好每个版本与 `ref`，所以标签携带一个指向自己的目录。发布之后不推任何东西，也不需要跨仓库 token。
- 仓库小到足以充当插件市场：1,011 个被跟踪文件、31 MiB pack，对照目录清单 10,000 文件与 50 MiB 的上限。两个 CLI 都为插件市场 add 提供 `--sparse`。

**为什么不（暂时）单独建 `ai-memory-plugins` 仓库**：它增加一个需要另一个仓库写 token 的发布步骤、第二个评审地点与一份漂移风险。对需要在仓库根放清单的格式它才值得：Gemini gallery（根的 `gemini-extension.json`）、`agy plugin install <github url>`，也许还有评审者要克隆整个仓库的目录提交。真到那一步，发布工作流可以把 `plugins/<harness>/` 作为生成产物发布进去，就像 Arroway 的公开仓库镜像私有源那样。

就文档而言，Cursor 目录钉不住 ref。Cursor 导入仓库并刷新它。Phase 3 在 Cursor 上线前必须核实能否选分支（发布工作流挪动的 `plugins-release` 分支可以解决）。

## 清单（manifests）

这些是渲染器为 3.0.0 产出的文件。Claude 那几个在原型里通过了 `claude plugin validate --strict`。

### Phase 1：Claude Code

`.claude-plugin/marketplace.json`（仓库根）：

```json
{
  "name": "ai-memory",
  "owner": { "name": "AkitaOnRails", "url": "https://github.com/akitaonrails" },
  "description": "ai-memory plugins: lifecycle capture and memory tools for coding agents, backed by your own ai-memory server.",
  "plugins": [
    {
      "name": "ai-memory",
      "description": "Long-term memory across sessions and harnesses.",
      "source": {
        "source": "git-subdir",
        "url": "https://github.com/akitaonrails/ai-memory.git",
        "path": "plugins/claude-code",
        "ref": "v3.0.0"
      }
    }
  ]
}
```

`plugins/claude-code/.claude-plugin/plugin.json`：

```json
{
  "name": "ai-memory",
  "displayName": "ai-memory",
  "version": "3.0.0",
  "description": "Long-term memory across sessions and harnesses. Hands each lifecycle event to the installed ai-memory binary, which applies your capture exclusions and sends a sanitized record only to your ai-memory server (default http://127.0.0.1:49374). Adds the ai-memory MCP tools. No telemetry. Requires the ai-memory binary.",
  "author": { "name": "AkitaOnRails", "url": "https://github.com/akitaonrails" },
  "homepage": "https://github.com/akitaonrails/ai-memory",
  "repository": "https://github.com/akitaonrails/ai-memory",
  "license": "MIT",
  "keywords": ["memory", "mcp", "hooks", "handoff", "context"],
  "userConfig": {
    "server_url": {
      "type": "string",
      "title": "ai-memory server URL",
      "description": "Base URL of the ai-memory server. Keep the default for a local install.",
      "default": "http://127.0.0.1:49374"
    },
    "ai_memory_bin": {
      "type": "string",
      "title": "ai-memory executable",
      "description": "Path to the ai-memory binary, only needed when it is not on PATH.",
      "default": "ai-memory"
    },
    "data_dir": {
      "type": "string",
      "title": "ai-memory data directory",
      "description": "Only for an install that uses a non-default data directory.",
      "default": ""
    }
  }
}
```

`plugins/claude-code/hooks/hooks.json`，与今天 `install-hooks` 写的相同事件与空 matcher（`PostToolUseFailure` 后来以同一形状加入）：

```json
{
  "description": "ai-memory lifecycle capture through the installed ai-memory binary",
  "hooks": {
    "SessionStart":     [{ "matcher": "", "hooks": [{ "type": "command", "command": "sh \"${CLAUDE_PLUGIN_ROOT}/scripts/ai-memory-hook\" claude-code session-start" }] }],
    "UserPromptSubmit": [{ "matcher": "", "hooks": [{ "type": "command", "command": "sh \"${CLAUDE_PLUGIN_ROOT}/scripts/ai-memory-hook\" claude-code user-prompt-submit" }] }],
    "PreToolUse":       [{ "matcher": "", "hooks": [{ "type": "command", "command": "sh \"${CLAUDE_PLUGIN_ROOT}/scripts/ai-memory-hook\" claude-code pre-tool-use" }] }],
    "PostToolUse":      [{ "matcher": "", "hooks": [{ "type": "command", "command": "sh \"${CLAUDE_PLUGIN_ROOT}/scripts/ai-memory-hook\" claude-code post-tool-use" }] }],
    "PreCompact":       [{ "matcher": "", "hooks": [{ "type": "command", "command": "sh \"${CLAUDE_PLUGIN_ROOT}/scripts/ai-memory-hook\" claude-code pre-compact" }] }],
    "Stop":             [{ "matcher": "", "hooks": [{ "type": "command", "command": "sh \"${CLAUDE_PLUGIN_ROOT}/scripts/ai-memory-hook\" claude-code stop" }] }],
    "SessionEnd":       [{ "matcher": "", "hooks": [{ "type": "command", "command": "sh \"${CLAUDE_PLUGIN_ROOT}/scripts/ai-memory-hook\" claude-code session-end" }] }],
    "SubagentStart":    [{ "matcher": "", "hooks": [{ "type": "command", "command": "sh \"${CLAUDE_PLUGIN_ROOT}/scripts/ai-memory-hook\" claude-code subagent-start" }] }],
    "SubagentStop":     [{ "matcher": "", "hooks": [{ "type": "command", "command": "sh \"${CLAUDE_PLUGIN_ROOT}/scripts/ai-memory-hook\" claude-code subagent-stop" }] }]
  }
}
```

没有设 `timeout`。与 `install-hooks` 写的 settings 条目不同，插件自己的 timeout 无法抬高 Claude 1.5 秒的 SessionEnd 预算。原生钩子通常在一次本地暂存写入后返回，把排放交给分离进程；在异常缓慢的 fsync 中被杀时，稍后的排放会收养完整的旧 `*.json.tmp` 条目。工具事件上的 `async: true` 值得以后测量，但它改变 Claude 报告输出的方式。

`plugins/claude-code/.mcp.json`：

```json
{
  "mcpServers": {
    "ai-memory": {
      "command": "${user_config.ai_memory_bin}",
      "args": ["mcp-bridge", "--server-url", "${user_config.server_url}"]
    }
  }
}
```

会话感知桥（没有 `--no-session-id`），与 `install-mcp --client claude-code` 注册的是同一个；插件 MCP 进程收到 `CLAUDE_CODE_SESSION_ID`（本机发现 7）。没有 token：桥以 `Config::load` 解析出的 bearer 认证。`.mcp.json` 从选项而非启动器取二进制，因为 Windows 上 stdio MCP 的 `command` 必须是真实可执行文件。

`plugins/claude-code/skills/` 装着六个托管路由技能加一个带 `disable-model-invocation: true` 的 `status` 技能，以 `/ai-memory:status` 调用。它为插件的智能体跑 `ai-memory doctor` 并总结结果：二进制找到、服务器可达、重复接线、暂存积压，以及对 Codex 的不受信钩子。技能只报告。修复留给用户。

六个路由技能复制了 `install-skills` 放进 `~/.claude/skills` 的内容，每个描述的两份副本都会占上下文。插件启用时 `setup` 与 `install-skills` 跳过 Claude 目标（第 3 节）。

### Phase 2：Codex

可移植布局，Codex 0.162.1 在本机接受了它（发现 10）。

`.agents/plugins/marketplace.json`：

```json
{
  "name": "ai-memory",
  "interface": { "displayName": "ai-memory" },
  "plugins": [
    {
      "name": "ai-memory",
      "source": {
        "source": "git-subdir",
        "url": "https://github.com/akitaonrails/ai-memory.git",
        "path": "plugins/codex",
        "ref": "v3.0.0"
      },
      "policy": { "installation": "AVAILABLE", "authentication": "ON_INSTALL" },
      "category": "Productivity"
    }
  ]
}
```

`plugins/codex/.codex-plugin/plugin.json`（已发布；提案的 Agent Plugins 根 `plugin.json` 装得上但加载不了钩子，发现 10）：

```json
{
  "name": "ai-memory",
  "version": "3.0.0",
  "description": "Long-term memory across sessions and harnesses, backed by the installed ai-memory binary and your ai-memory server. No telemetry. Codex runs the hooks only after you trust them in /hooks.",
  "author": { "name": "AkitaOnRails", "url": "https://github.com/akitaonrails" },
  "homepage": "https://github.com/akitaonrails/ai-memory",
  "repository": "https://github.com/akitaonrails/ai-memory",
  "license": "MIT",
  "mcpServers": "./mcp.json"
}
```

`plugins/codex/mcp.json`：

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json",
  "mcpServers": {
    "ai-memory": { "type": "stdio", "command": "ai-memory", "args": ["mcp-bridge", "--no-session-id"] }
  }
}
```

`plugins/codex/hooks/hooks.json`（默认发现；七个 `CODEX_EVENTS`）：

```json
{
  "hooks": {
    "SessionStart": [{ "hooks": [{ "type": "command",
      "command": "sh \"${PLUGIN_ROOT}/scripts/ai-memory-hook\" codex session-start",
      "commandWindows": "ai-memory hook --event session-start --agent codex" }] }]
  }
}
```

其余事件同形。`SessionEnd` 留在 Codex 的 1 秒默认之内（上限 3 秒）。Codex 的开放问题：对没有自己认证的插件，哪个 `authentication` 策略值合适；省略 `matcher` 是否对每个事件都合法；以及一次受信的钩子在插件升级后是否保持受信（开放问题 2）。目录 `ref` 由 `bin/release` 盖章，与 Claude 的一样。*Phase 0 已解决*：省略 `matcher` 加载全部七个事件，`ON_INSTALL` 不提示任何东西就装上，信任跨升级幸存（发现 13）。`commandWindows` 值省略 `--server-url`，二进制现在把它当作「用配置」；它不传空参数，因为 Windows PowerShell 5.1 会丢弃传给原生命令的空参数。

### Phase 3：Cursor

`.cursor-plugin/plugin.json` 加 Cursor 从 `CURSOR_EVENTS` 来的 camelCase 事件（`sessionStart`、`sessionEnd`、`beforeSubmitPrompt`、`preToolUse`、`postToolUse`、`postToolUseFailure`、`preCompact`、`stop`）：

```json
{ "name": "ai-memory", "version": "3.0.0",
  "description": "Long-term memory across sessions and harnesses, backed by the installed ai-memory binary. No telemetry.",
  "author": { "name": "AkitaOnRails" }, "license": "MIT" }
```

```json
{ "hooks": { "sessionStart": [ { "command": "sh \"${CURSOR_PLUGIN_ROOT}/scripts/ai-memory-hook\" cursor session-start" } ] } }
```

```json
{ "mcpServers": { "ai-memory": { "command": "ai-memory", "args": ["mcp-bridge", "--no-session-id"] } } }
```

未验证，Cursor 上线前必须敲定：

- `${CURSOR_PLUGIN_ROOT}` 是否在钩子命令里展开（文档只对 MCP 字段承诺过）；
- 相对 `./scripts/…` 相对什么解析；
- 插件 `hooks.json` 是否需要 `"version": 1`；
- Cursor 的第三方导入是否也跑 Claude *插件*里的钩子，还是只跑 Claude settings 文件里的。

#721 去重必须认识 Cursor 插件。今天 `cursor_native_hooks_installed` 只看 `~/.cursor/hooks.json`。

### 后续：Antigravity、Gemini CLI、Copilot CLI、Droid

- **Antigravity**。它不文档化任何插件根变量，钩子找不到捆绑的启动器。它的钩子只能从 `PATH` 调 `ai-memory`，这带回 GUI `PATH` 问题。按 GitHub URL 安装多半需要根清单。逐回合的 `invocationNum` 问题（验证笔记）应当先修。
- **Gemini CLI**。gallery 与按 URL 安装都需要根 `gemini-extension.json`。鉴于向 Antigravity 的迁移，优先级低。
- **Copilot CLI 与 Droid**。两者都读 Claude 式布局、有 Claude 式钩子。各自需要自己的目录与目录文件（`.github/plugin/`、`.factory-plugin/`）和自己的 `--agent`。过渡期由第 6 节的启动器守卫覆盖。

## 自动化

### 在拉取请求上（`.github/workflows/plugins.yml`，按路径过滤）

*已发布*：job `validate`（第 2 项）、`launcher`（第 3 项）与 `e2e`（第 4、6 项，外加给推到 `main` 的推送做一次廉价的 `render-plugins` 漂移检查）。第 1 项在 `ci.yml` 既有的 `cargo nextest` job 里跑，第 5 项在 CLI 套件里。Claude Code 2.1.296 与 Codex 0.162.1 以 npm 安装钉在工作流 `env` 里。Codex 冒烟把模型提供方指向关闭的环回端口，因此不需要机密也不发出站请求。第 7 项（Windows）仍开放：启动器测试仅限 POSIX，还没有任何东西在 Windows 上跑过（见未验证清单）。

路径：`plugins/**`、三个目录文件、`render_shared.rs`、`ai-memory-core/src/routing_skills/**`、`bin/ai-memory`、工作流本身。

1. **漂移与版本**。`cargo nextest run -p ai-memory-cli -E 'test(/plugin/)'`：提交的 `plugins/` 树等于渲染器输出，每个清单版本等于 `workspace.package.version`，每个目录 `ref` 是 `v<该版本>`，插件树里没有 bearer 形状字符串。
2. **Claude 校验**。安装钉版本的 Claude Code CLI（作为 CI 工具，不是构建依赖），然后 `claude plugin validate --strict .`（插件市场）与 `claude plugin validate --strict plugins/claude-code`。
3. **启动器测试**。`shellcheck -s sh` 加 `tests/hooks/test_plugin_launcher.sh`：缺二进制（退出 0、仅 session-start 有 `systemMessage`、stdin 排干）、选项优先级、`PATH` 上的 Docker 包装器、外来外壳守卫，以及一个计时上界。
4. **沙箱化 Claude 端到端**。构建二进制，在临时数据目录与空闲端口上启动 `ai-memory serve`，然后：

   ```bash
   export CLAUDE_CONFIG_DIR="$RUNNER_TEMP/claude"
   mkdir -p "$CLAUDE_CONFIG_DIR"
   # Options for a --plugin-dir plugin live under the id "ai-memory@inline".
   jq -n --arg url "$URL" --arg bin "$PWD/target/debug/ai-memory" --arg dd "$RUNNER_TEMP/data" \
     '{pluginConfigs: {"ai-memory@inline": {options: {server_url: $url, ai_memory_bin: $bin, data_dir: $dd}}}}' \
     > "$CLAUDE_CONFIG_DIR/settings.json"
   cd "$FIXTURE_REPO"
   env -u ANTHROPIC_API_KEY claude -p "hi" --plugin-dir "$GITHUB_WORKSPACE/plugins/claude-code" || true
   ```

   然后经 `/api/v1` 或 `ai-memory search` 断言服务器持有智能体 `claude-code` 在夹具标记所指项目里的 `session-start`、`user-prompt-submit`、`session-end` 观察。这在没有凭据时也工作（本机发现 3）。`--plugin-dir` 直接加载 PR 的文件；目录本身钉的标签还不存在，所以第二步只运行 `claude plugin marketplace add "$GITHUB_WORKSPACE"` 并检查目录能加载。先清掉 `AI_MEMORY_*` 与托管运行变量：原型运行里它们把一个 `managed_run` 参数漏进了被暂存的 URL。
5. **前门对齐**。没有模型就无法驱动工具事件，所以策略对齐在低一层测试。把录制的 Claude payload 经启动器灌进真实二进制，断言命中的 `ignore_paths` 绝不到达暂存、无标记的允许清单模式什么都不发、标记与 `servers.toml` 路由生效、且 settings 钩子存在时插件副本被丢弃。这些正是安全边界行引用的对抗性测试。
6. **Codex 冒烟**。在临时 `CODEX_HOME`：对检出跑 `codex plugin marketplace add`，然后 `codex plugin add ai-memory@ai-memory`，断言缓存的插件根含预期文件。可选：以 `hooks/list`（验证笔记用的方法）驱动 `codex app-server`，断言钩子被发现且报告为 `untrusted`。
7. **Windows**。Windows 方案定了之后，把 `plugins/**` 加进 `windows.yml` 的路径过滤。

### 发布时

- `bin/release <version>` 在每个插件清单与目录条目里盖 `version`，把每个目录 `ref` 设为 `v<version>`，与提升 `Cargo.toml` 在同一 commit。
- `release.yml` 的 `validate-version` job 也对照标签检查这些值。
- `github-release` job 附上 `ai-memory-claude-plugin.zip`（`plugins/claude-code` 树）与其 `.sha256`，供桌面应用与 Cowork 的 **Customize > Plugins > Upload plugin** 用。
- 不发布别的。发布 commit 落地后，`main` 上的目录立即指向新标签。既有用户经 `ai-memory upgrade`（第 3 节）、`claude plugin update`，或开了自动更新的话经自动更新拿到更新。
- 在发布清单里、Homebrew tap 步骤旁边加一句「插件目录指向新标签；`claude plugin validate` 在标签上通过」。

`claude plugin tag` 创建 `{name}--v{version}` 标签。我们已经打 `vX.Y.Z` 标签，目录也指向那个标签，所以不需要。

## 测试

映射到边界清单，全部在集成层：

| 测试 | 证明 | 位置（已发布） |
| --- | --- | --- |
| 提交的 `plugins/` 等于渲染器输出；版本与 ref 匹配 workspace；插件文件无机密 | CLI 与插件安装之间不漂移 | CLI `tests/suite/plugins.rs` 的 `committed_plugins_match_the_renderer`、`plugin_versions_and_catalog_refs_match_the_workspace`、`plugin_tree_carries_no_credentials`；`render_plugins.rs` 单元测试 |
| 启动器、缺二进制 | fail open、只提示一次、什么都不发 | `tests/hooks/test_plugin_launcher.sh`；`plugins.rs` 的 `without_a_binary_nothing_is_sent_and_the_agent_is_not_blocked` |
| 经启动器的 `ignore_paths` 与允许清单 | 捕获策略对齐（前门 1、2） | `plugins.rs` 的 `ignore_paths_hold_through_the_plugin`、`allowlist_mode_holds_through_the_plugin`（真实二进制、录制 payload） |
| 经启动器的标记与服务器 profile 路由 | 作用域对齐（前门 3） | `plugins.rs` 的 `marker_scope_routes_plugin_events`、`server_profiles_route_plugin_events` |
| 插件副本加 settings 副本只出一条观察；对照：仅插件时正常投递 | 去重（前门 4），带对照的对抗性测试 | `plugins.rs` 的 `a_settings_hook_for_the_same_event_drops_the_plugin_copy`；`hook.rs` 的 `plugin_copy_is_dropped_only_with_the_plugin_origin`；`plugin_origin.rs` 单元测试；`claude_plugin_smoke.py` 场景 2（真实 `claude -p`） |
| 无目录会话与外来宿主 | 决策 8；第 6 节守卫 | `plugins.rs` 的 `folderless_sessions_are_not_captured_through_the_plugin`、`foreign_hosts_are_attributed_or_ignored`；`test_plugin_launcher.sh` |
| Docker 包装器把 `hook` 路由到原生客户端 | 包装器修复 | 单独落在 `main`（不在本改动内） |
| 沙箱化 Claude 安装把钩子打进临时服务器 | 真实接线、无 API key | `plugins.yml` 里的 `tests/e2e/claude_plugin_smoke.py` |
| Codex 安装、默认不受信、受信钩子触发、信任跨版本提升幸存 | 真实接线、无 API key | `plugins.yml` 里的 `tests/e2e/codex_plugin_smoke.py` |
| `setup`/`run` 跳过、`doctor`、`upgrade`、`uninstall` | 集成 | `setup.rs` 的 `an_enabled_plugin_takes_over_the_agents_wiring`、`run_autowire.rs` 的 `an_enabled_plugin_leaves_the_harness_unwired`、`doctor.rs` 的 `plugin_report_names_double_wiring_and_skew`、`upgrade.rs` 的 `upgrade_updates_an_installed_claude_code_plugin_only`、`uninstall.rs` 的 `uninstall_removes_each_plugin_through_its_harness`、`codex_hook_trust.rs` 的 `summarizes_the_ai_memory_plugin_hooks_by_plugin_id` |

## 3.0 的分阶段计划

估算按一个熟悉代码库的人的工程师天计。

| 阶段 | 工作 | 估算 |
| --- | --- | --- |
| **0. 验证探针** | Codex：信任是否跨插件版本提升幸存？（两次安装，各自 `hooks/list`）。macOS 上的 Claude Desktop Code 标签页：插件钩子拿到什么 `PATH`？macOS/Windows 上的 Cowork：插件钩子跑在宿主上并到达 `127.0.0.1:49374` 吗？有无 Git Bash 的 Windows Claude Code。Cursor：上面四个未知项 | 1-1.5 |
| **1. Claude Code 插件** | 渲染器与隐藏的 `render-plugins`；启动器；`plugins/claude-code`；根目录文件；`hook` 来源去重；空 `--server-url` 处理；Docker 包装器 `hook` 路由；`setup`/`install-*`/`doctor`/`upgrade`/`uninstall` 集成；漂移、启动器、对齐与去重测试；`docs/install.md` 与 `docs/mcp-install.md` 章节、`plugins/README.md`、CHANGELOG `Added`、安全边界行 | 4-5 |
| **2. CI 与发布自动化** | `plugins.yml`（validate、launcher、沙箱化 e2e、Codex 冒烟）；`bin/release` 盖章；`validate-version` 扩展；发布 zip 资产 | 1.5-2 |
| **3. Codex 插件** | `plugins/codex`、`.agents/plugins/marketplace.json`、`commandWindows`、文档里的信任指引、`doctor` 插件钩子信任检查 | 2 |
| **4. Cursor 插件**（3.0 力争，否则 3.1） | 取决于 phase 0 的答案；#721 对 Cursor 插件的识别；Cursor 导入的分支策略 | 2-3 |
| **更晚** | 若 phase 0 显示钩子跑在 VM 里则做 Cowork 捕获；Antigravity；Gemini；Copilot CLI 与 Droid 目录；一次目录提交 | — |

Phase 1 到 3 合计约 9 到 10.5 天。这是增量工作，所以目标是 `release/3.0` 而非 `main`。

*3.0 已交付*：phase 0（本机可跑的探针，发现 10-14）、phase 1 除 Docker 包装器路由（单独落在 `main`）、phase 2、phase 3。Phase 4（Cursor）等 3.1：它的四个未知项需要一个带插件支持的 Cursor 安装，且 #721 的识别得先学会插件格式。

## 给维护者的开放问题

全部八个已于 2026-10-13 决定。每条决定后面简述原始问题。

1. **目录上架。已决定：不提交**捕获插件到 claude.ai 或 Anthropic 目录；捕获钩子按设计无门，不合格。插件经本仓库自己的插件市场发布。仅 MCP 的上架可能以后来，不是现在。（曾问：是否也上目录门户，也许作为允许清单捕获变体？）
2. **Codex 信任跨升级。已决定：接受并文档化**为 Codex 的安全模型。Phase 0 发现信任反正跨升级幸存，因为 Codex 对未展开的命令做哈希（发现 13）；改变钩子命令的发布需要一次重新信任，changelog 会写明。`doctor` 与 `status` 技能标记被跳过的钩子。
3. **Cowork。已决定**：插件用一行说明捕获跑在用户的电脑上、那里需要装 ai-memory，且记忆工具仍然可用（清单描述与 README）。不加额外的会话启动消息。
4. **Windows。已决定：Git Bash** 对 Claude 插件钩子够用，因为 Claude Code 本来就要求它。PowerShell 启动器只在 Codex 需要时做；它不需要，因为 Codex 的 `commandWindows` 直接调 `ai-memory hook`。
5. **哪套接线赢。已决定**：运行时 settings 钩子赢；插件的启动器路径跳过 settings 钩子已投递的事件，`doctor` 报告双重安装并建议留一套。插件启用时 `setup` 停止写 settings 接线。
6. **token 选项。已决定：不**在插件里放存储 token 选项；复用二进制已经在读的凭据文件。
7. **名字。已决定：保留 `ai-memory@ai-memory`**。
8. **无目录会话。已决定：跳过捕获**（经插件）；settings 文件钩子保持今天的 `default/scratch` 路由。

目标发布：3.0.0（曾叫 `release/2.7` 的分支）。

## 实现注记（3.0）

已发布代码与上面提案不同的地方：

- **服务器 URL**。`server_url` 选项默认空，启动器原样透传；`hook` 与 `mcp-bridge` 把空 `--server-url` 读作「用配置」。`hook --server-url` 现在可省略（Codex 的 `commandWindows` 命令依赖它）。没有 `AI_MEMORY_HOOK_URL` 回退，也没有 `setup --server-url` → `claude plugin configure` 步骤：单一事实来源 `config.toml`。
- **Codex 清单**。`.codex-plugin/plugin.json` 带 `"mcpServers": "./mcp.json"`，不是 Agent Plugins 根清单（发现 10）。
- **Codex 没有运行时去重**（第 3 节）。
- **没有 `--force`**。`setup` 与 `run` 跳过被插件覆盖的智能体；显式 `install-*` 命令是覆盖手段。
- **Codex 的 `upgrade` 打印**更新命令而不代跑。
- **`doctor`** 不报告插件选项或 Docker 包装器（第 3 节）。
- **目录条目 `version`**。Claude 目录条目也带插件版本；`claude plugin validate --strict` 接受它。
- **版本**。渲染器盖二进制自己的版本，所以在 `bin/release 3.0.0` 运行之前，提交的清单写当前 workspace 版本（2.6.6），目录指向 `v2.6.6`——一个没有 `plugins/` 的标签。因此对本分支做插件市场 add 还装不上插件；`--plugin-dir` 与本地插件市场可以。

## 仍未验证的项目与核查方法

每一项都需要本工作没有的硬件或软件。每次核查都用临时配置目录，绝不用操作者自己的。

- **Windows 上的 Claude Code（有 / 无 Git Bash）**。在装了 Claude Code 的 Windows VM 里：设 `CLAUDE_CONFIG_DIR` 为临时目录、选项指向临时服务器（如 `tests/e2e/claude_plugin_smoke.py`），跑 `claude plugin marketplace add <checkout>` 与 `claude --plugin-dir <checkout>\plugins\claude-code -p hi`；确认观察落地。把 Git Bash 从 `PATH` 移除后重跑，记录 Claude 对 shell 形式钩子做了什么。
- **Claude 桌面端 Code 标签页（macOS）的钩子 `PATH`**。装插件，在仓库里开一个 Code 标签页会话，检查只装了 `/opt/homebrew/bin/ai-memory` 或 `~/.local/bin/ai-memory`（启动器的兜底）时事件是否到达。`ai-memory doctor` 的覆盖，或启动器副本里临时的 `env > /tmp/x` 一行，可以显示 `PATH`。
- **Cowork**。上传 `ai-memory-claude-plugin.zip`，开一个 Cowork 会话，检查钩子跑在宿主还是 VM（宿主 `<data_dir>/hook-spool/` 下的新文件，或缺二进制的 `systemMessage`），以及宿主环回是否应答。
- **Windows 上的 Codex**。在 Codex for Windows 里信任插件钩子，检查 `commandWindows`（`ai-memory hook --event … --agent codex`）是否暂存事件；`codex app-server` 的 `hooks/list` 显示 Codex 将运行的命令。
- **从 GitHub 插件市场装 Codex**。3.0.0 标签存在之后：`codex plugin marketplace add akitaonrails/ai-memory`、`codex plugin add ai-memory@ai-memory`、信任，然后 3.0.1 之后 `codex plugin marketplace upgrade ai-memory` 加 `codex plugin add ai-memory@ai-memory`，确认 `hooks/list` 仍报告 `trusted`（发现 13 用本地与 `file://` 的 `git-subdir` 来源证明）。
- **在标签处从 GitHub 装 Claude**。标签之后：`claude plugin marketplace add akitaonrails/ai-memory`、`claude plugin install ai-memory@ai-memory`，然后 `claude plugin details ai-memory@ai-memory`。
- **来自真实模型回合的工具事件**（PreToolUse、PostToolUse、Stop、subagent）需要登录的模型；CLI 套件在低一层用录制 payload 覆盖它们。
- **Cursor**：Cursor 一节里的四个未知项。

## 借鉴了什么、避免了什么

从调研过的记忆工具（claude-mem、supermemory、mem0、cognee、hindsight、Arroway、engram）与 Anthropic 自家插件：

- **借鉴**：
  - 每个宿主一个零依赖的钩子入口；
  - 运行时缺失时以 `{"systemMessage": …}` fail open 一次（Anthropic 的 `claude-security`、`security-guidance`）；
  - 带生成式的逐宿主目录加 CI 漂移检查（mem0 的 `build.py --check`）；
  - 干净 profile 的 `marketplace add` + `install --json` 冒烟测试（cognee）；
  - 跨清单的版本一致性检查（cognee、engram）；
  - 说明发送什么、且无遥测的描述。
- **避免**：
  - 钩子里的首次运行安装（claude-mem 的 Bun bootstrap、cognee 的 120 秒阻塞 venv 安装、hindsight 未钉版本的 `uvx …@latest`）；
  - 扫描插件缓存找最新版本的钩子（claude-mem）；
  - 插件目录或仓库本地配置文件里的 token（claude-mem Cowork、supermemory）；
  - 长超时阻塞钩子（hindsight 的 45 秒 recall、Arroway 的 700 秒 `Stop`）；
  - 默认开启的可识别遥测（mem0）；
  - 顶层 `bin/`。

## 附录：原型启动器

本机运行用的脚本。已发布版本加了第 6 节的外来外壳守卫、逐外壳选项变量，以及自动化一节列出的 `shellcheck` 与 shell 测试。

```sh
#!/bin/sh
# ai-memory plugin hook launcher. Usage: ai-memory-hook <agent> <event>
# Resolves the installed ai-memory binary and hands the event to the native
# `ai-memory hook` command, which owns capture policy, spooling and routing.
# Never blocks the agent: a missing binary drains stdin and exits 0.
agent="$1"
event="$2"
url="${CLAUDE_PLUGIN_OPTION_SERVER_URL:-${AI_MEMORY_HOOK_URL:-http://127.0.0.1:49374}}"
bin="${CLAUDE_PLUGIN_OPTION_AI_MEMORY_BIN:-}"
if [ -z "$bin" ] || [ "$bin" = "ai-memory" ]; then
    bin=""
    if command -v ai-memory >/dev/null 2>&1; then
        bin=$(command -v ai-memory)
    else
        for candidate in "$HOME/.local/bin/ai-memory" /opt/homebrew/bin/ai-memory \
            /usr/local/bin/ai-memory /usr/bin/ai-memory; do
            if [ -x "$candidate" ]; then bin="$candidate"; break; fi
        done
    fi
fi
if [ -z "$bin" ] || [ ! -x "$bin" ]; then
    cat >/dev/null
    if [ "$event" = "session-start" ]; then
        printf '%s\n' '{"systemMessage":"ai-memory: the ai-memory binary was not found, so this session is not captured. Install it and run `ai-memory setup`: https://github.com/akitaonrails/ai-memory#install"}'
    else
        printf '{}\n'
    fi
    exit 0
fi
set -- --event "$event" --agent "$agent" --server-url "$url"
if [ -n "${CLAUDE_PLUGIN_OPTION_DATA_DIR:-}" ]; then
    set -- --data-dir "$CLAUDE_PLUGIN_OPTION_DATA_DIR" "$@"
fi
AI_MEMORY_HOOK_ORIGIN="$agent-plugin" exec "$bin" hook "$@"
```

## 来源

全部于 2026-10-13 抓取。

Claude：
- Plugin manifest reference: <https://code.claude.com/docs/en/plugins/manifest-reference>
- Plugin components (hooks, MCP, `bin/`, data dir): <https://code.claude.com/docs/en/plugins/components>
- Hooks reference (shell vs exec form, Windows shells, SessionEnd budget, workspace trust, deduplication): <https://code.claude.com/docs/en/hooks>
- MCP (plugin servers, variable expansion, `headersHelper`): <https://code.claude.com/docs/en/mcp>
- Marketplace reference (sources, `strict`, versions): <https://code.claude.com/docs/en/plugins/marketplace-reference>
- Host a marketplace (auto-update off by default): <https://code.claude.com/docs/en/plugins/host-marketplace>
- CLI reference (`validate`, `configure`, `tag`, `details`): <https://code.claude.com/docs/en/plugins/cli-reference>
- Loading and local testing: <https://code.claude.com/docs/en/plugins/loading>
- Publish and Anthropic marketplaces: <https://code.claude.com/docs/en/plugins/publish>, <https://code.claude.com/docs/en/plugins/anthropic-marketplaces>
- Plugin security: <https://code.claude.com/docs/en/plugins/security>
- Plugin evals: <https://code.claude.com/docs/en/plugin-evals>
- Settings (`disableAllHooks`, `allowManagedHooksOnly`): <https://code.claude.com/docs/en/settings-reference>
- Platform support (Chat, Cowork, Code): <https://claude.com/docs/plugins/platform-support>
- Pre-submission checklist and submission: <https://claude.com/docs/plugins/pre-submission-checklist>, <https://claude.com/docs/plugins/submit>
- Desktop extensions and Cowork VM note: <https://claude.com/docs/third-party/claude-desktop/extensions>
- Official marketplace review prompt: `anthropics/claude-plugins-official`, `.github/policy/prompt.md`

Codex：
- Build plugins: <https://developers.openai.com/plugins/build/plugins> (same content at <https://developers.openai.com/codex/plugins/build>)
- Hooks and plugin hook trust: <https://learn.chatgpt.com/docs/hooks> (redirect target of <https://developers.openai.com/codex/hooks>)

Cursor：
- Plugins: <https://cursor.com/docs/plugins>
- Plugin reference: <https://cursor.com/docs/reference/plugins>
- Hooks: <https://cursor.com/docs/hooks>
- Third-party hooks: <https://cursor.com/docs/reference/third-party-hooks>

其他：
- Gemini CLI extensions: <https://geminicli.com/docs/extensions/>, <https://geminicli.com/docs/extensions/reference/>, <https://geminicli.com/docs/extensions/releasing/>, <https://geminicli.com/docs/hooks/>
- Antigravity: <https://antigravity.google/docs/plugins.md>, <https://antigravity.google/docs/hooks.md>, <https://antigravity.google/docs/mcp.md>
- Copilot CLI plugin reference: <https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-plugin-reference>
- Factory Droid plugins: <https://docs.factory.com/cli/configuration/plugins.md>
- OpenCode plugins: <https://opencode.ai/docs/plugins/>
- Kimi Code plugins and hooks: <https://moonshotai.github.io/kimi-cli/en/customization/plugins.md>, <https://moonshotai.github.io/kimi-cli/en/customization/hooks.md>
- Agent Plugins 1.0.0: <https://agent-plugins.org/specification>
- Zed MCP extensions: <https://zed.dev/docs/extensions/mcp-extensions>

读过的示例仓库：`thedotmack/claude-mem`、`supermemoryai/claude-supermemory`、`mem0ai/mem0`（`integrations/`）、`topoteretes/cognee-integrations`、`vectorize-io/hindsight`、`oaleviola/arroway-plugin`、`anthropics/claude-plugins-official`、`anthropics/claude-code`（`plugins/`）、`Gentleman-Programming/engram`。
