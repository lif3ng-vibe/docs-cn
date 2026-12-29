---
title: API 参考
sidebar_label: API 参考
toc_max_heading_level: 2
description: 控制平面端点、身份验证、作用域、查询参数、响应与错误。
---

# API 参考

{/* keep-version-note */}

## 概述

这些路径使用默认的 `/api/v1` 前缀。可通过设置 [`CONTROL_PLANE_API_PREFIX`](./configuration.md#%E6%9C%8D%E5%8A%A1%E5%99%A8) 来更改。身份验证与服务设置参见[配置](./configuration.md)。

## 身份验证

经过身份验证的请求使用 HTTP Bearer 认证：`Authorization: Bearer <credential>`。请求头语法参见 [RFC 6750, Section 2.1](https://www.rfc-editor.org/rfc/rfc6750.html#section-2.1)。控制平面会校验作用域与数据平面访问权限，每个数据平面也会对转发来的请求应用自己的权限。

| 身份验证方式 | Bearer 凭证 |
| --- | --- |
| IdP JWT 身份验证 | 来自所配置 [OpenID Connect（OIDC）提供方](https://openid.net/specs/openid-connect-core-1_0.html) 的 JWT 访问令牌。 |
| 用户名与密码登录 | 由 `POST /api/v1/auth/login` 签发的会话 JWT。 |
| 主密钥身份验证 | 在 `LITELLM_MASTER_KEY` 中配置的静态 LiteLLM API 密钥。 |

JWT 凭证使用 [RFC 7519](https://www.rfc-editor.org/rfc/rfc7519.html) 定义的 JSON Web Token 格式。

| 方法 | 路径 | 所需作用域 | 响应 |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/login` | 无，不需要 Bearer 令牌。 | `access_token`、`token_type`，以及以秒为单位的 `expires_in`。 |
| `GET` | `/api/v1/auth/me` | 无，需要 Bearer 令牌。 | `subject`、`email`、`roles`、`scopes`、`dataplanes` 与 `token_kind`。 |

`POST /api/v1/auth/login` 接受：

```json
{
  "username": "operator",
  "password": "REPLACE_WITH_PASSWORD"
}
```

两个字段均为必填。用户名接受 1 到 256 个字符，密码接受 1 到 1024 个字符。登录会校验所配置的 `UI_USERNAME` 和 `UI_PASSWORD` 值，在 `access_token` 中返回会话 JWT，设置 `token_type: "bearer"`，并禁用缓存。

`GET /api/v1/auth/me` 返回的 `token_kind` 取值为 `oidc`、`session` 或 `master_key`。`dataplanes` 为 `null` 表示可访问整个机群；否则它会列出调用者被允许访问的数据平面 ID。

### 作用域与角色 {#scopes-and-roles}

#### 作用域 {#scopes}

| 作用域 | 授权内容 | 默认角色 |
| --- | --- | --- |
| `dataplanes:read` | 读取注册表条目、检查数据平面健康状况并查看生效身份。 | `admin`, `editor`, `viewer` |
| `fleet:read` | 跨数据平面列出模型与团队，读取纳管团队的状态，并报告机群漂移。 | `admin`, `editor`, `viewer` |
| `fleet:write` | 纳管现有团队、设置其期望预算，并删除或释放受管理的机群资源。 | `admin` |
| `usage:read` | 读取用量汇总、每日用量与花费最高的对象。 | `admin`, `editor`, `viewer`, `usage_viewer` |
| `proxy:read` | 将 `GET` 和 `HEAD` 请求转发到受支持的数据平面管理路由。 | `admin`, `editor`, `viewer` |
| `proxy:write` | 将 `POST`、`PUT`、`PATCH` 和 `DELETE` 请求转发到受支持的数据平面管理路由。 | `admin`, `editor` |
| `audit:read` | 以原生或 OCSF 格式读取近期的控制平面审计事件。 | `admin` |
| `dataplanes:write` | 创建、替换和删除运行时数据平面注册表条目。需要机群范围的数据平面访问权限。 | `admin` |
| `roles:write` | 列出角色，以及创建、替换或删除运行时角色。新角色的授权不能超过调用者的生效作用域。 | `admin` |

控制平面会将调用者被认可角色所授予的作用域合并起来。自定义角色定义可以更改上述默认授权。控制平面主密钥拥有全部作用域。

可选的 OIDC `scope` 声明会将角色授权收窄到其列出的作用域，不能增加权限。缺少或为 `null` 的声明会保留完整的角色授权；空声明，或仅包含 `openid profile` 之类取值的声明，则不会授予任何控制平面作用域。

数据平面访问与作用域相互独立。调用者的 `litellm_dataplanes` 声明限定了这些作用域适用于哪些数据平面。缺少或为空的声明，或包含 `"*"` 的声明，授予整个机群的访问权限。每个数据平面仍会检查自己的权限。角色与声明设置参见[身份验证](./configuration.md#%E8%BA%AB%E4%BB%BD%E9%AA%8C%E8%AF%81)。

#### 角色 {#roles}

| 方法 | 路径 | 所需作用域 | 响应 |
| --- | --- | --- | --- |
| `GET` | `/api/v1/roles` | `roles:write` | 返回 `200`，`items` 包含所有生效角色。无需运行时存储即可工作。 |
| `PUT` | `/api/v1/roles/{name}` | `roles:write` | 创建或替换运行时角色。返回 `200` 和单个角色。 |
| `DELETE` | `/api/v1/roles/{name}` | `roles:write` | 删除运行时角色。返回 `204` 且无响应体。 |

每个角色响应包含 `name`、解析后的 `scopes`、直接的 `inherits` 以及 `source`。对于配置定义的角色和内置角色，`source` 为 `config`；运行时角色则为 `runtime`。列表按名称排序。没有获取单个角色的 GET 端点。

PUT 接受 `scopes` 和 `inherits`，两者均为字符串数组，默认为空数组。它会整体替换定义。作用域名称和被继承的角色必须是已知名称。例如，下面这个角色从内置的 `usage_viewer` 角色继承 `usage:read`：

```http
PUT /api/v1/roles/finops
Authorization: Bearer REPLACE_WITH_ADMIN_CREDENTIAL
Content-Type: application/json

{"scopes": [], "inherits": ["usage_viewer"]}
```

`200` 响应包含解析后的作用域：

```json
{
  "name": "finops",
  "scopes": ["usage:read"],
  "inherits": ["usage_viewer"],
  "source": "runtime"
}
```

在启用默认角色且没有其他自定义角色时，`GET /api/v1/roles` 返回：

```json
{
  "items": [
    {"name": "admin", "scopes": ["audit:read", "dataplanes:read", "dataplanes:write", "fleet:read", "fleet:write", "proxy:read", "proxy:write", "roles:write", "usage:read"], "inherits": [], "source": "config"},
    {"name": "editor", "scopes": ["dataplanes:read", "fleet:read", "proxy:read", "proxy:write", "usage:read"], "inherits": [], "source": "config"},
    {"name": "finops", "scopes": ["usage:read"], "inherits": ["usage_viewer"], "source": "runtime"},
    {"name": "usage_viewer", "scopes": ["usage:read"], "inherits": [], "source": "config"},
    {"name": "viewer", "scopes": ["dataplanes:read", "fleet:read", "proxy:read", "usage:read"], "inherits": [], "source": "config"}
  ]
}
```

角色的解析作用域（包括继承的作用域）必须是调用者生效作用域的子集，否则 PUT 返回 `403`。删除被其他角色继承的角色会返回 `409`。配置定义的角色和内置角色通过此 API 是只读的，在启用运行时写入时同样返回 `409`。删除未知的运行时角色返回 `404`。

```http
DELETE /api/v1/roles/finops
Authorization: Bearer REPLACE_WITH_ADMIN_CREDENTIAL
```

删除成功返回 `204` 且无响应体。每个副本会在后续请求中根据其实时策略解析 JWT 角色声明。被删除的角色不再授予任何作用域；如果 JWT 不再对应任何被认可的角色，则会以 `401` 拒绝。

## 数据平面

数据平面是独立部署的 LiteLLM 实例，负责处理推理请求，并自行管理自己的密钥、团队、预算和数据存储。

| 方法 | 路径 | 所需作用域 | 响应 |
| --- | --- | --- | --- |
| `GET` | `/api/v1/dataplanes` | `dataplanes:read` | 返回 `items`，包含调用者可见的已注册数据平面。 |
| `GET` | `/api/v1/dataplanes/{id}` | `dataplanes:read` | 单个数据平面的 `id`、`name`、`url`、`credentials` 和 `source`。 |
| `GET` | `/api/v1/dataplanes/{id}/health` | `dataplanes:read` | `id`、`status`、`http_status` 和 `detail`。 |
| `GET` | `/api/v1/dataplanes/{id}/whoami` | `dataplanes:read` | `id`、所选的 `credential` 方式、`user_id`、`user_email` 和 `user_role`。 |
| `PUT` | `/api/v1/dataplanes/{id}` | `dataplanes:write` 以及机群范围绑定 | 创建或替换运行时条目。返回 `200` 和数据平面响应。 |
| `DELETE` | `/api/v1/dataplanes/{id}` | `dataplanes:write` 以及机群范围绑定 | 删除运行时条目。返回 `204` 且无响应体。 |

列表接口使用的字段与单个数据平面响应相同。`credentials` 列出 `oidc_exchange`、`service_token` 或两者，不包含密钥明文。对于启动时由配置创建的条目，`source` 为 `config`；通过此 API 创建的条目则为 `runtime`。

健康检查端点会调用数据平面的 `/health/liveliness` 路由，返回 HTTP `200`，`status` 为 `"ok"`、`"degraded"` 或 `"unreachable"`。请通过检查 `status` 来判断健康状况；`http_status` 是可获取时的上游状态。

身份端点会使用为调用者选定的凭证调用 `/user/info`。如果该路由返回 `404`，则身份字段为 `null`。凭证失败、响应无效和连接失败都会返回 `502`。

### 运行时数据平面写入

使用 PUT 或 DELETE 之前，需要启用[运行时配置存储](./configuration.md#%E8%BF%90%E8%A1%8C%E6%97%B6%E9%85%8D%E7%BD%AE)。调用者需要同时具备 `dataplanes:write` 和机群范围绑定。仅限指定数据平面的令牌会收到 `403`，即使它指定了正在修改的条目也一样。

PUT 接受完整的注册表规格，而不是补丁。其字段包括 `url`、可选的 `name`、`service_token`、`oidc_exchange` 和 `allow_insecure_http`，至少需要一种凭证方式。[注册表字段参考](./configuration.md#%E6%B3%A8%E5%86%8C%E8%A1%A8%E6%9D%A1%E7%9B%AE)列出了凭证字段及默认值。URL 不能包含 userinfo；明文 HTTP 需要 `allow_insecure_http: true`。请求体中不要发送 `id`、`source` 或 `credentials`。

```http
PUT /api/v1/dataplanes/eu-runtime
Authorization: Bearer REPLACE_WITH_ADMIN_CREDENTIAL
Content-Type: application/json

{
  "url": "https://litellm-eu.internal.example.com",
  "name": "EU production",
  "service_token": {"token": "REPLACE_WITH_SERVICE_TOKEN"}
}
```

创建和替换都返回 `200`：

```json
{
  "id": "eu-runtime",
  "name": "EU production",
  "url": "https://litellm-eu.internal.example.com",
  "credentials": ["service_token"],
  "source": "runtime"
}
```

使用以下请求删除运行时条目：

```http
DELETE /api/v1/dataplanes/eu-runtime
Authorization: Bearer REPLACE_WITH_ADMIN_CREDENTIAL
```

删除成功返回 `204` 且无响应体。删除未知的运行时条目返回 `404`。配置定义的条目不能被替换或删除，在启用运行时写入时返回 `409`。这些调用只修改控制平面的注册表，不会创建或删除数据平面部署。

### 运行时写入可用性

当存储未配置或未迁移、发布或持久化失败，或严格审计投递无法预留容量时，所有运行时 PUT 和 DELETE 路由都返回 `503`。经过身份验证的写入尝试都会被审计，包括作用域与绑定被拒绝的情况。未知的作用域或被继承角色会返回 `400`；请求模型校验失败会返回 `422`，例如缺少数据平面 URL，或角色规格中包含多余字段。

PUT 或 DELETE 成功即确认持久化完成，但实时读取与权限检查遵循流式消费者，可能在任何副本（包括执行写入的那一台）上短暂滞后。在依赖新状态之前，请先轮询读取 API。部署与恢复参见[运行时配置](./configuration.md#%E8%BF%90%E8%A1%8C%E6%97%B6%E9%85%8D%E7%BD%AE)。

## 机群

机群（fleet）是注册到控制平面的全部数据平面的集合。这些端点展示整个机群范围内的模型、团队和用量。

添加 `?dataplane=us-prod` 可以选择单个数据平面。不传该参数时，API 会查询调用者可见的所有已注册数据平面。

### 模型与团队

| 方法 | 路径 | 所需作用域 | 响应 |
| --- | --- | --- | --- |
| `GET` | `/api/v1/fleet/models` | `fleet:read` | 返回 `items`，每项对应一个模型部署。`groups` 是对象数组，每个对象包含 `model_name` 和一个 `dataplanes` 数组。 |
| `GET` | `/api/v1/fleet/teams` | `fleet:read` | 返回 `items`，包含调用者在每个数据平面上可查看的团队。 |

每个模型条目包含 `dataplane_id`、`model_name`、`litellm_model`、`provider`、`model_id` 和 `mode`。

每个团队条目包含 `dataplane_id`、`team_id`、`team_alias`、`organization_id`、`spend`、`max_budget`、`members`、`models` 和 `blocked`。`members` 是数量。

两个响应都包含 `partial` 和 `unreachable`。参见[部分结果](https://docs.litellm.ai/docs/proxy/global_control_plane/api_reference#partial-results)。

### 纳管团队的预算

启用[运行时配置](./configuration.md#%E8%BF%90%E8%A1%8C%E6%97%B6%E9%85%8D%E7%BD%AE)，并在每个目标数据平面上配置服务令牌。每个请求都需要具备对所有目标数据平面的访问权限。纳管与协调操作使用所配置的服务令牌，不会冒充操作者身份。默认情况下，只有 `admin` 角色和控制平面主密钥可以纳管团队或更改期望预算。

| 方法 | 路径 | 所需作用域 | 行为 |
| --- | --- | --- | --- |
| `POST` | `/api/v1/fleet/teams/adopt` | `fleet:write` | 传入精确匹配的 `team_alias`，以及一个由互不相同的 ID 组成、非空的 `dataplanes` 数组。控制平面会固定各区域的团队 ID 和 URL。省略 `fleet_team_id` 表示创建关联；提供它则表示为既有关联刷新 URL。 |
| `PUT` | `/api/v1/fleet/teams/{fleet_team_id}` | `fleet:write` | 使用 `max_budget`、`budget_duration` 中的一个或两者替换期望设置。响应会在区域更改完成之前返回已提交的修订版本。 |
| `GET` | `/api/v1/fleet/teams/{fleet_team_id}/status` | `fleet:read` | 返回期望设置，以及每个数据平面的期望修订版本、已应用修订版本、最近错误和状态。 |

如果任一目标不可达、没有服务令牌，或精确匹配数量为零或多个，纳管会返回 `409` 和一个 `conflicts` 列表。若某个区域团队已存在关联，新的纳管同样返回 `409`。纳管失败不会更改任何映射。

如果已注册的 URL 发生变化，控制平面会停止协调受影响的关联。要恢复协调，请再次发送纳管请求，带上既有的 `fleet_team_id`、相同的 `team_alias`，并在 `dataplanes` 中带上受影响的 ID。控制平面会检查对整个机群团队的访问权限，且只有在新端点返回相同区域团队 ID 时才刷新每个 URL。期望预算及其修订版本保持不变。对未变化的 URL 重复请求不会产生任何影响。

省略某个预算字段表示不管理它。使用 `null` 可以清除字段；`max_budget: 0` 表示零预算。协调器会读取每个团队，只更新有差异的字段。保持相同的 `budget_duration` 会保留现有的重置计划。区域侧的预算校验仍然生效。

状态在修订版本应用之前为 `pending`；数据平面无法读取时为 `unreachable`；受管理的值匹配时为 `applied`；应用之后本地修改改变了受管理的值则为 `drifted`。<SinceVersion v="1.115.0" /> 协调会覆盖对受管理团队预算的区域侧修改。要保留一项修改，请在控制平面上更新预算，而不是在数据平面上。

如果控制平面在某次区域更新已提交但尚未记录进度时停止，重试时会重新读取该团队，并在值一致时跳过写入。在此窗口内进行的本地修改可能在重试时被覆盖一次。

### 释放、删除或检查漂移

<SinceVersion v="1.115.0" />

这些操作适用于受管理的团队、模型和虚拟密钥。在下方的路径中，把 `{resource}` 替换为 `teams`、`models` 或 `keys`。

| 方法 | 路径 | 所需作用域 | 行为 |
| --- | --- | --- | --- |
| `POST` | `/api/v1/fleet/{resource}/{fleet_id}/release` | `fleet:write` | 停止管理区域资源但不删除它们。发送 `dataplanes` 列表以释放选定的目标，或发送空列表以释放全部。 |
| `DELETE` | `/api/v1/fleet/{resource}/{fleet_id}` | `fleet:write` | 返回 `202` 并在每个目标上排队删除。删除团队还会在数据平面上删除其密钥。 |
| `GET` | `/api/v1/fleet/drift` | `fleet:read` | 报告可见数据平面上的缺失资源、变更字段和协调状态。只有具备 `fleet:write` 的调用者才能看到未纳管的资源。响应包含 `items`、`partial` 和 `unreachable`。 |

要停止在某目标上管理某个模型或密钥、但保留该区域资源，请使用释放。从资源的期望状态中移除该目标则会改为排队删除。

### 用量 {#usage}

| 方法 | 路径 | 所需作用域 | 响应 |
| --- | --- | --- | --- |
| `GET` | `/api/v1/usage/summary` | `usage:read` | 返回 `window`、合并后的 `totals`，以及带 `id` 和 `metrics` 的 `by_dataplane` 条目。 |
| `GET` | `/api/v1/usage/daily` | `usage:read` | 返回 `window`、`group_by`，以及带 `date`、`group` 和 `metrics` 的 `rows`。 |
| `GET` | `/api/v1/usage/top` | `usage:read` | 返回 `window`、`group_by`、`limit`，以及带 `group` 和 `metrics` 的 `items`，按花费排序。 |

#### 查询参数

| 参数 | 适用端点 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `dataplane` | 全部 | 所有可见数据平面 | 选择一个已注册的数据平面 ID。 |
| `start_date` | 全部 | `end_date` 前 29 天 | 起始日期（含当天），格式为 `YYYY-MM-DD`。 |
| `end_date` | 全部 | UTC 时区的今天 | 结束日期（含当天），格式为 `YYYY-MM-DD`。 |
| `group_by` | `/daily`、`/top` | `/daily` 为 `dataplane`，`/top` 为 `model` | 可选 `dataplane`、`model`、`model_group`、`provider`、`endpoint`、`api_key` 或 `team`。 |
| `limit` | `/top` | `10` | 返回的分组数量，范围 `1` 到 `100`。 |

默认窗口覆盖 30 天（含结束日期）。最大窗口默认为 366 天。[`CONTROL_PLANE_USAGE_MAX_WINDOW_DAYS`](./configuration.md#%E6%9C%BA%E7%BE%A4) 可更改此上限；设置为小于 30 的值时也会限制默认窗口。如果起始日期晚于结束日期，或窗口超出上限，API 返回 `400`。

请求示例：

```http
GET /api/v1/usage/top?start_date=2026-11-01&end_date=2026-11-07&group_by=team&limit=10
Authorization: Bearer <token>
```

`metrics` 包含 `spend`、`api_requests`、`successful_requests`、`failed_requests`、`prompt_tokens`、`completion_tokens` 和 `total_tokens`。完整的 metrics 结构见 OpenAPI。

对于 `dataplane` 以外的维度，API 会在所选数据平面之间合并相同分组的标签。API 密钥分组在可用时使用密钥别名。

### 部分结果

机群响应使用以下字段描述缺失的结果：

| 字段 | 含义 |
| --- | --- |
| `partial` | 至少一个数据平面失败时为 `true`。用量接口在某个数据平面截断其 API 密钥明细时也会将其设为 `true`。 |
| `unreachable` | 失败的数据平面列表，每项包含 `id` 和 `reason`。失败原因可能是凭证被拒绝或上游响应无效。 |
| `truncated_dataplanes` | 仅用于用量接口。API 密钥明细超出上限的数据平面 ID。 |

当部分数据平面成功时，API 返回 `200` 和可用的结果；当所选数据平面全部失败时返回 `503`。如果没有可见的数据平面，用量汇总返回空列表和零值合计。

## 管理请求

通过以下路径转发受支持的数据平面 API 请求：

```text
/api/v1/dataplanes/{id}/proxy/{path}
```

| 方法 | 所需作用域 |
| --- | --- |
| `GET`, `HEAD` | `proxy:read` |
| `POST`, `PUT`, `PATCH`, `DELETE` | `proxy:write` |

将数据平面路由作为 `{path}`。例如，`/api/v1/dataplanes/us-prod/proxy/model/info` 会转发到 `us-prod` 上的 `/model/info`。查询参数会透传给数据平面。请求体必须是 JSON 对象。

支持的路由类别包括密钥、用户、团队、组织、终端用户、预算、标签、模型、凭证、防护栏（guardrails）、MCP 服务器、向量存储、花费、审计日志和管理设置。API 还允许 `/health/readiness`、`/health/liveliness`、`/health/liveness` 和 `/health/latest`。

控制平面会以 `403` 拒绝推理、登录、SSO、OAuth、onboarding、会话、服务账号密钥生成、防护栏执行、配置文件、调试和下线（drain）路由。拒绝检查同样适用于带数字版本前缀的路径，因此 `/v2/key/service-account/generate` 和 `/v2/guardrails/apply_guardrail` 依然被拦截。MCP 服务器路由会拒绝任何不区分大小写、以 OAuth 为前缀的路径段，包括 `oauth2` 和 `oauth-user-credential`。

响应使用数据平面的状态码和响应体，并附加 `X-LiteLLM-Dataplane: <id>`。数据平面的错误保留其上游响应格式。重定向返回 `502`。

在连接失败，或上游返回 `502`、`503`、`504` 之后，读取请求可以重试，默认[重试三次](./configuration.md#%E7%AE%A1%E7%90%86%E8%AF%B7%E6%B1%82)。控制平面只发送一次写入。请求体上限为 1 MB，数据平面响应上限为 64 MiB。

启用[严格审计投递](./configuration.md#%E5%AE%A1%E8%AE%A1%E6%97%A5%E5%BF%97)时，控制平面可以在转发之前以 `503` 拒绝写入。

## 审计日志 {#audit-events}

两个端点都返回响应的控制平面进程中的近期事件，按时间倒序排列。

| 方法 | 路径 | 所需作用域 | 响应 |
| --- | --- | --- | --- |
| `GET` | `/api/v1/audit` | `audit:read` | 以原生审计格式返回 `items`。 |
| `GET` | `/api/v1/audit/ocsf` | `audit:read` | 以 OCSF 1.5 格式返回 `items`，并附带 `chain_valid` 和 `sequence_gaps`。 |

| 查询参数 | 默认值 | 说明 |
| --- | --- | --- |
| `limit` | `100` | 返回的最大事件数，范围 `1` 到 `1000`。 |
| `dataplane` | 所有可见事件 | 按数据平面 ID 过滤。登录、控制平面身份验证和运行时配置写入事件请使用 `control-plane`。 |
| `actor` | 所有主体 | 按控制平面主体过滤。 |

原生事件包含 `at`、`actor`、`actor_email`、`dataplane_id`、`method`、`path`、`decision`、`status`、`credential` 和 `detail`。`decision` 取值为 `allowed`、`denied` 或 `unreachable`。

受数据平面限制的调用者只能读取这些数据平面的事件。读取 `control-plane` 事件需要机群范围访问权限和 `audit:read`。

OCSF 端点会检查返回记录的完整性。`sequence_gaps` 统计返回记录之间不连续的序列号。出现缺口可能是因为过滤或本地保留策略。事件覆盖范围、导出与保留参见[审计设置](./configuration.md#%E5%AE%A1%E8%AE%A1%E6%97%A5%E5%BF%97)。

## 健康检查与 API Schema

| 方法 | 路径 | 所需作用域 | 响应 |
| --- | --- | --- | --- |
| `GET` | `/healthz` | 无，不需要 Bearer 令牌。 | 控制平面进程有响应时返回 `{"status":"ok"}`。 |
| `GET` | `/readyz` | 无，不需要 Bearer 令牌。 | 控制平面进程有响应时返回 `{"status":"ok"}`。 |
| `GET` | `/api/v1/docs` | 无，不需要 Bearer 令牌。 | 交互式 Scalar API 参考。 |
| `GET` | `/api/v1/swagger` | 无，不需要 Bearer 令牌。 | 可选的 Swagger UI，展示同一份 OpenAPI Schema。 |
| `GET` | `/api/v1/openapi.json` | 无，不需要 Bearer 令牌。 | 运行中服务的 OpenAPI Schema。 |

健康检查路径不使用 `CONTROL_PLANE_API_PREFIX`。它们不检测数据平面、审计投递，也不检测运行时存储的可用性与迁移状态。要检查某个数据平面，请使用 `/api/v1/dataplanes/{id}/health`。

## 错误

控制平面错误使用 `application/problem+json`，包含 `type`、`title`、`status` 和 `detail`：

```json
{
  "type": "urn:litellm:error:forbidden",
  "title": "Forbidden",
  "status": 403,
  "detail": "Missing scope: usage:read."
}
```

| 状态码 | 含义 |
| --- | --- |
| `400` | 查询参数、用量窗口、管理请求体或运行时定义无效，例如未知的作用域或父角色。 |
| `401` | Bearer 令牌缺失或无效，或登录凭证无效。 |
| `403` | 缺少作用域、数据平面访问被拒、数据平面写入缺少机群范围绑定、角色越权提升，或管理路由被拦截。 |
| `404` | 数据平面、机群或用量请求中的数据平面 ID 不存在，或 DELETE 时运行时条目不存在。 |
| `409` | 运行时写入的目标是配置定义的条目或默认角色，或删除角色时仍有其他角色继承它。 |
| `413` | 请求超过 1 MB 上限。 |
| `422` | 请求模型校验失败，包括登录和运行时写入的请求体。 |
| `429` | 密码登录被限流。`Retry-After` 给出需等待的秒数。 |
| `502` | 转发请求或身份查询失败，原因可能是凭证、连接、响应大小或上游响应被拒绝。 |
| `503` | 机群或用量查询中所有所选数据平面都失败、严格审计投递拦截写入，或运行时存储不可用、未配置、未迁移，或发布或持久化失败。 |
