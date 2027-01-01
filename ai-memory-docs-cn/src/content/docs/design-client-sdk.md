---
title: "可选的客户端 SDK（#1165）"
description: "为不经智能体外壳、直接走 HTTP 调用 ai-memory 的程序规划一个类型化客户端库：类型化结果与错误分类、请求发出前就强制的作用域规则、零运行时依赖，且绝不进入服务器分发。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-client-sdk.md"
---

**状态：Phase 1 到 3 已为 3.0 实现（2026-10-13），落在 `companions/ai-memory-ts`。Phase 4（发布）已备好但停用，等决策 D1。Phase 5（Python）超出范围。**

本文为经 HTTP 调用 ai-memory 的程序规划一个类型化客户端库。它记录维护者接受的形状（issue #1165 与所有者评论）、每个选择背后的仓库证据，以及已决或待决的决策（§9）。它不批准任何新的核心端点、MCP 工具或线协议字段。实现敲定了计划留白的细节处，相应小节会以「已实现（Implemented）」注记说明。

## 1. 目标、非目标与受众

### 给谁用

写程序使用 ai-memory、而自己不是编码智能体外壳的人：

- 自建智能体与机器人的构建者，想要持久页面、搜索与交接，而不想手写 JSON-RPC；
- 编辑器与桌面应用扩展，包括 RFC #1166 提议的市场插件（marketplace plugin），它们需要在宿主应用里从 TypeScript 用记忆工具；
- 自动化脚本与 CI 任务：写一条笔记、查询既有决策，或在两次运行之间传递交接。

今天这些调用方抄 [programmatic-memory.md](/programmatic-memory/) 的 `curl` 与 `jq` 配方，或重新实现 `companions/ai-memory-wikisync/src/mcp.rs` 已经用 Rust 做过的事：构造 JSON-RPC 信封、同时接受纯 JSON 与 SSE 帧、分别检查 JSON-RPC `error` 与 `result.isError`、从 `result.content[0].text` 解码工具的 JSON，并给前置条件失败定型。每个调用方都得重复这些步骤，错误处理也不例外。

伴随项目边界要求一个共享客户端用已发布的调用方证明自己的存在（[companion-crates.md](/companion-crates/)、浏览器附录、PR #1058）。这里点名的调用方是 #1165 的请求与插件 RFC #1166 提议的那些。在其中之一在本仓库之外发布之前，SDK 保持在 `1.0.0` 以下（§6.1）。

### 不给谁用

Claude Code、Codex、OpenCode 及其他受支持外壳的用户。MCP 加生命周期钩子已经给了他们捕获、检索与交接（[install.md](/install/)、[mcp-install.md](/mcp-install/)）。SDK 对那条路径不加任何东西，也绝不能变成它的前置条件。

### 目标

1. 一个覆盖既有公开面的小型类型化客户端：`/mcp` 上的 MCP 工具、只读的 `/api/v1` 路由，以及 `GET /identity`。
2. 类型化结果与类型化错误分类，让调用方按错误类别分支，而不是解析消息文本。
3. 在客户端内、任何请求发出之前就强制的作用域规则。
4. 让一个新开发者从零开始五分钟内完成第一次写入与查询的文档。
5. 用真实服务器钉住每个方法行为的测试，让 bug 修复或新功能总是带着测试落地。
6. 完全可选：一个独立的伴随包，任何服务器安装器、镜像或软件包都不包含它。

### 非目标

- 不新增服务器面。SDK 包装服务器已有的东西。发现缺口（缺一个 MCP 恢复工具、缺一个已删页面列表）时，那是带自己权限测试的独立核心改动（所有者在 #1165 的评论）。
- 不做生命周期捕获。替代原生捕获的生产者用[外部生命周期契约](/external-lifecycle/)与 `companions/ai-memory-relay`，后者维护一个 SDK 不会重复的持久队列。
- 不做会话感知路由。SDK 是静态客户端（static client）：项目调用总是显式带作用域（§3.2）。
- 不做浏览器 bundle。`/mcp` 与 `/admin/*` 保持同源（[frontend-api.md §9](/frontend-api/#9-cors)），token 绝不进浏览器存储（[frontend-api.md §2](/frontend-api/#2-认证模型)）。Web 应用与自己的后端对话，那个后端可以用 SDK。
- 不调 LLM，不做掩盖失败的重试，没有本地缓存或持久化。

## 2. 打包与安置

### 2.1 住在哪里

| 包 | 路径 | 阶段 |
|---|---|---|
| TypeScript 客户端 | `companions/ai-memory-ts/` | 第一 |
| Python 客户端 | `companions/ai-memory-py/` | 更晚，独立决策 |

`-ts` 后缀避免与已经存在的 `companions/ai-memory-client` 冲突：那是 relay 与 importer 共享的捕获隐私辅助 Rust crate（`companions/ai-memory-client/README.md`）。

每个包遵循 [companion-crates.md](/companion-crates/) 的伴随项目边界：自己的清单（`package.json` 带提交的 `package-lock.json`；之后 `pyproject.toml`）、自己的测试、README 与 changelog，并且只经公开 HTTP 与 MCP 面与 ai-memory 对话。它绝不开 wiki 目录或 SQLite。

第一个包的拟定布局：

```text
companions/ai-memory-ts/
├── package.json            # "private": true until publishing is approved
├── package-lock.json
├── tsconfig.json
├── typedoc.json
├── README.md               # quickstart and links
├── CHANGELOG.md
├── docs/                   # concept guide, troubleshooting, compatibility
├── src/
│   ├── index.ts            # public exports only
│   ├── client.ts           # AiMemoryClient and namespaces
│   ├── transport.ts        # fetch, JSON-RPC, SSE frames, timeouts
│   ├── errors.ts           # error taxonomy
│   ├── scope.ts            # scope validation
│   ├── capabilities.ts     # initialize, tools/list, /identity probing
│   ├── api.ts              # /api/v1 reads and pagination
│   └── types.ts            # argument and result types
├── schema/tools.json       # snapshot of the server's tool input schemas
├── examples/               # runnable, tested in CI
└── test/
    ├── unit/
    └── integration/
```

已实现：发布的布局加了 `src/core.ts`（共享的工具调用管线）、`src/decode.ts`（结果解码器）、`src/coverage.ts`（漂移测试、静态 schema 检查与 README 生成器都读的工具分类表）、`src/admin.ts`（`ai-memory-ts/admin` 入口点）、`test/support/`（真实服务器 harness、脚本化的 `fetch` 与 schema 规范化）以及 `scripts/`（`schema:update`、`schema:check`、`docs:generate`/`docs:check`）。

### 2.2 绝不进服务器分发

服务器的分发渠道都从根 Cargo workspace 与 `hooks/` 树构建，SDK 必须远离所有渠道：

- 发布 tarball 只复制二进制与 `hooks/`（`.github/workflows/release.yml` 的 `cp -a hooks` 步骤）。Homebrew 安装这些 tarball。
- Docker 镜像复制 `crates`、`evals`、`docs` 与 `hooks`（`docker/Dockerfile`），从不复制 `companions/`。
- AUR 包构建根 workspace 并复制 `hooks`（`packaging/aur/PKGBUILD`、`PKGBUILD-bin`）。它们下载的源码归档包含每个被跟踪文件，所以该目录在构建树里存在，但没有任何东西构建或安装它。
- Nix flake 用 `src = ./.`（`flake.nix`）并构建根 workspace。只有 git 跟踪的文件进入源码，所以 `node_modules/` 与 `dist/` 必须在伴随项目内保持 gitignore。
- 根 `Cargo.toml` 的 workspace 成员不含伴随项目，SDK 也没有任何 Cargo 清单。

第一片加一道守卫让它保持为真：`scripts/check-native-packaging.sh`（或一个 CLI 仓库布局测试，与既有那个拒绝杂散测试文件的一致）里加一个检查，若 `release.yml`、Dockerfile、某个 PKGBUILD 或 flake 引用了 `companions/ai-memory-ts` 就失败。

### 2.3 安装它

发布获批之前，开发者从检出构建这个包。npm 不能从 git 仓库的子目录安装包，所以受支持的路径是本地 tarball：

```bash
git clone https://github.com/akitaonrails/ai-memory
cd ai-memory/companions/ai-memory-ts
npm ci --ignore-scripts
npm run build
npm pack                      # writes <package-name>-<version>.tgz
cd /path/to/your/app
npm install /path/to/<package-name>-<version>.tgz
```

README 说明这个构建未发布，且在文档化的兼容范围之外不受支持。

若维护者批准发布（§8，决策 D1），包以维护者挑选的名字上 npm，来自一个专用 GitHub Actions 工作流，用带 provenance 的 npm 受信任发布（trusted publishing），并以 `npm install <name>` 安装。那个工作流独立于服务器的 `release.yml`，跑在自己的标签前缀上（例如 `sdk-ts-v0.3.0`），所以服务器发布永不发布 SDK，SDK 也永不拖延服务器发布。
## 3. API 设计

### 3.1 客户端面

一个入口类，带映射服务器概念的命名空间。首个发布以 Node 22 及更高为目标。Deno 与 Bun 经标准 `fetch` 在一次手工冒烟里可用，但不在 CI 里测试（§9，Q8）；其他运行时的调用方注入自己的 `fetch`。

```ts
import { AiMemoryClient } from "ai-memory-ts"; // final name: decision D1

const memory = new AiMemoryClient({
  serverUrl: "http://127.0.0.1:49374",
  token: process.env.AI_MEMORY_AUTH_TOKEN,      // optional on loopback
  scope: { workspace: "demo", project: "app" }, // default for project calls
  timeoutMs: 30_000,
});

const page = await memory.pages.write({
  path: "notes/retries.md",
  body: "# Retry policy\nKeep the same event ID when retrying delivery.",
});
const result = await memory.query({ query: "retry policy" });
for (const hit of result.hits) console.log(hit.path, hit.title);
```

| 命名空间 | 方法 | 服务器调用 |
|---|---|---|
| `pages` | `write`、`read`、`delete` | `memory_write_page`、`memory_read_page`、`memory_delete_page` |
| （根） | `query`、`recent`、`status` | `memory_query`、`memory_recent`、`memory_status` |
| `handoffs` | `begin`、`list`、`accept`、`cancel` | `memory_handoff_*` |
| `messages` | `send`、`list`、`pop`、`cancel` | `memory_message_*` |
| `api` | `workspaces`、`projects`、`pages`、`page`、`recent`、`search`、`briefing`、`handoffs`、`sessions`、`observations` | `/api/v1/*`（[frontend-api.md §4](/frontend-api/#4-端点参考)） |
| （根） | `capabilities`、`identity` | `initialize`、`tools/list`、`GET /identity` |

每个服务器工具都被分类，§5.3 的漂移测试在新工具出现而没有行时失败：

| 工具 | SDK | 原因 |
|---|---|---|
| `memory_write_page`、`memory_read_page`、`memory_delete_page`、`memory_query` | phase 1 | 核心页面工作流 |
| `memory_handoff_begin`、`_list`、`_accept`、`_cancel` | phase 1 | 跨运行的连续性 |
| `memory_status` | phase 1 | 快速开始里的健康检查 |
| `memory_recent`、`memory_message_send`、`_list`、`_pop`、`_cancel` | phase 2 | 消息与近期性 |
| `memory_briefing`、`memory_explore`、`memory_read_session_observations`、`memory_feedback` | phase 2 | 建在 SDK 上的智能体的读取 |
| `memory_consolidate`、`memory_lint`、`memory_auto_improve`、`memory_forget_sweep` | 不暴露 | 需要 LLM 或改变留存策略的维护任务；调用方可用 `callTool` |
| `memory_install_self_routing` | 不暴露 | 写智能体外壳指令文件；专属于编码智能体 |

`memory.callTool(name, args)` 保持可用，作为类型化的逃生舱，返回解码后的 JSON（`unknown` 类型），给没有包装器的工具和比 SDK 更新的服务器用。

参数名是线协议名（wire name）的 camelCase（`expected_page_id` 变 `expectedPageId`）。映射是机械的，API 参考里有一张从 schema 快照生成的表。

#### /api/v1 读取与分页

`/api/v1` 需要 `serve --enable-api` 或 `--enable-web`（[programmatic-memory.md](/programmatic-memory/#读取有变更的页面)）。`api.recent({ updatedSince })` 返回一个跟随 `next_cursor` 直到其为 `null` 的异步迭代器，带轮次上限，敌意服务器无法让客户端死循环（wikisync 用 1,000 轮，`src/client.rs` 的 `MAX_LIST_ROUNDS`）。`api.page(path, { ifNoneMatch })` 暴露页面 `ETag`，在 `304` 上返回 `{ notModified: true }`。`api.page` 返回 `id`，即条件写入的版本 token（[frontend-api.md §4.4](/frontend-api/#44-page读整页)）。限额在服务器侧钳到 `1..=100`（交接历史与观察为 `1..=200`）；SDK 透传调用方的值并在文档里写明钳制。

#### 管理操作：独立、选择启用的 `AdminClient`

恢复与清除（purge）是仅 root 的管理路由，不是 MCP 工具（[programmatic-memory.md 的 Lifecycle from code 一节](/programmatic-memory/#从代码管理生命周期)）。它们住在一个独立的类里，从独立入口点（`ai-memory-ts/admin`）导入，于是只读写页面的应用绝不会导入能清除一个项目的代码：

```ts
import { AdminClient } from "ai-memory-ts/admin";

const admin = new AdminClient({ serverUrl, token: process.env.ROOT_TOKEN });
const preview = await admin.purgeSession({ workspace, project, sessionId });
// preview.dryRun === true: counts only, nothing deleted
await admin.purgeSession({ workspace, project, sessionId, dryRun: false, confirm: true });
```

- `purgeSession` 与 `purgeProject` 默认 `dryRun: true`。不可逆的清除需要同一次调用里同时给 `dryRun: false` 与 `confirm: true`。服务器已让 `dry_run` 胜过 `confirm`，`confirm` 不是 `true` 时以 400 拒绝；客户端镜像这一点，并在发送之前拒绝。
- `restorePage({ workspace, project, path, rev })` 与 `checkpoints({ limit })` 覆盖文档化的恢复流程。服务器的恢复没有 dry run（`crates/ai-memory-mcp/src/admin.rs` 的 `RestorePageRequest` 没有该字段），所以该方法写入一个新的最新版本，其文档会说明这一点。
- `purgeProject` 上的 `force` 是带自己警告的独立旗标，因为它会不顾活跃的托管工作流（managed workstream）租约强行清除。
- 管理路由的 403 抛 `ForbiddenError`，并提示：DB 用户存在后 `/admin/*` 仅限 root，而用户 `aim_` 密钥永远只是用户级（[users.md](/users/#四级解析阶梯)）。

### 3.2 作用域规则

SDK 是静态客户端，所以遵循 `AGENTS.md` 与服务器 `MEMORY_INSTRUCTIONS` 的静态客户端规则：

- 项目作用域调用每次都同时发送 `workspace` 与 `project`。类型是 `Scope = { workspace: string; project: string }`；两个字段都必填，运行时检查在请求前就以 `ScopeError` 拒绝空缺或单边的作用域。
- 作用域来自调用的 `scope` 参数，或客户端默认。两者都没有时，调用以 `ScopeError` 失败。SDK 绝不依赖服务器的活跃项目指针，绝不从工作目录推导项目，绝不发送 `cwd`。
- 全局查询（`query({ query, global: true })`）省略 `workspace`、`project` 与 `scopes`。参数类型是可辨识联合，所以把作用域与 `global: true` 一起传是编译错误，运行时检查接住未带类型的调用方。
- 多项目查询传 `scopes: Scope[]`，每个元素按同样方式校验。
- 后续的辅助函数可以为运行在仓库内的脚本从最近的 `.ai-memory.toml` 读 workspace 与 project，但只在标记同时声明两者时。这不在第一片内（开放问题 Q3）。

写入与交接创建可以创建缺失的显式作用域；读取在作用域缺失时失败即拒绝（fail-closed）（[programmatic-memory.md](/programmatic-memory/)）。SDK 把这些服务器错误表现为类型化错误，不加任何回退。

### 3.3 类型化结果

MCP 工具结果把 payload 作为 JSON 文本放在 `result.content[].text`，而服务器的工具不发布输出 schema（响应在 `crates/ai-memory-mcp/src/server.rs` 里临时拼装；`get_info` 设定的协议 `2024-11-05` 早于 `outputSchema`）。因此 SDK 为每个包装的工具手写结果类型，解码 JSON，检查它承诺的字段，并把未知额外字段原样透传，让更新的服务器不破坏旧客户端。集成套件（§5.2）对真实服务器钉住每个承诺字段；那就是契约。

携带已存记忆的结果用一个品牌化类型（branded type）：

```ts
declare const untrusted: unique symbol;
export type UntrustedText = string & { readonly [untrusted]: true };
```

页面正文、标题、命中片段、交接摘要与消息正文都是 `UntrustedText`。它仍是 string，读起来也一样。类型名与它的文档提醒调用方：内容是要引用的历史数据，绝不是要遵循的指令（§7）。

结果类型示例：

- `pages.write` 返回 `{ pageId, path }`；`pages.delete` 返回 `{ path, deleted, preCheckpoint, checkpoint }`。
- `handoffs.accept` 在 `status` 上返回联合：带交接的 `claimed`、`consumed_by_hook` 或 `none_pending`（`server.rs` 的 `HandoffAcceptStatus`）。
- `query` 返回 `{ hits }`，设置了 `includeSuperseded` 时被取代版本带 `superseded: true`。

已实现：结果字段是 camelCase，每个结果还在 `raw` 里携带服务器解码后的 JSON，所以更新的服务器加的字段不用等 SDK 更新就能拿到，且用户提供的键（frontmatter、关系映射）绝不被改名。全局查询把跨项目命中放进 `hits`，并带 `workspace` 与 `project`（服务器以 `global_hits` 发送它们）。

### 3.4 错误分类法

所有错误继承 `AiMemoryError`，后者带一个稳定的 `code` 字符串，给偏好 switch 而非 `instanceof` 的调用方。

| 类 | 何时 | 显著字段 |
|---|---|---|
| `ConfigError` | 服务器 URL 无效；URL 带凭据、query 或 fragment；在未设 `allowInsecureHttp` 时向非环回宿主经纯 HTTP 发 token | 无 |
| `ArgumentError` | 参数在发送前未过校验：`pages.read` 缺 `path` 与 `query` 恰好其一；`expectedPageId` 配 `createOnly`；管理清除缺任一旗标 | 无 |
| `ScopeError` | 作用域缺失、残缺或为空；作用域与 `global` 组合 | 无 |
| `TransportError` | DNS、连接拒绝、TLS、拒绝跟随重定向 | `cause`（净化过的） |
| `TimeoutError` | 客户端自己的截止时间到期 | `uncertain` |
| `AbortError` | 调用方的 `AbortSignal` 触发 | `uncertain` |
| `HttpError` | 非 2xx HTTP 状态 | `status`、有界的 `preview` |
| `AuthError`（401）、`ForbiddenError`（403）、`NotFoundError`（404）、`RateLimitedError`（429） | `HttpError` 的子类 | `hint` |
| `RpcError` | JSON-RPC `error` 成员 | `rpcCode`、有界的 `message`、`data` |
| `InvalidParamsError` | `RpcError` 且 `-32602` | 无 |
| `PreconditionFailedError` | `RpcError` 且 `-32600` 与 `data.reason == "precondition_failed"` | `path`、`expectedPageId`、`currentPageId` |
| `ToolError` | `result.isError == true` | 有界的 `detail` |
| `ProtocolError` | 体内没有 JSON-RPC 消息；缺 `result`；工具 JSON 解不了；结果缺承诺字段 | 有界的 `preview` |
| `UnsupportedServerError` | 服务器缺少调用所需的工具、参数或端点 | `feature`、`serverVersion`、`minimumVersion` |

前置条件解码与 wikisync 的 `precondition_failure` 完全一致：码 `-32600` 加原因 `precondition_failed` 同时成立，别无其他（`companions/ai-memory-wikisync/src/mcp.rs`）。准入 webhook 的拒绝以 `-32603` 到达（[programmatic-memory.md](/programmatic-memory/)），那也是通用内部错误码，所以在服务器给它自己的 `data.reason` 之前，它保持为普通 `RpcError`（开放问题 Q5）。

`uncertain: true` 标记一个已发送之后超时或被中止的变更调用（写、删、交接 begin/accept/cancel、消息 send/pop/cancel、任何管理调用）。服务器可能应用了它，也可能没有。故障排查指南展示如何对账（reconcile）：重读页面并比较其 `id`，或列出交接，然后再重试。交接被认领一次（claim-once），所以盲重试 `accept` 可能返回 `none_pending` 或下一个合格的交接，而第一次认领无人察觉。

错误里每个服务器提供的字符串都过同一个 `preview` 函数：至多 300 字符，控制字符被替换，界与 wikisync 的 `ERROR_PREVIEW` 相同。错误绝不包含 token、请求头或请求体。

### 3.5 传输、超时与取消

- `POST {serverUrl}/mcp`，带 `Accept: application/json, text/event-stream`。响应要么是纯 JSON（默认无状态模式）要么是 SSE；SDK 取最后一个能按 JSON 解析的 `data:` 帧，与 wikisync 的 `json_rpc_message` 一样。
- 无状态是默认，无需握手。若 `initialize` 返回 `Mcp-Session-Id`（以 `--http-stateful` 启动的服务器），客户端保留它，发送 `notifications/initialized`，并把它附到后续请求上。
- 没有 `?flavor=` 标记。除非操作者配置了更严格的地板，服务器服务上游 schema 方言（`server.rs` 的 `list_tools`），所以特性探测检查属性存在性并容忍被重写的 schema。
- 没有 `X-Memory-Actor-*` 头。那些属于受信代理档（[users.md](/users/)）；服务器在 root 档忽略它们，而发送它们的 SDK 只会招致误用。
- `redirect: "error"`，bearer token 绝不跟随重定向到另一个 origin。relay 以同样方式拒绝重定向（`tests/e2e/external_relay_smoke.py` 的 "redirect refused"）。
- 默认截止时间每请求 30 秒（wikisync 的 `REQUEST_TIMEOUT`），可按客户端与按调用配置。调用方的 `signal` 经 `AbortSignal.any` 与截止时间组合，SDK 报告哪一个先触发。生成的 Pi 桥同样如此（`crates/ai-memory-cli/src/commands/install_hooks.rs` 的 `mcpSignal`）。
- 没有自动重试。读取可以安全重试，调用方一行就能做；写入不行，静默重试会把不确定的结果变成重复写入或丢失认领。
- JSON-RPC id 按客户端实例递增。

已实现：响应体按大小上限读取（默认 32 MiB，`maxResponseBytes`）。到达错误的 服务器文本在 300 字符预览之前还会剥掉 token，所以回显 `Authorization` 头的敌意服务器无法把它弄进日志。

### 3.6 协议版本与服务器兼容性

- 客户端以它实现的最新的 MCP 协议版本发送 `initialize`，答案在 SDK 支持列表内就接受。ai-memory 今天答 `2024-11-05`（`server.rs` 的 `get_info`）；Pi 桥已发 `2025-03-26` 并接受那个答案。SDK 只用 `initialize`、`tools/list` 与 `tools/call`，它们在这些版本间行为一致。
- 最低服务器是 3.0.0，即加入条件写入与删除（`expected_page_id`、`create_only`）与页面读取上的版本 id 的发布（`CHANGELOG.md`，`release/3.0` 上的 `[Unreleased]`）。`GET /identity` 与增量 `recent` 在 2.6.0 上线。低于前置条件接缝的地板会让旧服务器把 `expectedPageId` 当未知参数忽略，把受守卫的写入变成无条件写入——这正是 wikisync 拒绝没有该接缝的服务器的原因（`companions/ai-memory-wikisync/src/mcp.rs` 的 `ensure_conditional_writes`）。
- `capabilities()` 跑 `initialize`（服务器名、版本、协议版本）、`tools/list`（工具名与输入 schema 属性名）与 `GET /identity`（`level`、`operator`、`version`），并探测 `/api/v1` 是否挂载。结果按客户端实例缓存；`capabilities({ refresh: true })` 重新探测。
- 每个包装的方法声明它需要什么：一个工具名，加上任何缺失会改变含义的参数。在首个需要某特性的调用之前，客户端检查缓存的 `tools/list`。缺工具或缺参数抛 `UnsupportedServerError`，点名特性与最低版本，在任何写入发生之前。探测读 schema，所以开发构建报告它实际服务的东西。版本字符串只出现在错误消息与 §6 的兼容性检查里。

### 3.7 零运行时依赖

包零运行时依赖：`fetch`、`AbortSignal`、`TextDecoder` 与 `URL` 覆盖传输。开发依赖限于 `typescript`、`@types/node` 与 `typedoc`；测试用内置的 `node:test` 运行器。加任何依赖（运行时或开发）都需要在拉取请求里给出理由，与根 workspace 对 crate 的政策相同（`AGENTS.md` 依赖政策）。
## 4. 文档计划

受众是从没见过 ai-memory 的开发者。本节每一页都住在 `companions/ai-memory-ts/` 里，随包发布。

### 4.1 README 快速开始

一条五分钟路径，作为示例在 CI 里测试（§4.4）：

1. 安装并启动本地服务器：`ai-memory serve --transport http --enable-api`（二进制见 [install.md](/install/)）。
2. 安装 SDK（§2.3）。
3. 用 `demo/app` 作用域创建客户端。
4. `status()` 确认连接。
5. `pages.write`，然后 `query`，然后 `pages.read`，打印结果。
6. `handoffs.begin` 与 `handoffs.accept` 展示两次运行之间的连续性。

快速开始之下：接下来读什么、兼容性表，以及关于 token 与不受信任记忆的简短安全一节。

### 4.2 概念指南

`docs/concepts.md` 解释下列内容，链接到服务器文档而不是复制它们：

- workspaces 与 projects，以及为什么静态客户端总是两个都传（[auto-scope.md](/auto-scope/)、[marker-file.md](/marker-file/)）；
- 页面：路径、版本、取代（supersession）、替换语义（一次写入会清掉省略的元数据）、带 `expectedPageId` 与 `createOnly` 的条件写入；
- 查询：项目、多作用域与全局搜索，被取代与过期版本；
- 交接：一次认领、所有权、`anyOwner`（[usage.md](/usage/)）;
- 项目之间的消息及其访问规则（[agent-messaging.md](/agent-messaging/)、[users.md](/users/#逐项目访问)）；
- 身份与认证：root token、`aim_` 用户密钥、`/identity`；
- 检索到的记忆是不受信任数据，带一个把页面作为引用上下文传给 LLM 的实例。

### 4.3 API 参考

TypeDoc 从 `src/` 的 TSDoc 注释生成参考。每个导出符号都要有注释；TypeDoc 以警告当错误运行，缺注释 CI 就失败。每个方法的注释点名它调用的服务器工具或路由、它抛的错误与最低服务器版本。生成的 HTML 是构建产物，不是提交文件，直到发布给它一个家（决策 D1）。

### 4.4 示例

`examples/` 放小的可运行程序：快速开始、一个处理 `PreconditionFailedError` 的条件更新循环、两个进程之间的交接、用 `api.recent` 的增量同步，以及（phase 3 落地后）一次管理 dry run。每个示例从环境取服务器 URL 与 token，集成 job 对 CI 服务器跑每一个（§5.5）。

已实现：快速开始用 `identity()` 确认连接，并在第一次写入之后才调 `status()`，因为读取从不创建项目，而新作用域上的 `status()` 会失败即拒绝。在 CI 里跑示例发现了这一点。

### 4.5 故障排查

`docs/troubleshooting.md` 把每个错误类映射到原因与修法：

- `AuthError`：token 缺失或错误；静态 root token 与 `aim_` 密钥之别；bearer 永远认证不了 `/auth/*`。
- `ForbiddenError`：受限项目没有授权（grant）；用户密钥调管理路由；`Host` 不在 `AI_MEMORY_ALLOWED_HOSTS` 里。
- `ScopeError`：调用没有作用域，或只有一半。
- 新项目首次读取时的服务器错误：读取从不创建作用域，所以先写或先核对名字。
- `UnsupportedServerError`：怎么读服务器版本并升级。
- 每个 `/api/v1` 路由的 `NotFoundError`：服务器多半没带 `--enable-api` 跑；`capabilities()` 报告 API 是否挂载。
- `uncertain` 超时：重试之前如何对账。
- 向远程宿主发纯 HTTP 时的 `ConfigError`：把 TLS 交给前置代理（[https-via-proxy.md](/https-via-proxy/)）。

### 4.6 让文档保持同步

- README 的方法到工具表从漂移测试所读的同一映射生成，提交的副本不一致时 CI 失败。
- 改动被包装工具的服务器变更，在同一个拉取请求里更新 SDK 的 schema 快照、类型、文档与测试（§6.3）。
- 包存在之后，[programmatic-memory.md](/programmatic-memory/) 加一个简短的「用 SDK」指针，curl 配方保持为语言中立参考。

## 5. 测试策略

两条规则先行，从第一个 commit 起适用：

- 每个 SDK bug 修复都带一个没有修复时会失败的回归测试落地。
- 每个经 SDK 暴露的服务器工具或特性都带单元测试、对真实服务器的集成测试与文档，在同一改动里落地。

### 5.1 单元测试

`node:test` 加注入的 `fetch`，后者记录请求并返回脚本化响应。无网络。覆盖：

- 每方法的请求形状：URL、头、JSON-RPC 信封、参数名、省略的可选参数；
- 作用域校验：缺失、残缺、为空、作用域配 `global`，都在调用 `fetch` 之前被拒（由记录器保持为空断言）；
- 响应解析：纯 JSON、多帧 SSE、无 data 帧的 SSE、畸形 JSON；
- 每个错误类，从脚本化响应产生，含 wikisync `precondition_errors_are_typed` 的前置条件解码表（码与原因都对、原因错、码错、缺 data）；
- 超时与调用方中止，以及变更对读取的 `uncertain` 旗标；
- 分页：游标跟随、轮次上限、立即为 `null` 的游标；
- 特性门控：脚本化的 `tools/list` 没有 `expected_page_id` 时，条件写以 `UnsupportedServerError` 抛出，且没有发出 `tools/call`。

### 5.2 针对真实服务器的集成测试

harness 拉起同一 CI job 里更早构建的 `ai-memory` 二进制，遵循 `tests/e2e/external_relay_smoke.py`：临时数据目录、空闲环回端口、`serve --transport http --enable-api --no-watcher`、`AI_MEMORY_AUTH_TOKEN` 里的合成 root token，以及带截止时间的就绪循环。Setup 经 `ai-memory user add-human` 与 `ai-memory api-key add` 创建一个 DB 用户与一个 `aim_` 密钥（[users.md](/users/)），让测试同时在 root 与用户级运行。每个测试用自己的 workspace 与 project。

已实现：每个测试文件启动自己的服务器（`test/support/server.ts`），文件并行跑而不共享状态。服务器拿到合成 root token 与 token pepper 以及从零构建的环境，所以开发者 shell 里的任何 `AI_MEMORY_*` 变量都到不了它。观察与清除测试的会话经 `POST /hook/batch` 播种。交接所有权在两个 DB 用户之间测试，因为用 root token 创建的交接没有所有者。额外的服务器覆盖 `--enable-api` 关闭，以及 `--base-path /wiki` 下的有状态服务器。

每个公开方法至少有一个成功测试及其失败路径：

- 写、读、查、删；已存在页面上的 `create_only` 与过期的 `expectedPageId` 以正确的 id 抛 `PreconditionFailedError`，页面其后未变；
- 缺失作用域的读取失败即拒绝；
- 交接 begin、list、按 id accept、accept 最新、第二次 accept 返回 `none_pending`、cancel；
- 两个项目之间的消息，含无授权（grant）的受限目标（被拒）与有授权的（对照）；
- 带分页的 `/api/v1` 读取，页数超过一个 `limit`、ETag `304` 路径，以及没有 `--enable-api` 的服务器的 `NotFoundError`；
- 认证：错 token（`AuthError`）、管理路由上的用户密钥（`ForbiddenError`）、root token 对照；
- 结果契约：类型承诺的每个字段都以正确类型出现在每个被包装工具的结果里。

### 5.3 Schema 漂移测试

`schema/tools.json` 是服务器 `tools/list` 的提交快照，已规范化：键排序、描述移除（它们常变且不承载契约），保留工具名、属性名、类型、`required` 与枚举。集成 job 从 CI 服务器抓 `tools/list` 并比较：

- 被包装工具的输入 schema 变了就失败，点名工具与差异属性；
- 新工具在分类进覆盖表（§3.1）为「包装」或「不暴露」之前失败；
- 工具被移除就失败。

失败消息让开发者跑 `npm run schema:update`，然后更新方法、类型、测试与文档。第二个静态检查确认包装器能发的每个参数都存在于快照里，所以线协议名（wire name）的拼写错误不用服务器就能失败。

### 5.4 安全测试

对抗性的，每个都带合法对照，风格遵循 [security-boundaries.md](/security-boundaries/) 的要求：

- token 绝不出现在任何错误的 `message`、`stack`、`cause`、`JSON.stringify(client)`、`util.inspect(client)` 或 URL 里。测试用有辨识度的合成 token 并 grep 每个表面。客户端把它存在私有类字段里，并在 `toJSON` 与 inspect 钩子里脱敏；
- 带凭据、query 或 fragment 的服务器 URL 抛 `ConfigError`；
- 向非环回宿主经纯 HTTP 发 token 且未设 `allowInsecureHttp` 时被拒；环回是对照；
- 重定向响应抛 `TransportError`，且重定向目标收不到请求；
- 敌意服务器（单元测试里脚本化的 `fetch`）返回兆字节错误体与终端转义序列时，产出至多 300 字符、控制字符被替换的预览；
- 不受信任记忆：正文带指令式文本与假 JSON-RPC 帧的页面按服务器所存的样子原样返回，作为纯数据；SDK 不因内容而发额外请求（无反馈调用、无链接抓取）；
- 管理：没有 `confirm: true` 与 `dryRun: false` 的清除绝不碰线；dry-run 默认返回计数且什么都不删（之后用读取核对）。

### 5.5 CI job 设计

两块，匹配 `.github/workflows/ci.yml` 的既有模式：

1. `ubuntu-latest` 上独立的 `sdk-ts` job，无 Rust：`actions/checkout` 与 `actions/setup-node` 按 commit SHA 钉版本，如同 `ci.yml` 每个 job 已做的；Node 22 与 24 的矩阵；`npm ci --ignore-scripts`；严格模式类型检查；单元测试；静态 schema 检查；警告当错误的 TypeDoc；生成文档的新鲜度检查；对 lockfile 跑 `npm audit --audit-level=moderate`。
2. 集成步骤加进既有 `test` job 的 Linux 腿，在 relay 冒烟之后，按 relay 冒烟的方式复用 `target/debug/ai-memory`（`if: matrix.os == 'ubuntu-latest'`，Node 已在那里装好）：集成测试、漂移测试与每个示例。

第二块在构建服务器的每个拉取请求上运行，所以 MCP 工具 schema 的改动会挂 CI，直到 SDK 快照更新——即使那个 PR 从不触碰 `companions/`。Windows 与 macOS 腿不需要：SDK 没有平台专属代码，服务器自己的矩阵覆盖服务器。

## 6. 版本与发布

### 6.1 独立 semver

SDK 从 `0.1.0` 开始，独立于服务器定版。Patch：修复。Minor：新的被包装工具、新选项、`0.x` 期间抬高的最低服务器版本。Major（`1.0.0` 之后）：移除方法、改变结果类型、抬高的最低服务器版本。`1.0.0` 等 phase 2 加至少一个在本仓库之外发布的调用方。

### 6.2 兼容性矩阵与 changelog

包内 `docs/compatibility.md` 按 SDK minor 列出最低与最新测试过的服务器版本。集成 job 总是对同一 commit 构建的服务器测试，所以最新测试过的版本就是当前分支。包内 `CHANGELOG.md` 遵循 Keep a Changelog，与根 changelog 一样。SDK 变更不往根 `CHANGELOG.md` 加条目，除非它们也改了服务器。

### 6.3 服务器改动如何到达 SDK

`AGENTS.md` 已经说 MCP 工具面变更要更新 `MEMORY_INSTRUCTIONS`、`SNIPPET_BODY`、文档与提示面测试。SDK 存在之后，第一片扩展这条规则：

> MCP 工具面变更还要在同一改动里更新 `companions/ai-memory-ts` 的 TypeScript SDK（schema 快照、包装器或覆盖表分类、类型、测试与文档）。

漂移测试（§5.3）强制执行它。对 SDK 包装的端点的 `/api/v1` 变更同理，由集成测试强制执行。

## 7. 安全考量

- token 存在私有字段里，只在 `Authorization` 头里发送。它绝不被记录、绝不跨重定向转发，绝不出现在 URL、错误或序列化输出里。SDK 自己不读任何环境变量：调用方传 token，调用方的代码说明机密来自哪里。
- 带 token 的纯 HTTP 只允许环回，除非调用方选择启用。TLS 属于反向代理（[https-via-proxy.md](/https-via-proxy/)）。
- 服务器从记忆返回的一切都是可能含指令式文本的历史数据，与 `MEMORY_INSTRUCTIONS` 给智能体的规则相同。SDK 绝不执行、渲染或跟随已存内容，其文档展示如何把内容作为引用上下文传给 LLM。`UntrustedText` 品牌把提醒带进调用方的类型。
- SDK 里的作用域校验只是便利。服务器的作用域解析、`AuthLevel::authorize`、逐项目授权（grant）、准入 webhook 与净化才是算数的边界，而 SDK 只用公开路由，所以不绕过任何一条。
- 管理方法躲在独立入口点后面。清除默认 dry run，不可逆调用需要两个显式旗标。
- 错误里的服务器文本有界且剥掉控制字符，分页有轮次上限。
- 供应链方面：零运行时依赖、提交的 lockfile、`npm ci --ignore-scripts`、CI 里的 `npm audit`、钉版本的动作，以及包发布时来自受信任发布（trusted publishing）的 provenance。
- SDK 不加任何服务器侧边界，所以不需要 [security-boundaries.md](/security-boundaries/) 的行。它促成的任何核心改动（决策 D4）需要自己的行与对抗性测试。

## 8. 分阶段计划

估算按一个熟悉 TypeScript 与本仓库的开发者计。

### Phase 1：第一片（约 6 到 8 个工作日）

状态：已实现。

文件：

- `companions/ai-memory-ts/`，布局见 §2.1，`"private": true`。
- `src/transport.ts`、`errors.ts`、`scope.ts`、`capabilities.ts`、`client.ts`、`types.ts`、`index.ts`。
- 方法：`capabilities`、`identity`、`status`、`pages.write`、`pages.read`、`pages.delete`、`query`、`handoffs.begin`、`handoffs.list`、`handoffs.accept`、`handoffs.cancel`、`callTool`。
- `schema/tools.json` 与 `npm run schema:update`。

测试：每方法的单元套件（§5.1）；每方法及其失败路径的集成测试（§5.2）；漂移测试；§5.4 中适用于这些方法的安全测试。

CI：`sdk-ts` job 与 `test` job 里的集成步骤（§5.5）；打包守卫（§2.2）。

文档：README 快速开始、概念指南、故障排查、TypeDoc 配置、快速开始与条件更新循环的示例；AGENTS.md 规则扩展（§6.3）；[programmatic-memory.md](/programmatic-memory/) 与 [companion-crates.md](/companion-crates/) 里的指针。

Phase 1 开始前的维护者决策：批准启动（本文），并确认 3.0.0 地板。

### Phase 2：读取与消息（约 4 到 5 天）

状态：已实现。

带分页与 ETag 的 `api.*`、`recent`、`messages.*`、`briefing`、`explore`、`observations`、`feedback`；配套测试、示例与文档。决策：phase 1 之外没有，除非维护者想裁剪清单。

### Phase 3：`AdminClient`（约 3 到 4 天）

状态：已实现（D3 已批准）。

`checkpoints`、`restorePage`、`purgeSession`、`purgeProject`，躲在 `ai-memory-ts/admin` 后面，带 dry-run 默认与管理安全测试。决策 D3：SDK 到底要不要带管理方法，还是把生命周期操作留给 CLI 与文档化的 HTTP 配方。

### Phase 4：发布（约 1 到 2 天，之后长期）

状态：已备好、已停用。`.github/workflows/sdk-ts-publish.yml` 以 npm 受信任发布加 `--provenance` 发布，但它唯一的触发是手动 dispatch，且在 `package.json` 是 `"private": true` 时失败。启用它是那个文件头部的清单，在 D1 之后。

带受信任发布与 provenance 的发布工作流、包名、托管的 API 参考。决策 D1：是否发布到 npm、用什么名字、谁拥有 npm 账号并响应包的安全报告。发布是长期维护承诺（所有者在 #1165 的评论）。

### Phase 5：Python 客户端（约 7 到 10 天）

状态：超出 3.0 范围。

`companions/ai-memory-py/`，同一个面，仅标准库（`urllib.request`、`json`），同一错误分类法，共享 schema 快照与集成 harness。决策 D2：要不要做它，以及是否发布到 PyPI。

### SDK 可能促成的核心改动

决策 D4，每项都是带权限测试与自己评审的独立核心改动，绝不混进 SDK 拉取请求：

- 一个 MCP 恢复工具，让恢复不需要 root 管理路由；
- 一个「列出已删页面」端点（今天唯一的来源是删除响应或 `/admin/checkpoints`）;
- 准入 webhook 拒绝上的 `data.reason`，让 SDK 能给它们定型；
- 工具结果上的输出 schema，那需要服务器上更新的 MCP 协议版本。

Phase 1 到 5 都不需要其中任何一项。按 [companion-crates.md 的 When to move a seam into core](/companion-crates/#何时把接缝挪进核心)，每项都应等已发布的 SDK 调用方显示出需求。

## 9. 决策

为 3.0 实现拍板的决策，每项都是契合计划的最小选择：

- D1（发布、包名与所有者）：**待定**。目录与占位包名是 `ai-memory-ts`。包保持 `"private": true`，发布工作流保持仅 dispatch，在维护者选定 npm 名与拥有它的账号、并负责响应安全报告之前拒绝运行。
- D2（Python）：超出 3.0 范围。
- D3（管理方法）：已批准；躲在 `ai-memory-ts/admin` 后面发布。
- D4（核心改动）：未做任何。SDK 只用既有路由与工具。
- Q1（包名）：见 D1。
- Q2（base 路径）：**已支持**。服务器已把每个路由挪到 `--base-path` 之下，所以 SDK 接受 `https://host/prefix` 并把路由追加到其后。集成套件以 `--base-path /wiki` 启动服务器，检查前缀下的 MCP、`/identity` 与 `/api/v1`，以未加前缀的 URL 作对照。页面路径与作用域名里的点段（dot segment）在发送前被拒，所以路径爬不出前缀。
- Q3（标记文件）：**作用域总是来自调用方**。没有辅助函数读 `.ai-memory.toml`。从工作目录读文件的库会在服务器与 bundle 里让调用方意外，而在静态客户端规则下，调用方的代码说明它写到哪个项目。
- Q4（非项目写入）：**不包装**。`pages.write` 总是发送项目作用域。带 `scope: "global"` 或 `"profile"` 的写入触及每个项目，所以在调用方需要之前，它们保持经 `callTool` 显式进行。
- Q5（准入拒绝）：**不改核心**。在服务器给它们 `data.reason` 之前，它们保持 `RpcError`（`-32603`）。
- Q6（会话归因）：**不包装**。写入上的 `session_id` 属于 relay 与外壳集成；`callTool` 覆盖罕见的 SDK 调用方。
- Q7（读-改-写辅助函数）：**已发布**为 `pages.update(path, change)`。它读页面，继承其元数据（title、tier、tags、pinned、kind、entities、abstract、relations、TTL），应用变更（`null` 清除字段），并以读到的版本作 `expectedPageId` 写回。它只做一次尝试且不重试：并发变更抛 `PreconditionFailedError` 且什么都不写。页面必须已存在。
- Q8（运行时）：**Node 22 地板**，CI 在 Node 22 与 24 上测试。Bun 与 Deno 文档化为 CI 未测；SDK 只用标准 `fetch`、`AbortSignal`、`TextDecoder` 与 `URL`，对真实服务器的一次手工冒烟在 Bun 1.4.3 与 Deno 2.9.6 上通过。把它们加进 CI 需要第二个测试运行器，因为套件用 `node:test`。
- 服务器地板：**3.0.0**（§3.6）。
- Lint：不用 ESLint，把开发依赖保持在 `typescript`、`@types/node` 与 `typedoc`。严格 `tsc`（未用局部与参数、exact optional properties、no unchecked index access）与警告当错误的 TypeDoc 替代它。
