---
title: "多用户归因"
description: "ai-memory 是单租户 wiki 数据加可选的多用户归因与选择启用的逐项目访问控制，每个项目默认 open、已认证请求因此看得到它的 wiki 页面。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/users.md"
---

> **状态：** v0.8 引入；人类密码登录、Web 会话与原生 `aim_` API 凭据是当前已发布的契约。

ai-memory 是**单租户 wiki 数据**加**可选的多用户归因**与**选择启用的逐项目访问控制**。没有逐页 RBAC 或组权限模型，且每个项目默认 **open**——已认证请求因此看得到它的 wiki 页面。项目可以标记为 **restricted**（用 `ai-memory project access`，或对新项目用 `[auth] new_projects_restricted`）；从那一刻起只有 root、该项目的创建者与持有显式授权（grant）的用户（`ai-memory user grant` / `ai-memory project grants`）能读写它，无关的开放项目不受影响。该模型及其收口点见[逐项目授权](/design-per-project-authz/)。操作性的交接与开放会话恢复按所有者限定，让一个操作者不会意外消费或收尾另一个人的活跃上下文。多用户模式额外加的是*这是谁干的*：每次写入归因到具名用户、审计日志行携带该身份、Web UI 可以显示「Last edited by Alice Smith」而非匿名默认。部署一旦有 DB 用户或受信代理身份，每个 `/admin/*` 端点保持仅 root——含只读的 status/search/read-page 辅助。

钩子会话标识符也绑定所有者。以一个操作者认证的钩子不能复用另一个操作者的 UUID 来追加事件或触发摘要/交接/结束转换。共享的遗留会话对所有调用者保持可用。跨所有者恢复仅限 root 显式的 `finalize-session --all-owners` 路径。

共享一台服务器的已认证客户端必须为每次运行发出一个独立的智能体运行 id，并在使用会话感知 auto-scope 时在 MCP 请求上转发同一 id。存储所有者为 `NULL` 的遗留会话保持共享。

你一个人用 ai-memory 的话可以跳过本页；你的安装保持原样工作。

## 何时启用

以下情况你可能想要多用户模式：

- 多于一个人共享一台 ai-memory 服务器（一个家庭、一个小团队的家庭实验室）。
- 你想让审计日志记录每次写入*是谁*做的（如区分 `Codex` 写入、`Claude Code` 写入与手搓 CLI 调用）。
- 你打算用准入 webhook 链，因为 webhook 在其 payload 里收到行为者身份。

以下情况你多半**不需要**它：

- 你是安装的唯一人类用户。单用户模式（无用户行）保持兼容，无论 `init` 是否生成过 `[auth].token_pepper`。
- 你需要权限/访问控制。ai-memory v1 刻意不实现 RBAC（见[设计决策](/design-decisions/) §13）。归因记录写入*是谁*做的；不门控*能不能*做。

## 四级解析阶梯

每个 HTTP 请求解析到四个认证层级之一：

| 档 | 触发 | 请求得到什么 |
|---|---|---|
| **0——匿名** | 未配置 root bearer（`AI_MEMORY_AUTH_TOKEN`、`[auth].bearer_token` 或 `[auth].bearer_token_file`）。 | 允许，无身份。与多用户化之前的默认一致。全新 `ai-memory init` 铸一枚 root bearer、跳过这一档；更老的安装停在这里，直到 `ai-memory auth enable`。 |
| **1——root** | bearer 匹配 root bearer（`AI_MEMORY_AUTH_TOKEN`、`[auth].bearer_token`，或 `[auth].bearer_token_file` 里的 token）。 | 以 **root** 允许。设了 `[auth].root_username` 时写入归因到该名字；否则归因保持匿名。 |
| **1b——代理断言用户** | bearer 匹配独立的 `[auth].actor_proxy_bearer_token`。 | 身份取自受信的 `X-Memory-Actor-*` 头。该请求是**用户**——除非其 OIDC issuer/subject 对与配置的 root 对完全匹配。缺失或畸形的身份被拒绝。 |
| **2——DB 用户** | bearer 不匹配 root、匹配一条活跃的 `api_credentials.token_hash`（秘密 + `[auth].token_pepper` 的 SHA-256）。原生 key 用 `aim_` 前缀。 | 以**该用户**允许使用正常读写 API。原生 key 总是解析为 `AuthLevel::User`，即使其所属身份是 `role=root`。多用户模式下所有 `/admin/*` 端点仅 root。审计日志记录 username/email/name。 |
| **3——401** | bearer 存在但不匹配任何东西。 | 拒绝。这关上旁路：未知 bearer 不能混进匿名。 |

各档粘性：请求在第一个适用的凭据处匹配、绝不升级。启动拒绝 root 与代理凭据相等；root 与代理凭据优先于任何意外的 DB token 碰撞。

人类密码登录**不是** bearer 档。浏览器会话 cookie 绝不为 `/mcp`、`/hook`、`/handoff` 或 `/workstream/*` 认证，密码也绝不作为 `Authorization: Bearer` 认证。

可选的[管理控制台](/management-ui/)暴露既有的用户管理，并在浏览器里新增经授权的自助会话删除与个人 API key 管理。

## 人类登录（密码与 Web 会话）

控制台用用户名与密码登录。引擎发一枚 `HttpOnly` 的 `ai_memory_session` cookie（`ams_` 秘密，SQLite 里只存哈希），外加一个单独的 CSRF cookie——SPA 在带 cookie 认证的 `POST`/`PUT`/`PATCH`/`DELETE` 上必须发送它。机器 Bearer 跳过 CSRF。

| 端点 | 类别 | 说明 |
|---|---|---|
| `POST /auth/login` | 公开 | 限速；仅接受 `application/json` 体（否则 415）。返回 `/auth/me` 快照加 `Set-Cookie`。 |
| `GET /auth/me` | 会话 | 身份、`role`、`must_change_password` 与能力。仅在零配置环回下匿名。 |
| `POST /auth/password` | 会话 + CSRF | 改密码、吊销其他会话、轮换当前会话。 |
| `POST /auth/logout` | 会话 + CSRF | 吊销该会话并让 cookie 过期。 |
| `POST /auth/recovery` | 公开 | 为配置的 `root_username` 提供破窗恢复（break-glass）；仅接受 `application/json` 体（否则 415）。从不发会话。 |

密码是 Argon2id PHC 字符串、12–1024 个 UTF-8 字节，哈希在写入行为者之外进行。最后一名带密码且启用的 root 不能被禁用或降级。

全新安装的引导一次性消费 `AI_MEMORY_AUTH__INITIAL_ROOT_PASSWORD`（`human_auth_state.bootstrap_completed`）。之后的重启忽略它，所以把该环境变量 unset 掉。root 丢失时用 `AI_MEMORY_AUTH__RECOVERY_TOKEN`（至少 32 个字符），常数时间比较、绝不存进 SQLite。公开的恢复失败（token 错、恢复未设、或密码策略）共享一个 401 `{"error":"invalid credentials"}` 响应体。`Config::load()` 拒绝初始密码、恢复 token、root bearer 与 actor-proxy bearer 之间相等，且不记录这些值。运维手册：[安装指南的「人类密码引导与恢复」一节](/install/#人类密码引导与恢复)。

`/admin/*` 与 `/api/v1/*` 接受机器 Bearer **或** Web 会话。`/web` 上的自定义 SPA HTML 是公开静态资产；内置 wiki 浏览器仍在认证之后。人类认证激活且没有会话时，浏览器对内置 wiki 的 GET 重定向到 `{web_slug}/login`（HTML 表单 → `POST /auth/login`）；`must_change_password` 重定向到 `{web_slug}/change-password`。任何其他 403——比如仅 root 的页面、或用户不持授权的受限项目——就原样显示这次拒绝本身。JSON 客户端与 `/api/v1` 仍收到 JSON 401/403。人类认证一旦激活，引擎就让已弃用的 `ai_memory_auth` 兼容 cookie 过期。

wiki 的 **Log out** 按钮只对浏览器会话出现。`POST /auth/logout` 结束会话（或答复本来就没有会话）之后，它跳到登录页；请求失败时页面留在原地并说明情况。用 root token 做的 Basic 登录没有可结束的会话、也不显示该按钮：浏览器会持续发送缓存的凭据，直到浏览器关闭或清除其保存的登录。

## 受信代理身份

终结 SSO 的部署校验最终用户的凭据，然后以一个仅代理可用的 bearer 向上游认证，并在 `X-Memory-Actor-*` 头里描述该人类。这些头在 root 与 DB 用户请求上**默认被忽略**，否则任何够得到端口的请求都能声称任意身份。

配置一个独立的代理凭据：

```toml
[auth]
bearer_token = "<root-token>"                    # 直接管理
actor_proxy_bearer_token = "<different-token>"  # 仅 SSO 代理
secure_cookie = true                              # 环回之外必需

# OIDC 代理背后 root 人类的可选稳定身份。
root_issuer = "https://idp.example"
root_subject = "<root-subject>"
```

- 代理 token **就是**开关。空值视为未设。它必须与 `bearer_token` 不同，否则 `serve` 拒绝启动（root bearer 缺失时同样）。
- 只在服务器*只*经该代理可达时设置它。
- `secure_cookie` 独立于代理身份。默认下人类认证在每条非环回监听上都要求它；ai-memory 把它当作「受信反向代理为 `/web` 终结 HTTPS」的显式信号，绝不信转发的协议头来推断该事实。直接 HTTP 的浏览器不会发 Secure cookie。`serve --allow-insecure-human-auth`（或 `AI_MEMORY_ALLOW_INSECURE_HUMAN_AUTH=true`）是显式且危险的例外，供操作者接受密码、凭据、cookie 与记忆数据明文传输的私有局域网使用。
- **代理必须在设置自己的 `X-Memory-Actor-*` 头之前剥掉客户端提供的同名头**。用*替换*头而非追加的指令（nginx `proxy_set_header`、Traefik `customRequestHeaders`）。追加式 ingress 下客户端的值先到、就成了被读的那个。重复头与逗号折叠值以 `400` 拒绝，而不是解析成一个身份。
- 每个代理请求必须断言 `X-Memory-Actor-User`，或同时断言 `X-Memory-Actor-Issuer` 与 `X-Memory-Actor-Sub`。OIDC 字段是成对的：标准只在单个 issuer 内保证 subject 唯一。不完整的对或不点名任何人的请求以 `400` 拒绝。
- 代理调用者默认是用户。仅用户名的断言永远不能变成 root——包括等于 `root_username` 的——因为 OIDC 显示用户名不是稳定的唯一标识。代理的 root 访问要求与 `root_issuer` 加 `root_subject` 精确匹配。
- 需要 root 的源健康检查或维护调用应该用 root bearer，不是代理 bearer。root 档上的裸行为者头被忽略。
- **代理的非 root 终端用户不适用逐项目 `restricted` 授权（grant）**。代理分支把请求认证为带 `ActorContext` 的 `AuthLevel::User`，但与数据库用户不同，它从不把该请求映射到数据库 `UserId`/`AuthorizedViewer`：授权以 `UserId` 为键，而代理身份没有可作键的东西。缺失 `AuthorizedViewer` 读作「无逐项目检查适用」（与 root、或完全没有数据库用户的安装相同），所以受限项目对任何不持授权的代理用户可读。这是设计使然，不是缺口：受信代理部署里代理本身就是授权边界。要给单个终端用户强制逐项目 `restricted`，给他们签发数据库用户 token（见上文），别依赖代理头。

## 身份键

身份敏感的路由用*限定*身份，绝不用裸字符串。`ActorContext::identity_key()` 把请求解析为 OIDC `(issuer, subject)` 对（两者都在时）或 `user:<name>`（仅用户名身份）。两个命名空间不相交，不同 issuer 的相同 subject 保持不同。

OIDC 对优先于 `user`，因为 OIDC 把 `(iss, sub)` 定义为稳定标识并明确禁止依赖 `preferred_username` 做唯一性。从第一天就配置代理转发两个值。之后再添加显示用户名保持同一身份；从仅用户名断言迁到 OIDC 对则刻意一次性改变它。

## 交接与会话的所有权

交接与会话记录它们属于的操作者（`owner_user` / `actor_user`，持有限定 `IdentityKey::storage_key()` TEXT）。共享服务器上，这阻止一个操作者的待处理交接被投递给、并被消费于下一个启动的会话，无论该会话属于谁。

- `NULL` 所有者意味着**与项目共享**：所有权存在之前的每行、以及任何无认证行为者的写入，对所有人保持可见。
- **只有部署区分操作者时才盖所有者戳**。单操作者服务器不受影响，即使它们经 `[auth].root_username` 命名了操作者：没有 `users` 行、没有代理 bearer 就没有可区分的人，而给唯一名字盖戳反而会分开该操作者的*传输*：HTTP 请求带名字，而 stdio / 进程内 MCP 传输与本地 CLI 完全不带行为者、会看不到 HTTP 侧写的东西。读取刻意**不**同样门控，所以部署曾经区分操作者时盖了戳的行之后仍可被该操作者读到。
- 所有者是请求点名的限定身份，由 `ActorContext::identity_key()` 返回：断言了完整 issuer/subject 对时是 issuer 限定的 OIDC 键、否则是 `user:<name>`。这与决定认证档的是同一条规则，所以代理路径得到真正的逐操作者隔离而非一个共享桶。
- `memory_handoff_begin` 带 `shared: true` 刻意发布接力棒。
- `memory_handoff_list` / `memory_handoff_accept` / `memory_handoff_cancel` 带 `any_owner: true` 作用于别人的接力棒；那个退出需要多用户模式下的管理员权限。
- `ai-memory finalize-session --all-owners` 对会话做同样的事，`GET /admin/open-sessions?all_owners=true` 是底层开关。`--session-id <uuid>` / `session_id=<uuid>` 把同样的所有者限定查找收窄到一个确切的开放会话；不能与 `--all` / `all=true` 组合。
- `GET /admin/sessions/by-agent` 报告一个作用域里每个智能体 CLI 开了多少会话。遵循同一规则：调用者自己的加未归因的，`all_owners=true` 看每个操作者的。传必需的 `workspace` 与 `project` 查询参数、可选 `since_days=N`；零或省略指全部历史。结果用稳定形状 `{"by_agent":[{"agent":"codex","sessions":3}]}`，按计数降序再按智能体名排序。未知作用域返回 404 而不创建它。与每个 `/admin/*` 路由一样，部署区分操作者时该端点仅 root。
- Web 会话视图（一个项目的 Sessions、Agents 与 Token usage 标签页、每个智能体的页面与每个会话的页面）以及只读的 `GET /api/v1/workspaces/{ws}/projects/{p}/sessions` 与 `.../sessions/{id}/observations` 路由对用户遵循同一规则：自己的会话加共享的会话，另一操作者的会话读作不存在。root 操作者在这些视图里看到每个操作者的会话，与仪表盘的计数一致——那些计数本来就包含所有人。
- 只读的交接列表（`GET /api/v1/workspaces/{ws}/projects/{p}/handoffs`）把它的提示词派生字段（`summary`、`open_questions`、`next_steps`）服务给服务器能点名的调用者（自己的行加共享的）与 root 操作者（后者反正经 wiki API 读每个页面正文）。认证服务器放不进两类的调用者拿到 `redacted: true` 的元数据。未配置认证的服务器不受影响：它本来就无认证地服务每个页面正文。默认列表保持自己加共享；root 可以用 `?all_owners=true` 请求显式恢复视图，而用户与匿名档收到 `403`。
- 交接生命周期事件触发准入 op（`handoff_begin`、`handoff_accept`、`handoff_cancel`），所以准入 webhook 可以观察它们，或——带 `failure_policy = "reject"`——拒绝它们。这些 op 上只有 reject 策略钩子被等待；观察者在操作持久之后收到通知。

「多用户模式」在这里指*部署区分操作者*：要么存在 `users` 行、要么配置了 `[auth].actor_proxy_bearer_token`。受信代理从不写 `users` 行，所以只数行会把每个代理调用者留在放行 admin 的单操作者逃生口上。MCP admin 工具、`/admin/*` 路由层、交接与会话上盖的所有权戳问的都是同一个问题。

## MCP 客户端活动

`GET /admin/activity/by-client` 报告服务器级 MCP 工具调用，而非生命周期会话或项目拥有的数据。2026-07-28 请求由其 `_meta` 里的客户端信息打标签；有状态 HTTP 与 stdio 会话用其 `initialize` 握手里的 `clientInfo.name`。两种名字都经净化。两者皆无的请求（无状态的遗留调用，或没带可选客户端信息的 2026-07-28 调用）回退到已认证代理的行为者-智能体标签、再回退 `unknown`。结果有稳定形状 `{"by_client":[{"client":"claude-code","reads":12,"writes":3}]}`，按总调用数再按客户端名排序。

`since_days=N` 纳入与该回看相交的每个 UTC 日桶；零或省略指全部历史。调用以一分钟后台间隔冲刷（即使没有后续请求到达），并每间隔重试一次失败批次；进程退出可能丢失当前间隔。每个 UTC 日至多存 128 个不同标签，多余折叠进 `other`。该端点不带 workspace 或 project，因为许多仅 MCP 客户端不提供可靠的逐调用作用域。与每个 `/admin/*` 路由一样，部署区分操作者时仅 root。

`GET /admin/metrics` 把同样的读/写拆分以 Prometheus 文本格式暴露为进程生命周期总计（`ai_memory_mcp_tool_calls_total{kind=...}`），与钩子计数器以及 `/hook` 和 `memory_query` 延迟直方图并列。它不带客户端名：客户端标签是调用方提供的文本，任何指标标签都不取自请求。同一规则下它仅 root。

## 按操作者的记忆槽位

「缺失即共享」规则延伸到记忆槽位，所以单操作者服务器的行为与以往完全一致。`_slots/current-focus.md` 注入每个操作者的上下文；`_slots/<segment>/current-focus.md` 只注入 `path_segment()` 为 `<segment>` 的操作者（`u-alice`、混合大小写/尾点/路径不友好用户名的 `uh-<uuid>`、或完整 OIDC issuer/subject 对的 `o-<uuid>`）。该功能限定的是注入而非访问：槽位是普通 wiki 页面，所以精确读取与检索和其他页面一样保持全项目范围。此前的每个槽位都未命名空间化，因此共享。

`[slots] per_user`（默认关）是整个机制的开关。开启后：

- 会话简报与整编提示词给你共享槽位加你自己的，包括最近触碰页面的指针列表，所以另一操作者的槽位路径与标题也不进你的简报；
- 引擎给它写的槽位划命名空间：面向共享槽位的整编运行落进会话操作者自己的命名空间，而模型瞄向别人命名空间的路径被跳过而非写入或归位，因为那个路径来自模型，任何到达你观察的东西都能支配它；
- 点名共享槽位的 `memory_write_page` 调用被命名空间化进你自己的前缀，与引擎的做法一致（响应报告页面实际得到的路径），写进另一操作者命名空间则被拒绝（管理员仍可策展任何命名空间，含共享槽位）。`scope: "profile"` 写入不做命名空间化：`profile/_slots/…` 不是槽位，画像（profile）的读取与删除都按给定路径进行。

关闭时嵌套槽位路径没有特殊含义：每个槽位进每个简报，与该功能存在之前一样，所以再关掉让个人槽位重新对所有人可见，而不是搁浅它们。

`<segment>` 从该服务器上的限定身份派生：短、小写、路径安全的 ASCII 用户名保持可读，而混合大小写、尾点或其他路径不友好的用户名或完整 OIDC issuer/subject 对变成有界的确定性标识。把可读段限制为无尾点小写，防止不同身份在受支持的大小写不敏感文件系统上产出比较起来一样的路径名。OIDC 对优先于用户名；见上文「身份键」。每个具名操作者拥有一个可用的命名空间，长或路径不友好的值绝不回退到共享槽位。限定段的一个后果值得明说：该功能之前写的嵌套路径（`_slots/backend/…`）拼出的段没有任何限定身份能产出，所以标志开启时它不属于任何人、到达不了任何简报——直到标志关回或管理员给它归位。

大小写不敏感命名空间修复之前，`Alice` 这样的混合大小写用户名用可读段 `u-Alice`，尾点用户名保留尾点；两者现在都用确定性 `uh-<uuid>` 段。ai-memory 不能安全地自动移动旧目录，因为大小写不敏感文件系统可能已把它与另一身份合并。升级带 `[slots] per_user = true` 共享部署的管理员必须检视受影响的 `u-…` 槽位目录，把确认的内容归位到拥有它的操作者的新命名空间。所有权确立前保留旧页面；不要只从文件名大小写推断它。

一个缺口是刻意记录而非关闭的：`ai-memory bootstrap` 以模型从仓库自身 README、docs 与代码里挑的路径写页面，没有可归因的操作者，所以带注入指令的仓库能让它写一页 `_slots/…`。它是管理员对管理员选择摄取的仓库做的仅管理员操作，且标志关闭时行为相同；审阅 `bootstrap.md`，它列出每个写入的路径。

## 其他逐操作者状态

归因之外，一些引擎状态按操作者记录。「缺失即共享」是贯穿始终的规则。没有记录操作者的行表现得与该列存在之前完全一样，所以单操作者服务器保持其历史行为：

- **自动改进提案**。每条记录暂存它的操作者（限定身份键，即用户名或完整 OIDC issuer/subject 对，所以代理断言的人类也算，且显示在提案详情上），且「每页一条待处理提案」规则按操作者适用，操作者不再互相阻塞。不过只在部署区分操作者之处：别处提案保持未归因、原有的每页一条规则原样保持。计划运行没有调用者、未归因暂存；遥测报告与 curator 描述项目而非个人、同样保持未归因，所以它们既不阻塞也不被任何具名操作者对同一页面的待处理提案阻塞。

  确实与一条已待处理提案碰撞的提案自己被跳过（该运行的其他提案照常暂存），且每个暂存面带着目标路径与理由报告跳过（MCP 与 `/admin` 响应的 `skipped` 列表、CLI 输出、调度器日志），所以一次 N-1 条提案的运行绝不与干净的 N-1 条运行静默难辨。
- **页面强化**。每个已识别操作者的首次强化读取与既有共享访问计数器一起逐页记录。`[decay] breadth_weight`（默认 `0.0`）可选地让被许多不同人强化过的页面胜过被单人反复读的页面：遗忘清扫读逐页的不同操作者计数并喂进留存分数。默认下、以及任何权重下不同读者少于两名的页面，留存分数不变。

## 实现契约

请求身份与授权分离：

- `ActorContext` 携带谁发了请求，用于归因、frontmatter、审计 payload 与活跃项目键。
- `AuthLevel` 携带中间件解析出的认证档。
- `AuthLevel::authorize(Capability::...)` 是 admin 路由、用户管理路由、正常读写面与准入链跳过头的共享权限检查。

处理器不应比较用户名、从 `ActorContext` 推断 root、或添加临时的 root 专属分支。触碰认证行为的 PR 应覆盖 root、DB 用户与匿名调用者，包括 `[auth].token_pepper` 缺失的单用户兼容模式。

## 快速开始

> 前提：一次全新的 `ai-memory init`。v0.8 之前的安装需要先做下面的[迁移步骤](#迁移既有的单用户安装)，这些命令才能工作。

### 1. 设定 root 身份

编辑你的 `config.toml`（通常是 `<data_dir>/config.toml` 或 `/etc/ai-memory/config.toml`），取消 `[auth]` 块里 `root_*` 行的注释：

```toml
[auth]
bearer_token = "<your-existing-token-or-a-fresh-one>"
token_pepper = "<auto-generated-by-ai-memory-init>"

root_username = "boss"            # root 归因必需
root_email    = "boss@example.com" # 可选，展示在 UI
root_name     = "Boss"             # 可选，展示在 UI
```

`token_pepper` 由 `ai-memory init` 自动生成；**签发原生 API key 之后不要改它**——轮换 pepper 使每一条 `aim_` 凭据失效。pepper 让拷走的 `api_credentials.token_hash` 行对离线攻击者无用；人类密码与会话不用它。

`init` 在任何 key 存在之前创建 pepper。人类用户与 Web 会话可以在没有机器 root bearer 的情况下运转；原生 API key 查找仍要求原始 pepper。`api_credentials` 里有行而 pepper 缺失或为空时，`serve` 在应用人类引导（human bootstrap）之前拒绝启动。当前数据库还保存一个 Argon2id 校验器，pepper 不同时拒绝启动，而不是带着只会返回 401 的 key 启动。从单独保护的配置备份恢复原始 pepper，而不是删除身份或 key：`ai-memory backup` 只包含数据目录内的 `config.toml`，而打包的 systemd 单元从数据目录之外加载一份。恢复校验器出现之前创建的快照时，只要存在 key 就失败关闭。加载原始 pepper 并用 `ai-memory restore --accept-legacy-api-key-pepper` 显式确认；暂存数据库在替换现有数据之前先被封存（sealed）。

### 2. 添加另一个人

每次 `ai-memory user add-human` 创建一个带临时密码的人，密码**恰好**打印一次。新用户必须在下次登录时改掉它。这**不会**签发 API key。

```console
$ AI_MEMORY_AUTH_TOKEN=<root-token> \
  ai-memory user add-human --username alice --email alice@home --name "Alice Smith"

✓ created user 'alice'
  name:  Alice Smith
  email: alice@home
  role:  user

Store this temporary password now — it will NOT be shown again.
The user must change it on next login.

xK7mPq...<temp password>
```

stderr 载人向装饰、stdout 载裸密码，所以你可以管道它。用 `--role root` 创建第二个可恢复的 root。

### 3. 列出用户

```console
$ AI_MEMORY_AUTH_TOKEN=<root-token> ai-memory user list

USERNAME  NAME         ROLE  STATUS
alice     Alice Smith  user  must-change
bob       -            user  active
carol     -            user  disabled
dave      -            user  active
```

没有密码的 `active` 行是仅 API 的身份，比如已移除的 1.x `user add` 创建的用户。它的 token 现在是一条 API key：`ai-memory api-key list` 会以标签 `legacy-user-token` 显示它。用 `user reset-password` 授予人类登录；那不会显示或轮换该 API key。列表绝不浮现密码、哈希或 API 秘密。

### 4. 禁用人类登录（不丢归因历史）

`ai-memory user disable <username>` 盖 `disabled_at` 戳并吊销 Web 会话。历史 `author_id` 引用继续解析。原生 API 凭据保持有效；用 `api-key revoke` 单独吊销它们。

```console
$ ai-memory user disable alice
Disable human login for user 'alice'? (y/N) y
✓ disabled user 'alice'
```

传 `--yes` 跳过提示（CI / 脚本）。用 `ai-memory user enable alice` 重新启用。最后一名带密码且启用的 root 不能被禁用或降级。

### 5. 签发、轮换或吊销原生 API key

机器客户端用 `aim_` 凭据，不是密码：

```console
$ ai-memory api-key add --username alice --label codex-laptop
✓ created API key '…' (codex-laptop)

Store this token now — it will NOT be shown again.

aim_mYi3pq...<secret>
```

```console
$ ai-memory api-key rotate <id>
$ ai-memory api-key revoke <id>
```

轮换让先前的明文立即拿到 401。被吊销的秘密不会回来；改发一条新 key。原生 key 即使挂接（attach）到 `role=root` 身份上也以 `AuthLevel::User` 认证；root 自动化仍用 `[auth].bearer_token`。外部 `amk_` key 留在 `mcp-auth` 里；它们不列在这里。

#### token 存在哪

`install-hooks --apply --auth-token …` 把 bearer 写进数据目录里的两个文件，均为 `0600`（数据目录本身是 `0700`）：

| 文件 | 读取者 |
|---|---|
| `<data_dir>/auth-token` | 原生 `ai-memory hook` 命令，以及未配置 bearer 时的 `ai-memory mcp-bridge`（排在发现的环回 root token 之前） |
| `<data_dir>/auth-header` | shell 钩子，经 `curl -H @<file>` |

`install-mcp --apply --auth-token …` 为 Claude Code（`--session-aware`）或 Muse 桥条目写同一对文件，并把 key 留在该条目之外——除非那里已存了不同的 key，或钩子用 OIDC 登录。

`ai-memory uninstall` 在移除钩子时删除这两个文件（完整卸载，或在已无 Claude Code 或 Muse 桥条目时的 `--only hooks`）；`--only mcp`、`--only instructions` 与 `--only skills` 会为仍安装的钩子保留它们。

它刻意**不再**写进智能体自己的配置。#552 之前它被放到钩子的命令行上（原生钩子是 `--auth-token <token>`，脚本钩子是 `AI_MEMORY_AUTH_TOKEN=` shell 前缀），这把它放进了智能体的配置文件，*并且*在每条钩子与每条 `curl` 的整个生命周期里放进了 `/proc/<pid>/cmdline`，任何本地用户在每次工具调用时都读得到。第二个文件正是为此而存在：内联构造头会把凭据直接放回命令行。

钩子命令上显式的 `--auth-token`、或环境里的 `AI_MEMORY_AUTH_TOKEN` 仍然优先，所以此前写的配置保持原样工作。重跑 `install-hooks --apply` 把既有安装迁到存储形态。

#### 轮换对已暂存钩子事件的影响

够不到服务器的生命周期钩子会把事件写进本地暂存（spool），**连同它当时持有的 bearer**。因此轮换 token 会搁浅所有在旧 token 之下捕获的已暂存事件：下一次排放（drain）时每条都被 `401` 拒绝。

自 #542 起排放会回收它们。用新 token 重跑 `install-hooks --apply`，下一次排放就会用当前 bearer 重试任何被 `401` 的条目；启动排放的那个钩子在子进程环境里把它传下去。重试有界：只对服务器已拒绝的条目运行、只对静态 bearer 运行（OIDC token 反正每一遍都重新解析并刷新）、且只在当前 token 确实与刚失败的那个不同时运行。

在你重跑 `install-hooks` 之前，钩子仍持旧 token、也没有更新的东西可用来重试，所以那些事件留在队列里、按正常的重试预算老化淘汰，而不是阻塞暂存里的其余部分（#493）。

同一轮重跑在桥读取存储文件时轮换 MCP 桥的 key——不带 key 写成的条目正是这种情形。仍在 `AI_MEMORY_AUTH_TOKEN` 里带旧 key 的条目（由打印路径、或 key 移入数据目录之前的 `install-mcp` 写成）会继续发送它：重跑不带 `--auth-token` 的 `install-mcp --apply` 把它去掉。

## 为团队运行

上文讲的都是请求*是谁*，这是身份的那一半。另一半是它落在*哪个项目*里，在多于一个人共享一台服务器时这一半最重要。

**知识是共享的；接力棒是有主的**。写进一个项目的页面对该项目里的每个操作者可读；`pages.author_id` 记录谁写的、绝不是读取过滤器。这正是共享服务器的意义：一个人学到的东西，下一个人检索得到。交接相反：交接带着所有者，只有那个操作者收到它。

**并发编辑是新版本取代而非相撞**。两个人编辑同一页面产出一条版本链，不是冲突；后写的成为最新，先写的仍可达。没有合并，也不声称有合并，但也没有什么被销毁。

**「当前项目」指针的隔离是自动的**，自 v1.39 起。无作用域调用（常态情形，因为 MCP 工具默认指向当前项目）经由一个以调用者身份与会话为键的指针解析，所以两个操作者、或一个操作者带两个外壳，不会互相覆盖。用这条启动行确认服务器在跑什么：

```
active-project isolation mode mode=PerActor session_ttl_secs=3600 max_entries=4096
```

共享服务器上如果它显示 `Single`，并发会话的无作用域读**与写**就共享一个后写胜出（last-write-wins）槽位。见 [auto-scope](/auto-scope/)。

## 向后兼容

如果你升级的是仅机器 Bearer 的安装：

- **无需立即采取任何动作**。既有的 `[auth].bearer_token` 认证照旧工作。只在启用密码登录时才配置人类引导/恢复。
- 迁移 V54 用人类角色/密码状态扩展既有 `users` 表并创建 `web_sessions`；V55 把每条有效的遗留 `users.token_hash` 拷进 `api_credentials`，不改其摘要或所有者 id。拷贝标记为 `legacy-user-token`，其凭据 id 就是该用户的 id。
- 3.0 移除了 1.x 的 `user add`、`user expire`、`user revive` 与 `user rotate-token` 命令及其 `/admin/users` 端点（`POST /admin/users` 与 `POST /admin/users/{name}/expire|revive|rotate-token`）。迁移 V79 删掉 `users.token_hash` 与 `users.token_expired_at` 列、以及把它们镜像进 `api_credentials` 的 V55 触发器；没有别的东西写过或读过它们。那些命令签发的 token 继续作为普通 API key 认证：用 `api-key list` 列出、用 `api-key rotate <id>` 替换一条、用 `api-key revoke <id>` 退役一条。升级之前已过期的 token 保持被拒。加人用 `user add-human`、加机器凭据用 `api-key add`。
- 在任何人类密码或完成的引导存在之前，仅 GET 的浏览器路由继续经 HTTP Basic 接受 root bearer，以及旧构建设下的 HttpOnly `ai_memory_auth` cookie（Basic 登录不再设它）。人类认证激活立即禁用该路径、无需重启。机器路由保持仅 Bearer。
- 原生 API 凭据要求 `[auth].token_pepper`。创建人类用户、重置密码、禁用/启用与会话登录都不创建、也不依赖 API key。
- 人类模式下，`/admin/*` 对 root Web 会话或机器 root bearer 可用。原生 `aim_` 凭据始终保持 `AuthLevel::User`，在仅 root 操作上收到 **403**。

### 迁移既有的单用户安装

`ai-memory init` 幂等、不覆盖它找到的配置。要在不丢当前配置的情况下填 `token_pepper`：

1. **备份既有配置**（`cp config.toml config.toml.bak`）。
2. **生成 pepper**：`ai-memory generate-auth-token --bytes 32`。打印与 `init` 会生成的同形状十六进制串。
3. **把 `[auth]` 块加进**你的 `config.toml`：

   ```toml
   [auth]
   # ……你的既有设置（bearer_token 等）……
   token_pepper = "<paste-the-generated-pepper-here>"
   root_username = "boss"     # 可选；启用 root-token 归因
   root_email    = "boss@..." # 可选
   root_name     = "Boss"     # 可选
   ```

4. 重启 `ai-memory serve`。新字段被拾取；既有行为不变。

第 3-4 步可以无限期推迟；仅 `bearer_token` 一直照旧工作。

## 凭据怎么存

**密码**是 `users.password_hash` 上的 Argon2id PHC 字符串，带逐密码随机盐。它们绝不落进 `api_credentials`，也绝不作为 Bearer 比较。

**原生 API key**（`aim_` + 来自 32 个 CSPRNG 字节的 43 个 URL 安全字符）把 `SHA-256(token || ":" || token_pepper)` 存进 `api_credentials.token_hash`。逐服务器的 `token_pepper` 让仅 DB 被盗（一份拷走的 SQLite 文件）在离线上无用。哈希侧的常数时间比较避免查找路径上的时序泄漏。Argon2id 在这里是错误的 KDF：256 位 CSPRNG 秘密无法暴力破解，而逐哈希盐会迫使每次认证请求做 O(N) 扫描。完整理由见 `crates/ai-memory-store/src/api_credentials.rs`。

**Web 会话**把 256 位 `ams_` 秘密用 SHA-256（无 pepper）哈希进 `web_sessions`。cookie 是 `HttpOnly`、`SameSite=Strict`、`Path=/`。CSRF 是单独的 cookie，与会话的 CSRF 哈希比较。

存量（brownfield）的 `users.token_hash` 值被无损拷进 `api_credentials`（同样的 32 字节摘要、标签 `legacy-user-token`），V79 删掉了旧列。拷来的 token 没有 `aim_` 前缀；查找对拿到的任何 bearer 做哈希，所以它像其他 key 一样认证。

## 归因出现在哪

| 面 | 状态 |
|---|---|
| 认证中间件在每个请求上注入 `Extension<ActorContext>` | ✓ P1.3 |
| 多用户模式下所有 `/admin/*` 路由按 `Extension<AuthLevel>::Root` 门控 | ✓ P1.4 |
| `ai-memory user add-human/list/reset-password/disable/enable/patch` 与 `ai-memory api-key add/list/rotate/revoke` | ✓ |
| `pages.author_id` 填充、frontmatter `last_modified_by` 块 | ✓ P1.6 |
| `/api/v1` 页面响应含 `author: { username, name?, email? }` | ✓ P1.7 |
| 作者变化时 ETag 失效（让缓存刷新归因） | ✓ P1.7 |
| `install-hooks --as-user <name>` 元数据 + 标志校验 | ✓ P1.8 |
| Web UI 在页面视图显示作者 | ✓ 已发布 |
| 带归因的变更审计行携带 `audit_log.author_id` | ✓ 已发布 |

每个里程碑的提交 id 记录在 `CHANGELOG.md`。

## 把智能体钩子接到特定用户

`ai-memory api-key add` 打印某用户原生秘密之后，经 `install-hooks` 把该用户的智能体安装指向它：

```console
$ ai-memory api-key add --username alice --label claude-hooks
✓ created API key '…' (claude-hooks)

aim_XGq...<secret>    # 仅 stdout

$ ai-memory install-hooks --apply --agent claude-code \
    --as-user alice --auth-token aim_XGq...<secret>
[ai-memory] hooks installing for user: alice
✓ staged 5 hook script(s) → ...
```

`--as-user` **仅是元数据**：它为操作者的记录标注安装、并打印一行确认，让你核对下一个会话的写入会归因到哪个身份。实际接进钩子 env 块的 token 是你经 `--auth-token` 传的任何东西。两者不匹配（如 `--as-user alice --auth-token <bob 的 token>`）在 CLI 层被允许；服务器运行时解析到 bob。该标志是为了让操作者诚实，不是为了强制。

不带 `--as-user` 时钩子照常安装：bearer 认证，归因在写入时从 token 的所有者（root 用户或 DB 用户）流出。

MCP 侧不需要 key 的第二份副本。在同一数据目录上跑 `ai-memory install-mcp --client claude-code --session-aware --apply` 会写一条不带 key 的桥条目，桥发送钩子持有的那条 key，于是 MCP 调用与捕获的事件归因到同一个用户。

## 逐项目访问

认证回答*谁*在问；每个项目的**访问模式**（access mode）决定他们够得到什么（#708）：

| 模式 | 谁够得到该项目 |
|---|---|
| `open`（默认） | 每个已认证用户——访问模式出现之前所有项目都是这样。 |
| `restricted` | root 操作者、创建它的用户、以及持有对它或其 workspace 的授权（grant）的用户。 |

升级之后每个既有项目都是 `open`，所以在操作者限制某一个之前什么都不变：

```sh
ai-memory project access --workspace acme --project checkout-api --mode restricted
ai-memory user grant --user alice --workspace acme --project checkout-api --level write
```

两者都仅 root。限制时打印写过该项目、不持授权也未创建它的人（即它现在要拒绝的人），你可以给他们之中应保留访问的人授权；什么都不会自动授予。

- **授权**（grant）按项目分为 `read` 或 `write`；`write` 含 `read`。没有逐项目管理员：授予、吊销与限制都是 root 操作者的职权，与其他任何管理动作一样。`ai-memory user grant | revoke` 管理它们；`ai-memory user grants [--user NAME]` 与 `ai-memory project grants --workspace W --project P` 列出它们（REST：`POST /admin/users/{name}/grant|revoke`、`GET /admin/users/{name}/grants`、`GET /admin/projects/grants`）。每个用户对每个项目持一个层级；吊销即删除该授权，清除（purge）一个项目或删除其 workspace 会连带删除其授权。每次授予、层级变更与吊销都记进审计日志（`grant_access` / `revoke_access`，含谁做的），所以「谁能到这、从何时起」始终可答。
- **workspace 授权**覆盖一个 workspace 的每个项目，包括它之后创建的项目（#2444）。用 `--all-projects` 取代 `--project` 按名申请：

  ```sh
  ai-memory user grant  --user alice --workspace acme --all-projects --level write
  ai-memory user revoke --user alice --workspace acme --all-projects
  ```

  不带 `--all-projects` 而省略 `--project` 是错误，所以忘掉的标志绝不会放宽授权。REST 上同一路由用 `"all_projects": true` 取代 `"project"`。

  同时持有项目授权与 workspace 授权的用户取更高层级。两者独立：吊销 workspace 授权后项目授权继续生效，吊销项目授权后 workspace 授权也保留。`user grants` 与 `project grants` 把 workspace 授权列为 `workspace/*` 行；REST 列表把它们放在单独的 `workspace_grants` 数组里。

  workspace 授权有四条限制。它绝不触及另一个 workspace 的项目。它绝不触及私有的逐操作者 `_profile.<user_id>` 作用域。它不允许写 workspace 的共享 `_profile` 作用域——那仍需要 root 或对该项目的 `write` 授权。而且它跟随 workspace、不跟随项目：移到另一个 workspace 的项目改受那个 workspace 的授权管辖。变更以 `grant_workspace_access` / `revoke_workspace_access` 记入审计日志。
- **跨项目消息**同样尊重访问：投递进受限项目的收件箱（inbox）需要对它的 `write`（否则邮箱就成了绕过其授权的路子），收取它的收件箱、取消它的发件箱（outbox）也一样——那些会改它的队列。列出它们需要 `read`。
- **无论谁创建项目**都会被记录为创建者（`projects.created_by`），之后项目被限制时仍保留完全访问、无需持有授权。在此功能出现之前创建的、或由 root token 创建的项目没有记录的创建者。
- **新项目**默认 `open`，除非设 `[auth] new_projects_restricted = true`（`AI_MEMORY_AUTH__NEW_PROJECTS_RESTRICTED=true`）——它让从那时起创建的每个项目都以 `restricted` 起步。保留的 `scratch` 项目与全局偏好作用域始终以开放起步，且全局作用域永不能被限制：它在构造上就是共享的。
- **写全局偏好作用域**（`scope: "global"`，或按名 `default/_global`）需要 root 或对它的显式 `write` 授权，因为它的页面会进入每个用户的查询。读它保持开放，先创建它也不授予任何东西。要让某用户维护团队级偏好：`ai-memory user grant --user alice --project _global --level write`（该作用域必须已存在；root 在第一次写入时创建它）。
- **跨项目画像（profile**（23171`docs/cross-project-profile.md`）在多用户服务器上默认关闭，直到 `[profile] enabled = true`。之后每个用户在一个名为 `_profile.<user id>` 的 `restricted` 项目里得到一份私有画像，只有他们自己（与 root）能读写；设 `share = "workspace"` 时，一个 workspace 的 `_profile` 被共享并按写门控，与上面的全局作用域完全一样。
- **只门控进门，不门控行**。访问决定用户够得到哪些项目；项目之内页面保持共享、与以往完全一样（见下）。
- **拒绝是显式的**。受限项目之外的用户收到一个指名该项目与所需层级的 403，绝不是空结果；搜索、列表与图把它排除在外而不是暗示它存在。钩子捕获进用户不可写的项目时被丢弃并计数（status 里的 `dropped_unauthorized`），不重试。
- **没有数据库用户，就没有检查**。单操作者安装与 root bearer token 永不受访问模式约束。

## 限制

- **项目之内没有逐页 RBAC**。这一条是刻意的、与上面的逐项目访问相区分：项目之内页面共享，因为多会话与多用户协作是核心能力。`pages.author_id` 是归因，绝不是读取过滤器。
- **原生 key 不是密码**。`user add-human` 从不签发 `aim_` 秘密；`api-key add` 从不签发登录会话。禁用/重置一个人不动 API 凭据，吊销/轮换原生 key 不动密码/会话。一个身份可以持有多条带不同标签的原生 key。
- **root token 是单个的**。`[auth].bearer_token` 是 `/admin/*` 的程序化管理凭据。挂接到 `role=root` 身份上的原生 key 仍以 `AuthLevel::User` 认证。人类 root 在密码登录之后用 Web 会话操作控制台。
- **OIDC 是请求认证，不是页面授权**。原生钩子与瘦客户端 CLI 命令可以为外部 OIDC 感知网关/桥发逐开发者 OIDC bearer。原生 ai-memory 服务器认证仍用静态 root bearer / 原生 `aim_` key / Web 会话，且除非网关把接受的 OIDC 认证翻译成 ai-memory 接受的上游认证，`/admin/*` 保持仅 root。ai-memory 仍是每服务器一个共享 wiki、无逐页 RBAC。逐项目访问按网关认证成的那个数据库用户适用，与其他任何用户一样。Keycloak/OIDC 的 `sid` 声明也不是 ai-memory 的智能体会话 id；会话 auto-scope 需要生命周期钩子会话 id 或显式 `workspace` + `project` / `scopes`。
- **自签的 key 在密码重置或禁用后继续存活**。用户经自助（self-service）路由签发的 key 是一条普通原生 key。重置该用户的密码或禁用其账号会结束其浏览器会话，但其签发的每条 key 都保持活跃；单独吊销这些 key（`ai-memory api-key revoke`，或在该用户还能登录时用自助吊销路由）。

### 选择启用的浏览器面

两个 HTTP 面复用浏览器登录，且除非 `serve` 带其运行期标志启动，否则保持关闭。两者都需要 `--transport http`；机器 bearer 与仍欠一次密码修改的会话被拒绝，且每次变更操作都需要 CSRF cookie/头配对。

| 标志 | 环境变量 | 服务什么 |
|---|---|---|
| `--enable-session-management` | `AI_MEMORY_ENABLE_SESSION_MANAGEMENT=true` | 检视会话并清除用户拥有的会话。见[会话管理](/session-management/)。 |
| `--enable-self-service-keys` | `AI_MEMORY_ENABLE_SELF_SERVICE_KEYS=true` | 每个用户签发、列出并吊销自己的 `aim_` key，至多 20 条活跃 key，标签 1 到 128 个字符。见[自助密钥](/self-service-keys/)。 |
