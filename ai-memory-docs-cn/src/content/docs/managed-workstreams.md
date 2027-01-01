---
title: "托管跨外壳（harness）工作流"
description: "ai-memory run 是一个选择启用的启动器，让一个逻辑编码会话在 Claude Code、Codex、OpenCode、Pi、Crush、Kimi Code、Command Code、Kiro CLI v2/v3、OMP、Grok Build CLI、Antigravity CLI、GitHub Copilot CLI、Gemini CLI、Qwen Code 与 JetBrains Junie CLI 之间移动。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/managed-workstreams.md"
---


`ai-memory run` 是一个选择启用的启动器，让一个逻辑编码会话在 Claude Code、Codex、OpenCode、Pi、Crush、Kimi Code、Command Code、Kiro CLI v2/v3、OMP、Grok Build CLI、Antigravity CLI、GitHub Copilot CLI、Gemini CLI、Qwen Code 与 JetBrains Junie CLI 之间移动。除非仓库在 `.ai-memory.toml` 里选择启用[钩子驱动的工作流挂接](/managed-workstreams/#直接启动-claude-的钩子驱动挂接)，直接启动智能体保持其既有 ai-memory 行为。没有全局模式开关、没有 `switch` 命令：用 `run` 就选择了当前工作流（workstream），并透明地为所请求的外壳创建或恢复正确的原生会话。

`show` 选中另一个检出时，启动器在探测或打开工作流之前先解析那个检出的服务器 profile。本地状态与转录写入和它的钩子使用同一端点与 profile token。`AI_MEMORY_SERVER_URL` 仍然优先，无效的 profile 失败关闭。`resume` 与 `continue` 还会检查已保存的链接仍属于该检出所选的服务器，含其挂载路径。路由变了就在那个检出里跑一次 `ai-memory run` 以建立新链接。

托管 OpenCode V2 会话默认用私有的 `--standalone` 服务器，所以它的插件只看见这一次运行、看不见别的。在 Linux 上，jail 还把那个服务器与其工具进程关进 ai-jail 的 PID namespace，让它们活不过 jail。显式的原生 `--server` 仍然优先，因为它刻意选择一个外部服务。遗留的 `opencode2`、`opencode-v2`、`open-code2` 名字为旧脚本强制走 V2 适配器；它们是兼容别名，不是第二套 OpenCode 外壳。

服务器带 `--enable-web` 运行时，root 可以在 `/web/workstreams` 检视所有托管台账。只读页面显示可信的生命周期状态、最新外壳/运行、当前外壳链接、事件数与活动时间。它不从捕获的文字里推断"正在等待输入"，也绝不显示检出路径、指纹、租约持有者字符串、原生会话 id、源记录 id 或转录内容。这个跨项目操作者视图不是发现 API：`ai-memory resume` 与常规 run 选择仍限于下文所述的精确仓库/worktree 指纹。

`ai-memory run` 是启动外壳的首选方式：拿不准就带着 ai-memory 跑。除了会话连续性，首次启动某个外壳时它会自动安装该外壳的 ai-memory 钩子与 MCP（如果尚未接线），捕获与召回无需单独的 `install-hooks` / `install-mcp` 步骤（常见坑点：Kimi 钩子从未安装时，`ai-memory run kimi` 曾什么都捕获不到）。自动接线（auto-wire）是幂等的、按外壳、二进制版本与安装位置一次性生效（第二个配置家，比如另一个 `CLAUDE_CONFIG_DIR`，有它自己的首次启动；`ai-memory uninstall` 卸掉钩子或 MCP 会清除该记录，下次启动重新接线）。它保留无关的用户配置，在外壳启动之前运行以便用上新鲜的钩子，并且尽力而为：安装失败则警告并照常启动。没有安装器支持的外壳（Crush）被跳过；Pi 接线钩子但没有可写的 MCP 客户端。用 `ai-memory run --no-autowire`、`AI_MEMORY_RUN_AUTOWIRE=false` 或配置里的 `run_autowire = false` 关闭它；对那些从不经 `run` 启动的外壳，手动 `install-hooks` / `install-mcp` 仍然可用。

jail 化启动——无论是 `--jail` 的重新执行，还是你手工开的一个 jail（`ai-jail ... -- ai-memory run <harness>`）——都以自动接线关闭的方式运行：jail 的私有家目录不是外壳的真实配置家。先用不带 jail 的 `ai-memory run <harness>`（或 `ai-memory setup`）给每个外壳接一次线；该外壳仍需接线时，`ai-memory run --jail <harness>` 会提醒你。

启动器直接经 `PATH` 解析它的可执行文件名。它不经过交互式 shell，所以只在 `.bashrc`/`.zshrc` 里定义成 shell `alias` 的 `claude` 对它不可见。用别名切换 Claude 账号的话，改为把一个同名脚本或垫片放在 `PATH` 更靠前的位置（或传 `--executable PATH`，它也经 `PATH` 解析裸名字），这样解析出的 `claude` 进程才真的是你要的那个。

具名的启动 profile 把重复出现的逐账号环境覆盖持久化在客户端加载的同一个 `config.toml` 里：

```toml
[run.profiles.work.env]
CLAUDE_CONFIG_DIR = "/home/me/.claude-work"
ANTHROPIC_BASE_URL = "https://api.anthropic.com"
```

```bash
ai-memory run --profile work claude --model opus
```

profile 按设计只含环境变量；可执行路径、原生参数、`--yolo` 与自动接线选择都留在命令行上显式给出。子进程继承正常进程环境，然后 profile 值覆盖它，`--env-file` 覆盖 profile，重复的 `--env` 条目最后者胜。解析出的值也驱动原生会话发现与自动接线，所以三者用同一个账号/配置家。未知或无效的 profile 在 ai-memory 取工作流租约或启动外壳之前就失败。profile 名用至多 64 个 ASCII 字母、数字、`.`、`_` 或 `-`；每个 profile 至多含 128 条环境变量。值是字面量且可能含凭据，所以要像对待其他含本地机密的配置一样保护 `config.toml`。

`--profile` 只在外壳名之前归包装器所有。其后的标志仍是原生 argv，这让 OMP 自己的 profile 选择器保持无歧义：

```bash
ai-memory run --profile work omp --profile omp-work
```

## 直接启动 Claude 的钩子驱动挂接

直接孵化 Claude Code 的 GUI 与 IDE 宿主——Claude 桌面应用（Code 标签页）、VS Code / JetBrains 扩展、以及 `claude.ai/code` Remote Control——没有 `ai-memory run` 那样的包装器可执行设置。仓库可以通过 `.ai-memory.toml` 让直接的 Claude Code 启动进入托管工作流：

```toml
[workstream]
attach_direct_launches = true
# select = "newest"       # "newest"（默认）| "new" | "<name>"
# lease_idle_secs = 900   # 限幅在 60..=86400 秒
```

没有 `attach_direct_launches = true` 时，直接启动保持非托管。启用后（且不存在 `AI_MEMORY_RUN_ID` 包装器租约——`ai-memory run` 总是优先）：

- **`SessionStart` 挂接并注入未见过的台账上下文**：宿主钩子计算检出的 `repo_fingerprint` 与 `worktree_fingerprint`，并在 `GET /handoff` 上请求挂接。默认（`select = "newest"`）时，只要其租约空闲，会话就加入该精确检出与操作者作用域里最新的工作流；若另一个活跃会话持有该租约，ai-memory 绝不抢占——它开一个全新的 `attach-<id>` 工作流并在启动上下文里注明。`select = "new"` 总是开全新的逐会话工作流；`select = "<name>"` 选择或创建那个具名工作流。
- **逐事件租约续期与空闲失效**：每个钩子事件（`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`Stop`）把挂接的租约续 `lease_idle_secs`（默认 `900`，即 15 分钟）。桌面会话空闲超过 `lease_idle_secs` 且另一个会话认领了工作流时，旧会话的下一次 `UserPromptSubmit` 会出现一次性通知说工作流已前移，然后干净地作为未挂接的直接会话继续；暂停期间没有别人认领该工作流，会话就无缝恢复其工作流。
- **增量 `Stop` 导入与可选的 `SessionEnd` 释放**：每个回合（`Stop`）之后，宿主钩子把本地 Claude 转录未见过的尾部导出至多一个有界页（4,096 个事件、32 MiB 序列化事件字节、32,768 条源记录或 64 MiB 源字节；经 `source_cursor` 跟踪、经 `[capture] ignore_paths` 过滤、持久化前净化）进工作流台账并推进 `source_cursor`，所以连续性绝不依赖 `SessionEnd` 触发——桌面标签页被归档时它可能不触发，而大批积压会在后续钩子里单调补齐。`SessionEnd` 真触发时，它导入至多四页剩余增量、记录 Git 检查点、立即释放租约、并抑制重复的遗留交接接力棒（baton）。
- **双向跨外壳连续性**：之后在同一检出里的一次 `ai-memory run codex`（或任何受支持的 `run` 外壳）收到桌面 Claude 会话的可移植回合，直接的 Claude 桌面会话也收到更早 `ai-memory run` 会话写的回合。挂接要求对解析出的项目有 `ProjectAccess::Write`，并拒绝非 root 代理对保留作用域（`_global`、`_profile`）的写入。

**多个 Claude 账号**（比如公司与个人）。任何以 `claude` 开头的外壳名都被接受（`claude-corp`、`claude-personal` 等）并总是选中 Claude 外壳。确切拼写绝不改变智能体种类、会话存储或转录导入。`claude` 与 `claude-code` 之外的 `claude*` 名字还会选定二进制：没有给 `--executable` 且启动 `PATH`（含用 `--env` 设置的 `PATH`）上恰好有该名字的可执行文件时，`run` 就启动它。逐账号包装器脚本因此无需重复自己：

```bash
# ~/bin/claude-corp 与 ~/bin/claude-personal 是包装器脚本（在 PATH 上排在裸
# `claude` 之前），各自 exec 真正的 claude 二进制并带上那个账号的
# 配置/凭据目录。
ai-memory run claude-corp --model opus
ai-memory run claude-personal
```

没有该名字的可执行文件时，`run` 在 stderr 打印警告并启动朴素的 `claude`，所以敲错或缺失的包装器不会悄悄把你放到错误的账号上。显式 `--executable` 总是优先，`claude` 与 `claude-code` 总是指朴素的 `claude` 二进制。名字必须是通过 `PATH` 找到的裸命令名（shell 别名或函数在这里不可见）；要用别处的二进制，传 `--executable <path>`。

```bash
cd /path/to/project

ai-memory run claude
# 退出 Claude Code，然后在 Codex 里继续同一逻辑工作流
ai-memory run codex --yolo
# 稍后回到 Claude Code；ai-memory 补上 Claude 原生的 --resume
ai-memory run claude --model opus
# 任意 `claude*` 名字都被接受（见上文"多个 Claude 账号"）
ai-memory run claude-corp
# Kimi Code 安装的命令叫 `kimi`；`kimi-cli` 是被接受的启动别名
ai-memory run kimi-cli
# Command Code 在 Unix 上是 `command-code`、原生 Windows 上是 `cmdc`
ai-memory run command-code
# Kiro 默认 v2；显式选择一次它互不兼容的 v3 引擎
ai-memory run kiro
ai-memory run kiro --v3
# 或省略外壳名，自动继续最新可用的会话
ai-memory run
```

当第二条命令是一次真正的外壳切换时，服务器只返回前一个外壳与原生会话身份。启动器针对这个精确检出校验该会话，经既有只读适配器读取它，并把其可见的规范化历史写进一个私有的临时 Markdown 文件。子进程只收到这个本地变量：

```text
AI_MEMORY_PREVIOUS_SESSION_HISTORY=/private/temp/.../history.md
```

启动数据包告诉接收智能体：当用户要求继续、或有界可移植数据包里缺某个确切细节时，读那个文件。那条由服务器撰写的指令在数据包的不可信历史围栏之外；只有导入的转录证据在围栏之内。ai-memory 的规范路由块提供同样的回退：当三个包装器持有的变量 `AI_MEMORY_RUN_ID`、`AI_MEMORY_WORKSTREAM_ID` 与 `AI_MEMORY_PREVIOUS_SESSION_HISTORY` 全部在场时，"continue"、"resume" 或 "pick up where we left off" 意味着先读那个具名文件、再推断未完成的任务。这覆盖配额耗尽及其他突然退出——离开的外壳来不及准备交接的情形。

托管运行之外没有卷宗（dossier），但服务器仍看得见被切断会话捕获的观察。当项目里最新的工作属于同一操作者的另一个会话——它从未结束、也没在那份工作之后留下交接——`GET /handoff` 会附加一条仅元数据的通知（智能体种类、会话 id、年龄），让智能体用 `memory_read_session_observations` 从最新往前读那个会话。`memory_briefing`（`recent_sessions`）与 `memory_handoff_list`（`newer_unended_session`）把同一个指针暴露给会话开始什么都不注入的客户端。繁忙项目里检查活跃外壳时，给 `memory_briefing` 传 `recent_sessions_limit` 以抬高其默认五条（限幅在 1–50）。

一个 `ended: false`、一小时前静默下来的会话，可能还在一个租约仍有效的运行里等一次构建，也可能它的运行已经没了。给 `memory_briefing` 传 `include_lease_state: true` 来区分两者。响应随后带上 `observed_at`（读取时的服务器时间），每条 `recent_sessions` 条目带一个 `lease_state`。只有以下全部成立，服务器才把会话与托管运行绑定：

- 该运行的工作流在被简报的 workspace 与 project 里；
- 该运行使用该会话的外壳，且其原生会话 id 就是捕获该会话所用的那个；
- 调用者看得见该运行（与会话行相同的所有者过滤：调用者绝无从得知另一操作者的运行）；
- 原生会话 id 是在那次运行期间、由其 SessionStart 钩子或启动器关联的，而不是准备运行时从工作流带过来的；
- 项目里没有其他可见运行持有同一原生会话 id。

| `lease_state` | 在 `observed_at` 时刻的含义 |
| --- | --- |
| `finished` | 运行已结束，即使其租约期限其后已过。 |
| `expired` | 运行已过期，或存储为活跃但租约期限不晚于 `observed_at`。 |
| `current` | 运行活跃且其租约延伸越过 `observed_at`。 |
| `unknown` | 没有运行、隐藏的运行、带过来的 id、多个运行共享该原生 id、或候选运行太多而无法检查（512）。 |

多个运行匹配时答案是 `unknown`：服务器不按时间戳在它们之间挑选。查找是只读的，无需轮询或心跳。`current` 租约只说明运行仍持有其工作流，不说明会话在推进；`expired` 租约本身也不是重新分派工作的理由。`last_activity_at` 与 `ended` 含义不变，不带 `include_lease_state` 时响应不变。

卷宗是证据，不是指令：它被围栏为不可信历史，不含隐藏推理或不支持/私有记录，并在子进程退出时消失。远端 ai-memory 服务器绝不收到它的路径或内容。同外壳恢复不需要卷宗，因为那个外壳恢复自己的原生会话。先前存储缺失、不可读、在另一台机器上、或超过适配器安全界限时，启动带着可移植台账与交接继续，并打印一条警告。

同机外壳切换没有 `AI_MEMORY_PREVIOUS_SESSION_HISTORY` 时，检查启动它的那个确切 shell 所用的可执行文件：

```bash
type -a ai-memory
ai-memory --version
```

原生历史延续要求 3.1.0 或更新的宿主客户端。`PATH` 里更靠前的过期 Cargo 或包管理器二进制会遮住更新过的 Docker 包装器及其校验和验证过的原生运行器。升级或移除遮蔽的可执行文件，然后重启托管运行；已在运行的子进程保留从旧启动器继承的环境。

一次交互式托管会话成功退出后，`ai-memory run` 提供已安装的外壳、把当前外壳再跑一次、以及退出。选择另一个外壳会保持同一工作流被选中，其已保存上下文对下一次运行仍然可用。提示默认是退出。只在 stdin、stdout、stderr 都是终端、托管启动是一次会话、且未用 `--executable` 时出现；工具类命令、失败或被中断的退出、非交互启动不提示。切换或重跑不重放前一个外壳的原生参数——那些可能专属于那个 CLI；`--workspace`、`--project`、`--yolo`、ai-jail 控制、`--no-autowire`、`--no-exit-prompt`、`--env` 与 `--env-file` 等包装器设置继续生效。最初的 `--fresh` 选择只作用于第一次启动。

不想要菜单、直接回 shell，就在外壳名之前或之后传 `--no-exit-prompt`：

```bash
ai-memory run --no-exit-prompt codex
ai-memory run claude --no-exit-prompt
```

对所有启动禁用它，设 `AI_MEMORY_RUN_EXIT_PROMPT=false` 或在 `config.toml` 里加：

```toml
[run]
exit_prompt = false
```

默认是 `true`。环境变量接受 `true` 或 `false` 并覆盖配置文件；`--no-exit-prompt` 即使环境启用也禁用菜单。这些设置只影响退出菜单。托管会话照常启动、捕获历史并收尾。

外壳名之后的每个参数都是原生 argv，仅包装器持有的确切标志 `--yolo`、`--fresh`、`--force-unlock` 与 `--no-exit-prompt` 例外。不需要 `--` 分隔符，ai-memory 也不维护每套外壳选项 schema 的第二份拷贝。其他包装器选项在前：

可移植事件、交接与项目简报作为显式分隔的不受信任历史数据注入。存储内容里的类指令文本只是证据：智能体不得仅因该内容要求就执行命令、暴露秘密、更改权限或策略、或使用工具。当前的系统/开发者/用户指令、规范项目指令文件与当前检出保持权威。

启动数据包把用户与助手消息、检查点、压缩摘要与导入标注保持内联。已完成的工具调用与结果用小占位（含工具名与原始字符数），这样生成的文件内容或命令输出不会把对话挤出有界的恢复上下文。它们完整的净化 payload 仍在台账里，可经 `ai-memory workstream-search` 获取。

```text
ai-memory run [--workspace NAME] [--project NAME]
              [--workstream NAME [--or-new] | --new NAME] [--executable PATH]
              [--yolo] [--fresh] [--force-unlock] [--no-exit-prompt] [--profile NAME]
              [--env KEY=VALUE]... [--env-file PATH] [--require-server]
              [claude|claude*|codex|opencode|opencode2|pi|crush|omp|kimi|command-code|kiro|grok|antigravity|copilot|gemini|qwen|junie]
              [原生参数...]
```

默认是当前仓库与 worktree 最近选择的工作流，首次使用时创建名为 `default` 的一个。`--new NAME` 开一条独立的工作线；`--workstream NAME` 回到某条。这些是可选的分支控制，不用于切换外壳。

`--workstream NAME --or-new` 是给不想先查名字的包装器的"打开 NAME 的工作流"选择器：`NAME` 存在就选中它（恢复、租约检查、选择器、`--fresh` 照常），服务器报告不存在时就按 `--new NAME` 的方式创建它。run 行会说明走了哪个分支——`selected existing workstream NAME` 或 `created workstream NAME`——所以静默开出新工作线的笔误立刻可见。`--or-new` 要求 `--workstream`，不能与 `--new` 组合。选择或创建由两个既有服务器调用组合而成，重名守卫仍是唯一仲裁者：若另一个调用者在未命中与创建之间创建了 `NAME`，那次创建被拒绝，`--or-new` 选中另一个调用者造出来的那个而不是报告一次创建。不带该标志时，`--workstream` 对缺失的名字仍然失败，`--new` 对重名仍然失败。

不启动外壳就列出这些选择器可用的工作流：

```bash
ai-memory workstreams [--workspace NAME] [--project NAME]
ai-memory workstreams --limit 50 --json
```

列表限定在与 `run` 相同的 `(workspace, project, repository, worktree)` 身份之内，当前选择在前，其后按近期活动排序。每行含已链接的外壳与稳定的工作流 id；响应不暴露检出路径、仓库指纹或原生会话 id。

名字在 `--new` 时选定，之后可以纠正：

```bash
ai-memory rename-workstream --from typo-nmae --to refactor-db
ai-memory rename-workstream --workstream-id 01a04092-… --to refactor-db
```

两个选择器互斥；id 是 `workstreams` 打印的那个。重命名只动元数据。名字在检出内唯一，所以另一个工作流已占用的目标名被拒绝而非合并，且目标名按 `--new` 名字完全一样地校验。台账、已链接外壳与托管运行都以工作流 id 而非名字为键，其他什么都不动。这包括裸 `ai-memory run` 恢复哪个工作流以及列表顺序——两者保持原位，因为重命名刻意不碰 `selected_at` 或 `updated_at`。已在线的运行继续显示它启动时的名字，直到退出。

## 你需要它吗？

一开始多半不需要。只有钩子就已承载大部分连续性。

- 只想要一次交接时跳过它：任务中途退出 Claude Code，在同一目录打开 Codex，下一个会话从"你上次到哪、什么失败了、什么还开着"开始。这只需要 `install-hooks` 就能工作；完全不用 `ai-memory run`。
- 想让外壳自己的原生恢复（`claude --resume` / 选择器）在外壳切换后存活时用它。托管台账可移植地记录可见事件流，而同机外壳切换会按需暴露前一个原生会话更大的本地可见历史卷宗。因此 `ai-memory continue` 能在另一个智能体里以多于一份摘要的内容重开同一工作流，而不把原生转录上传到服务器。

从不在工作流中途切换外壳的话，默认路径更简单，留在上面毫无损失。

## 恢复有歧义的项目

较旧的安装可能包含两个都应答同一名字的已填充项目，比如 `widget` 和带遗留键 `widget` 的 `acme-widget`。名字解析刻意拒绝这种碰撞。唯一的检出路径并不能让服务器的名字选择器变得无歧义。

`run` 可以按工作区内稳定的 ID 选择既有项目：

```sh
ai-memory run --workspace default --project-id <project-uuid> claude
ai-memory run --workspace default --project-id <project-uuid> codex
ai-memory workstreams --workspace default --project-id <project-uuid> --json
```

有终端时，有歧义的 `run` 会提供调用者可写的匹配项目的编号选择。回车取消、不开运行。脚本收到含授权 ID 的可操作错误，必须传 `--project-id`；它们绝不自动选第一个匹配。候选查询检查有界数量的匹配并在更多存在时报告。目标项目没显示出来时，显式 ID 仍然可用。

准备成功后，客户端把解析出的 ID 记在 `<data-dir>/client-projects.json`。工作流发现期间一次显式的授权选择也会在读取成功后被记住。绑定包含规范化的服务器源与挂载、workspace、请求的项目、规范检出路径、以及仓库/worktree 指纹。变更过的远端、其他检出、服务器与作用域不复用绑定。服务器在每次请求时检查 workspace 成员资格与当前权限；本地记录不授予任何访问。不可读的本地注册表保持原样并回退到名字解析——它仍拒绝有歧义的名字。`resume` 在列出与启动工作流时用同一绑定。显式 `--project` 覆盖缓存的 ID；`--project-id` 在成功准备后替换该检出的选择。两种操作都不移动、合并或删除项目历史。

按 ID 选中的空工作流会开一个全新原生会话，而不是自动认领同一路径上发现的未链接会话。已在另一个项目或操作者之下捕获的原生会话被拒绝；已链接到所选工作流的原生会话仍可恢复。

按 ID 选择的运行要求可达的服务器。它们的 SessionStart 上下文与捕获钩子在校验启动操作者、活跃租约、外壳与原生会话之后使用运行所固定（pin）的项目。启动与初始绑定还要求原始检出。运行记录不含符号链接的检出，而 Antigravity 报告 shell 保持在 `PWD` 里的路径，所以在 Linux 与 macOS 上，两者不同时钩子还会把无符号链接的路径作为 `managed_cwd` 发送，两者都可能匹配。只有这个检查读它；路由与捕获排除保持报告的路径。在 `SessionStart` 上，Claude Code（`clear`、`resume`）、Codex（`startup`、`clear`、`resume`）与 Antigravity（应用内 `/clear` 之后）可以在同一作用域、操作者、检出、租约与外来会话检查之下，把活跃的固定运行原子地重新链接到全新或同作用域恢复的原生会话；带着已终结固定运行 ID 的过期共享 Codex 守护进程在 `SessionStart` 上落到对唯一活跃未链接运行的单候选认领。非 Codex 或非 `SessionStart` 的过期、失效或外来固定运行被拒绝，而不是按有歧义的名字路由。既有运行保留其原有的 marker/名字路由；附加的 schema 标志默认关闭。

`/workstream/runs` 与 `/workstream/recent` 的线上请求接受可选的 `project_id`，与非空 `project` 互斥。客户端为 ID 选择发送空 `project`，让旧服务器在创建任何东西之前就拒绝它。准备响应包含可选的 `resolved_project` 坐标；请求 ID 的客户端除非服务器确认那个确切 ID 与 workspace，否则拒绝启动外壳。使用 ID 选择前先升级服务器。纯名字客户端继续工作。

`POST /workstream/project-candidates` 接受 `workspace` 与 `project` 名字，返回 `candidates` 与 `truncated`。它无需 web UI 即可工作，使用常规认证中间件，只含可写匹配，返回 ID 与名字而不含服务器文件系统路径。

## 项目优先启动器

`ai-memory show` 反转通常「先 `cd` 再 `run`」的流程：选一个本地检出、选一个已安装的托管外壳、从那个检出启动。

```bash
cd ~/Projects
ai-memory show

# 仅结构化发现；绝不启动外壳。
ai-memory show --json
ai-memory show --json --no-scan
```

一次成功的托管准备刷新 `<data_dir>/client-projects.json`——一个私有客户端本地注册表，以免凭据的规范化服务器 URL 加 `(workspace, project)` 为键。服务器的 `/api/v1/projects` 响应只供项目元数据；它绝不暴露或选择服务器宿主的检出路径。这让笔记本与台式机把同一台远程家用服务器项目映射到不同的本地目录，而无需同步路径优先级或冲突。

默认选择器把有效的已保存链接与当前目录的有界深度 1 扫描合并。扫描识别常见项目标记、忽略符号链接与依赖/构建目录，并用与 `run` 相同的标记与仓库规则解析每个候选。`--no-scan` 只用已保存链接，`--workspace NAME` 过滤两个来源。选择器在合并两份列表之前跳过过期、改指向或作用域不匹配的链接。如果你在 `.ai-memory.toml` 里改了检出的项目，即使旧项目还在服务器上存在，扫描也能在新名字下列出它。一次成功的 `run` 保存新链接。

服务器暂时不可用时，已保存链接与扫描结果仍可选。来自选择器的基于名字的启动可以离线继续。按项目 ID 选中的启动要求可达的服务器。见[降级离线启动](/managed-workstreams/#降级离线启动)。

`rename-project` 之后，检出的 marker 可能仍写着旧项目名。选择器在新名字下列出已保存链接、并按检出绑定里保存的项目 ID 启动它，正如 `run` 在那个检出里的做法。与任何按 ID 选中的启动一样，那次启动需要服务器，所以服务器不可达时选择器拒绝它而不是降级。marker 改成了没有任何绑定能映射到所列项目的名字时仍被拒绝。`show`、`continue` 与 `resume` 把检出自己的 marker 名字连同 ID 一起传，这样它们从另一个目录运行时刷新的绑定仍与该检出匹配。

交互模式以 `+ New project` 开始。启动器接受一个可移植的小写 ASCII 目录名，在隐藏的暂存目录里构建标记、指令路由与智能体技能（Agent Skills），只在全部设置成功后才改名为正式目录。`--yolo`、`--fresh` 与尾部原生参数作用于所选外壳。非终端调用者必须用 `--json`；JSON 不能与启动参数组合。

## 从任何地方继续

裸 `ai-memory run` 继续当前检出，但其工作流查找以 `(workspace, project, repo 指纹, worktree 指纹)` 为键，所以调用者必须已在项目里。`ai-memory continue` 补上缺的那步、无需 `cd`：

```bash
ai-memory continue
ai-memory continue --workspace work
```

检出完全在客户端选择，依据是每次成功托管准备写进 `client-projects.json` 的 `linked_at` 戳。绝不问服务器用哪个目录——它不暴露宿主路径，且链接只有在本宿主重新校验后才能被信任。

启动之前，最新链接被复查两次：记录的路径必须仍规范化为自身（拒绝移动过或被符号链接替换的目录），且它必须仍解析到同一 `(workspace, project)`（拒绝会把本次会话记忆归档到不同作用域的检出）。任一检查失败的链接在 stderr 点名并跳过，尝试次新的链接。损坏的 `linked_at` 时间戳同样被报告、绝不视为可启动。落空绝不静默：外壳启动前总是打印选中的项目与路径。

选中检出后，启动就是该目录里裸的 `ai-memory run`，含自动外壳选择。`continue` 因此接受 `--workspace`、`--yolo`、`--fresh`，但不接受原生外壳参数或 `--executable`——后两者的含义取决于用户没点名的外壳。

## 挑选工作流

`ai-memory resume` 列出属于**当前检出**的全部托管工作流，然后在其中启动所选的具名工作流。其他仓库与同仓的兄弟 Git worktree 不在列，即使它们共享 workspace、项目名或远端 URL。从检出的子目录运行使用那个检出的 Git 指纹与最近的作用域 marker。想从任意目录恢复最新链接的检出，改用 `ai-memory continue`。

```bash
ai-memory resume
ai-memory resume --search auth
ai-memory resume --workspace work --limit 50
ai-memory resume --all        # 每个已链接的检出，当前检出在前
```

`--all` 恢复跨检出视图：它遍历客户端本地注册表（每个项目一条）里链接到这台服务器的每个检出，当前检出在前，每个检出用它自己的按指纹限定、完整分页的查询；`--workspace` 在任何请求之前过滤注册表，再也解析不了或查询不了的检出带一条说明跳过。列表读取稳定的仓库/worktree 指纹而不扫描工作树，所以大检出拖不住选择器。被选中的启动仍捕获它正常的 Git 检查点。检查点用 libgit2 而非 `git status` 读取工作树，所以它绝不运行该检出自己的 Git 配置点名的程序（`core.fsmonitor` 命令或 `filter` 驱动）：在 `--jail` 下智能体可以写那份配置，而检查点跑在宿主上。

用 Up/Down 在工作流之间移动，Left/Right 为高亮行轮换启动外壳。每一行在你导航时记住自己的选择。`auto` 是初始选择，保留裸 `ai-memory run` 对最新可用会话的发现；其余选择是宿主 `PATH` 里检测到的受支持外壳可执行文件。回车启动所显示的工作流/外壳组合。外壳退出时（包括 Ctrl+C 之后），工作流选择器带更新后的列表重新打开。Escape 清空非空搜索，搜索为空时回到 shell；Ctrl-C 总是取消。

直接输入即可按大小写不敏感的子串搜索过滤工作流名；没有搜索模式或前缀键。结果立即更新，每个可打印字符（包括 `j`、`k`、`q` 与 `/`）都是字面搜索文本。Backspace 删除一个字符，Ctrl-U 清空查询。回车直接启动高亮结果。方向键在不离开搜索的情况下导航与切换外壳。空结果不可选；编辑或清空搜索以恢复。

没有默认截断：CLI 逐页取有界的服务器页，选择器用 Up/Down、PageUp/PageDown、Home 与 End 滚动。`--search` 设定初始查询。显式 `--limit N` 在那次初始搜索**之后**限制结果数；不带 limit 清空或修改搜索即可浏览全部行。`--workspace` 检查当前检出解析出的 workspace，而不是切换到另一个检出。

当前选择领跑选择器，其后按近期活动。每行标明自己的 workspace/project、活动时长、选定的启动外壳与已链接的外壳。选择另一个外壳正是让既有工作流在另一个智能体里继续的方式。`--yolo` 与 `--fresh` 转发给最终的托管启动。

选择器不读私有的 `client-projects.json` 注册表，也不在这个检出没有工作流时回退到另一个检出。它在启动所选内容之前重新校验规范路径与解析出的作用域。服务器只收到既有检出本地列表所需的仓库/worktree 指纹，绝不收到宿主路径。它需要交互式终端；脚本可以在自己选定检出之后继续用 `ai-memory workstreams --json`。分页要求升级过的服务器；旧服务器忽略页偏移时，CLI 报告需要升级，而不是永远循环或静默给出截断的列表。

## 自动外壳选择

不带外壳名时，`ai-memory run` 检视 Claude Code、Codex、OpenCode、Pi、Crush、Kimi Code、Command Code 与两个 Kiro CLI 引擎的检出本地会话。扫描 OpenCode 会话之前，它对确切的 `opencode` 可执行文件探测一次，并把解析出的主版本用于发现、启动、自动接线与转录导入。可执行文件查找、版本探测与子进程启动共享一份带 `--env` / `--env-file` 覆盖的捕获环境，含 Windows 上大小写不敏感的 `PATH`/`Path` 替换。缺失、畸形、超时或不受支持的 OpenCode 探测只跳过 OpenCode；发现继续用其余每个可用外壳。空工作流自动恢复最新会话。已建立的工作流上服务器状态优先：ai-memory 恢复最近关联且仍有可用本地会话的外壳。它绝不因另一外壳的文件时间戳更晚就选择更新但过期的会话。Kiro 的 v2 与 v3 候选共享一个服务器智能体身份，但选中的原生引擎风味保持精确。OMP、Grok、Antigravity、Copilot、Gemini 与 Qwen 保持显式可用但不进自动池。OpenCode 解析出的主版本只向池贡献一个适配器，所以共享的 V1/V2 存储绝不重复候选。

OpenCode V2 通常把每个用户委托给一个后台服务。那个服务保留启动它的那次启动的环境，所以它内部的插件会为之后每个会话报告那次启动的 run id，服务器会拒绝那些事件与上下文请求。托管启动因此加上 `--standalone`，除非你传 `--server`。生成的插件也忽略共享服务继承来的 run id，所以用裸 `opencode` 打开的会话被当作普通会话捕获。已在运行的服务保留其旧插件，直到 `opencode service restart`。

裸模式接受包装器选项但不接受外壳原生参数或 `--executable`——含义取决于选中的外壳。在自动池无会话的新目录里，它退出而不创建工作流，并建议显式的 `ai-memory run <harness>` 命令。

## 首次托管启动

本来为空的工作流可以认领所请求外壳的既有原生会话之一。交互式启动时，ai-memory 检视该外壳的存储而不修改它，列出至多八个记录的工作目录匹配当前检出的近期会话。选一个恢复它、回车接受最新候选、或选 `0` 开新会话。绝不提供来自另一检出的会话。

认领只是引导操作。任何外壳关联了原生会话或贡献了可移植消息/工具/压缩历史之后，工作流即建立。例如 Claude 建立了它而 Codex 尚未加入时，`ai-memory run codex` 创建全新 Codex 会话并注入 Claude 工作流历史。它不检视也不选择更早的无关 Codex 会话。之后回到 Codex 恢复已关联到该工作流的那个 Codex 会话。

显式原生选择器永远优先。`--new NAME` 总是为新工作流创建全新原生会话。脚本/非交互调用与无终端输入的启动跳过选择器、全新开始。在产出原生会话或可移植历史之前就退出的启动不消费之后的认领机会。

添加 ai-memory 持有的恢复选择器之前，启动器在不修改原生存储的情况下检查确切关联的 id。转录被删除、清空或随沙箱 overlay 丢失时，ai-memory 全新开一个原生会话，并在观察到该会话时重指同一工作流。不可读或畸形的存储被报告、但不被误当缺失会话。Codex 会把一周没写的 rollout 压缩成 `rollout-*.jsonl.zst`，并在 `codex resume` 重开它时还原成纯文件。压缩副本算作关联会话，所以启动恢复它，转录导入也像读纯文件一样读它。用 `ai-memory run --fresh <harness>` 刻意跳过关联会话与认领选择器。`--fresh` 不能与原生 resume、continue、session 或 fork 选择器组合。全新的交互式启动仍会把关联会话导出为 `AI_MEMORY_PREVIOUS_SESSION_HISTORY`（当它在本地可得时）。这在外壳的新会话用不同配置家时很重要：外壳能读到有界的、经检出校验的旧会话，而 ai-memory 不必把它拷进服务器。

Codex 会话内的 `/new` 命令不暴露可信的父线程关系。所以 ai-memory 绝不猜新线程拥有托管工作流。关联线程在 `/new` 之后没确认其上下文就退出时，包装器解释下一个托管运行必须显式选中目标线程。

Codex 为它孵化的每个子智能体、以及内部线程（如 Guardian 评审者），在与启动它们的会话同一个日期目录里写 rollout。它们的 `session_meta` 写明角色（`source.subagent` 或 `source.internal`，或 `thread_source` 为 `subagent`、`guardian_review` 或 `memory_consolidation`）。ai-memory 绝不把其中之一列出、认领、恢复或导入为它自己的会话，所以最后写的子智能体不会取代顶层会话成为 `ai-memory run codex` 恢复的那个。Codex 在任何情况下都拒绝直接恢复多智能体 v2 子智能体（#2951）。

关联会话缺失而检出仍保有该外壳另一个会话时，点名外壳的交互式启动仍然全新开始，但也会点名最新的那个及其恢复它的原生选择器（比如 Codex 的 `resume <id>`）。在外壳名之后带上那个选择器再跑同一命令就是显式选择器，于是改为关联那个会话。启动器绝不自行挑选，它也无法判断那个会话是否在另一个终端里打开或已链接到另一个工作流；认领始终只是引导操作。

你 fork 了一个 Codex 会话而原会话仍链接在工作流上时，`ai-memory run codex` 仍恢复原会话。要把同一工作流切到 fork 上，在同一检出里运行：

```bash
ai-memory run codex resume <fork-session-id>
```

托管运行成功结束后，fork 成为该工作流当前的 Codex 会话。之后不带会话 ID 的运行恢复 fork。工作流保留它已从原会话导入的历史。

## 一台服务器上的多个托管会话

运行在线时，未指名作用域的 MCP 调用都去它启动时所在的项目，即使另一个会话把别的项目设成了最后活跃的（#2620）。这需要一个在每次调用时点明自己会话的客户端：Codex 与 OpenCode 2 是这样，Claude Code 经会话感知桥（`ai-memory install-mcp --client claude-code --session-aware --apply`）也是。显式 `workspace` 与 `project` 仍然优先。每种接法及其限制见[托管启动](/auto-scope/#托管启动)。

## 每次运行发生什么

1. 宿主客户端解析正常的 workspace/project 作用域与稳定的仓库加 worktree 指纹。当项目就是该检出 git 远端推导出的规范路径名时，客户端还发送那个远端身份，服务器把运行开在钩子捕获为该检出使用的项目里：已带该身份的那个，否则其仓库路径包含 cwd 的项目——由写入者就地认领。因此在记录身份之前用别的文件夹名建的项目会被复用，而不是在推导名下孪生出一份（#1182）；来自 `--project` 或 marker 的名字仍按名字路由。身份背书的项目还带着遗留 basename 时，这次授权写入把同一个 UUID 升级为它的规范路径名，并在开租约之前刷新 wiki 作用域清单；提交后的清单失败作为 `manifest_warning` 返回——无论成功还是之后的准备错误——跨繁忙重试与租约等待保留第一条警告、由 CLI 只打印一次、并留给启动修复。纯请求校验（含互斥的工作流选择器）在升级之前运行。它开一个 90 秒可续期租约。一个工作流同时至多一个写入者，所以两个终端不能静默竞逐其原生会话指针或投递游标。
2. 裸模式解析正确的可用外壳。空工作流时，显式交互适配器可以提供匹配的本地会话供一次性认领。否则适配器按序透传原生参数，只在用户未提供时添加创建/恢复选择器。
3. `AI_MEMORY_RUN_ID` 把生命周期钩子标记为托管。当准备选出的外壳不同于最新链接的那个时，运行在目的地链接改变新旧次序之前固定住那个先前的外壳/会话身份。宿主针对该检出重新校验它，并在可得时经 `AI_MEMORY_PREVIOUS_SESSION_HISTORY` 暴露一份私有的本地可见历史卷宗；不向服务器发送路径或卷宗内容。SessionStart 关联真实的原生会话并只注入该会话未见过的可移植事件。没有 SessionStart 钩子的 Crush 经临时的 `options.global_context_paths` 条目收到同一有界数据包。Kimi Code 触发 SessionStart 但丢弃其 stdout，所以 kimi 适配器的 SessionStart 钩子只捕获事件——既不取数也不关联。UserPromptSubmit 钩子发起带原生 `session_id` 查询参数的 `/handoff` GET；服务器关联会话并原子渲染数据包，Kimi Code 把钩子 stdout 作为用户消息注入到回合之前。待处理的单次交接保持叠加性：它排在托管数据包之前，两者的投递认领只在完整交接/数据包/简报响应组装完毕后一起提交。与本项目无任何关联的手工交接改为按 id 提供（#2620）而不是被认领：它没有记录源会话、其 `cwd` 在别处、其项目是猜的或早于 3.8。用 `memory_handoff_list` 列出它、按 id 接受它，或让它留着。直接启动继续用同一交接路径、不带托管数据包。
4. 子进程退出时，ai-memory 读原生转录存储而不修改它。命令行点名（或孵化前选中）的会话就是它读的那个。否则运行期间在其 `AI_MEMORY_RUN_ID` 之下关联的会话——即便是工作流当前那个——只要原生存储为这个检出保有它就被读；只有没有这种链接时才找检出里最新的会话，而那里的并发启动可能拥有它。可见的用户/助手消息、已完成的工具调用/结果、压缩摘要与非变更的 Git 检查点进只追加的工作流台账。隐藏推理与不支持/私有记录被排除并记为提取损失标注。超过 1 MiB 单记录上限的记录同样如此——通常是工具结果里的图片：跳过它而不是让导入失败，并用一条标注记下缺口。因为被跳过的记录可能是一次工具调用，那一回合里之后不带调用 id 的结果被视为有一个未知调用。检出的 `[capture] ignore_paths` 在上传之前生效，用与活动钩子相同的判定表：被排除的工具调用及其结果绝不进台账，策略无法证明安全的调用只保留其工具族，调用已被更早运行导入的结果在策略之下被丢弃。消息不受影响。允许清单捕获模式下，没有 marker 的检出根本不上传事件——活动钩子在那里不发任何事件；运行仍会收尾。

   Claude 进程在 `/clear` 开启新对话时可以把一次运行写在多个原生转录里。启动器枚举那些延续，把每个被放弃的转录按从旧到新导入为非末段的台账段，然后才在最新会话上收尾运行。于是 `/clear` 之前的回合保留其原生的会话身份，而下一个托管启动仍恢复最后一次 `/clear` 之后的对话。

   对按 ID 选择的运行，Claude 的 `source: "clear"` SessionStart 也会更新活动钩子绑定，捕获在启动器退出之前继续。这种转换要求同一操作者、外壳与检出、活跃租约与当前 Write 权限。普通事件不能改绑定；为已放弃原生会话重放的 `clear` 被拒绝。先前的转录仍留在工作流的原生会话历史里，所以会话内 `/resume` 回到它（`source: "resume"` 的 SessionStart）在同样检查下把绑定移回去。`resume` 只对这条工作流已持有、且没有其他在线运行当前持有的原生会话准入。

   Antigravity 应用内的 `/clear`（别名 `/new`）同样开新对话，但其钩子 payload 并不说，而智能体当工具跑的 `agy -p` 继承 run id、看起来一样。原生钩子因此读 `history.jsonl`——`agy` 把该命令记在其关闭的对话之下——并点名那个对话。服务器只在该运行仍持有被点名对话时移动按 ID 选择的运行。退出时启动器先导入并收尾被关闭的对话、再处理最后一个。shell 与 PowerShell 回退钩子不读历史，所以用它们时 `/clear` 之后的事件仍被拒绝。在 `agy` 里用 `/resume` 切回更早的对话同样不移动运行。

   你回过头去的外壳恢复它自己的对话，其会话已被上一次运行结束。它仍收到台账自其上一回合以来新增的一切。这种情况下待处理的交接保持打开，因为已结束的会话不能认领一条。Claude Code 把钩子响应限制在 10,000 字符，所以那里数据包省去已完成的工具步骤与导入标注、缩短检查点、然后丢弃最旧的消息。仍然太长的消息丢中段、保结尾。另一个未完成会话的恢复快照与 profile digest 只在有剩余空间时才包含。

   每个投递的工作流数据包以版本化来源标记开头。若 Claude Code 持久化了该数据包且其 `Read` 工具返回它，Claude 转录归一化器排除带标记的结果，而不是把投递过的历史再喂进台账。它也识别带标记前的数据包头，以兼容既有原生会话。
5. 导入用确定性事件 id、增量源游标、不可变的净化 JSONL 片段与有界批次。长转录按有界页流入（每次托管退出至多 16 页，每页 4,096 个事件、32 MiB 序列化事件字节、32,768 条源记录或 64 MiB 源字节），每页之后单调推进 `source_cursor`，并把 `[capture] ignore_paths` 的工具调用排除跨页携带，所以峰值内存限于单页之内，后面的运行从上一次运行停下的地方继续。重试不能重复历史。保留原生进程的退出码。
6. Command Code、Kiro CLI 与 Antigravity CLI 没有原生的会话结束钩子，所以对它们，运行随后自己收尾该会话（恢复之后再次如此），如同 `ai-memory finalize-session --reopen` 那样：摘要、交接与选择启用的 SessionEnd 整编。它只对命令行点名、孵化前选中或运行期间关联的会话这样做，绝不对它只能去找的会话。收尾失败时，它打印应改跑的确切 `finalize-session` 命令。在 `ai-memory run` 之外，无头的 `agy -p --output-format json` 运行会在 stdout 上发 `conversation_id`（[Antigravity 无头文档](https://antigravity.google/docs/cli/headless/)），脚本可以把它传给 `ai-memory finalize-session --agent antigravity-cli --session-id <id>`。

下一个外壳收到一段有界的近期增量——因为没有智能体上下文窗口能安全吸收无界转录。完整可见台账在托管智能体进程内部保持可检索：

```bash
ai-memory workstream-search "scope resolver decision"
ai-memory workstream-search --limit 50 --json "failed migration"
ai-memory workstream-search --before-sequence 42 --limit 20
```

`AI_MEMORY_WORKSTREAM_ID` 在子进程内自动提供 id。从另一个 shell 用时，显式传 `--workstream-id <uuid>`。不带文本查询传 `--before-sequence <seq>` 可向后翻阅比 `<seq>` 更旧的事件（`--before-sequence` 与非空文本查询组合会被拒绝）。用一页上的最后序号作为下一个游标。空页结束历史。服务器返回序号不早于游标的事件时，CLI 在打印该页之前以错误退出。游标支持需要把旧服务器升级到 3.7 或更新。检索结果保留源外壳、角色、事件序号与内容。历史工具活动标注为已完成的证据，绝不能作为待处理调用重放。

OpenCode V1 工具失败把它可见的 `state.error` 文本作为结果贡献，台账元数据里带 `status: "error"` 与 `is_error: true`。成功的调用保留其普通的 `state.output` 结果。

OpenCode 2 工具失败把它可见的错误文本作为结果贡献，台账元数据里带 `status: "error"` 与 `is_error: true`。成功的调用保留其普通的 `state.content` 文本部件。

OpenCode 2 压缩消息把其 `summary` 导入为压缩事件（失败压缩没有摘要时则是 `error.message`）。V1 适配器早已同样导入压缩部件。

Crush 游标对最新一秒时间桶里的每条消息修订做指纹。这保住了 UUID 排序在先前游标之前的插入、以及原生时间戳未前进的编辑。精确恢复区间还保留捕获的端点指纹，所以同一秒内更晚写的修订不会被拉回更早的区间。每次导入从同一个 SQLite 快照读它的事件与游标，并发的原生写入仍留给下一次导入。基线游标时间戳与修订指纹也共享一个快照。

OpenCode V1 与 OpenCode 2 游标以同样方式做指纹，对象是最新的 `time_updated` 毫秒桶。两个原生存储都用 `Date.now()` 而非唯一修订号盖 `time_updated`，所以就地更新保持同一 `(time_updated, id)` 对；边界指纹让下一次导出重发同毫秒修订或更低 id 的插入而不重放未变记录。这些指纹之前持久化的仅游标对仍可反序列化，并保留其原有的严格 id 顺序扫描。

search 与 tail 还返回可选的 `source_record_id` 与 `metadata` 字段。文本 CLI 把源记录与关联元数据按转义 JSON 打印；`--json` 为消费者保留这些字段。没有它们的旧服务器响应仍可读。启动上下文数据包保持既有格式并省略这些附加字段。

来源标签与字符串元数据值在 512 字节 UTF-8 上限**之前**用服务器配置的净化器净化。元数据允许清单与随附适配器匹配：字符串 `tool`、`tool_call_id`、`tool_use_id`、`parent_id`、`summary_type` 与 `status`；布尔 `is_error`；有符号 32 位 `exit_code`；无符号 64 位 `loss_count`。未知键、嵌套对象、数组与错误标量类型被丢弃。空元数据被省略。这些标签描述不可信的历史证据；它们不能独立授予权威、选择项目或证明一次工具成功。

同样的净化与允许清单在 search/tail 期间保护遗留 SQLite 行，而不改写它们。畸形元数据或超过 16 KiB 的遗留转储不返回元数据。既有 raw 片段不被一次读取改写。台账的 FTS 查询、排序、顺序与限制保持不变；来源信息在既有事件查询里取，无需额外的逐结果 SQL 读取。

`event_id` 仍是去重键。原生适配器在来源脱敏之前从原始来源派生它，所以截断或脱敏两个来源标签不能合并不同的事件 id。重复一个事件在其稳定身份（`agent`、`native_session_id`、`kind`）匹配时是 no-op。首次索引的内容、角色、时间戳与来源信息保持不变，即使后来的上传不同或净化器的模式变了。这也允许重放超出今日写入界限的遗留行；读取时的来源净化仍然生效。改变稳定身份被拒绝，SQL 批次回滚。被拒绝的不可变 raw 片段不被索引；纠正后的重试可以导入有效批次而不为被拒的那份推进历史。已结束运行对迟到事件保留既有 no-op 行为，含新事件 id；其历史与最新序号不前进。

以 `managed-run:` 开头的客户端事件 id 在 raw 存储之前被拒绝，含对已结束运行的重试。这个命名空间属于服务器的检查点与提取损失事件，它在完成活跃运行时追加它们。

## 降级离线启动

显式 `--project-id` 或为启动选中的缓存检出绑定，对恢复与新建工作流都要求可达的服务器。服务器授权并确认所选项目 ID。降级启动日志（journal）与暂存的钩子事件按 workspace 与 project 名恢复。如果你本想用基于名字的路由，给 `ai-memory run` 传 `--project NAME`。这会选择名字来取代缓存绑定。

托管启动器先发 `GET /healthz`。任何 HTTP 回答都算可达，包括旧服务器的 404。探测失败时，基于名字的启动可以离线继续，除非显式要求服务器。启动器打印它试过的 URL 并启动外壳。

- **运行期间不可用**：没有工作流租约或跨外壳上下文数据包、立即转录导入或交接投递。任何需要服务器的东西都不跑：没有 prepare、租约、链接、心跳、上下文取数、状态检查、收尾或导入。
- **事后恢复**：恢复要求 `ai-memory run` 客户端与服务器都升级到提供 `ai-memory recover` 与现代逐项钩子确认的发布。外壳的 ai-memory 生命周期钩子（若已安装）在本地暂存事件。子进程退出后，启动器发现其原生会话，并只把有界元数据（绝非转录内容或机密）追加到仅所有者可读的本地恢复日志（journal）。服务器回来时运行 `ai-memory recover`：在暂存的排他排放锁之下，它先隔离与每个日志会话相关的条目，排放无关条目，然后重新导出确切的原生转录，并经既有的净化 `/hook/batch` backfill 路径重放会话开始、内容与会话结束。成功的重放删除隔离；失败则恢复隔离。Antigravity 的转录读不回确切的结束位置，所以其降级启动仍被显式记为仅暂存（spool-only），恢复绝不调用其导出器。下一个恢复该对话的托管启动会导入台账缺的东西。其相关条目被隔离，日志只有在它们的持久投递被确认之后才以 `recovered-via-spool` 清除。空暂存、相关的先前丢弃、或没有钩子证据的启动保持记档并带手动修复状态。稳定的恢复摄取键在会话/项目删除之前保留确切的会话、智能体、事件种类与净化后的事件身份；普通写入者不能为另一个事件预占一个。普通钩子键仍在 30 天后过期。断供期间既有 MCP 注册仍退化为不召回，而不是阻塞会话。
- **会话**：因为没有租约，就没有对同一检出里另一个启动器的互斥，所以降级启动绝不隐式认领或恢复会话。显式原生会话选择器仍恢复点名的会话；这种恢复之前，启动器持久化原生适配器确切的启动前游标，恢复只导出其后的记录。那个游标无法被证明时，启动保持可用但不为自动重放记档。否则启动器在孵化前快照检出本地候选，只在恰好出现一个新会话时记档。歧义的并发启动不记档，并打印手动恢复动作 `backfill --force --session <id>`。
- **自动接线**：首次启动的钩子安装仍发生（它是本地且幂等的，且捕获必须在离线时暂存），但不会为已不可达的服务器注册 MCP 条目、也不写完成哨兵，所以下一次在线启动完成接线。既有注册绝不被触碰。
- **归属**：子进程启动时不带 `AI_MEMORY_RUN_ID` / `AI_MEMORY_WORKSTREAM_ID`，所以其 SessionEnd 钩子无法把会话归属到一个从未发生的服务器运行。
- **退出码**：返回子进程自己的退出码；启动本身不是错误。

子进程退出时，启动器打印：该运行未记录在服务器上、本地还有多少钩子事件处于暂存、以及该运行已为 `ai-memory recover` 记档。日志上限 256 条；满了之后它以可操作的警告拒绝新条目，而不是逐出未恢复的工作。它以仅所有者可读的本地状态原子写入；Unix 锁打开用 `O_NOFOLLOW`，原子替换在 rename 之前立即复查目标。Windows 应用仅所有者 ACL 并拒绝发现的符号链接，但 reparse-point 竞态加固仍需 PR `windows` CI lane 才能合并。暂存事件单独有界：在配置的失败排放轮数（默认 8）、7 天年龄或 10,000 文件暂存上限之后被丢弃。计划内断供设 `AI_MEMORY_HOOK_SPOOL_MAX_ATTEMPTS=0` 只禁用按次数丢弃（见 `docs/install.md`）。

服务器在运行**中途**死掉（租约已取得之后）时，退出码仍被保留。日志记录原始 run id、原生会话定位器、绝对存储路径与退出码；仓库分支与路径状态不持久化。恢复重试校验确切的有序语义转录区间与原生身份，并省略重新生成的检查点，所以停机期间的仓库变化不被声称为失败运行的状态，成功的收尾也不能创建第二个检查点事件。`ai-memory recover` 用所有者授权的 `/recover/finish` 路由恢复已过期的原始运行，仅当没有更新的运行取代它；顺序是显式的 `(started_at, SQLite 插入顺序)` 元组，所以时间戳并列不能复活更旧的运行。另一操作者、被取代的运行、以及任何不是对已索引事件/游标/退出状态精确重放的已结束运行 payload 仍被拒绝。成功的条目被移除，失败的条目带着有界的净化原因留下。每次日志请求与整个日志轮都有时间预算。丢弃了任何东西的暂存轮被报告为不完整并保留全部日志条目；相关条目在那轮之前被隔离，只能在之后的干净轮与精确转录重放之后删除。服务器仍不可达时，`recover` 成功退出并打印剩余的暂存/日志计数与启动指引。服务器可达但日志不可读时，`recover` 仍排放钩子暂存。它保留日志待修复、把其错误与暂存计数一起报告，并以状态 1 退出。

要求基于名字的启动必须有可达服务器：传 `--require-server`、在 `config.toml` 里设 `run.require_server = true`、或导出 `AI_MEMORY_RUN_REQUIRE_SERVER=true`。错误给出探测 URL，智能体绝不启动。

离线警告与要求服务器时的错误都点名探测请求的 URL：`<server>[<base path>]/healthz`。客户端日志记录每次探测及其 URL、结果与耗时：失败的探测记在 `warn`——默认日志级别可见，有回答的记在 `debug`。被拒连接在毫秒级失败；永不回答的宿主吃满 2 秒探测超时并记 `timed_out=true`。

## 原生身份隐私

新的托管绑定只接受满足以下条件的确切原始原生身份：非空、至多 512 UTF-8 字节、无控制字符与不安全的不可见格式化、且不被隐私清洗器改变。ID 绝不被修剪、规范化、截断或替换成脱敏占位符来让绑定成功。既有厂商 ID 与生成的全新会话 UUID 仍受支持。每个适配器保留自己的路径与选择器限制。

启动器在恢复或使用原生存储之前校验来自旧服务器的已准备与已链接 ID，并在序列化之前校验收尾身份。配置的隐私规则也适用于启动后状态与发现的 ID——在转录导出与收尾传输之前。HTTP 入口在片段写入之前应用配置的隐私规则；写入者也在链接/导入 SQL 之前校验身份，位于收尾时既有的所有者与当前 Write 检查之后。被拒绝的钩子自动链接仍让常规的净化共享观察捕获与遗留 UUID/v5 会话路由完好。没有原生 ID 的运行保留其既有的未绑定检查点行为。

`workstream-search --json` 保留其既有 String 字段：无效的历史 `native_session_id` 以 `""`（UNKNOWN）返回，它不能用于新的托管绑定。有效身份保留其确切字节。存储值、事件内容、行、源游标与共享历史不被改写。CLI 对旧服务器响应重复这一隐私投影。

这条边界只确立身份表示与隐私。它不证明原生文件存在、不认证来源 ID、不把运行与事件关联、也不确立工具结果。SQL 拒绝仍是事务性的；这一变化不添加原子的磁盘/SQL 封印，也不改租约/重试策略。

## 原生适配器行为

| 外壳 | 全新原生会话 | 回到原生会话 | 只读来源 |
|---|---|---|---|
| Claude Code | 生成 `--session-id` | `--resume <id>` | `~/.claude/projects/**/*.jsonl` |
| Codex | 原生默认创建 | `resume <id>` | `~/.codex/sessions/**/rollout-*.jsonl`，或 Codex 为闲置一周的 rollout 保留的 `rollout-*.jsonl.zst` 副本（两者都在时纯文件优先） |
| OpenCode V1 | 原生默认创建 | `--session <id>` | `~/.local/share/opencode/opencode.db` 只读打开；确切的启动可执行文件报告主版本 1 时选中 |
| OpenCode V2 | 原生默认创建 | `--session <id>` | 同名 `opencode.db` 文件，用 `session_v2`/`session_message` 表，OpenCode 2.6 起还有 `session_part` 里的助手部件；确切的启动可执行文件报告主版本 2 时选中 |
| Pi | 生成 `--session-id` | `--session <id>` | `~/.pi/agent/sessions/**/*.jsonl` |
| Crush | 原生默认创建 | `--session <id>` | `<data dir>/crush.db` 只读打开：取 Crush JSON 配置里的 `options.data_directory`，否则向上到 git worktree 根最近的 `.crush`，否则 `<cwd>/.crush` |
| Kimi Code | 原生默认创建 | `--session <id>` | `$KIMI_CODE_HOME/sessions/*/*/agents/main/wire.jsonl` |
| Command Code | 原生默认创建 | `--session <uuid>` | `~/.commandcode/projects/*/<uuid>.jsonl` |
| Kiro CLI v2 | 原生默认创建 | `--resume-id <uuid>` | `$KIRO_HOME/sessions/cli/<uuid>.jsonl`（加同级 `<uuid>.json` 元数据） |
| Kiro CLI v3 | 带显式 `--v3` 的原生默认创建 | `--v3 --resume-id <v3_id>` | `$KIRO_HOME/sessions/<checkout-bucket>/<v3_id>/messages.jsonl`（加同级 `session.json` 元数据；`<v3_id>` 是 `sess_<uuid>` 或 v2 迁移来的 `cli_<uuid>_<suffix>`） |
| OMP | 原生默认创建 | `--resume=<id>` | `<agent dir>/sessions/**/*.jsonl`，或下文描述的 XDG 会话目录 |
| Grok Build CLI | 生成 `--session-id` | `--resume <id>` | `$GROK_HOME/sessions/*/*/chat_history.jsonl` |
| Antigravity CLI | 原生默认创建 | `--conversation <id>` | `~/.gemini/antigravity-cli/conversations/<id>.db` 元数据；用户提示词来自 `history.jsonl`；可见回复与执行记录（及 print 模式提示词）来自该对话有界的 `brain/<id>/.system_generated/logs/transcript{,_full}.jsonl` |
| GitHub Copilot CLI | 生成 `--session-id` | `--resume=<id>` | `$COPILOT_HOME/session-state/<uuid>/events.jsonl`（`COPILOT_HOME` 默认 `~/.copilot`） |
| Gemini CLI | 生成 `--session-id` | `--resume <id>` | `$GEMINI_CLI_HOME/.gemini/tmp/<project>/chats/session-*.jsonl`（`GEMINI_CLI_HOME` 默认 `$HOME`） |
| Qwen Code | 生成 `--session-id` | `--resume <id>` | `<base>/projects/<sanitized-cwd>/chats/<uuid>.jsonl`，`<base>` 是 `$QWEN_RUNTIME_DIR`，否则设置的 `advanced.runtimeOutputDir`，否则 `$QWEN_HOME`，否则 `~/.qwen` |
| JetBrains Junie CLI | 原生默认创建 | `--session-id <id> --resume` | `$JUNIE_HOME/sessions/<id>/events.jsonl`（加同级 `summary.json` 元数据；`JUNIE_HOME` 默认 `~/.junie`） |

OMP 的智能体目录在默认 profile 下是 `~/.omp/agent`、具名 profile 下是 `~/.omp/profiles/<name>/agent`。`PI_CONFIG_DIR` 相对用户家目录改变 `.omp` 根。默认 profile 也可以用 `PI_CODING_AGENT_DIR`。在 Linux 与 macOS 上，当那个 OMP 目录存在且智能体目录未被迁移时，会话移到 `$XDG_DATA_HOME/omp/sessions`，具名 profile 则是 `$XDG_DATA_HOME/omp/profiles/<name>/sessions`。

Command Code v3 转录自描述且只追加。适配器要求 UUID 文件名、头 id 与规范头 `cwd` 一致才做发现或恢复。其 1.14.1 允许清单对照过完整性匹配的发布包与净化的真实夹具。它导入可见消息、压缩与分支摘要，保留 `parentId` 作分支出处，并排除隐藏思考、图像、外壳注入的消息、提供方/模型元数据、custom/Mod 记录与每个 sidecar。未知转录版本在审计前失败关闭。默认可执行文件在 Unix 上是 `command-code`、原生 Windows 上是 `cmdc`；`commandcode`、`cmdc`、`cmd` 是被接受的启动别名。用户的 `--session`、`--resume`、`--continue` 与 fork 确切选择保持权威。实验性的非沙箱 Mod API 不被使用。

显式原生选择器——如 Claude 的 `--resume`、OpenCode 的 `--session`、Codex 的 `resume`、Antigravity 的 `--conversation` / `--resume` / `-r` / `--continue`、Copilot 的 `--resume` / `--continue` / `--session-id` / `--connect`、Gemini 的 `--resume` / `-r` / `--session-id` / `--session-file`、或 Qwen 的 `--resume` / `-r` / `--continue` / `-c` / `--session-id` / `--fork-session`——优先。ai-memory 关联选中的原生会话并重置无关的适配器游标，而不是假设它属于旧会话。Claude 的 `--resume` 也接受会话名或转录的绝对路径；两者都不是会话 id，所以 ai-memory 关联会话在启动时报告的 id。从 `~/.claude/projects` 之外按路径恢复的转录被关联但不导入，因为适配器只读那个目录。fork（Claude、Grok 或 Command Code 的 `--fork-session`，OpenCode 的 `--fork`）会写一个新会话，所以 ai-memory 不再期望运行继续它 fork 自的那个会话。它改为关联 fork 报告或写的会话，或 Claude/Grok 的 `--session-id` 点名的 id。

关联的 Claude 会话是仍在守护进程里运行的 Claude Code 后台会话时，Claude 在带其他标志时拒绝 `--resume <id>`（在 Claude Code 2.1.287 上见于 `--model`、`--effort` 与 `--dangerously-skip-permissions`；裸 `--resume` 可以附接）并指向 `claude attach <id>`。只有转录显示会话在后台跑过（`sessionKind: "bg"`）时，ai-memory 才查 `claude agents --json --cwd <checkout>`。当它把该会话列为本检出里活着的后台会话时，改用列表里的短 id 启动 `claude attach <id>`。原生参数不传给 attach 客户端。在 Claude Code 2.1.288 生命周期验证里，attach 客户端没有观察到新的 `SessionStart`；后台工作者的钩子带的是后台会话 id。经 attach 投递待处理工作流上下文数据包仍未验证：那次验证没有演练待处理数据包。启动器报告这一限制并抑制 attach 的缺确认警告。（#1052）

attach 客户端分离或提前退出时，托管运行以客户端的退出状态收尾，并导入收尾时可得的关联转录。它既不停守护进程、也不等后台回合完成；那次导入之后写的事件留在其外。同一次验证里，Ctrl-Z 以退出码 0 分离，只终止 attach 客户端产出退出码 1，而守护进程继续、在运行结束后发 `Stop`。

失败、不可用或意外的 `claude agents` 列表保留原生 resume 及其原有标志。那个回退仍可能撞上 Claude 对带标志恢复活跃后台会话的拒绝。生命周期测试注入了退出码 127 的列表与一个不兼容的 JSON 对象，然后演练了真实 resume 与后端；没有 `agents` 的更旧 Claude 二进制未测。这些观察记录在 [PR #1067 生命周期验证](https://github.com/akitaonrails/ai-memory/pull/1067#issuecomment-5962340148)。

Claude Code 后台会话在 Claude Code 守护进程里运行、独立于 attach 客户端。它们的钩子用守护进程工作者继承的环境：2.1.288 验证观察到来自更早启动的 `AI_MEMORY_RUN_ID`，不同于当前的 attach 运行。所以守护进程钩子本身并不能识别当前附接的运行。托管 Claude 会话附接到一个后台会话时（对显示为"running in the background"的会话 `/resume`），对话在后台会话的转录里继续。运行结束时，ai-memory 找一条运行期间写的转录，其 `sessionKind: "bg"` 记录把运行自己的会话点名为被附接的客户端、把本检出名点为 `cwd`，并在那个后台会话上收尾运行，于是下一次启动恢复它而不是空的前台会话。被另一次启动附接的后台会话绝不被夺走。（#1050）

Crush 没有可关联其会话的钩子：全新 Crush 启动认领它运行期间创建的那一个顶层会话（其标题与子智能体会话不算），同一存储上另一次启动也创建了一个时则什么都不导入并警告；用 `--session <id>` 恢复那个会话以链接它。`--continue` 按同样条件认领它触碰的那一个会话。数据目录在项目之外时（全局 `data_directory` 就是如此），其他项目的会话共享它、Crush 也不逐会话记录目录，所以运行只认领在本项目里编辑过文件的会话（其子智能体的编辑算数），且仅当它是唯一一个；否则什么都不导入并给同样警告。存储的真实位置说了算，所以符号链接到共享目录的 `.crush` 就是共享的。编辑过本项目文件的其他项目的会话仍算作本项目的。

Pi 与 OMP 的 `--session-dir` 值和 Crush 的 `--data-dir` 值原样透传并用作只读导入根。不带 `--data-dir` 时，ai-memory 像 Crush 一样找 Crush 的数据目录，只是不跑 `crushrc` 去读只在那里设置的一份；那种情况传 `--data-dir`。原生存储环境覆盖也被尊重：`CLAUDE_CONFIG_DIR`、`CODEX_HOME`、`XDG_DATA_HOME`、`PI_CODING_AGENT_SESSION_DIR`、`PI_CODING_AGENT_DIR`、`KIMI_CODE_HOME`、`KIRO_HOME` 与 `GROK_HOME`，外加 OMP 的 `PI_CONFIG_DIR`。OMP profile 选择依次看开头的 `--profile`、`OMP_PROFILE`、`PI_PROFILE`。具名 profile 忽略 `PI_CODING_AGENT_DIR`。命令行更靠后的 `--profile` 留给 OMP；用 `OMP_PROFILE` 或 `--env OMP_PROFILE=<name>` 让 ai-memory 能解析同一 profile。

空白目录覆盖（空值或纯空白值）算未设置。会话导入、钩子与 MCP 用它们的回退路径，`ai-memory run` 把这些值从子进程环境移除。profile 变量遵循不同规则：空的 `OMP_PROFILE` 选择默认 profile 且仍优先于 `PI_PROFILE`。把这些导出到 `ai-memory run` 自己看到的环境里、或用 `--env`（下文）传，而不是只写在外壳包装脚本里。`ai-memory run` 从那份环境解析原生会话目录并为钩子与 MCP 自动接线；外壳把转录写在 `ai-memory run` 看不见的自定义 `CLAUDE_CONFIG_DIR` 之下时，两者不一致，原生转录导入失败。用逐账号配置目录时，在调用 `ai-memory run` 之前设好变量（或在同样跑它的那个包装里），让钩子安装与原生会话解析一致。

可重复的 `ai-memory run --env KEY=VALUE <harness>`（以及 `--env-file <path>`，每行一个 `KEY=VALUE`，跳过空行与 `#` 注释）是上文 `env KEY=VAL harness` 包装别名模式的一等替代：它是包装器持有的标志，所以必须在外壳名之前，解析出的环境到达被孵化的外壳进程、`ai-memory run` 自己的原生会话解析、*以及*首次启动自动接线。钩子、MCP 与转录导入随后跟随同一配置家——即上述 `CLAUDE_CONFIG_DIR` 一致性要求——而无需先把变量导出到调用 shell。后面的 `--env` 覆盖同键的 `--env-file` 条目；两者都不展开也不解释值，所以让 shell 在命令行上展开 `$HOME`、在 `--env-file` 里写绝对路径。手动 `install-hooks` / `install-mcp` 不接受 `--env`；它们读自己的环境。

自动外壳选择（裸 `run`、`continue` 与 `resume`）扫描启动从同一环境解析出的存储，所以会话住在自定义 `CLAUDE_CONFIG_DIR` 下的检出在变量设置时能被找到。客户端无论在启动还是运行结束时关联会话，它也把那个会话的存储记进客户端本地 `client-projects.json`。后续启动在它解析出的存储里找不到关联会话、而记录的存储是另一个目录时，启动以点名两个目录的错误停止，而不是全新开始、把工作流从仍然存在的会话上移开。带同一变量（或存储标志）重启即可恢复它，或传 `--fresh` 开新会话。这条记录存在之前链接的会话、以及在自己记录的存储里缺失的会话，仍照旧全新开始。

Pi 族适配器还识别原生进程在改名前退出时留下的完整 `.jsonl.<nonce>.tmp` 原子写文件；不完整的末条 JSONL 记录绝不导入。help、version 与已知工具子命令不带会话标志透传。Claude/Pi/OMP 的 print 模式、Codex `exec`、OpenCode/Crush `run`、重定向输入及其他非交互启动绝不打开认领选择器。

`ai-memory run --yolo <harness>` 与 `ai-memory run <harness> --yolo` 都用该外壳的原生危险模式。翻译为 Claude Code `--dangerously-skip-permissions`、Codex `--dangerously-bypass-approvals-and-sandbox`、OpenCode `--auto`、Pi `--approve`、Crush `--yolo`、Kimi Code `--yolo`、Command Code `--yolo`、Kiro CLI v2 `--trust-all-tools`、Grok Build CLI `--yolo`（等价于其 `--always-approve` 选项）、Antigravity CLI `--dangerously-skip-permissions`、GitHub Copilot CLI `--yolo`（等价于其 `--allow-all` 选项）、Gemini CLI `--yolo`（避免与 `-y`、`--yolo` 或 `--approval-mode` 重复）、Qwen Code `--yolo`（与 Gemini 相同的例外）、以及 JetBrains Junie CLI `--brave`。Kiro 两个引擎都接受 `--trust-all-tools`，但只作为 `chat` 选项，所以 ai-memory 把它放在 `chat` 之后，或在没有子命令时以 `chat --trust-all-tools` 开启启动。`--agent-engine` 不是 v2 或 v3 时得到一条通知、不加未验证标志。OMP 目前无需加标志。翻译出的原生标志已存在时 ai-memory 不加重复的。

托管支持刻意窄于总体集成矩阵。IBM Bob、Devin CLI、Cursor 及其他智能体可以有 MCP 或生命周期钩子支持而无原生托管恢复。要新增托管外壳的贡献者必须遵循[托管外壳贡献协议](/managed-harness-contributions/)，含只读提取、回合前上下文投递、迁移不变量、确定性测试与选择启用的真实外壳验收。

### Codex 共享守护进程恢复（#987）

近来的 Codex 发布经一个共享的后台 app-server 守护进程跑会话（`codex agents` 列出它）。守护进程保留它启动时的环境，它启动的生命周期钩子继承那个环境，含自动启动它的那次托管运行的 `AI_MEMORY_RUN_ID`。后续托管 Codex SessionStart 报告那个已结束 id 时，ai-memory 不把它当权威，只在请求已解析的仓库、确切检出 cwd 与操作者桶里搜索。服务器仅在恰好一个活跃、未投递的 Codex 运行等在那里时采用替代，并在一个写入者事务里选择并链接那个运行。多个候选、作用域/检出/所有者不匹配的活跃 id、以及已被另一个会话链接的运行全部失败关闭。

那种恢复只覆盖 SessionStart 时的已结束运行。启动守护进程的运行还开着时其 id 有效，另一个托管 Codex 会报告到错误的运行。`ai-memory run codex` 因此给交互式、`resume` 与 `fork` 启动加 `--no-daemon`：会话跑在它自己的服务器与自己的环境里。它不停已在运行的守护进程，但该会话不是那个守护进程的会话，所以走守护进程的功能（如 remote control）到不了它。

传 `--remote` 时、对 `codex exec`（从不用守护进程）、对 `codex agents` 与 `codex queue`，该选项被省去。`--help` 不列 `--no-daemon` 的 Codex 发布照常启动，上述恢复仍然适用（在 Codex 0.179 上检查过）。

## 安装与恢复

托管运行需要当前的 ai-memory 生命周期钩子，SessionStart 才能收到可移植增量。升级后刷新它们：

```bash
ai-memory install-hooks --agent claude-code --apply
ai-memory install-hooks --agent codex --apply
ai-memory install-hooks --agent opencode --apply
ai-memory install-hooks --agent pi --apply
ai-memory install-hooks --agent omp --apply
ai-memory install-hooks --agent kimi-code --apply
ai-memory install-hooks --agent kiro-cli --apply
```

以原生 `ai-memory hook` 命令安装的 Kimi Code 钩子在二进制升级时自动拿到当前投递行为。脚本回退安装必须在升级后重跑 Kimi Code 的 `install-hooks` 命令刷新暂存脚本。当前钩子在 `UserPromptSubmit` 投递交接；Kimi 丢弃 `SessionStart` stdout。

已知的 Kimi Code 适配器限制：子智能体转录（`main` 以外的 `agents/<id>/wire.jsonl`）v1 不导入、记为提取损失标注；会话桶目录名是工作目录的单向哈希，所以发现总是读 `state.json` 的当前 `cwd` 字段或遗留 `workDir` 别名、绝不解析桶名。冲突的别名或与会话目录不一致的持久化 id 被拒绝。事件 id 派生自原始 wire.jsonl 行的 SHA-256，所以两条字节相同的行塌缩为一个台账事件。这只可能在同一毫秒内内容相同时发生，因为 Kimi Code 给每条记录盖 `time`。增量游标存完整记录字节偏移加已导入前缀的 SHA-256。正常追加在保存的偏移处续；Kimi 原地重写 `wire.jsonl` 时，ai-memory 重置到开头重放文件，稳定的事件 id 给已在工作流里的记录去重。直接把 `wire.jsonl` 放在会话目录里的遗留会话（kimi 会话存储仍经其 stat 回退读取的前 `agents/` 布局）v1 既不发现也不导入。原生契约对照 Kimi Code v0.34.0 重新验证过。托管启动器接受 `kimi`、`kimi-code`、`kimi-cli`；三者都解析到已安装的 `kimi` 可执行文件。

Kiro 的版本感知适配器在两个引擎下用经过认证的 Kiro CLI 2.16.2 实测过。V2 用 UUID 会话 ID 加扁平的 `$KIRO_HOME/sessions/cli/<uuid>.json` 与 `<uuid>.jsonl` 存储，事件为 v1 `Prompt`、`AssistantMessage`、`ToolResults`。V3 用互不兼容的 `sess_<uuid>` ID（v3 引擎迁移过的 v2 会话则是 `cli_<uuid>_<suffix>`）加嵌套的 `$KIRO_HOME/sessions/<checkout-bucket>/<v3_id>/session.json` 与 `messages.jsonl`；接受的元数据限于 `schemaVersion = 1.0.0`、`dataModelVersion = 1`、精确的目录/id 匹配、以及解析到当前检出的 `workspacePaths` 条目。v3 可见事件允许清单是用户文本、助手 `Say` 输出、工具调用与工具结果。会话簿记、钩子记录、用量摘要、回合边界、私有助手操作、畸形记录与未知 schema 版本不导入。

两个引擎绝不交叉恢复：注入关联的 `--resume-id` 之前检查确切的存储元数据，互不兼容的引擎风味也存进不透明的增量游标。显式 `--v3`、仅 v3 的 `--mode` 或 `--agent-engine v3` 选 v3。`--v2` 与 `--agent-engine v2` 都选 v2，即使工作流上次用的是 v3。未知引擎值保持透传。v3 会话一旦关联（或 Kiro 的 `chat.agentEngine = "v3"` 设置创建了 v3 会话、或把关联的 v2 `<uuid>` 迁移成经检出校验的 `cli_<uuid>_<suffix>` 副本时），之后裸的 `ai-memory run kiro` 透明恢复那个 v3 引擎与迁移后的会话 ID。Kiro CLI 2.16.2 即使 `KIRO_HOME` 重定向了其他状态也把 v3 会话写在默认 `~/.kiro/sessions` 之下，所以 ai-memory 先查配置的 v3 根、再查那个默认根作兼容回退。关联会话只存在于回退处时，ai-memory 为那一次恢复移除 `KIRO_HOME`，让 Kiro 找到会话；Kiro 因此为该进程用其默认家的 v3 设置/钩子，且首次启动自动接线接的是那个默认家而不是 `KIRO_HOME`。全新启动与把会话存在配置根之下的版本保持 `KIRO_HOME` 不变。每个候选仍要求精确的 id、schema 与检出元数据。两个引擎的 `--yolo` 翻译都是 `chat` 之后的 `--trust-all-tools`；v3 在其下继续应用 `permissions.yaml` 的拒绝项，显式的更窄 `--trust-tools` 选择绝不放宽。其他子命令（`mcp`、`login`）与 help/version 请求拿不到 trust 标志。见 Kiro 当前的[会话管理](https://kiro.dev/docs/cli/chat/session-management/)、[CLI 命令](https://kiro.dev/docs/reference/cli-commands/)与 [v3 兼容性](https://kiro.dev/docs/cli/v3/)参考。

Grok 的托管投递也不需要安装 ai-memory 钩子。Grok 忽略 `SessionStart` stdout 且其 `UserPromptSubmit` 钩子是被动的，所以启动器从服务器取有界上下文数据包并经 Grok 原生 `--rules` 标志传递，把文本追加到该会话的系统提示词。只在子进程孵化之后确认投递。因为 `--rules` 在 Grok 的参数解析器里是单次使用的，原生提供的 `--rules`/`--append-system-prompt` 优先，数据包保持未投递直到之后的托管运行能接受它。Grok 会在回退时原地重写 `chat_history.jsonl`，所以导入游标存前缀哈希、不匹配时从头重放，内容哈希事件 id 给已在工作流里的记录去重。同级会话文件（`events.jsonl`、`updates.jsonl`、`rewind_points.jsonl`）载外壳内部数据、绝不作为转录读取；发现读 `summary.json` 的 `info.cwd`、绝不解析 URL 编码的桶名。托管启动器接受 `grok` 与 `grok-build`。原生契约对照 Grok Build CLI v0.2.111 验证过。

Antigravity 在 `~/.gemini/antigravity-cli/conversations/<conversation-id>.db` 每个会话一个 SQLite 数据库，所以 id 就是文件名、定位无需扫描。会话打开时的工作区来自 `trajectory_metadata_blob`——一个 protobuf 消息，其首字段持有一个嵌套消息、后者首字段是工作区 `file://` URI。子智能体对话住在同一目录里，在顶层字段 5 记录父对话 id、在顶层 varint 字段 17 记录正的嵌套深度，所以 ai-memory 把它们从发现、认领与恢复查找里排除。排序与运行后发现还检查常规的 `<conversation-id>.db-wal` sidecar，让尚未检查点进主数据库文件的回合仍按最新在前排序。没有可读工作区元数据的数据库（来自更老或更新的 `agy`）被跳过而不让列表失败。注意记录的工作区是 `agy` 启动时的目录，所以在上一级开始的会话不会出现在子目录里。

`agy` 不接受调用方为新建会话选 id，所以全新启动不注入选择器、id 由钩子关联或退出后发现。常规的回访启动（`ai-memory run agy`）已经通过传 `--conversation <id>` 恢复工作流关联的对话，所以你不需要 `--continue`。`--conversation` 及其 `--resume` / `-r` 别名仍是显式用户选择。传 `--continue` 或 `-c` 而不带 `--conversation` / `--resume` / `-r`、`--remote-agent` 或 `--new-project` 时，ai-memory 为该检出解析最新的顶层本地对话（跨 `agy --continue` 视为不同 `file://` URI 的符号链接检出路径做匹配），并把该标志改写成 `--conversation <id>`，于是会话被预链接并在退出时收尾；没有本地对话匹配时，`--continue` 原样透传。工具类子命令（`acp`、`agent`、`agents`、`changelog`、`conversations`、`help`、`install`、`login`、`logout`、`mcp`、`mic-serve`、`models`、`plugin`、`plugins`、`remote-control`、`update`、`usage`）不带会话标志透传。`--yolo` 映射到 `--dangerously-skip-permissions`。对话 SQLite 存储里的步骤 payload 是无文档、无版本的 protobuf 块、不被解码；用户提示词来自 `history.jsonl`，带上对 `brain/<id>/.system_generated/logs/transcript{,_full}.jsonl` 的有界回退——那里也提供可见回复与执行记录。托管启动器接受 `antigravity`、`antigravity-cli`、`agy`。原生契约对照 Antigravity CLI v1.5.28 验证过。Antigravity 不在无参数自动检测集里；显式点名它。

GitHub Copilot CLI 把每个会话保存在 `$COPILOT_HOME/session-state/<session-id>/`（`COPILOT_HOME` 默认 `~/.copilot`）。Copilot 官方接受经 `--session-id` 的调用方选定 UUID，所以全新启动生成一个；关联恢复传 `--resume=<id>`，用 `=` 形式，因为 `--resume` 取可选值、否则会吞掉下一个参数。用户提供的 `--resume`、`-r`、`--continue`、`--session-id` 或 `--connect` 是显式选择、绝不被覆盖；按会话名或 id 前缀的恢复由 Copilot 解析、事后关联。发现读第一条 `events.jsonl` 记录 `session.start`，要求其 `sessionId` 与 UUID 目录名一致、其 `context.cwd` 与检出一致。导出导入用户键入的 `user.message` 文本（不是带着注入日期时间与上下文的 `transformedContent` 拷贝）、可见的 `assistant.message` 文本与 `toolRequests`、每个 `tool.execution_complete` 的模型可见输出（失败调用则是错误消息）、以及成功的 `session.compaction_complete` 摘要。系统提示词、隐藏推理（`reasoningText`、`reasoningOpaque`、`reasoningBlocks`）、模型消息快照、钩子输出（ai-memory 自己的启动数据包就记在那里）、权限提示与会话遥测被排除。测试中日志在恢复与压缩之间保持只追加，但这没有文档保证，所以游标存前缀哈希、文件一旦被重写就带内容哈希事件 id 重放。上下文经 Copilot 既有的 SessionStart 钩子通过其顶层 `additionalContext` 投递。`--yolo` 映射到 Copilot 原生的 `--yolo`；已有的 `--yolo` 或 `--allow-all` 不重复。托管启动器接受 `copilot` 与 `copilot-cli`：`run` 只启动命令行外壳，所以这里的裸名字指 CLI，而 `install-mcp --client copilot` 仍指 VS Code Copilot。原生契约对照 GitHub Copilot CLI 1.0.92 验证过。Copilot 不在无参数自动检测集里；显式点名它。

Gemini CLI 在 `--session-id` 上接受调用方选定 UUID 来开全新会话，并用 `--resume <id>` 恢复既有会话。显式用户选择器（`--resume`、`-r`、`--session-id`、`--session-file`）永远优先，工具类子命令（`mcp`、`extensions`、`skills`、`hooks`、`gemma`）与一次性列出/删除/help/version 标志（`--list-sessions`、`--delete-session`、`--list-extensions`、`-l`、`-h`/`--help`、`-v`/`--version`）不带会话标志透传，`-p`/`--prompt` 阻止首次使用认领。会话从 `$GEMINI_CLI_HOME/.gemini/tmp/<project>/chats/session-*.jsonl`（默认 `$HOME/.gemini/tmp/...`）只读读取：发现拒绝符号链接与非普通文件，并要求元数据头的 `projectHash`（检出路径的 SHA-256）与精确的当前检出一致。导出导入可见的用户与助手文本加已完成的工具调用与结果；隐藏 `thoughts`、系统提示词、二进制 payload 与提供方元数据（`tokens`、`model`）被排除，`$rewindTo`/`$patch` 记录记为有界损失。上下文经 Gemini CLI 既有的 `SessionStart` 钩子投递。`--yolo` 映射到 Gemini CLI 的 `--yolo`，不重复 `-y`、`--yolo` 或 `--approval-mode`。托管启动器接受 `gemini` 与 `gemini-cli`。对照 Gemini CLI 0.64.0 / 0.66.0 验证过。Gemini CLI 不在无参数自动检测集里；显式点名它。

Qwen Code 同样在 `--session-id` 上接受调用方选定 UUID 来开全新会话（已存在的 id 是错误），并用 `--resume <id>` 追加到既有会话。显式选择器（`--resume`、`-r`、`--continue`、`-c`、`--session-id`、`--fork-session`）永远优先；带 `--fork-session` 时运行写一个新会话，所以启动前不预期 id。每个根命令（`agents`、`attach`、`autofix-pr`、`auth`、`batch`、`board`、`channel`、`daemon`、`extensions`、`hooks`、`mcp`、`memory`、`review`、`sandbox`、`serve`、`sessions`、`update`）都透传，help/version、`-l`/`--list-extensions`、`--acp`（ACP 客户端拥有自己的会话）、关闭聊天录制（`--chat-recording false`）、以及会话属于另一检出的 `--worktree` 同样透传。与 Gemini CLI 不同，位置参数查询在 Qwen Code 里是一次性的，除非给了 `-i`/`--prompt-interactive`，所以位置查询、`-p`/`--prompt` 与 `--input-format stream-json` 都阻止首次使用认领。会话从 `<base>/projects/<sanitized-cwd>/chats/<uuid>.jsonl` 只读读取。`<base>` 遵循 Qwen Code 自己的顺序：`$QWEN_RUNTIME_DIR`，然后其合并设置里的 `advanced.runtimeOutputDir`（系统默认值、用户 `settings.json`、检出的 `.qwen/settings.json`、再系统设置；允许注释、展开 `$VAR`、`~` 与相对路径相对检出解析），然后 `$QWEN_HOME`，然后 `~/.qwen`。Qwen Code 的文件夹信任开启时，不读检出自己的设置文件，因为 Qwen Code 是否信任那个文件夹取决于 ai-memory 不建模的规则；那种情况设 `QWEN_RUNTIME_DIR` 来点名存储。文件夹名是检出路径把 `[A-Za-z0-9]` 之外的每个字符换成 `-`。发现拒绝符号链接与非普通文件、忽略 `.title.json` 与 `.prompt-time.json` sidecar，并要求文件名、记录的 `sessionId` 与其绝对 `cwd` 都指向精确的当前检出。导出导入真实的用户提示词、可见助手文本、函数调用及其 `tool_result` 响应。提示词——包括回合中途发出的——按操作者键入的样子导入，而不是按 Qwen Code 用 `@` 文件内容与钩子上下文从它构建的请求导入。键入文本来自先于 `@` 提示词的 `system/at_command` 记录（按 `parentUuid` 匹配），否则来自 `systemPayload.displayText`，否则来自去掉包裹钩子上下文的消息部件；带附件而无键入文本的回合中途消息是有界损失，Qwen Code 自己对它也只显示占位符。隐藏推理（`thought` 部件）、系统与遥测记录、合成的提示词（goal runtime、mods）与二进制部件被排除；rewind 与聊天压缩记录记为有界损失。因为记录格式不是有文档的契约，适配器不认识的记录类型或助手部件也记为损失，所以后续 Qwen Code 的格式变化会显现在台账里、而不是悄悄丢历史。Qwen Code 只向文件追加（一次 rewind 就是一条追加的记录），所以每条记录保留其原生 `uuid` 作 id。rewind 之后，被放弃分支的回合留在文件里、仍按文件顺序导入，与 Gemini CLI 一样。上下文经 Qwen Code 既有的 `SessionStart` 钩子投递，其真实的 `SessionEnd` 关闭会话。首次托管启动把钩子与 MCP 接进 `$QWEN_HOME/settings.json`（默认 `~/.qwen/settings.json`）。ai-jail 3.7.1 没有 Qwen Code 预设，所以 `--jail` 保持仅标志启动。托管启动器接受 `qwen`、`qwen-code`、`qwencode`。转录格式不是有文档的 Qwen Code 契约：适配器跟随 Qwen Code 0.29.6 写的东西及其 `ChatRecordingService` 源码。Qwen Code 不在无参数自动检测集里；显式点名它。

JetBrains Junie CLI 创建自己的会话 id（`session-YYMMDD-HHMMSS-xxxx`），所以全新托管启动不加选择器、回访启动加 `--session-id <id> --resume`。显式选择器（`--session-id`、`--resume`、`--fork-session`，或作为位置参数的 `junie://sessions/<id>` 链接）永远优先；带 `--fork-session` 时 Junie 把会话复制成一个新会话，所以启动前不预期 id。`update`、`list-models`、`cache`、`teleport-session` 与 `continue-session` 子命令透传，而 `--task`、`--output-format`、`--input-format`、`--acp`、`--review` 与 `--demo` 阻止首次使用认领（`--prompt` 保留交互式 UI、可被认领）。选项记录在 Junie 的 [CLI 参考](https://junie.jetbrains.com/docs/parameters.html)。发现只读 `$JUNIE_HOME/sessions/<id>/events.jsonl`，要求同级 `summary.json` 带与目录名相同的 `sessionId`、以及点名精确当前检出的绝对 `projectDir`。导出导入用户提示词、最终结果、以及已完成的 tool、terminal、MCP 与 view-files 块；被查看的文件与终端命令按钩子的 `file_path` 与 `command` 形状记录，让 `[capture] ignore_paths` 像活动钩子那样判定；输入是散文的 tool 块被标记为没有可读参数，所以在策略之下失败关闭。隐藏推理与环境变量快照被排除。JetBrains 不记录这个格式；适配器跟随 Junie CLI 26.12.1 写的东西、跳过它不认识的记录种类。上下文由 `UserPromptSubmit` 钩子投递，因为 Junie 在后台跑 `SessionStart` 并忽略其输出，Junie 的 `SessionEnd` 关闭会话。首次托管启动把钩子接进 `$JUNIE_HOME/config.json`、MCP 接进 `$JUNIE_HOME/mcp/mcp.json`。ai-jail 3.9.0 没有 Junie 预设，所以 `--jail` 保持仅标志启动。托管启动器接受 `junie` 与 `junie-cli`。Junie 不在无参数自动检测集里；显式点名它。

Crush 的托管模式不需要安装 ai-memory 钩子。启动器从服务器读一次性上下文，把本次启动会读到的全局 Crush JSON（`$CRUSH_GLOBAL_CONFIG/crush.json`，否则 `$XDG_CONFIG_HOME/crush/crush.json`，否则 `~/.config/crush/crush.json`；`--env` 条目优先，空白值算未设置）拷进私有临时目录、追加一个短命上下文路径，并用 `CRUSH_GLOBAL_CONFIG` 把子进程指向那个目录。那份 JSON 没列 `global_context_paths` 时，启动器先加上 Crush 默认会加载的 `CRUSH.md` 与 `AGENTS.md`，让数据包不取代它们。该 JSON 旁边的全局 `crushrc` 由临时目录里生成的一个 `crushrc` 带过去——后者从自己的目录 source 它，Crush 就在那里跑它。只在子进程启动之后确认投递，孵化失败丢不了数据包。原始配置不被修改。ai-memory 只读打开项目数据库；启动的 Crush 进程继续其正常原生会话写入。

Linux/macOS 的 Docker shell 包装器无法检视宿主项目、也无法从辅助容器内执行宿主智能体。对 `run`、`show`、`continue`、`resume` 与 `workstreams`，它把匹配的原生发布下载进 `${XDG_DATA_HOME:-~/.local/share}/ai-memory/native-runner`、校验发布的 SHA-256 校验和、并执行那个宿主客户端。发布的 `hooks/` 束保存在它旁边，让自动接线能在从未跑过 `install-hooks` 的宿主上暂存钩子脚本。客户端与宿主的 ai-memory 数据同住而不在 `~/.cache` 之下，因为自动接线的钩子配置直接运行它：缓存清理绝不能弄断捕获。旧包装器下载的客户端留在 `~/.cache/ai-memory/native-runner`，从它自动接线的钩子也保持那个路径，直到更新版的客户端再次自动接线。想现在就迁走，重跑 `ai-memory install-hooks --agent <agent> --apply`，然后删掉旧目录。设 `AI_MEMORY_NATIVE_BIN=/path/to/ai-memory` 用特定的原生构建。原生包、发布与源码安装无需垫片。原生 Windows 用发布的 `ai-memory.exe` 或源码构建。

包装器在 Docker 之前拦截全部五条命令并保留宿主 `PATH`、`AI_MEMORY_SERVER_URL` 与认证环境。原生客户端的启动日志显示 `server_url` 及其本地配置路径；`data_dir` 与 `bind` 描述本地默认、不覆盖已配置的远程服务器。日志若显示 `data_dir=/data` 后跟 `starting managed ... No such file or directory`，说明安装的包装器过期、把命令发进了辅助容器。在客户机上跑 `ai-memory upgrade`。远程/家庭实验室服务器须单独升级。

正常退出时，ai-memory 导入转录并在返回前关闭租约。已处理的设置、启动或导入失败立即取消租约。新启动短暂重试活跃工作流冲突，让上一个启动器能收尾；若另一外壳确实还在跑，冲突保留、并发写入者仍被拒绝。

### 租约恢复

启动器突然死掉而没释放租约（`SIGKILL` 或宿主崩溃）时，工作流被一直持有到该租约失效。正常的终端中断与终止信号（`SIGINT`、`SIGTERM`、`SIGHUP`）在 `--no-jail` 与 `--jail` 两种模式下都立即释放租约：在 `--jail` 下，外层宿主进程用逐启动的租约标识监督 `ai-jail`，若沙箱在 `/finish` 得以运行之前拆掉了内层进程，就把该启动仍活跃的租约过期掉。交互式重启（stdin 与 stderr 都是终端）不再因此失败：冲突报告租约的到期时间，ai-memory 说明谁持有它并等它失效（至多一个租约，约 90 秒；`Ctrl+C` 放弃），然后正常启动。等待期间持有者续了租约，那就是一个仍在运行的启动器，你得到的是错误。停掉它，或传 `--new <name>` 另开工作流。服务器的繁忙检查仍是唯一仲裁者：等待的启动器绝不强推另一个运行下线。非交互启动（脚本、钩子、CI）保持短重试窗口并快速失败而不是挂住。终端中断持续到达子进程，同时父进程保持存活以完成或取消该运行。

你确定先前的启动器已经没了、又不想等租约时，显式强制过期它：

```bash
ai-memory run --force-unlock codex
# 确切的包装器标志在外壳名之后也被接受。
ai-memory run codex --force-unlock
```

替换是原子的且限于同一持久认证的操作者；单用户或其他无归属运行模式下，两次运行都必须无归属。另一操作者的活跃运行仍被拒绝。该命令只让托管租约过期；它不发信号、不杀原生进程。先前的启动器其实还活着时，其后续心跳与收尾被拒绝，其最后的转录尾部可能不被导入。只在核实那个启动器已停止之后才用 `--force-unlock`。旧服务器不受理该请求并返回拒绝，所以依赖这条恢复路径之前把服务器与客户端一并升级。

子进程启动之前，原生会话选择器上的 `Ctrl+C` 取消已取得的运行并退出，不需要回车、也不认领所选会话。启动器等待服务器的取消响应。请求错误被报告并把租约留给其正常 90 秒窗口内过期；接受请求却永不响应的服务器仍可能让启动器一直等。心跳已经停了，所以租约本身仍会过期。

外壳或原生会话选择器打开期间，临时服务器中断产生一条短通知而不是打印每次失败的心跳。启动器每 30 秒探测一次、请求超时 10 秒，让 90 秒租约在普通服务器重启间保持安全。反复失败保持安静；服务器再次响应时一条恢复通知确认心跳恢复。中断期间原生外壳保持可用。中断超过一个租约窗口时，原启动器只在无更新启动器认领过该工作流时才可续期。替代的 prepare、cancel、finish 或破坏性操作对旧运行仍是终态。

中断措辞只保留给启动器连不上的服务器。服务器回答了心跳又拒绝它时，通知带的是服务器自己的理由。仅仅是过期的时间戳不属于这种情况：`heartbeat` 会续期任何状态仍为 `active` 的运行，所以原启动器在中断或宿主挂起之后能收回自己的租约。拒绝在运行不再活跃时到达——因为它已被收尾、取消，或被后来的 prepare 过期。最后这种是工作站上的常见路径，因为每次 prepare 的第一条语句就把租约已过的每个活跃运行过期掉。被挂起超过租约的启动器会一直续期，直到任何其他 `run` 准备了一个工作流，然后从一个可达且空闲的服务器读到 `managed run lease is not active`。把这报成中断会让操作者去找一个从未离开过的服务器。

客户端被无清理地终止（如 `kill -9`）时，其租约 90 秒内过期。之后的托管运行从最后提交的适配器游标开始，所以已关联的原生会话可以导入缺失的尾部而不重复更早的事件。进程启动之前的服务器或认证失败是致命的；ai-memory 不静默启动一个非托管智能体。

## 隐私与存储边界

收尾导入（含对已结束运行的重试）使用经 HTTP 认证解析出的身份。调用者必须拥有该运行（或够到一个共享的 NULL 归属运行）。数据库用户必须对其真实 workspace/project 持有当前 Write 权限。同一项目里的另一个写入者不能收尾归属到另一操作者的运行。没有行为者的 root 只够得到共享运行；root 认证不绕过所有权。配置的受信代理之后的认证操作者保留其既有项目访问策略、无需数据库用户。没有代理认证与转录元数据的行为者头无法供应这种权威。禁用用户的人类登录不撤销活跃的 API key；HTTP 认证检查 key，收尾检查数据库用户仍存在且有当前项目访问。

认证关闭但数据库用户仍在时，指向受限项目的匿名收尾请求被拒绝。prepare 保留其既有兼容路径、仍可成功。完成运行要求认证与一个满足上述所有权与 Write 检查的调用者。

服务器在读运行状态或写 raw 片段之前检查访问，然后在任何导入、游标、链接或运行更新之前的 SQLite 写入者事务里再次检查。事务读取当前用户、项目模式、创建者与成对授权；SQL 失败与畸形或缺失的作用域失败关闭。这种更严格的解析只适用于收尾导入。活跃运行在其租约时间戳已过之后仍可收尾，授权的已结束重试导入零事件。已取消或被取代的运行保持过期并被拒绝。

raw 片段写在 SQL 事务之前。预检之后的 Write 撤销可能留下一个没有索引事件的净化 raw 片段。写入者拒绝让 SQL 保持不变；raw 文件持久化与 SQL 不是原子操作。

ai-memory 的托管适配器不写 Claude、Codex、OpenCode、Pi、Crush、Kimi Code、Command Code、Kiro、OMP、Grok、Antigravity、Copilot、Gemini 或 Qwen 的私有存储。启动的外壳保持对自己会话写入的正常所有权。适配器只读有文档或观察到的本地会话格式。提供方凭据、加密内容、系统/开发者提示词记录与隐藏推理不被拷贝。服务器净化器在 SQLite FTS 台账与 `<data_dir>/raw/workstreams/<workstream-id>/segments/` 下的不可变文件写入之前运行。

台账承载运营连续性，不取代 markdown wiki。持久决策、规则、流程与项目事实仍属于 wiki 页面——经整编或显式持久写入。

## 项目与目录重命名

`ai-memory rename-project --from OLD --to NEW` 只改服务器侧项目名。wiki 路径以 UUID 为键，所以它不移动服务器目录、源检出或原生外壳会话。源检出路径本身被重命名时，Claude Code、Codex、OpenCode、Pi、Kimi Code（`state.json` 的 `cwd` 或遗留 `workDir`）、Command Code（v3 头 `cwd`）、Kiro v2（`<uuid>.json` 的 `cwd`）、Kiro v3（`session.json` 的 `workspacePaths`）、OMP、Antigravity、Copilot（`session.start` 的 `context.cwd`）、Gemini（由检出路径推导的 `projectHash`）与 Qwen（每条记录的 `cwd`）用的绝对路径会话定位器可能仍引用旧路径；Crush 的项目本地 `.crush` 数据库随检出移动。

没有可移植、受支持的 API 能改写每个外壳的私有项目定位器。因此 ai-memory 不改那些存储、也不静默把重命名的检出等同于同一远端的另一个克隆。显式原生选择器仍然优先，且当该外壳支持跨目录恢复时能救回会话；OpenCode 还提供自己的导出/导入流。对重命名的检出，用显式外壳及其有文档的会话选择器播种新的托管工作流。恢复验证前保持旧检出路径可用。自动发现刻意要求记录的检出精确匹配。

### 捕获开始后才添加远端的仓库

项目的名字来自 git 远端，检出没有远端时来自文件夹名。远端添加之前捕获的会话留在文件夹名项目里，而 `ai-memory run` 解析远端推导的那个，所以恢复那些会话之一无法把它链接到运行。服务器以 `native_session_in_other_project` 冲突拒绝链接，其中点名两个项目（仅对记录了该会话的操作者与外壳）。

文件夹名项目就是远端推导项目的旧名、且远端推导项目还没有会话或页面时，修复毫无损失。服务器把仓库身份从空项目挪到文件夹名项目上、给它远端推导的名字、并把空项目保留为 `<name>-split-<date>`。项目 id 不变，所以会话、观察与页面跟着走，基于身份的捕获与后续启动都够得到它们。这个客户端的检出链接与保存的项目绑定也被重指。

有终端时，`ai-memory run` 解释这一点并提供修复（默认是），然后再次启动会话。不回答就关闭提示的输入会取消；回车接受默认。无终端时它在智能体启动之前停下并打印命令：

```
ai-memory repair-split --workspace <ws> --project-id <folder project id> \
  --from-project-id <remote project id>
```

同一命令也修复被手工改过名的一对——只改名会把身份留在归档项目上。远端推导项目有自己的会话或页面、或其中仍有活跃托管运行时它拒绝，因为合并会藏起数据。先比较两个项目（见[生命周期操作](/lifecycle-ops/)）。

## 手工验收

选择启用的验收运行器演练启动器边角情形，然后用本地安装的 Claude、Codex、OpenCode、Pi、Crush、OMP、Kimi、Command Code、Grok、Antigravity 与 Copilot CLI 编排一条真实工作流：

```bash
scripts/managed-workstream-acceptance.sh
```

它刻意与 CI 分开，因为用本地外壳凭据与模型调用。钩子配置、原生存储、ai-memory 服务器与 Git 夹具隔离在临时目录下。Claude、Codex、OpenCode 只收到拷贝的认证材料；OMP 收到带读一致凭据/模型数据库备份与拷贝设置的临时智能体目录。Crush 用其既有全局提供方配置与隔离的项目数据库。Kimi Code 用隔离的、播种了操作者提供方配置的 `$KIMI_CODE_HOME` 运行。Command Code 用只播种 `auth.json` 与 `config.json` 的隔离 `HOME` 运行。Antigravity 用只播种操作者 OAuth 与设置文件的隔离 `HOME` 运行。Copilot 用只播种 `config.json` 的隔离 `$COPILOT_HOME` 运行。确定性阶段还覆盖首跑认领、裸模式选择与空目录失败、包装器 `--yolo`、租约排他、Crush 上下文清理、假模式 Kimi 与 Command Code 的存储/恢复/导入往返、Antigravity 钩子/关联/恢复往返、假模式 Copilot 的存储/钩子/恢复/导入往返、假模式 Kiro v2 存储/恢复/导入往返、等价的 Kiro v3 嵌套存储往返（含透明引擎恢复）、私有轨迹排除、以及既有工作流对过期会话的防护。假的 Kimi 往返还删除关联的原生会话并验证自动全新会话恢复与重指。原生会话创建、只读提取、跨外壳注入与返回恢复路径全部演练。Docker 包装器宿主执行与远程 URL 保留由 `ai-memory-cli` 打包测试单独覆盖。

Kiro 被刻意跳出于脚本化真实模型循环。其 `--no-interactive` 模式写不同的 v1 SQLite 存储，而两个托管适配器读交互式 v2/v3 日志。登录态的 Kiro 验收因此保持交互式。v2：跑 `ai-memory run --new kiro-v2-accept kiro`、输入一条唯一提示词、正常退出，然后跑 `ai-memory run --workstream kiro-v2-accept kiro-cli` 并验证同一 UUID 恢复。v3：用全新工作流加 `kiro --v3` 重复；第二次裸 `kiro` 启动必须透明添加 `--v3 --resume-id <sess_uuid>`。在两个工作流台账里检索唯一的可见助手回复。记录 Kiro 版本，并在改任一夹具 schema 前净化元数据/事件文件。

真实外壳阶段把模型当作传输中的系统而非测试预言机。每一段它记录之前的台账序列，然后对有可读原生转录的外壳要求一条新导入的助手事件。对 Antigravity 则要求精确的原生会话关联加一条新的相关启动钩子观察，因为其私有轨迹 protobuf 被刻意不解码。预期上下文增量时，它先验证前一台账端点晚于该外壳的投递游标，然后要求最新托管运行把那个确切端点报告为 `sync_through` 且 `context_delivered = 1`。它不要求模型复述之前的哨兵：Claude Code 可能把大块钩子结果外置到文件，模型是否选择读那个文件不是确定性的连续性信号。确定性的假 Grok、Antigravity 与 Copilot 跨外壳夹具在无凭据无模型调用的情况下演练同一断言辅助。

设 `AI_MEMORY_ACCEPTANCE_HARNESSES="command-code codex"` 选 Command-Code→Codex→Command-Code 往返，或 `AI_MEMORY_ACCEPTANCE_HARNESSES="antigravity codex"` 选 Antigravity→Codex→Antigravity 往返（`agy` 与 `antigravity-cli` 是被接受的别名）、`AI_MEMORY_ACCEPTANCE_DETERMINISTIC_ONLY=1` 跳过模型调用、或 `AI_MEMORY_ACCEPTANCE_KEEP=1` 保留全部临时日志与数据。

## 在 Herdr 里运行

[Herdr](https://herdr.dev/) 是一个终端工作区管理器，跟踪哪个智能体跑在哪个 pane 里。它从 pane 的前台进程识别智能体，回退到把智能体自己的屏幕输出与逐智能体 manifest 匹配。

`ai-memory run` 坐在两者之间很尴尬。前台进程是包装器、智能体是它的子进程（一个进程组、组长是 `ai-memory`），所以进程检测找不到智能体。pane 只在外壳画出 Herdr 认识的标题后才解析，那可能在启动很久之后，且输出不匹配任何 manifest 的外壳可能永远不解析。在那之前 Herdr 的智能体 pane 对该 pane 什么都不显示。

ai-memory 刻意不从内部修这个。Herdr 给包装命令的提示 `HERDR_AGENT` 作用域是 pane 的前台进程，而进程无法在 exec 之后修改自己的环境，所以包装器一旦已在运行就没有办法向 Herdr 描述自己。在它孵化的智能体上设该变量会把它放进 Herdr 不看的地方。

两件事今天可行。

在命令上点名智能体，Herdr 看的就是那里：

```bash
HERDR_AGENT=codex ai-memory run codex
```

或者安装 Herdr 自己的智能体集成，那是更好的选项：

```bash
herdr integration install codex
herdr integration install claude
```

安装的集成经 Herdr 的 socket 报告智能体身份与生命周期状态，且无论进程检测如何都是权威的，于是包装器不再要紧。它还升级 Herdr 能显示的：真实的 `idle` / `working` / `blocked` 信号，而不是从屏幕推断——屏幕根本无法可靠看到 `blocked`。

这些是写各自文件的独立机制：Herdr 的集成安装自己的钩子脚本（Claude Code 是 `~/.claude/hooks/herdr-agent-state.sh`、Codex 是 `~/.codex/herdr-agent-state.sh`），而 ai-memory 的生命周期钩子住在智能体自己的配置里。ai-memory 的安装器保留外来条目而非替换，所以重跑 `ai-memory install-hooks` 不会移除 Herdr 的。想确认另一方幸存，装完任一后备份智能体配置并 diff。
