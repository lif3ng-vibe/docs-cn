---
title: "`[auto_scope]` 隔离模式"
description: "ai-memory serve 发布一个进程共享的「当前活跃项目」指针，调用方省略 workspace / project 时 MCP 读工具会查它。指针由前台生命周期钩子喂入。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/auto-scope.md"
---


`ai-memory serve` 发布一个进程共享的「当前活跃项目」指针，调用方省略 `workspace` / `project` 时 MCP 读工具会查它。指针由前台生命周期钩子喂入：把 `cwd` 解析到真实项目的会话启动、用户提示词与工具前事件会更新指针，让读工具回答智能体实际所在的项目，而不是服务器静态的 `--project` 默认。完成与关停事件仍落进其解析出的项目，但不推进共享回退槽位：来自旧进程的延迟 post-tool、stop 或会话结束尾巴，绝不能重定向一个新会话的无作用域读取。

自 v1.39 起，该指针默认**按调用方自己的坐标（coordinate）配键**（`per_actor`），于是同一项目里的两个外壳、或同一台服务器上的两个操作者，都无法覆盖彼此对「当前项目」的理解。

v1.39 之前，默认是单个进程级槽位（`single`）。它恰好一次只对一个外壳有效，一旦有两个就会坏：`~/repo-A` 里触发的一个钩子覆盖掉 `~/repo-B` 里并发 `memory_query`（无显式 project）正要读的槽位。因为无作用域的**写入**也经同一指针解析，这还可能把一次 `memory_write_page` 落进错误的项目。

`[auto_scope]` 配置块仍显式选择模式，想要历史槽位的人可以选回 `single`。

## 模式

| `mode` | 键 | 适用场景 |
|---------------|------------------------|---|
| `single` | （无——全局槽位） | v1.39 之前的行为。一次一个操作者、一个外壳；后写胜出。只在你确实想要时选择启用。 |
| `per_session` | `session_id` | 在每个 MCP 请求上转发钩子会话 id 的会话感知客户端/桥。 |
| `per_actor` | `(限定身份, session_id)`，外加一个仅身份的无会话槽位 | **默认。** 隔离并行的外壳与彼此分开的操作者。没有坐标的调用方回退到共享槽位，从未有东西配过键（无生命周期钩子）的安装也是如此；真正的会话不匹配则失败关闭。 |

`per_actor` 与 `per_session` 隔离模式仍并行向前台单槽位发布活动，所以没有行为者身份的调用方（匿名探测、遗留代码路径）看到的是最近活跃的项目而非空指针。非前台事件只在存在确切键控条目时刷新它。这保留了遗留行为又不让延迟尾巴接管，但它不是逐会话隔离；客户端发不出行为者身份且并发运行要紧时，用显式 `workspace` + `project` 参数。

显式作用域参数失败关闭。`project` 参数先在活跃 workspace 内解析，再到服务器默认 workspace 内；两处都没有该项目时，工具返回错误而不是回退到活跃/默认项目。`workspace` 参数必须与 `project` 成对，读/管理维护路径用只查找不创建的查找，打错字不会造出空作用域。

## 实现契约

作用域解析集中在 `ai_memory_store::ScopeResolver` 及其显式辅助函数：

- `lookup_existing_scope` 用于读、检索、维护、留存、嵌入与破坏性路径。它从不创建 workspace、项目，也从不改名。在指名的 workspace 内，它接受确切的项目名、从已存储的带主机 git 身份派生的规范路径风格名、或 v2 basename（仅当该兼容键恰好标识一个 UUID 时）。
- `create_explicit_scope` 只用于显式写入/创建路径。既有身份行先经授权，并可在单个写入事务里晋升到规范名；不相关或有歧义的候选绝不被合并。执行晋升的 API 返回 `ResolvedWriteScope` 元数据而不是悄悄丢弃它；运行时调用方在 SQL 提交之后让 Wiki 刷新/写检查点该作用域的 `_meta.md`，并把失败如实上报给启动清单（manifest）修复。保留的 profile/global 辅助函数用不做晋升的解析器，因为这些名字不能成为仓库兼容键。
- `resolve_many_existing_scopes` 用于多项目检索作用域，带去重与最大作用域数校验。
- `ScopeResolver::resolve_read_args` 与 `resolve_write_args` 用于还需要行为者作用域的活跃项目回退的 MCP 工具。

新的 MCP、admin 或 Web API 路由应该用这些辅助函数，而不是手搓 `find_workspace` / `find_project` 链。触碰作用域解析的 PR 应包含表驱动测试：部分作用域拒绝、缺失显式作用域、活跃项目优先级、跨 workspace 隔离。

## 配置

```toml
[auto_scope]
mode = "per_actor"        # "per_actor"（v1.39 起默认）| "per_session" | "single"
session_ttl_secs = 3600   # 每键条目的 TTL（默认 1 小时）
max_entries = 4096        # 硬上限；最旧插入先淘汰
```

环境变量覆盖遵循标准的 `AI_MEMORY_<SECTION>__<KEY>` 形式：

```bash
AI_MEMORY_AUTO_SCOPE__MODE=per_actor
AI_MEMORY_AUTO_SCOPE__SESSION_TTL_SECS=7200
AI_MEMORY_AUTO_SCOPE__MAX_ENTRIES=8192
```

## 行为者身份从哪来

| 来源 | 填充 |
|---|---|
| 钩子 payload（`/hook?event=…&agent=…`） | `session_id`、`agent` |
| 认证中间件（rung 1 root 加 `root_username`） | `user` ← root_username |
| 认证中间件（rung 1b 受信代理） | 用户名或 OIDC `(issuer, subject)` 对 |
| 认证中间件（rung 2 DB 用户） | `user` ← `users.username` |
| MCP 请求头 `X-Memory-Actor-Session-Id` | 工具调用的 `session_id` |
| MCP 请求 `_meta["ai.opencode/sessionID"]`（OpenCode 2） | 工具调用的原生生命周期 `session_id`，先于传输 ID 回退 |
| MCP 请求 `_meta["x-codex-turn-metadata"]`（Codex） | 工具调用的原生生命周期 `session_id`，仅当服务器已认识该会话时（见[托管启动](#托管启动)） |
| MCP 请求头 `Mcp-Session-Id` | 工具调用的回退 `session_id` |
| 匿名 / 无 token | 空行为者 → 单槽位 |

`X-Memory-Actor-Session-Id` 指生命周期钩子 payload 里的智能体运行会话 id。它不是 OIDC/Keycloak 登录会话：提供方 JWT 的 `sid` 声明标识的是 IdP 浏览器/设备会话，不能用作 ai-memory 的行为者会话键。

`per_session` 读 `session_id`；`per_actor` 同时读限定身份与 `session_id`。`per_actor` 下，有身份但无会话 id 的请求可以用该用户最新的无会话槽位，而非进程级单槽位。带会话 id 的请求必须匹配一个钩子发布的键控条目；不匹配时，ai-memory 回退到服务器固化的默认，而不是别的会话的最新项目。

复合 `(身份, session_id)` 键只给这些活跃项目指针划命名空间。为钩子观察持久存储的 `SessionId` 保持全局：若另一个所有者复用已被占用的 id，ai-memory 在它给外来行为者追加观察或发布指针之前丢弃该钩子。

指针存的是项目 id，不是名字，所以默认的仓库路径项目名（[`identity_style`](/marker-file/#按仓库路径命名项目identity_style)，#1033）的发布与解析和其他项目名完全一样。静态客户端从规范化的 `upstream`、其次 `origin` 派生这个名字；只有没有有效远端的检出才用其目录 basename。

所有者与智能体才标识一个会话；作用域不标识。同一操作者的会话在其 cwd 移动时合法地在另一个项目产出事件，所以不同的 `(workspace, project)` 被记录而非拒绝。这些事件如何归因见 [`[routing] mid_session`](/marker-file/#会话中途导航routing-mid_session)。唯一的例外是终态事件：一个 `SessionEnd` 报出的作用域与其会话不同，就不是那个会话的结束，所以被丢弃而不是结束别人的会话——除非它来自该会话自己的 cwd。那种情况是作用域在同一目录下发生了漂移（会话中途出现了一个 `.ai-memory.toml`），这次结束会按记录时所在的作用域关闭该会话。

OpenCode 2 适配器显式上报原生的 `session.moved`，附上会话离开的目录与一个稳定的摄取键（ingest key）。首次投递时，只要存储的 cwd 仍与会话离开时一致，它就把存活的会话行重新绑定到新作用域与新 cwd，于是该会话之后的结束与检查点落在它现在运行的项目里；更早的观察保留其原作用域。同一次移动被再次投递时绝不再重新绑定。

## 客户端要求

生命周期钩子的 payload 已包含智能体运行会话 id。MCP 工具调用是独立的 HTTP 请求，而多数内置 MCP 客户端配置文件只能声明静态 URL/认证头。静态配置无法把当前智能体运行会话 id 注入每次工具调用。

OpenCode 2（2.0.4+）在每次工具调用上以 `CallToolRequest.params._meta["ai.opencode/sessionID"]` 发送原生会话 id，包括 Code Mode 与子智能体调用；`initialize` 不带。它的 `Mcp-Session-Id` 由同一目录里的每个会话共享，所以区分并发会话靠的是这个元数据键。它是路由坐标（routing coordinate），不是认证，并且优先于传输头。用生成的 OpenCode 2 生命周期适配器时，无需单独的桥。

Claude Code 可以选择启用 ai-memory 的会话感知 stdio 桥：

```bash
ai-memory install-mcp --client claude-code --session-aware --apply
```

桥读取 Claude 供给其 stdio MCP 子进程的 `CLAUDE_CODE_SESSION_ID`，转发为 `X-Memory-Actor-Session-Id`，同时保留配置的远端端点与 bearer token。除非用了这个标志，既有 Claude Code 安装保持静态 HTTP 传输。

Claude Code 的 stdio MCP 子进程在 `/clear` 之后仍保留启动时收到的 id，尽管后续钩子拿到的是新 id。不带显式 id 的 `--continue`/`--resume` 下，Claude 也可能给 MCP 子进程启动 id 而非恢复的 id。此时无作用域调用回退到桥的启动目录（见下文）；会话键连续性要紧时，`/clear` 后重启 Claude Code；显式恢复用 `--resume <session-id>`。没有 `CLAUDE_CODE_SESSION_ID` 可用时，桥刻意失败，而不是静默退化到共享单槽位。

Meta Muse Code 的接入是同一个桥加 `--agent muse`：Muse 给它的 stdio MCP 服务器 `MUSE_SESSION_ID`，也就是其钩子上报的会话 id，桥转发的正是这一个。每种模式只读自己的变量，所以从 Muse 外壳启动的 Claude Code（或反过来）绝不会转发外层外壳的 id，而 Muse 桥在没有 `MUSE_SESSION_ID` 时同样失败关闭。

同一个二进制也能以无会话方式运行，即 `ai-memory mcp-bridge --no-session-id`：当服务器 token 存放在 `[auth].bearer_token_file` 时，`install-mcp` 为其他所有客户端写入的就是这个 stdio 入口。它不转发任何会话 id，连继承来的 `CLAUDE_CODE_SESSION_ID` 也不转发，所以这些客户端保持静态 MCP 客户端并传递 `workspace` + `project`；它们从不触碰逐会话指针。

### 无会话桥的启动作用域

静态客户端有时还是省略作用域，此时无作用域调用就落在服务器回退指向的地方——那可能是钩子刚弄活跃的另一个仓库（#1979）。因此无会话桥从其启动目录（Docker 包装器之下的 `AI_MEMORY_HOST_CWD`）出发，按薄 CLI（thin CLI）的规则一次性解析出一个默认作用域：最近的 `.ai-memory.toml` 点名 workspace 与 project；没有则由有效的 `upstream` 或 `origin` 远端给出 `default` workspace 里的规范路径名；再没有才用启动目录的目录名。只有当工具 schema 同时接受两者、且调用自己没点名作用域时，它才把这对 `workspace` + `project` 填进调用：没有 `workspace`、`project` 或 `project_id`，没有非空 `scopes`，`global` 除 `false` 外不取任何值，`scope` 除 `project` 外不取任何值。其余参数原样转发，所以显式作用域永远胜出，而残缺的作用域在服务器上仍会失败关闭。

以下情况桥不解析默认、每个调用都原样转发：其目录既没有被作用域标记覆盖、也不在任何检出内（`/`、裸 home 目录）；标记把它路由到某个 `server` profile（其项目在另一台服务器上）；或上游工具清单读不出来。填入的作用域和其他显式作用域一样：服务器为调用方对它做授权，它从不读取或移动活跃项目指针，而且它点名的正是钩子把该检出捕获进去的那个项目。

会话感知桥自己什么都不填，因为服务器按转发的会话 id 给它的调用路由。这个 id 也有落空的时候：Claude Code 的 `/resume` 与 `/clear` 让桥保留启动时的 id，而钩子按新 id 发布；重启过的服务器还没见过该会话的钩子；会话的第一次调用也可能先于它的第一个钩子事件。所以桥把同一启动作用域放进 `X-Memory-Actor-Fallback-Workspace` 与 `X-Memory-Actor-Fallback-Project` 头（百分号编码）发送，而服务器只在调用方自己的键控指针没有解析出来时，才把它填进未点名作用域的调用（#2005）。钩子为该会话发布的指针优先，`single` 模式或无钩子安装的共享槽位同样优先，于是今天路由正确的调用绝不会被改道。填入的作用域按显式作用域授权，且从不移动指针。解析不出任何项目的目录不发这些头，调用保持既有回退。

### 托管启动

`ai-memory run` 在启动外壳之前先解析出一个项目。该运行在线期间，未点名作用域的调用都去那个项目——无论服务器上最后活跃的是哪个项目，也无论会话自己的指针已移到哪里（#2620）。服务器从客户端本来就会发送的原生会话 id 与调用方自己的身份找到这次运行。无需任何配置，客户端也从不发送 run id。

| MCP 接法 | 托管会话中的无作用域调用 |
|---|---|
| 直连 HTTP 的 Codex | 经 Codex 的逐调用元数据绑定到该运行；会话内以 `/new` 或 `/clear` 开的新线程，在该运行链接到它之前跟随其自身钩子发布的项目 |
| 经会话感知桥的 Claude Code 或 Muse | 经转发的会话 id 绑定到该运行，`/clear` 与 `/resume` 之后也一样 |
| OpenCode 2 | 经其原生会话元数据绑定到该运行 |
| 经 `mcp-bridge --no-session-id` 的任何客户端 | 桥的启动目录，如上文所述 |
| 静态 HTTP 入口上的其他任何客户端，包括 Claude Code | 未绑定：请求没有点名会话，所以仍读取最后活跃的项目 |

对最后一行，用 `ai-memory install-mcp --client claude-code --session-aware --apply` 把 Claude Code 换到桥上，或让客户端传递 `workspace` 与 `project`。

显式作用域永远胜出。位于另一个已注册检出内的 `cwd`、或启动目录之外的 `cwd` 同样如此：那是调用方明确给出的目的地。被绑定的作用域按显式作用域授权，且从不移动指针。已结束或已失效的运行、另一个操作者的运行、以及被两个分属不同项目的存活运行同时认领的会话，都不绑定任何东西，调用按没有托管启动时那样解析。以 `--project NAME` 打开、而钩子却把会话捕获到检出自身项目下的运行也是如此；用 `--project-id` 选定项目可把两者钉在一起。

Codex 的 id 也能给未被托管的会话路由——按其自身钩子发布的项目。服务器没有记录的 id 会被忽略，所以没装钩子的 Codex 仍按从前那样解析。设计与备选方案见 [`design-managed-launch-binding.md`](/design-managed-launch-binding/)。

只在你的客户端或桥能在每个 MCP 请求上把钩子 payload 里的同一不透明会话 id 作为 `X-Memory-Actor-Session-Id`、上文的原生 MCP 元数据、或 `Mcp-Session-Id` 发送时才用 `per_session`。否则，携带不同 MCP 会话 id 的请求失败关闭到固化默认，而无可用行为者身份的请求仍退化到遗留单槽位。

OIDC/Keycloak 认证能识别人类用户、客户端与智能体，但不能自动识别当前编码智能体会话。网关校验 Keycloak JWT 时，应传播 `X-Memory-Actor-User` 或 `Issuer` + `Sub` 对，加可选的 `Client` / `Agent`；只有在会话感知桥真实转发了智能体会话 id 时才应发 `X-Memory-Actor-Session-Id`。

用静态 MCP 配置的内置安装，建议：

- `single`：一次一个操作者 / 一个活跃项目。
- `per_actor`：几个人共享一台服务器时配合多用户 bearer 认证。它经已认证行为者键隔离用户；MCP 客户端转发不了钩子会话 id 时，同一用户的并发会话仍需显式 `workspace` + `project` 参数或会话感知桥。
- `per_session` 加 Claude Code 的 `install-mcp --session-aware` 桥：一个操作者在不同项目跑并发 Claude Code 会话时。

## 与多用户模式搭配

多用户模式下 `per_actor` 最有用（见[多用户归因](/users/)）：每条原生 API 凭据经 `api_credentials` 解析到其所属的 `users` 行，认证中间件给每个请求打上正确的 `user` 标。设 `[auto_scope] mode = "per_actor"` 后，两个经同一引擎跑并发智能体会话的已认证用户不再互相覆盖 MCP 调用的「当前项目」指针；客户端也转发会话 id 时，同一用户的并发会话同样被隔离。

单用户安装只在客户端/桥在 MCP 调用上转发会话 id 时才能单用 `per_session`（无 `token_pepper`、无 `users` 行）。Claude Code 有上面的选择启用桥；其他原装静态 MCP 配置下，并发窗口用显式 `workspace` + `project` 参数。

## 在重启后存活

指针是进程内存。包管理器让你在升级后重启守护进程，而重启会把它清空，包括仍然开着的会话。在下一个前台钩子事件落地之前，每次键控读取都未命中，而无作用域读取过去会经固化的默认作用域解析，并走成功路径报告一个空项目。回答与日志里没有任何东西说「作用域未解析」，于是问「这里有什么？」的智能体得到「什么都没有」的回答，而数据库里躺着成千上万条观察。

因此 `serve` 在启动时用 SQLite 里已记录的最近活跃项目预置（seed）一个**读侧回退槽位**，让重启后的键控未命中退化到真实数据，而不是一个空的默认。四条边界约束它：

- **只用于读。** 这份预置是重建出来的，不是观察到的发布，所以它住在自己的槽位里。无作用域**写入**仍按什么都没发布过那样解析：真正的失配时失败关闭，否则用配置的默认，与从前完全一样。重启中的任何环节都不应改变页面落进哪里。
- **键控条目从不重建**，所以键控命中依然胜出，逐行为者的隔离不变。
- **受与每键条目相同的 TTL 约束**（`session_ttl_secs`，默认一小时）。更老的活动本已会从存活指针里老化出局，所以停了一整夜的服务器启动时毫无回退。
- **第一个前台钩子事件会取代它**，对所有调用方都是如此，正如它会覆盖任何其他共享槽位的值。管理端失效操作（`purge-project`、`move-project`、删除 workspace）同样清到这份预置，所以已不存在的作用域无法继续靠它作答。

读取刻意在指针未解析时**不**失败关闭。键控未命中同时也是发布前窗口的常态（钩子即发即忘（fire-and-forget），所以会话的第一次读取可能先于其 `SessionStart` 写入落地）与繁忙服务器上 TTL/上限淘汰的常态。在那里报错会把两者都变成假性失败；预置一个真实回退修掉了无声的错误回答，又不碰这两者。

## 内存占用

每键条目很小：两个 `Uuid` 大小的 id + 一个 `Instant`。默认 `max_entries = 4096` 下，即使企业级引擎承接数百并发会话，map 最坏也就几十 KB。TTL 保证过期条目（关闭的 Claude Code 窗口、掉线的钩子客户端）一小时内老化出局；TTL 窗口被超出时，上限先丢最旧的插入。


## 升级到 v1.39

默认从 `single` 变为 `per_actor`。对多数安装，可观察到的行为没有变化：

| 你的配置 | 之前 | 之后 |
|---|---|---|
| 一个外壳，装了钩子 | 共享槽位 | 该会话的键控槽位，同一项目 |
| 静态 MCP 客户端（bearer，无会话 id） | 共享槽位 | 该操作者的仅身份槽位，同一项目 |
| 完全不转发任何身份的客户端 | 共享槽位 | 共享槽位，不变 |
| **只有 MCP 的安装，无生命周期钩子** | 共享槽位 | 共享槽位；从不会有东西配键，所以适用回退 |
| 两个外壳 / 两个操作者 | 一个槽位，后写胜出 | 各自一个槽位 |

唯一的行为变化是刻意的：转发的会话 id 与任何已发布的钩子活动都**不**匹配的客户端，不再继承共享槽位。从那里作答会把请求路由进最后发布的项目，在共享服务器上那可能是另一个操作者的。这类调用方现在解析到服务器配置的默认。

要完全恢复旧有行为：

```toml
[auto_scope]
mode = "single"
```

或设 `AI_MEMORY_AUTO_SCOPE__MODE=single`。生效的模式会在启动时打日志（`active-project isolation mode mode=…`），这是确认运行中的服务器正在用什么的最快方式。
