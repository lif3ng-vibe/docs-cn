---
title: "前端集成：`/api/v1`"
description: "针对 `ai-memory` 服务器构建第三方前端的只读 JSON API 与自定义 UI 托管模型；`/api/v1/*` 与 `/admin/*` 是双重认证面（dual-auth）——人类操作者走会话 cookie，机器客户端走 Bearer。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/frontend-api.md"
---


> 针对 `ai-memory` 服务器构建第三方前端的只读 JSON API 与自定义 UI 托管模型。**v0.6.0** 加入（PR #7）。
> 下面一切都取自 `crates/ai-memory-web/src/routes/api.rs` 的实际路由处理器与 `crates/ai-memory-store/src/reader.rs` 的响应结构。本文有漂移时，以那些文件为准。

## 1. 这个面是什么（不是什么）

| | 能做什么 | 不能做什么 |
|---|---|---|
| `/api/v1/*` | 浏览 workspace、项目、页面；读整页 markdown + frontmatter + 反向链接；列一个页面已存储的版本并 diff 其中两个；检索（全局 FTS5，或经 `memory_query` 的混合排序器（hybrid ranker）带排序前过滤、单或多项目带作用域）；读跨项目与项目内的链接图；列声明了 `source_files` 仓库链接的页面；聚合「overview」快照；下钻过期/重复/孤儿页面；列项目的会话并读一个会话的原始观察。 | 写、删、重命名、lint、整编、跑清扫、管理交接。`/api/v1` 面**构造上只读**：处理器含零个写入器调用，且 `crates/ai-memory-web/clippy.toml` 在整个 crate 里禁止 `Wiki` 的写入与破坏性方法，加一个就过不了 `cargo clippy -D warnings`。写入仍走 `/admin/*`（CLI 用）或 MCP 工具。 |
| `--web-ui-dir` | 把任意 SPA 托管在 `/web`（或 `--web-slug`），与 API 同源、同一认证后面。缺标志时默认内置 `/web` 浏览器仍是回退。 | 在无反向代理的情况下把 SPA 托管在*不同*源。用同源托管或刻意配置 CORS（见 §9）。 |

## 2. 认证模型

内置 web 导航还会读取 `GET /web/inbox/notifications`（把 `/web` 换成配置的挂载点）。它返回 `pending`、`project_count` 与至多五个 `projects`，每个带 `workspace`、`project` 与 `pending`，并按查看者的仓库访问权限过滤。该响应受保护、不消费（non-consuming），用 `Cache-Control: no-store`，且不含消息正文或主题。通知链接打开 `/web/inbox?workspace=...&project=...&state=pending`。可选的 `state` 过滤（`pending`、`claimed`、`cancelled`，或空 = 全部）在历史分页之前应用，未知状态会被拒绝。省略 `state` 时，收件邮件默认 `pending`。无论哪个邮箱，pending 过滤都在分页之前排除过期消息。空的 `state=` 显示全部历史，包括过期消息——直到下一次遗忘清扫把它们移除。已发送邮件默认所有状态。

项目与会话 HTML 视图接受 `calls_q`（模型、智能体外壳（harness）或响应的字面子串，至多 256 字符）、`calls_sort=tokens|recent`、`calls_signal=all|signals` 与 `calls_offset`。数据库在选取那 50 条响应的一页之前，先应用作用域与所有权、搜索、信号过滤与排序。总量与信号平均仍覆盖该作用域内全部已授权响应。这些 HTML 查询参数与观察分页彼此独立，也不新增写能力或新的 `/api/v1` 端点。项目与会话的用量在可见期间每十秒刷新一次，搜索控件与焦点保持原位。

`/api/v1/*` 与 `/admin/*` 是双重认证面（dual-auth）：

- 人类操作者用 `POST /auth/login` 认证。引擎返回 `HttpOnly`、`SameSite=Strict` 的 `ai_memory_session` cookie，外加一个可读的 `ai_memory_csrf` cookie。浏览器请求用 `credentials: "include"`；变更请求还要把 CSRF cookie 抄进 `X-CSRF-Token`。
- 机器客户端发 `Authorization: Bearer <token>`。静态 `AI_MEMORY_AUTH_TOKEN` 是机器侧 root 权威；原生 `aim_` API key 永远是 User 级。Bearer 永远认证不了 `/auth/*`。
- 被识别的 Bearer 优先于一切浏览器凭据。无效 Bearer 失败即关闭（fail closed），而不是回退。人类认证激活之前，GET 请求会评估弃用的 Basic/cookie 兼容路径；激活之后，Basic 与未知 scheme 压不掉有效的 web 会话。
- `/mcp`、`/identity`、钩子、交接与工作流（workstream）路由仅限机器。web 会话 cookie 认证不了它们。
- 不允许的 `Host` 头在认证评估之前收到 `403 Forbidden`（DNS rebinding 守卫）。

自定义 SPA 外壳与其静态资产是公开的，登录屏才能加载。其数据路由仍受保护。`--web-ui-dir` **缺席**时，内置 wiki 暴露公开的 `GET {web_slug}/login` 与 `GET {web_slug}/change-password` HTML 页面，它们调用同一批 `/auth/*` 端点；对受保护 wiki 路由的导航性浏览器 GET 会重定向到那里，而不是返回裸 JSON 401/403。无论哪种情况，`/api/v1` 都保持 JSON。
内置 wiki 还服务 `GET {web_slug}/w/{workspace}/{project}/h/{*path}`（一个页面的版本历史与 diff，§4.13 的 HTML 孪生）与 `GET {web_slug}/w/{workspace}/{project}/s/{session_id}`（一个会话按捕获顺序的观察、一次一页，走与 §4.11、§4.12 相同的读取器、可见性规则与上限；`offset`，`limit` 钳制 `1..=200`、默认 `50`，`at` 跳到持有 1 基位置的页，`body_max_chars` 钳制 `200..=16384`、默认 `4000`，同 §4.12；截短了正文的页面会在 `16384` 处链接到自己）。两者都遵循与页面视图相同的逐项目读取规则。
内置 wiki 还服务 `GET {web_slug}/graph`（§4.9 的 HTML 孪生：项目的圆形 SVG 加一张页面级边表）与 `GET {web_slug}/w/{workspace}/{project}/graph`（§4.9.1 的 HTML 孪生）。
内置 wiki 还服务仅 root 的 `GET {web_slug}/pending` 页面。它列出待处理的自动改进提案，并把批准与拒绝 POST 到既有的 `/admin/pending-writes/*` 路由。已登录的非 root 用户拿到的是 403 页面，不是改密重定向。带着仅 GET 的遗留 Basic 凭据的浏览器，会在按钮位置看到每条提案的 `ai-memory pending-writes` 命令，因为它的 POST 会被拒绝。仅 root 的 `GET {web_slug}/health` 页面走同一道门：钩子计数器（接受、丢弃（shed）、429）、写入器队列、服务器数据目录下的暂存（spool）与恢复日志（recovery journal）、整编队列、嵌入器（embedder）与提供方（provider）状态（配置或记录了 LLM 流量时，含实时的 `llm_scheduler` 槽位计数与有界的 50 条、不含内容的 `recent_runs` 环），以及失败的服务器侧检查及其修复命令。它只是 HTML，应答 `Cache-Control: private, no-store`，只显示计数、时间戳与配置标签，绝不显示提供方错误文本、作用域名称或页面内容。
`GET {web_slug}/search?q=…&workspace=…&project=…&explain=1` 是项目检索：与带作用域的 `/api/v1/search`（§4.5）同一混合排序器与逐项目读取规则，`explain=1` 时附召回轨迹（recall trace）（逐命中的流排名、原始分数、RRF 贡献、融合分数（fused score）、权威度（authority）、`trust_weight`、意图加成（intent boost）、重排分数（rerank score），外加逐流计时）。`limit` 钳制 `1..=100`、默认 `20`；不带作用域时是跨项目 FTS5 检索（默认 `50`），其轨迹只有 FTS 耗时。从这里开始：

```http
GET /auth/me
```

已认证的响应含操作者身份、改密状态与服务器计算的能力（capability）。在刻意零配置的回环（loopback）服务器上，它改为返回一个显式的匿名快照。配置了人类权威时，登录是：

```http
POST /auth/login
Content-Type: application/json

{"username":"alice","password":"…"}
```

`/auth/login` 与 `/auth/recovery` 对任何其他内容类型答 415，所以来自别的站点的表单 POST 或 `text/plain` 请求够不到它们。

不要把 `AI_MEMORY_AUTH_TOKEN`、`aim_` key、会话值或 CSRF 值放进 `localStorage`。在任何人类密码或已完成的引导（bootstrap）存在之前，弃用的仅 GET 浏览器兼容路径可能经 HTTP Basic 接受 root bearer，或接受旧构建设置的 HttpOnly `ai_memory_auth` cookie；Basic 登录不再设置那个 cookie。人类认证激活会立即关闭该路径。引导、密码轮换、恢复、角色、会话过期与 API key 生命周期见[多用户归因](/users/)。

机器客户端即使 web UI 已禁用，也能带自己的 bearer key 调 `GET /identity`。它只报告已认证的调用者与服务器版本：

```json
{"version":"2.5.2","level":"user","operator":"user:alice","distinguishes_operators":true}
```

`level` 是 `root`、`user` 或 `anonymous`；`operator` 是限定身份键，未认证的单用户服务器上为 `null`。web 会话 cookie 认证不了该路由。其响应用 `Cache-Control: private, no-store`。机器 key 与身份类型见[多用户归因](/users/)。

## 3. 错误模型

所有错误返回如下形状的 JSON 体：

```json
{ "error": "human-readable message" }
```

状态之一：

| 状态 | 何时 |
|---|---|
| `400 Bad Request` | 无效查询参数、畸形输入、部分作用域（有 workspace 无 project 或反之）、`POST /search` 作用域过多（>25）、畸形会话 id、未知观察 `kinds` 或 `order`。 |
| `401 Unauthorized` | 人类会话或机器 Bearer 缺失、过期、被吊销或无效。 |
| `403 Forbidden` | Host 头不在允许列表；cookie 变更缺有效 CSRF；改密待完成；或已认证权威缺少所请求的能力。 |
| `404 Not Found` | workspace、项目或页面不存在；页面文件在磁盘缺失；或对该调用者在该项目不可见的会话 id。 |
| `413 Payload Too Large` | JSON 请求体超过配置的体上限。 |
| `415 Unsupported Media Type` | JSON 请求缺 JSON content type。 |
| `422 Unprocessable Entity` | JSON 格式良好但某字段类型不对。 |
| `429 Too Many Requests` | 登录/恢复限流或有界的密码 KDF 队列饱和。 |
| `500 Internal Server Error` | 读池 / SQLite 失败。体永远是固定的通用错误；底层原因记在服务器侧而非返回，所以不会向浏览器泄漏路径或配置。 |

## 4. 端点参考

除注明外全部为 `GET`。路径在 `/api/v1/` 下。

### 4.1 Workspaces

```http
GET /api/v1/workspaces
```

**响应：** 裸 JSON 数组，`[WorkspaceSummary, …]`

```json
[
  {
    "workspace_name": "default",
    "project_count": 3,
    "page_count": 412,
    "last_updated": "2026-05-28T14:02:11.123Z"
  }
]
```

空 workspace 的 `last_updated` 为 `null`。

### 4.2 Projects

```http
GET /api/v1/projects                  # 所有 workspace 的全部项目
GET /api/v1/projects?workspace=NAME   # 一个 workspace 的项目
```

**响应：** 裸 JSON 数组，`[ProjectSummary, …]`

```json
[
  {
    "workspace_id": "0193e7a1-0000-7000-8000-00000000000a",
    "workspace_name": "default",
    "project_id": "0193e7a1-0000-7000-8000-00000000000b",
    "project_name": "ai-memory",
    "page_count": 138,
    "session_count": 27,
    "observation_count": 921,
    "open_session_count": 1,
    "last_updated": "2026-05-28T14:02:11.123Z",
    "last_activity": "2026-05-28T14:05:00Z"
  }
]
```

`project_id` 是项目的稳定地址：名字可能撞车（一行遗留孪生行可能带着另一个项目的旧名字），名字有歧义时 admin 项目操作接受 id。受限项目的行——连 id 一起——对没有授权（grant）的调用者隐藏。

下面每个路径带 `{project}` 的路由也接受 MCP 工具为它接受的名字：从其 git 身份派生的规范路径式名字，或其遗留 basename（当该名字只指一个项目时）。每个路由对那个项目的应答，与其对存储名的应答完全一致。

行按 `last_activity` 最新在前排序：最近的观察、会话开始或最近的未过期页面更新。三者皆无的项目 `last_activity: null`、排在最后。`last_updated` 只量最近的未过期页面更新。

### 4.3 Pages（列表）

```http
GET /api/v1/workspaces/{workspace}/projects/{project}/pages
```

**响应：** 裸 JSON 数组，`[PageSummary, …]`

```json
[
  {
    "path": "decisions/0007-db.md",
    "title": "Standardised on Postgres",
    "kind": "decision",
    "tier": "semantic",
    "updated_at": "2026-05-27T09:12:00.000Z"
  }
]
```

workspace 或项目不存在时 `404`。`expires_at` TTL 已过的页面会被略去，与检索和 `recent` 的略去一致；下面的单页读取仍会返回它。

### 4.4 Page（读整页）

```http
GET /api/v1/workspaces/{workspace}/projects/{project}/pages/{*path}
```

wiki 路径是通配：`decisions/0007-db.md`、`concepts/foo/bar.md` 等。返回合并的元数据 + 正文 markdown + frontmatter + 已解析链接 + 反向链接。

**响应（平铺对象）：**

```json
{
  "id": "01a11da7-0604-7cc1-b518-1f0e0f2d4705",
  "project": "ai-memory",
  "path": "decisions/0007-db.md",
  "title": "Standardised on Postgres",
  "kind": "decision",
  "tier": "semantic",
  "pinned": true,
  "created_at": "2026-05-27T09:12:00.000Z",
  "updated_at": "2026-05-28T11:04:33.123Z",
  "supersedes": null,
  "frontmatter": { "tags": ["adr"], "pinned": true },
  "body_markdown": "# Standardised on Postgres\n\n…",
  "links":     [ { "path": "concepts/db-rules.md", "title": "DB rules", "kind": "rule" } ],
  "backlinks": [ { "path": "sessions/2026-05-27.md", "title": "Session 2026-05-27", "kind": "session" } ]
}
```

`id` 是最新版本的 id。每个新版本都会变，所以它是传回给条件式 `memory_write_page` 或 `memory_delete_page` 作 `expected_page_id` 的令牌。

`created_at` 是页面最老的保留版本写入的时刻，所以跨重写保持不动；`updated_at` 是最新版本写入的时刻。

workspace/项目缺失、页面行缺失、或磁盘文件缺失（正文在请求时从 markdown 文件读取）→ `404`。

### 4.5 Search

两种形式：常见单作用域或全局用查询串，多作用域用 JSON 体。

```http
GET /api/v1/search?q=karpathy&limit=20                                # 全局
GET /api/v1/search?q=karpathy&workspace=default&project=ai-memory     # 单项目
GET /api/v1/search?q=karpathy&workspace=default&project=ai-memory&kind=decision&path_prefix=decisions/
```

```http
POST /api/v1/search
Content-Type: application/json

{
  "q": "karpathy",
  "scopes": [
    { "workspace": "default", "project": "ai-memory" },
    { "workspace": "default", "project": "shared-notes" }
  ],
  "kind": "decision",
  "tier": "semantic",
  "path_prefix": "decisions/",
  "tag": "adr",
  "limit": 20
}
```

**响应：** 裸 JSON 数组，`[SearchHit, …]`

```json
[
  {
    "workspace": "default",
    "project": "ai-memory",
    "path": "concepts/karpathy-wiki.md",
    "title": "Karpathy LLM Wiki pattern",
    "kind": "concept",
    "snippet": "Andrej <mark>Karpathy</mark>'s LLM wiki design …",
    "rank": -8.4
  }
]
```

规则：

- `q` 空白或省略时，先校验并授权所请求的作用域，然后返回 `200 []`。
- `limit` 钳制 `1..=100`。默认 `10`。
- 部分作用域以 `400` **拒绝**（只传 `workspace` 或只传 `project`，保持作用域无歧义）。
- `scopes`（POST）上限 `25` 条；不能与顶层 `workspace`/`project` 组合。
- 可选的页面元数据过滤 `kind`、`tier`、`path_prefix` 与 `tag` 在排序**之前**收窄候选集，两种形式皆可。它们要求显式项目或作用域：设了其一的全局请求是 `400`。`tier` 取 `working`、`episodic`、`semantic` 或 `procedural` 之一（大小写不敏感；其他值是 `400`）。`kind` 与 `tag` 会去首尾空白。`path_prefix` 是字面匹配，与 `memory_query`、`memory_recent` 一样：`reports/weekly ` 保留其尾随空格。任何一项为空或全空白都表示不过滤。
- `snippet` 在匹配词条周围含 FTS5 HTML 标记（`<mark>…</mark>`）。对长提示词（归一化查询中超过 12 个词，布尔运算符除外），摘录从第一个正文匹配附近开始，仅标题命中的则从正文开头开始，并保持与短查询摘录相同的 token 数。FTS5 仍匹配并排序完整查询。读取 snippet 的可选重排器（reranker）可能看到不同的段落。
- **全局**检索（无作用域）是对调用者可读的每个项目做 FTS5，如同 `memory_query(global=true)`；`rank` 是 FTS5 排名。
- **带作用域**的检索（`workspace`+`project`，或 `scopes`）跑 `memory_query` 对项目用的那个混合排序器：FTS5、实体、向量（服务器有嵌入器时）、图与观察流经 RRF 融合，加上有界的权威度调整（含经 `[retrieval] tool_result_weight = 0.85` 对 `tool_result` 页面的默认 `trust_weight` 降权），以及可选的重排器（`local` 的 `hs-rerank-1`、`llm`、`decisions-choice`、`gemini-decisions` 或 `rerank-api`）。同一查询返回与 `memory_query` 相同的顺序；`rank` 是取负、经权威度调整的融合分数。多个 `scopes` 按每页最佳排名合并。
- `rank`：两种模式下都**越低越好**。

#### 带召回轨迹的检索

```http
GET  /api/v1/search/explain?q=karpathy&workspace=default&project=ai-memory
POST /api/v1/search/explain
```

该路由接受与 `/api/v1/search` 相同的请求、作用域规则、过滤与排序，并附上 `/web/search?explain=1` 页面显示的那条轨迹。其响应是对象而非裸数组：

```json
{
  "hits": [
    {
      "workspace": "default",
      "project": "ai-memory",
      "path": "concepts/karpathy-wiki.md",
      "title": "Karpathy LLM Wiki pattern",
      "kind": "concept",
      "snippet": "Andrej <mark>Karpathy</mark>'s LLM wiki design …",
      "rank": -0.032,
      "explain": {
        "fts_rank": 1, "fts_score": -8.4, "entity_rank": 2,
        "rrf": { "fts": 0.0164, "vector": 0.0, "graph": 0.0, "entity": 0.0161 },
        "fused": 0.0325
      }
    }
  ],
  "streams_active": ["fts", "entity", "graph", "observation"],
  "timings": { "fts_ms": 0.4, "entity_ms": 0.2, "graph_ms": 0.1, "observation_ms": 0.3 }
}
```

`explain` 携带 `memory_query` 的 `explain=true`（`SearchExplain`）那套逐流排名与分数，且只在带作用域的检索上出现。全局检索只有 FTS5，所以它报告 `streams_active: ["fts"]`、一个 `fts_ms` 计时，且没有逐命中 `explain`。空白 `q` 在作用域检查之后返回 `{"hits": [], "streams_active": [], "timings": null}`。普通 `/api/v1/search` 的响应不变。

### 4.6 Recent

```http
GET /api/v1/workspaces/{workspace}/projects/{project}/recent?limit=20
```

`expires_at` TTL 未过的 `is_latest = 1` 页面，按 `updated_at` DESC 按时刻排序，时间戳并列时路径升序。序列化时间戳里的亚秒精度不改变这个顺序。`limit` 钳制 `1..=100`、默认 `10`。

每个读取面用同一 `kind` 契约。显式 frontmatter `kind` 优先；否则路径族 `_rules/`、`_slots/`、`sessions/`、`decisions/`、`gotchas/`、`concepts/`、`procedures/`、`notes/` 分别派生 `rule`、`slot`、`session`、`decision`、`gotcha`、`concept`、`procedure`、`note`。其他路径回退 `fact`。

**遗留响应：** `PageSummary` 对象的裸 JSON 数组。

```json
[
  {
    "path": "sessions/2026-05-28.md",
    "title": "Session 2026-05-28",
    "kind": "session",
    "updated_at": "2026-05-28T14:02:11.123Z"
  }
]
```

提供 `updated_since`（RFC 3339）或 `cursor` 以选择启用增量分页：

```http
GET /api/v1/workspaces/{workspace}/projects/{project}/recent?updated_since=2026-09-30T00%3A00%3A00Z&limit=20
```

```json
{"pages": [], "next_cursor": null}
```

截止是排他的（`updated_at > updated_since`）。结果按 `(updated_at, path)` 升序、以有界 SQL 查询取回。原样传回 `next_cursor` 以继续；可选截止必须与游标（cursor）的截止一致。游标用带版本的无填充 URL 安全 base64，对客户端不透明，限 8192 字符（解码后 6144 字节）。它们绑定 workspace 与项目。无效、异作用域或冲突的游标返回 400。每个请求都复查授权，并用 `Cache-Control: private, no-store`。

增量结果略去被取代与已过期的页面，包括已过期的置顶页面。它们不提供快照或删除馈送：并发变更可能出现在后面的页上，已删除或已过期的页面则缺席。不带任一参数的调用保持遗留数组、降序与缓存行为。

### 4.7 Briefing（结构化快照）

```http
GET /api/v1/workspaces/{workspace}/projects/{project}/briefing?limit=10
```

与 `memory_briefing` 返回的同一 payload：计数 + 活动窗口 + 最后观察 + 开放交接 + `_rules/` + `_slots/` + N 个最近页面，项目有报告时外加 `lint`（`_lint/report.md` 的计数）。无 LLM、确定性。

**响应：** `BriefingSnapshot`

```json
{
  "counts": {
    "pages_latest": 138,
    "pages_all": 162,
    "sessions": 27,
    "observations": 4198
  },
  "activity_7d":  { "days": 7,  "sessions": 6,  "observations": 921,  "pages_updated": 41 },
  "activity_30d": { "days": 30, "sessions": 24, "observations": 3712, "pages_updated": 102 },
  "last_observation_at": "2026-05-28T13:58:02.123Z",
  "pending_handoff_count": 0,
  "rules": [{ "path": "_rules/postgres.md", "title": "Postgres only", "kind": "rule",  "updated_at": "…" }],
  "slots": [{ "path": "_slots/focus.md",    "title": "Current focus", "kind": "slot",  "updated_at": "…" }],
  "recent_pages": [
    { "path": "sessions/2026-05-28.md", "title": "Session 2026-05-28", "kind": "session", "updated_at": "…" }
  ]
}
```

### 4.8 Overview（workspace + 项目聚合）

```http
GET /api/v1/workspaces/{workspace}/overview?limit=10
GET /api/v1/workspaces/{workspace}/projects/{project}/overview?limit=10
GET /api/v1/workspaces/{workspace}/projects/{project}/handoffs?state=open&limit=50
GET /api/v1/workspaces/{workspace}/projects/{project}/handoffs?all_owners=true
```

### 交接列表

`state` 接受 `open` | `accepted` | `expired`；省略则列出每个状态——这是找到已被消费的接力棒的办法。结果按所有者限定：已认证调用者看到自己的加共享交接，匿名浏览器只看共享的。被拥有的交接（及其内部从提示词派生的文本）绝不渲染给不属于它的人。同一限定适用于两个 overview 端点的 `handoff` 字段与 `pending_handoff_count`，所以计数与取数永远一致。恢复时，root 授权的请求可传 `all_owners=true` 列出所有操作者的行。用户与匿名请求收到 `403`；默认保持自己加共享——对 root 也是。

带认证的服务器上，列表的提示词派生字段（`summary`、`open_questions`、`next_steps`）服务给服务器能点名的调用者与 root 操作者；自动交接从操作者的提示词逐字合成它们，且列表返回项目整个历史而非仅最新开放行。既非点名也非 root 的调用者拿到缺失字段加 `redacted: true`；元数据（状态、时间戳、智能体、cwd、触碰的文件、所有权）总是服务。未配置认证的服务器照常服务正文，因为它本来就无认证地服务每个页面正文。

「能点名」指认证档自己解析出的身份（`ActorContext::identity_key()`）：有断言的 issuer/subject 对时用它，否则用户名。终结 OIDC 并同时转发 `X-Memory-Actor-Issuer` 与 `X-Memory-Actor-Sub` 的 ingress 因此以 `redacted: false` 读到自己的与共享的交接，且今天认证链的任何一档都不产生已认证但不可点名的调用者。脱敏臂是故障安全的地板，不是活的档。`owner` / `accepted_by` 携带限定存储键（`user:alice`、`oidc:<issuer-byte-length>:<issuer><subject>`）。

```json
{
  "handoffs": [
    {
      "id": "01930…",
      "agent": "claude-code",
      "from_session_id": "5f0c…",
      "at": "2026-07-28T12:00:00Z",
      "state": "accepted",
      "summary": "…",
      "open_questions": [],
      "next_steps": [],
      "redacted": false,
      "files_touched": [],
      "owner": "user:alice",
      "accepted_by": "user:alice",
      "accepted_by_agent": "codex",
      "accepted_by_session": "9a71…",
      "accepted_at": "2026-07-28T13:00:00Z"
    }
  ]
}
```

每行还带会话 id（#2733）：`from_session_id` 是写交接的会话，`accepted_by_session` 是认领它的会话，各为规范 UUID，未记录时为 `null`（绝不由智能体、操作者、cwd 或时间填充）。`accepted_by_agent` 是认领它的外壳；`accepted_by` 仍是操作者。

把前端主视图通常需要的捆进一次往返。

**Workspace overview** 返回 workspace 范围的最新开放交接，加跨其全部项目聚合的 `briefing` 与 `health`：

```json
{
  "handoff":  { "agent": "claude-code", "at": "…", "project": "ai-memory", "summary": "…", "open_questions": [ … ], "next_steps": [ … ] },
  "briefing": { "counts": { … }, "activity_7d": { … }, "rules": [ … ], "recent_pages": [ … ] },
  "health":   { "stale": 4, "duplicates": 1, "contradictions": 0, "orphans": 12,
                "audited_at": null, "stale_pages": [HealthPage, …],
                "duplicate_pages": [ … ], "orphan_pages": [ … ] }
}
```

**Project overview** 用同一响应形状、限定到该项目。任一响应中，无匹配作用域的开放交接时 `handoff` 为 `null`：

```json
{
  "handoff":  { "agent": "claude-code", "at": "…", "project": "ai-memory", "summary": "…", "open_questions": [ … ], "next_steps": [ … ] },
  "briefing": { … },
  "health":   { … }
}
```

`HealthPage`：

```json
{
  "workspace": "default",
  "project": "ai-memory",
  "path": "concepts/old-thing.md",
  "title": "Old thing",
  "kind": "concept"
}
```

> 注：读取 API **不**消费 `handoff`。交接保持 "open"、仍可被下一个智能体接受。

### 4.9 跨项目图

```http
GET /api/v1/graph
GET /api/v1/graph?workspace={workspace}&project={project}
```

返回端点位于不同项目的每个已解析 wikilink，带两端的 workspace + 项目 + 路径。适合在 SPA 里渲染项目级依赖视图。省略查询串即整张图。`workspace` 与 `project` 必须一起提供，且只保留触及该项目的边；只传其一是 `400`。未知或不可读的项目，与带作用域路由一样拒绝（`404` / `403`）。开了授权时，一条边仍要求两端都可读。

```json
{
  "edges": [
    {
      "from_workspace": "default",
      "from_project":   "ai-memory",
      "from_path":      "decisions/0014-storage.md",
      "to_workspace":   "default",
      "to_project":     "infra",
      "to_path":        "runbooks/sqlite-wal.md"
    }
  ]
}
```

### 4.9.1 项目链接图

```http
GET /api/v1/workspaces/{workspace}/projects/{project}/graph
```

该项目里未过期的最新页面，以及其间已解析的同项目 wikilink。跨项目与未解析的链接略去。项目活页超过 120 时，响应保留同项目邻居最多、其次最近更新的页面，并把 `truncated` 设为 `true`。适用与页面列表相同的逐项目读取规则。

```json
{
  "workspace": "default",
  "project": "ai-memory",
  "truncated": false,
  "nodes": [
    { "path": "decisions/0014-storage.md", "title": "Storage", "degree": 2 }
  ],
  "edges": [
    { "from_path": "concepts/wiki.md", "to_path": "decisions/0014-storage.md" }
  ]
}
```

### 4.9.2 源文件关联页面

```http
GET /api/v1/source-files?workspace={workspace}&project={project}
```

`{workspace}/{project}` 里 frontmatter 声明了至少一条有效 `source_files` 条目（`{ path, commit }`）的未过期最新页面，按 `path` 升序。`ai-memory check-diff` 用它把变更的 git 文件对照到关联的 `_rules/`、`decisions/`、`gotchas/` 与其他持久页面。

`workspace` 与 `project` 都必需（去首尾空白；省略任一返回 `400`）。强制带守卫的不创建 `ProjectAccess::Read` 查找与 `readable_repository_filter`（未知或受限且无授权的项目为 `404` / `403`），并设 `Cache-Control: private, no-store`。

**响应：** 裸 JSON 数组，`[PageWithSourceFiles, …]`

```json
[
  {
    "path": "decisions/0014-storage.md",
    "title": "Storage",
    "tier": "semantic",
    "kind": "decision",
    "source_files": [
      { "path": "crates/ai-memory-store/src/writer.rs", "commit": "d0b3749" }
    ]
  }
]
```

`kind` 携带页面显式的 frontmatter `kind`，省略时为 `null`。

### 4.10 浏览器标签图标

```http
GET /favicon.ico
```

返回内置 Web UI 作页眉 logo 的同一透明 PNG。浏览器自动取这个路径。Web UI 启用（`--enable-web`）时该路由就在，且挂在绝对宿主根——`--base-path` 之外、`/web` 巢之外——所以子路径部署下浏览器的自动取数也够得到它。尽管 URL 是 `.ico`，响应是 `image/png`（现代浏览器接受 PNG 图标），且该路由**豁免认证与主机允许列表**：新标签页在登录前就能取到图标，嵌入的 PNG 与任何 `/web` 访问者已见的是同一个，信息泄漏面为零。

### 4.11 Sessions

```http
GET /api/v1/workspaces/{workspace}/projects/{project}/sessions?limit=20&offset=0&include_open=false
```

触碰过该项目的会话、最新在前：会话的行锚定在该项目**或**其至少一条观察落在那里时列出，所以中途换过仓库的会话两边都出现。`observation_count` 只数该项目的行。`limit` 钳制 `1..=100`、默认 `20`；`offset` 默认 `0`；`include_open` 默认 `false`（只有事实上已结束的会话）。所请求项目里在持久化结束之后到达的实质性观察，会让读取视图把会话重新打开：`ended_at` 为 `null`，且 `include_open=false` 会排除它。仅生命周期的观察不重开它。存储的结束时刻仍是写入者的收尾水位线（finalization watermark），该读取既不改历史也不改交接准入。像交接一样按所有者过滤：服务器能点名的调用者看到自己的加未归因的；未点名调用者只看未归因的。绝不缓存（`no-store`）。

**响应：** `{ "sessions": [SessionSummary, ...] }`

```json
{
  "sessions": [
    {
      "session_id": "0198f0a2-3c4d-7e5f-8a9b-0c1d2e3f4a5b",
      "cwd": "/home/me/src/app",
      "agent_kind": "claude-code",
      "started_at": "2026-08-16T09:12:03.412Z",
      "ended_at": "2026-08-16T10:47:55.001Z",
      "observation_count": 143,
      "actor_user": null,
      "consolidation": {"state": "completed", "attempts": 1}
    }
  ]
}
```

`consolidation` 在所请求项目里该会话没有任务时为 `null`。否则它含最新一代的状态（`pending`、`running`、`completed`、`failed` 或 `superseded`）与尝试次数。任务的选取与按所有者过滤的会话同一作用域、同一查询；提供方错误被略去。这里报告的是任务状态，不是每个页面的新鲜度。

### 4.12 会话观察

```http
GET /api/v1/workspaces/{workspace}/projects/{project}/sessions/{session_id}/observations?limit=50&offset=0&order=asc&kinds=user-prompt,stop&q=migration&body_max_chars=4000
```

一个会话的原始钩子观察（提示词、工具调用、stop），按存储原样分页。只返回落在 `{workspace}/{project}` 的行；`elided_other_scope` 计同一会话留在另一项目的行。会话必须在 4.11 的同一谓词下可见（行或观察在该项目、所有者过滤通过），否则 `404`。`limit` 钳制 `1..=200`、默认 `50`；`offset` 默认 `0`；`order` 为 `asc`（捕获序，默认）或 `desc`；`kinds` 是逗号分隔的 `session-start`、`user-prompt`、`pre-tool-use`、`post-tool-use`、`pre-compact`、`post-compaction`、`notification`、`stop`、`session-end`、`other` 列表；`q` 是限定在该会话内的 FTS5 查询；`body_max_chars` 钳制 `200..=16384`、默认 `4000`，更长的正文以可见的 `[body truncated; N chars omitted]` 标记结尾。`total` 计匹配 `kinds` 与 `q` 的作用域内行，所以在 `offset` 上翻页无需第二次调用。正文在摄取时已净化且有界；当作不受信任的历史文本。绝不缓存（`no-store`）。与 MCP 工具 `memory_read_session_observations` 同一 payload。

**响应：** `{ "session": SessionSummary, "observations": [ObservationRecord, ...], "total", "offset", "limit", "order", "elided_other_scope", "body_max_chars" }`

```json
{
  "session": {
    "session_id": "0198f0a2-3c4d-7e5f-8a9b-0c1d2e3f4a5b",
    "cwd": "/home/me/src/app",
    "agent_kind": "claude-code",
    "started_at": "2026-08-16T09:12:03.412Z",
    "ended_at": "2026-08-16T10:47:55.001Z",
    "observation_count": 143,
    "actor_user": null,
    "consolidation": null
  },
  "observations": [
    {
      "id": "0198f0a2-4d5e-7f60-9a0b-1c2d3e4f5a6b",
      "session_id": "0198f0a2-3c4d-7e5f-8a9b-0c1d2e3f4a5b",
      "kind": "user-prompt",
      "title": "User prompt",
      "body": "Add a migration for the sessions table ...",
      "importance": 5,
      "created_at": "2026-08-16T09:12:10.020Z",
      "extension": null,
      "source_event": null
    }
  ],
  "total": 12,
  "offset": 0,
  "limit": 50,
  "order": "asc",
  "elided_other_scope": 0,
  "body_max_chars": 4000
}
```

### 4.13 页面历史与 diff

```http
GET /api/v1/workspaces/{workspace}/projects/{project}/history/{*path}?limit=50&offset=0&from={id}&to={id}
```

一个页面路径的每个已存储版本、最新在前，外加其中两个版本之间的统一 diff（unified diff）。被取代的版本（`is_latest: false`）也列出：被另一次写入替换的版本仍可读，所以两个并发写入者都会出现。`limit` 钳制 `1..=200`、默认 `50`；`offset` 默认 `0`；`total` 计该路径上的每个版本。`to` 默认最新版本，`from` 默认 `to` 所取代的版本（首个版本没有，此时对空 diff）。两者都是本列表里的版本 id（§4.4 也返回 `id`）。来自另一项目、workspace 或路径的 id，与未知 id 一样是 `404`；畸形 id 是 `400`。没有版本的路径是 `404`。过期版本遵循其他所有读取的 TTL 规则：`expires_at` 已过的版本不列出、其 id 是 `404`，活版本已过期的页面则根本没有历史（`404`），因为下一次遗忘清扫会删掉其路径上的每一行。指向隐藏版本的 `supersedes` 链接为 `null`。绝不缓存（`no-store`）。

diff 有界。任一侧大于 512 KiB 或 10,000 行，或一对相差超过 1,000 个变更行，返回 `status: "too_large"` 带 `reason`、无 hunks。否则 `hunks` 至多带 2,000 行、三行上下文，封顶截短时 `truncated: true`。正文是不受信任的页面文本；渲染时转义。

**响应：**

```json
{
  "workspace": "default",
  "project": "app",
  "path": "notes/plan.md",
  "total": 2,
  "offset": 0,
  "limit": 50,
  "versions": [
    {
      "id": "01a1…b2",
      "supersedes": "01a1…a7",
      "is_latest": true,
      "title": "Plan",
      "tier": "semantic",
      "created_at": "2026-10-12T09:12:00.000Z",
      "body_chars": 412,
      "author": { "username": "carol" }
    },
    {
      "id": "01a1…a7",
      "supersedes": null,
      "is_latest": false,
      "title": "Plan",
      "tier": "semantic",
      "created_at": "2026-10-11T17:40:12.000Z",
      "body_chars": 380
    }
  ],
  "diff": {
    "from": { "id": "01a1…a7", "title": "Plan", "created_at": "2026-10-11T17:40:12.000Z" },
    "to":   { "id": "01a1…b2", "title": "Plan", "created_at": "2026-10-12T09:12:00.000Z" },
    "status": "changed",
    "truncated": false,
    "hunks": [
      {
        "old_start": 3, "old_len": 2, "new_start": 3, "new_len": 2,
        "lines": [
          { "op": " ", "text": "shared line" },
          { "op": "-", "text": "revision 0" },
          { "op": "+", "text": "revision 1" }
        ]
      }
    ]
  }
}
```

未归因的写入省略 `author`。`status` 是 `same`、`changed` 或 `too_large`；`to` 在该路径上没有取代任何东西时 `from` 为 `null`。

### 4.14 token 用量

```http
GET /api/v1/workspaces/{workspace}/projects/{project}/usage?calls_sort=recent&calls_offset=50
GET /api/v1/workspaces/{workspace}/projects/{project}/sessions/{session_id}/usage
```

它们把项目页的 Tokens 标签页与会话页的用量面板以 JSON 返回：覆盖总量与一页至多 50 条已测量响应。过滤器就是仪表盘的那套：`calls_q`（响应 id、模型或外壳的字面子串，至多 256 字符）、`calls_sort`（`tokens`，默认，或 `recent`）、`calls_signal`（`all` 或 `signals`）、`calls_offset`、`calls_model`、`calls_agent`（`AgentKind` 的传输名（wire name））、`calls_session`（会话 id）、`calls_from` / `calls_until`（RFC 3339 或 `YYYY-MM-DD[THH:MM[:SS]]`，UTC，`from` 早于 `until`）、`calls_turn` 与 `calls_tool`。无效值是 `400`。

会话像 §4.11 一样按所有者过滤：用户看到自己与共享会话的响应，root 看到每个操作者的。会话路由先应用与 §4.12 相同的可见性谓词，所以在该项目里什么都没留下、或属于另一操作者的会话是 `404`。绝不缓存（`no-store`）。

```json
{
  "workspace": "default",
  "project": "app",
  "session_id": "0198f0a2-3c4d-7e5f-8a9b-0c1d2e3f4a5b",
  "call_count": 12,
  "input": 48210, "output": 9120, "cache_read": 310000, "cache_write": 21000,
  "matching_calls": 12,
  "matching_tokens": 388330,
  "offset": 0,
  "page_size": 50,
  "calls": [
    {
      "call_id": "resp_01",
      "session_id": "0198f0a2-3c4d-7e5f-8a9b-0c1d2e3f4a5b",
      "agent": "codex",
      "model": "gpt-5",
      "input": 1200, "output": 900, "cache_read": 104000, "cache_write": 0,
      "total": 106100,
      "observed_at": "2026-12-18T10:02:11.000Z",
      "response_at": null,
      "turn_id": "turn-7",
      "response_id": null,
      "signal": "large_context",
      "tools": [{ "id": "call_9", "name": "shell", "relation": "requested", "is_error": null }]
    }
  ]
}
```

顶层的 `session_id` 只在会话路由上出现。`signal` 是仪表盘的 Signal 列：`above_3x_average`（超过均值响应的三倍，且已测量至少五条）、`large_context`（100,000 上下文 token 及以上）、`long_output`（20,000 输出 token 及以上），或 `null`。工具条目只带名称与 id，绝无工具输入或输出。

### 4.15 会话检索

```http
GET /api/v1/workspaces/{workspace}/projects/{project}/sessions/{session_id}/retrievals?offset=0&limit=25
```

会话选择启用的检索历史（`[retrieval] record_history`），最新在前，与 `/web/w/{workspace}/{project}/s/{id}/retrievals` 显示的一致。会话可见性门是 §4.12 的那道（另一操作者拥有的、或从未触及该项目的会话为 `404`）。`limit` 钳制 `1..=200`、默认 `25`；越过末尾的 offset 返回空的 `records` 列表加真实的 `total`。记录的查询文本在捕获时已净化，仍然不受信任。绝不缓存（`no-store`）。

```json
{
  "session_id": "0198f0a2-3c4d-7e5f-8a9b-0c1d2e3f4a5b",
  "total": 1,
  "offset": 0,
  "limit": 25,
  "records": [
    {
      "id": "0198f0b1-…",
      "created_at": "2026-12-18T10:05:00Z",
      "query": "token rotation",
      "scope_kind": "project",
      "source": "fts,entity",
      "result_limit": 10,
      "min_relevance": null,
      "filters": null,
      "duration_us": 4200,
      "result_count": 1,
      "notice": null,
      "hits": [
        { "position": 0, "page_path": "notes/rotation.md", "page_version": null, "relevance": 0.73, "explanation": null }
      ]
    }
  ]
}
```

### 4.16 托管工作流（仅 root）

```http
GET /api/v1/workstreams?page=1
```

`/web/workstreams` 总览：跨每个作用域的托管工作流（managed workstream），每页 100 条，活跃与被打断的工作在前。它跨越作用域，所以服务器区分操作者时仅限 root（匿名 `401`，其他任何调用者 `403`）；单操作者安装放行。行只带生命周期状态，绝无 checkout 路径、指纹、租约（lease）所有者、原生会话 id 或转录文本。绝不缓存（`no-store`）。

```json
{
  "page": 1,
  "has_next": false,
  "workstreams": [
    {
      "workstream_id": "0198…",
      "workspace": "default",
      "project": "app",
      "name": "billing refactor",
      "status": "active",
      "latest_run_id": "0198…",
      "latest_agent": "codex",
      "event_count": 42,
      "linked_harnesses": ["codex", "claude-code"],
      "last_active_at": "2026-12-18T10:00:00Z",
      "latest_started_at": "2026-12-18T09:00:00Z",
      "latest_ended_at": null
    }
  ]
}
```

`status` 是 `active`、`interrupted`、`completed` 或 `empty`。

### 4.17 收件箱待处理计数

```http
GET /api/v1/inbox/pending-counts
```

调用者可读的每个项目的待处理智能体消息，待处理最多在前。导航徽标（`/web/inbox/notifications`）列前五个；这里列每个项目。只有计数与名字，绝无主题或正文。绝不缓存（`no-store`）。

```json
{
  "pending": 3,
  "project_count": 2,
  "projects": [
    { "workspace": "default", "project": "app", "pending": 2 },
    { "workspace": "default", "project": "docs", "pending": 1 }
  ]
}
```

## 5. 限额与分页

- 多数 `limit` 查询参数钳制 `1..=100`；交接历史、会话观察与页面历史钳制 `1..=200`。会话列表与会话观察取 `offset`；观察还报告 `total`。
- 会话观察正文逐行按 `body_max_chars`（`200..=16384`、默认 `4000`）钳制，带可见截断标记。
- `POST /api/v1/search`：每请求至多 **25 个作用域**。
- HTTP 体上限：**10 MB**（与 MCP 体限额共享；正常 API 流量撞不到）。
- **Cache-Control + ETag**。每个 `/api/v1` 读取都经授权过滤（grant-filtered，#708）：它返回什么取决于谁已登录，所以任何一条都不能从浏览器自己的缓存服务给同一 URL 的后来查看者。列表、图、source-files 与 recent 读取（workspaces、projects、pages、graph、source-files、recent），以及行为者限定的 briefing、overview、交接列表、会话列表、会话观察与页面历史读取，都用 `Cache-Control: private, no-store`。单页读取带 SHA-256 `ETag`、用 `Cache-Control: private, no-cache`：浏览器保留正文，但每次都必须用 `If-None-Match` 重验证。该端点接受弱标签、标签列表与 `*`。服务器在评估条件之前先检查访问，所以没有授权的查看者收到 `403`。检索响应因请求体影响结果而不可缓存。效果是：同一 URL 的凭据从 Alice 换成 Bob 后，浏览器不能复用 Alice 的响应。

## 6. 自定义 UI 托管与 base 路径

伴生部署只要 API 时，可不带浏览器 UI 挂载受保护的 JSON 面：

```bash
ai-memory serve --transport http --enable-api
```

出于兼容，`--enable-web` 继续隐含 `/api/v1`。单独的 `--enable-api` 不挂载 `/web`、其登录页、静态资产或无认证的 favicon 路由。两种模式下，API 都用同一道机器 Bearer 或浏览器会话认证门。

```bash
ai-memory serve \
    --transport http \
    --bind 127.0.0.1:49374 \
    --enable-web \
    --web-ui-dir /path/to/your-spa/dist
```

静态目录经 `tower-http::ServeDir` 服务于 `/web`：

- **公开外壳、受保护数据**。`index.html`、客户端路由回退与静态资产不带凭据加载，登录表单才能渲染。`/auth/me`、`/api/v1/*` 与 `/admin/*` 强制上面的会话/Bearer 契约。`--web-ui-dir` 缺席时使用的内置 wiki 路由器仍受保护，因为它是服务端渲染数据。
- **SPA 回退**。缺失路径回退到 `index.html`，客户端路由器（React Router、SvelteKit 等）可以拥有 `/web/whatever` 而不 404。
- **路径穿越被拒绝**——`ServeDir` 的默认安全。
- **启动前校验**：目录必须存在*且*含 `index.html`，否则 `ai-memory serve` 在绑定前带清晰错误退出。还要求同时设 `--enable-web`。
- **base 路径注入**：ai-memory 把 `<base href="...">` 与 `<meta name="ai-memory-base-path" content="...">` 注入 SPA 外壳。覆盖直接 `/web`、`/web/index.html` 与客户端路由回退路径；静态资产原样服务。

反向代理把 ai-memory 保持在 URL 子路径下时，设 `--base-path`（或 `AI_MEMORY_BASE_PATH`）让每个 HTTP 面一起挪：

```bash
ai-memory serve \
    --transport http \
    --bind 127.0.0.1:49374 \
    --enable-web \
    --base-path /wiki
```

`--base-path /wiki` 下，API 在 `/wiki/api/v1`、MCP 在 `/wiki/mcp`、钩子在 `/wiki/hook`、admin 路由在 `/wiki/admin/*`、默认 Web UI 在 `/wiki/web`。设 `--web-slug /` 把 Web UI 或自定义 SPA 挂在 base 根（`/wiki`）而不是 `/wiki/web`。

**base 路径安全规则。**`--base-path` 与 `--web-slug` 都走同一归一化器。段必须是 RFC 3986 非保留字符（`[A-Za-z0-9-._~]`）。三种东西把前缀塌缩为 `""`（根挂载）并打启动 `WARN`，让降级在日志里可见：

- `.` 或 `..` 段。其字符本身是非保留的，但在段边界上意味着「当前」与「父级」，一个打字错误就会把你的前缀变成穿越向量。
- 非保留集合之外的任何字符（空格、`<`、`"` 等）。
- 空 / 仅空白输入。

`{base_path}{web_slug}/` → `{base_path}{web_slug}` 的尾斜杠重定向保留查询串。fragment 是客户端的、绝不到达服务器。

`--web-ui-dir` **缺席**时，内置的服务器侧 `/web` 浏览器是默认（只读 HTML 渲染、检索、项目树），与之前一致。

## 7. 实战示例：最小 SPA fetch

```js
// 从 ai-memory 注入的 SPA 外壳解析各 base。meta 标签在宿主根为空、
// 子路径反向代理后面如 "/wiki"。
const basePath = document
  .querySelector('meta[name="ai-memory-base-path"]')
  ?.getAttribute("content") ?? "";
const origin = `${location.origin}${basePath}`;
const API = `${origin}/api/v1`;

async function login(username, password) {
  const resp = await fetch(`${origin}/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!resp.ok) throw new Error(`login failed: ${resp.status}`);
  return resp.json();
}

function cookie(name) {
  const prefix = `${encodeURIComponent(name)}=`;
  return document.cookie
    .split(";")
    .map(value => value.trim())
    .find(value => value.startsWith(prefix))
    ?.slice(prefix.length);
}

async function apiGet(path, params) {
  const url = new URL(`${API}${path}`, location.origin);
  if (params) Object.entries(params).forEach(([key, value]) =>
    value != null && url.searchParams.set(key, value));
  const resp = await fetch(url, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!resp.ok) {
    const { error } = await resp.json().catch(() => ({ error: resp.statusText }));
    throw new Error(`${resp.status}: ${error}`);
  }
  return resp.json();
}

// 先从 UI 调 login()。HttpOnly 会话在这里永远不可见。
const overview = await apiGet("/workspaces/default/projects/ai-memory/overview", {
  limit: 10,
});
console.log(overview.briefing.counts.pages_latest, "pages");

// 即使操作是只读的，POST 也受 CSRF 保护。
const search = await fetch(`${API}/search`, {
  method: "POST",
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
    "X-CSRF-Token": decodeURIComponent(cookie("ai_memory_csrf") ?? ""),
  },
  body: JSON.stringify({
    q: "karpathy",
    scopes: [
      { workspace: "default", project: "ai-memory" },
      { workspace: "default", project: "shared-notes" },
    ],
    limit: 20,
  }),
}).then(response => response.json());
```

`curl` 冒烟：

```bash
# 用运行中服务器已配置的 bearer。
TOKEN='<server-configured bearer token>'
curl -fsS "http://127.0.0.1:49374/api/v1/workspaces" -H "Authorization: Bearer $TOKEN" | jq
```

## 8. 源码里看哪里（规范规格）

文档/响应形状与代码冲突时，代码赢。读这些：

| | 位置 |
|---|---|
| 路由注册 + 处理器体 | `crates/ai-memory-web/src/routes/api.rs` |
| 仪表盘 JSON（用量、检索、工作流、收件箱计数） | `crates/ai-memory-web/src/routes/api_dashboard.rs` |
| 响应结构（`PageHit`、`WorkspaceSummary`、`BriefingSnapshot`、`HealthPage`、`SessionSummary`、`ObservationRecord`……） | `crates/ai-memory-store/src/reader.rs` |
| 会话列表 + 逐会话观察读取器（`sessions_for_scope`、`session_summary_scoped`、`session_observations_scoped`） | `crates/ai-memory-store/src/reader.rs` |
| 页面历史读取器（`page_versions`、`page_version_body`）与有界 diff | `crates/ai-memory-store/src/reader.rs`、`crates/ai-memory-web/src/diff.rs` |
| 与 `memory_query` 共享的带作用域检索排序器（`hybrid_search_scopes`） | `crates/ai-memory-web/src/recall.rs`、`crates/ai-memory-store/src/reader.rs` |
| 健康面板检查与修复行 | `crates/ai-memory-web/src/health.rs`、`crates/ai-memory-core/src/fix_lines.rs` |
| API 与 web 路由的集成测试（认证、400、404、多作用域正确性、SPA 回退） | `crates/ai-memory-web/tests/suite/routes.rs` |
| 认证 + 中间件分层 | `crates/ai-memory-cli/src/commands/serve.rs`（`mount_web_router`、`apply_http_layers`） |
| 自定义 UI 目录校验 | `crates/ai-memory-cli/src/commands/serve.rs`（`validate_web_ui_args`） |

## 9. CORS

操作者配置允许列表后，`/api/v1` 接受跨源请求。CORS 层只作用于那个路由器；`/mcp`、`/hook`、`/admin/*`、`/web` 保持同源。

经 `serve` 子命令的 `--cors-allow-origin <origin>`（可重复）或环境里的 `AI_MEMORY_CORS_ALLOW_ORIGINS=<csv>` 配置。列表启动时校验：

- 每条必须是完整限定的 `scheme://host[:port]` URL。
- 无尾斜杠、无路径、无查询、无通配（`*`）。
- `http://` 与 `https://` 混用可以；按你 SPA 的服务选。

无效源让启动带清晰错误失败，而不是静默接受通配。该层允许 `GET / POST / OPTIONS`、`Authorization`、`Content-Type`、`If-None-Match` 与 `X-CSRF-Token` 头及凭据，预检缓存 10 分钟。它暴露 `ETag`，跨源前端才能重验证页面。

CORS 层位于认证之外。浏览器不带凭据发送预检（带 `Access-Control-Request-*` 的 `OPTIONS`），所以预检只由允许列表应答。每个真实请求仍需要 bearer 或会话，其 `401`/`403` 带上 CORS 头，调用页面才能读到拒绝。

## 10. 已知缺口与刻意的非目标

- **没有写面——按设计，不是待办的迭代**。浏览器不能变更，以后也不会。wiki 是项目产出的记录、由对捕获观察的自动摘要写成；检索、溯源与审计轨迹全都建立在「没人回头改过它」之上。手改一页让它不再回答「这个项目产出了什么」、开始回答「有人想让他说什么」，事后无法区分两者。

  人类输入仍被允许。`memory_write_page` 为持久的人类标注而存在，并把它们落进与其他一切相同的谱系（页面随正文变更被取代）。界线画在「经正常路径向记录添加」与「从外部编辑记录」之间。人类可编辑的 wiki 是一个合理想要的东西、也是另一个独立产品；见 #482。历史视图显示版本之间改了什么；它没有恢复按钮，理由相同。
- **限流**与 `/mcp` + `/admin` 共享（今天只有体上限被强制）。未来的全局限流器会收紧已认证的不当行为情形。

这些的状态更新以 issue 跟踪器为准。

### 浏览器收件箱例外

`/api/v1` 面与 wiki 编辑保持只读。内置 web UI 加了 `/web/inbox` 与 `POST /web/messages`（在配置的 base 路径与 web slug 之下）。POST 把一条已净化、已准入的消息排队给既有项目与外壳。它要求对来源与目的地的写访问、JSON 体、UI 头与正常的浏览器会话 CSRF 检查。它不变更 wiki 页面、不取走消息、也不运行智能体。见[智能体消息（agent messaging）](/agent-messaging/)。

三条额外的 POST 路由支持编辑已排队消息：`/web/messages/{id}/edit` 把它扣在队列外并返回其文本，`/web/messages/{id}/save` 替换主题与文本并重新排队，`/web/messages/{id}/release` 原样重新排队。体里点名邮箱（`workspace`、`project`），`save` 另加 `subject` 与 `body`。它们需要与发送相同的检查，外加对消息来源项目的写访问。消息不在预期状态时返回 409。

## 给智能体的内置文档

文档目录在 `GET /api/v1/docs?q=token`。每条目有 `id`、标题、描述、类别与仓库 `source` 路径。`GET /api/v1/docs/{id}` 返回该元数据外加 `markdown`、二进制的包 `version`、选定的 `release` 与可用的 `releases`。这些是只读的产品指南，独立于项目作用域与数据库内容。它们与其他 API 路由用同一认证。检索限 200 字符，未知文档 id 与 release 返回 404。

浏览器用 `/web/docs` 与 `/web/docs/{id}`。`.md` 后缀返回 `text/markdown` 而非 HTML。changelog 默认 Unreleased，归档系列默认其首个 release。单个 release 用 `?release=3.2.2`，整个系列用 `?release=all`。指南与 changelog 文件编译进二进制，包括源码构建的 Docker 镜像，所以不需要互联网连接或运行中的 LLM。策展目录之外的仓库链接在 GitHub 打开。这些页面描述已发布的能力，不暴露运行中服务器的配置或凭据。示例请套用你配置的 base 路径与 web slug。
