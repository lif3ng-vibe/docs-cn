---
title: 配置
sidebar_label: 配置
toc_max_heading_level: 2
description: LiteLLM 全局控制平面的环境变量、数据平面注册表字段和 JWT 设置。
---

# 配置

{/* keep-version-note */}

## 概述

控制平面在启动时读取环境变量和已配置的数据平面注册表。更改启动设置后需要重启。启用[运行时配置](https://docs.litellm.ai/docs/proxy/global_control_plane/configuration#runtime-configuration)后，通过 API 对运行时注册表条目和角色的更改无需重启即可生效。端点与权限参见 [API 参考](./api_reference.md)。

### 服务器

```bash
litellm --control-plane --host 0.0.0.0 --port 4000 --num_workers 1
```

每个副本运行一个 worker，通过增加副本数来扩容。控制平面服务器会拒绝大于 `1` 的 `--num_workers` 值，以及 `--reload`、`--run_gunicorn`、`--run_hypercorn` 和 `--run_granian`。如需服务端 TLS，请同时设置 `--ssl_keyfile_path` 和 `--ssl_certfile_path`。

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `LITELLM_LICENSE` | 必填 | 企业版许可证。 |
| `LITELLM_MASTER_KEY` | 必填 | 作为 Bearer 凭证发送的静态管理员 API 密钥，也用于签发会话 JWT。最少 32 字节。 |
| `CONTROL_PLANE_API_PREFIX` | `/api/v1` | 管理 API 路由和 OpenAPI 文档的前缀。 |

## 身份验证

### 控制平面身份验证

在 `Authorization: Bearer <credential>` 中发送 API 凭证，请求头语法见 [RFC 6750, Section 2.1](https://www.rfc-editor.org/rfc/rfc6750.html#section-2.1)。

#### 用户名与密码登录 {#password-sessions}

`POST /api/v1/auth/login` 会校验所配置的用户名和密码，并在 `access_token` 中返回会话 [JWT（RFC 7519）](https://www.rfc-editor.org/rfc/rfc7519.html)。后续请求将该令牌作为 Bearer 凭证发送。

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `UI_USERNAME`, `UI_PASSWORD` | 未设置 | 两者都设置时启用密码登录。 |
| `CONTROL_PLANE_SESSION_TTL_SECONDS` | `43200` | 密码会话的有效期（秒）。 |
| `CONTROL_PLANE_SESSION_ISSUER` | `litellm-control-plane` | 密码会话 JWT 的签发者（issuer）。 |
| `CONTROL_PLANE_SESSION_AUDIENCE` | `litellm-control-plane-api` | 密码会话 JWT 的受众（audience）。 |

#### OIDC 提供方 JWT 身份验证 {#oidc}

控制平面会校验来自 [OpenID Connect（OIDC）提供方](https://openid.net/specs/openid-connect-core-1_0.html) 的 JWT 访问令牌，检查签名、签发者、受众和过期时间。

需要允许 HTTPS 访问 IdP 的 [OpenID Connect Discovery](https://openid.net/specs/openid-connect-discovery-1_0.html) 和 JWKS 端点。显式设置 `CONTROL_PLANE_OIDC_JWKS_URL` 可跳过发现流程。令牌交换还需要 HTTPS 访问 IdP 的令牌端点。

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `CONTROL_PLANE_OIDC_ISSUER`, `CONTROL_PLANE_OIDC_AUDIENCE` | 未设置 | 两者都设置时启用 IdP JWT 校验。 |
| `CONTROL_PLANE_OIDC_JWKS_URL` | 通过发现获取 | IdP 签名密钥端点。 |
| `CONTROL_PLANE_OIDC_ROLES_CLAIM` | `roles` | 包含控制平面角色的声明。 |
| `CONTROL_PLANE_OIDC_SCOPE_CLAIM` | `scope` | 限定角色作用域的声明。 |
| `CONTROL_PLANE_OIDC_DATAPLANES_CLAIM` | `litellm_dataplanes` | 包含允许访问的数据平面 ID 的声明。 |
| `CONTROL_PLANE_OIDC_EMAIL_CLAIM` | `email` | 包含调用者邮箱的声明。 |
| `CONTROL_PLANE_OIDC_LEEWAY_SECONDS` | `30` | IdP JWT 校验的时钟容差（秒）。 |

<span id="roles" />

### 作用域与角色

使用角色来授予 API 作用域。权限与默认授权参见[作用域参考](./api_reference.md#scopes)。

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `CONTROL_PLANE_ROLES` | `{}` | 角色名称到 `scopes` 和可选 `inherits` 的 JSON 映射。自定义角色会替换同名的内置角色。 |
| `CONTROL_PLANE_INCLUDE_DEFAULT_ROLES` | `true` | 是否包含内置角色。 |

配置定义的角色和包含的默认角色无法通过运行时 API 更改。运行时角色更改会影响后续的 JWT 校验，无需重建服务。JWT 中的角色名称仍来自调用者的声明，作用域声明仍可以收窄解析出的授权。

### 数据平面 JWT 身份验证 {#data-plane-jwt-authentication}

在每一个接受交换令牌（exchanged JWT）的数据平面上设置这些值。每个数据平面必须能通过 HTTPS 访问 IdP 的发现和 JWKS 端点，并独立于控制平面获取签名密钥。

对于 `us-prod` 注册表条目，在该数据平面上设置以下环境变量：

```bash
export JWT_PUBLIC_KEY_URL=https://idp.example.com/.well-known/openid-configuration
export JWT_ISSUER=https://idp.example.com
export JWT_AUDIENCE=litellm-us-production
```

签发者和受众要与交换令牌的 `iss` 和 `aud` 一致。将以下字段合并进数据平面的配置：

```yaml title="Data plane config.yaml"
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_jwt_field: sub
    user_email_jwt_field: email
    user_id_upsert: false
```

通过[用户管理](../identity_provisioning.md)为每位操作者开通账号。将本地 `user_id` 与交换令牌的 `sub` 对应起来，并分配管理 API 所需的本地角色。控制平面角色不会授予数据平面权限。

| 数据平面环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `JWT_PUBLIC_KEY_URL` | 未设置 | 必填，交换令牌签发者的 JWKS 或 OIDC 发现 URL。 |
| `JWT_ISSUER` | 未设置 | 期望的 `iss` 声明。未设置时禁用签发者校验。 |
| `JWT_AUDIENCE` | 未设置 | 期望的 `aud` 声明。未设置时禁用受众校验。 |

在数据平面的 `config.yaml` 中配置以下字段：

| YAML 字段 | 默认值 | 用途 |
| --- | --- | --- |
| `general_settings.enable_jwt_auth` | `false` | 是否启用 JWT 身份验证。 |
| `general_settings.litellm_jwtauth.user_id_jwt_field` | 未设置 | 包含本地 LiteLLM 用户 ID 的声明。令牌交换示例中使用 `sub`。 |
| `general_settings.litellm_jwtauth.user_email_jwt_field` | 未设置 | 包含用户邮箱的声明。 |
| `general_settings.litellm_jwtauth.user_id_upsert` | `false` | 不存在时创建用户记录。 |

其他数据平面设置参见 [JWT 配置参考](../jwt_auth_reference.md)。

<span id="data-plane-registry" />

## 数据平面

可以使用静态配置、运行时配置或两者兼用，将每个 LiteLLM 部署注册为数据平面。运行时条目无法替换静态条目。

### 静态配置

启动时从 YAML 或 JSON 加载注册表条目。该方式下控制平面不需要 PostgreSQL 或 Redis。更改后需重启控制平面副本才能生效。

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `CONTROL_PLANE_DATAPLANES_FILE` | 未设置 | YAML 注册表文件的路径。 |
| `CONTROL_PLANE_DATAPLANES` | `{}` | JSON 注册表映射。不能与 `CONTROL_PLANE_DATAPLANES_FILE` 同时使用。 |

```yaml title="dataplanes.yaml"
dataplanes:
  us-prod:
    url: https://litellm-us.internal.example.com
    oidc_exchange:
      token_endpoint: https://idp.example.com/oauth2/token
      client_id: litellm-control-plane
      client_secret: REPLACE_WITH_CLIENT_SECRET
      profile: rfc8693
      audience: litellm-us-production
  eu-prod:
    url: https://litellm-eu.internal.example.com
    service_token:
      token: REPLACE_WITH_SERVICE_TOKEN
```

将 YAML 注册表存入 Secret，并把 `CONTROL_PLANE_DATAPLANES_FILE` 指向其挂载路径。注册表值按字面量处理，不会展开 `os.environ/` 引用。

### 使用 Helm 部署

对于使用静态注册表的独立控制平面，请在 release 命名空间中创建这些 Secret：注册表存放在 `control-plane-dataplanes` 的 `dataplanes.yaml` 键下，企业版权许可证存放在 `control-plane-license` 的 `LITELLM_LICENSE` 键下。下例会生成一个主密钥；如果要复用已有密钥，请改为将 `masterKey.secretName` 和 `masterKey.secretKey` 指向对应的 Secret 与键。

```yaml title="control-plane-values.yaml"
image:
  tag: "1.112.0"
controlPlane:
  enabled: true
  dataplanesSecretName: control-plane-dataplanes
  envSecrets:
    - control-plane-license
masterKey:
  secretName: ""
  generate: true
gateway:
  enabled: false
  config:
    create: false
backend:
  enabled: false
ui:
  enabled: false
monolith:
  enabled: false
migrationJob:
  enabled: false
```

请使用提供 `controlPlane.enabled` 配置的 chart 版本，并将 `image.tag` 设为 `1.112.0` 或更高。Helm 会拒绝更旧的版本标签。如果使用自定义标签或固定 digest，请确认镜像支持 `--control-plane`。安装 chart 并转发 Service 以检查健康状况。

```bash
helm install litellm oci://ghcr.io/berriai/litellm/chart/litellm -f control-plane-values.yaml
kubectl port-forward svc/litellm-litellm-control-plane 4000:4000
curl http://localhost:4000/healthz
```

chart 会自动挂载 Secret 并设置 `CONTROL_PLANE_DATAPLANES_FILE`。更改注册表后需要重启 Pod。每个 Pod 运行一个 worker；扩容请设置 `controlPlane.replicaCount`。这种安装方式不需要 PostgreSQL、Redis 或迁移 Job。

### 运行时配置

通过 [API](./api_reference.md#%E8%BF%90%E8%A1%8C%E6%97%B6%E6%95%B0%E6%8D%AE%E5%B9%B3%E9%9D%A2%E5%86%99%E5%85%A5) 添加、更新或删除运行时注册表条目，无需滚动重启。该方式需要专用的控制平面 PostgreSQL 和 Redis。

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `CONTROL_PLANE_DATABASE_URL` | 未设置 | 用于运行时数据平面与角色的专用控制平面 PostgreSQL 数据库。 |
| `CONTROL_PLANE_REDIS_URL` | 未设置 | 运行时配置事件共享的 Redis 连接 URL。 |
| `CONTROL_PLANE_CONFIG_STREAM` | `litellm:control_plane:config` | 此控制平面各副本共享的 Redis Stream 名称。 |
| `CONTROL_PLANE_CONFIG_STREAM_MAXLEN` | `10000` | 流长度的大致上限，最小 `1`。旧事件被裁剪时，PostgreSQL 仍是权威数据源。 |
| `CONTROL_PLANE_SALT_KEY` | 回退到 `LITELLM_SALT_KEY` | 持久化数据平面客户端密钥与服务令牌的加密密钥。启用运行时存储时必填且不能为空。 |

两个存储 URL 要么都设置，要么都不设置；只设置一个是启动错误。每个副本必须使用相同的专用数据库、Redis Stream 和稳定的盐密钥（salt key）。盐密钥必须在重启后仍然可用，并要与数据库备份分开保护。如果在不重新加密已存密钥的情况下更改或丢失盐密钥，那些密钥将无法加载。

请使用由控制平面拥有的独立 PostgreSQL 数据库，不要使用数据平面的数据库。运行时存储使用 SQLAlchemy Core 与异步 psycopg 驱动，并带有自己的 Alembic 迁移；不使用 Prisma、`DATABASE_URL` 或数据平面的迁移文件。`postgresql://` 和 `postgresql+psycopg://` 两种 URL 均可接受。运行时连接通过 `prepare_threshold=None` 禁用预编译语句。

例如，在启动副本之前从密钥管理器（secret manager）加载这些值：

```bash
export CONTROL_PLANE_DATABASE_URL='postgresql://control_plane:REPLACE_WITH_PASSWORD@postgres.internal.example.com:5432/control_plane'
export CONTROL_PLANE_REDIS_URL='redis://redis.internal.example.com:6379/0'
export CONTROL_PLANE_CONFIG_STREAM='litellm:control_plane:config'
export CONTROL_PLANE_SALT_KEY='REPLACE_WITH_SHARED_ENCRYPTION_KEY'
```

当 Redis 部署有要求时，请使用带 TLS 的 `rediss://` 连接。

#### 数据库迁移 {#migration-job}

Helm chart 包含迁移 Job。对于启用运行时配置的控制平面，请设置以下值：

```yaml title="values.yaml"
migrationJob:
  enabled: true
  mode: control-plane
  controlPlane:
    databaseSecret:
      name: control-plane-migrations
      key: database-url
```

安装前先创建 Secret。其 `database-url` 键必须包含控制平面数据库的直接 PostgreSQL URL。为该 Job 预留至少两个数据库连接。

默认情况下，chart 使用 Helm 的 [`pre-install` 和 `pre-upgrade` 钩子](https://helm.sh/docs/topics/charts_hooks/)。Helm 会在部署控制平面之前等待该 Job 完成，若失败则终止本次 release。

对于 Argo CD，请在同一组 `migrationJob` 值中添加以下覆盖配置：

```yaml title="Argo CD overrides"
migrationJob:
  hooks:
    helm:
      enabled: false
    argocd:
      enabled: true
```

Argo CD 会将该 Job 作为 [PreSync 钩子](https://argo-cd.readthedocs.io/en/stable/user-guide/sync-waves/#initialize-or-migrate-a-database) 运行。请同步整个应用，因为选择性同步会跳过钩子。

#### 生效状态与密钥

运行时条目会合并进已配置的注册表和角色策略。配置定义的条目和包含的默认角色仍是权威数据，且通过 API 只读。运行时条目只能扩展这一基础，不能遮蔽或替换受保护的名称。运行时条目请使用[写入 API](./api_reference.md#%E8%BF%90%E8%A1%8C%E6%97%B6%E6%95%B0%E6%8D%AE%E5%B9%B3%E9%9D%A2%E5%86%99%E5%85%A5)，受保护条目请使用启动设置。

服务会在发布到 Redis 或写入 PostgreSQL 之前加密 `oidc_exchange.client_secret` 和 `service_token.token`。API 响应只暴露凭证方式名称，不暴露密钥明文。运行时删除会移除数据库行。副本在重启后会加载持久化状态，因此更改不依赖于保留每一条流事件。审计队列和近期审计记录仍保留在进程本地，不会存入运行时配置数据库或流。

### 注册表条目

静态条目和运行时条目使用以下字段。每个条目需要 `service_token`、`oidc_exchange` 或两者。

| 字段 | 默认值 | 用途 |
| --- | --- | --- |
| 数据平面 ID | 必填 | 静态注册表映射键或运行时 API 路径 ID。`control-plane` 为保留名称。 |
| `url` | 必填 | 数据平面基础 URL，不能包含 userinfo。请使用 HTTPS。 |
| `name` | 注册表 ID | 显示名称。 |
| `service_token.token` | 未设置 | 具有冒充（impersonation）权限的数据平面虚拟密钥。 |
| `oidc_exchange.token_endpoint` | 使用交换时必填 | IdP 的 HTTPS 令牌端点。 |
| `oidc_exchange.client_id`, `oidc_exchange.client_secret` | 使用交换时必填 | 令牌交换应用的凭证。 |
| `oidc_exchange.profile` | `rfc8693` | `rfc8693` 或 `jwt_bearer_obo`。 |
| `oidc_exchange.audience` | 未设置 | RFC 8693 交换的目标受众。 |
| `oidc_exchange.scope` | 未设置 | 请求的作用域。`jwt_bearer_obo` 时必填。 |
| `allow_insecure_http` | `false` | 允许本地或集群内数据平面使用明文 HTTP。 |

使用 `profile: rfc8693` 时，控制平面采用 [OAuth 2.0 Token Exchange（RFC 8693）](https://www.rfc-editor.org/rfc/rfc8693.html)，将调用者的访问令牌作为 `subject_token` 提交，类型为 `urn:ietf:params:oauth:token-type:access_token`；配置了 `audience` 和 `scope` 时会一并携带。

使用 `profile: jwt_bearer_obo` 时，则采用 [Microsoft Entra on-behalf-of 流程](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-on-behalf-of-flow)。将 `scope` 设置为数据平面 API 的委托作用域。该 profile 不发送 `audience`。

两种 profile 都要求有经过控制平面身份验证的 IdP JWT 访问令牌，并且 IdP 必须能为数据平面签发签名 JWT。如果同时配置了两种凭证方式，当交换无法产出令牌时，控制平面会回退使用服务令牌。

服务令牌是以 Bearer 凭证发送的 LiteLLM 虚拟 API 密钥，需要设置 `permissions: {impersonate: true}`。请将每位操作者在数据平面的本地 `user_id` 与其控制平面 OIDC `sub` 或密码登录用户名对应起来，数据平面会应用该用户的本地权限。这种方式不要求数据平面启用 JWT 身份验证。使用控制平面主密钥发起的调用会使用服务令牌自身的身份。

<span id="requests-and-usage" />

## 机群

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `CONTROL_PLANE_FANOUT_CONCURRENCY` | `16` | 每个副本执行机群与用量查询时的最大并发数据平面调用数。 |
| `CONTROL_PLANE_USAGE_MAX_WINDOW_DAYS` | `366` | 用量查询窗口的最大天数。 |

## 管理请求

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `CONTROL_PLANE_DATAPLANE_TIMEOUT_SECONDS` | `10` | 数据平面请求与令牌交换的超时时间（秒）。 |
| `CONTROL_PLANE_DATAPLANE_RETRY_ATTEMPTS` | `3` | 可重试数据平面读取的最大尝试次数。 |

## 审计日志

审计事件涵盖密码登录尝试、身份验证与作用域失败、管理代理调用，以及经过身份验证的运行时配置写入尝试。运行时写入会在 `control-plane` 下记录事件，包括允许、拒绝和失败的尝试。机群与用量查询的成功记录需要启用[追踪](https://docs.litellm.ai/docs/proxy/global_control_plane/configuration#tracing)。

### 投递

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `CONTROL_PLANE_AUDIT_SINKS` | `["log"]` | 已启用目的端的 JSON 数组。接受 `log`、`otlp`、`s3`、`splunk_hec` 和 `sentinel`。 |
| `CONTROL_PLANE_AUDIT_CAPACITY` | `10000` | 每个近期事件缓冲区的容量。 |
| `CONTROL_PLANE_AUDIT_QUEUE_SIZE` | `10000` | 每个目的端的队列容量，最小 `2`。 |
| `CONTROL_PLANE_AUDIT_BATCH_SIZE` | `100` | 单次投递批次的最大记录数。 |
| `CONTROL_PLANE_AUDIT_DRAIN_SECONDS` | `5` | 关闭时的队列排空时间（秒）。 |
| `CONTROL_PLANE_AUDIT_STRICT` | `false` | 当审计容量不可用时，拒绝管理代理和运行时配置写入。 |

S3、Splunk 和 Sentinel 的 URL 设置要求 HTTPS。只有 S3 兼容和 Splunk 目的端可以选择不安全的 HTTP。OTLP 传输遵循下方的导出器设置。如果启用的目的端缺少必需设置，LiteLLM 会拒绝启动。

投递队列和近期记录都是每个进程本地的。队列满时默认丢弃最旧的记录。严格模式下，当任一目的端没有容量或已永久拒绝记录时，会在管理代理或运行时配置写入之前返回 HTTP `503`。运行时写入会先预留审计容量，再检查写入作用域和数据平面绑定。重启可能丢失排队中的记录。要将记录跨副本、跨重启保留，请导出到共享目的端。

投递工作线程会重试瞬时失败。永久性拒绝计为丢失记录，并释放该批次，不会阻塞后续投递。对 OTLP/HTTP，除 `408` 和 `429` 之外的客户端错误都是永久性的。对 OTLP/gRPC，可重试的错误码为 `CANCELLED`、`DEADLINE_EXCEEDED`、`RESOURCE_EXHAUSTED`、`ABORTED`、`OUT_OF_RANGE`、`UNAVAILABLE` 和 `DATA_LOSS`；其他非 OK 状态码（如 `INVALID_ARGUMENT`）都是永久性的。收集器的部分拒绝同样计入。

### Amazon S3

为控制平面的 IAM 角色授予审计前缀上的 `s3:PutObject` 权限。对象保留还需要 `s3:PutObjectRetention`、存储桶版本控制以及 [S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)。

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `CONTROL_PLANE_AUDIT_S3_BUCKET` | 未设置 | 必填，目标存储桶。 |
| `CONTROL_PLANE_AUDIT_S3_PREFIX` | `control-plane-audit` | 对象键前缀。 |
| `CONTROL_PLANE_AUDIT_S3_REGION` | AWS 区域配置 | 存储桶所在区域。 |
| `CONTROL_PLANE_AUDIT_S3_ENDPOINT_URL` | AWS S3 端点 | 用于 S3 兼容服务的覆盖值。 |
| `CONTROL_PLANE_AUDIT_S3_OBJECT_LOCK_MODE` | 未设置 | `COMPLIANCE` 或 `GOVERNANCE` 保留模式。 |
| `CONTROL_PLANE_AUDIT_S3_RETENTION_DAYS` | `365` | 设置了锁定模式时的保留期（天）。 |
| `CONTROL_PLANE_AUDIT_S3_TIMEOUT_SECONDS` | `30` | 对象上传超时（秒）。 |
| `CONTROL_PLANE_AUDIT_S3_ALLOW_INSECURE_HTTP` | `false` | 允许集群内目的端使用 HTTP。 |

S3 上传使用 SigV4 和条件写入。已存在对象的响应（`412`）视为已投递。重定向和大多数客户端错误属于永久性拒绝；`408`、`429`、服务器错误和传输失败仍可重试。可重试的 S3 错误码还包括 `RequestTimeout`、`RequestTimeoutException`、`SlowDown`、`ConditionalRequestConflict`、`OperationAborted`、`ExpiredToken`、`ExpiredTokenException`、`RequestExpired` 和 `TokenRefreshRequired`。重试的上传会重新签名，因此刷新后的凭证可以投递待处理的记录。

### Splunk HEC

使用 HEC 的基础 URL，LiteLLM 会追加 `/services/collector/event`。[HEC 令牌](https://help.splunk.com/en/splunk-enterprise/get-data-in/collect-http-event-data/http-event-collector-rest-api-endpoints)必须允许写入审计索引。

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `CONTROL_PLANE_AUDIT_SPLUNK_URL`, `CONTROL_PLANE_AUDIT_SPLUNK_TOKEN` | 未设置 | 必填，HEC 基础 URL 和令牌。 |
| `CONTROL_PLANE_AUDIT_SPLUNK_INDEX` | 令牌默认值 | 目标索引。 |
| `CONTROL_PLANE_AUDIT_SPLUNK_SOURCE` | `litellm-control-plane` | HEC 的 source。 |
| `CONTROL_PLANE_AUDIT_SPLUNK_TIMEOUT_SECONDS` | `30` | HEC 请求超时（秒）。 |
| `CONTROL_PLANE_AUDIT_SPLUNK_ALLOW_INSECURE_HTTP` | `false` | 允许集群内目的端使用 HTTP。 |

### Microsoft Sentinel

创建 Log Analytics 自定义表和数据收集规则（DCR），并授予 Entra 应用在 DCR 上的 **Monitoring Metrics Publisher** 权限。使用其不可变 ID 和输入流名称。具体步骤参见 [Azure Monitor 设置指南](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/tutorial-logs-ingestion-portal/)。

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `CONTROL_PLANE_AUDIT_SENTINEL_ENDPOINT` | 未设置 | 必填，Logs Ingestion 基础端点。 |
| `CONTROL_PLANE_AUDIT_SENTINEL_DCR_IMMUTABLE_ID` | 未设置 | 必填，DCR 不可变 ID。 |
| `CONTROL_PLANE_AUDIT_SENTINEL_STREAM_NAME` | `Custom-LiteLLMControlPlaneAudit_CL` | DCR 输入流。 |
| `CONTROL_PLANE_AUDIT_SENTINEL_TENANT_ID`, `CONTROL_PLANE_AUDIT_SENTINEL_CLIENT_ID`, `CONTROL_PLANE_AUDIT_SENTINEL_CLIENT_SECRET` | 未设置 | 必填，Entra 应用凭证。 |
| `CONTROL_PLANE_AUDIT_SENTINEL_AUTHORITY_HOST` | `https://login.microsoftonline.com` | Entra 令牌颁发机构。 |
| `CONTROL_PLANE_AUDIT_SENTINEL_TOKEN_SCOPE` | 由颁发机构推导 | Azure Monitor 作用域。公有云 Azure 使用 `https://monitor.azure.com/.default`。 |
| `CONTROL_PLANE_AUDIT_SENTINEL_TIMEOUT_SECONDS` | `30` | 令牌与接入请求的超时（秒）。 |

DCR 输入流和目标表使用以下结构，并将 DCR 转换设置为 `source`。

| 类型 | 列 |
| --- | --- |
| `datetime` | `TimeGenerated` |
| `int` | `ClassUid`, `ActivityId`, `StatusId`, `SeverityId`, `ResponseCode` |
| `long` | `Sequence` |
| `string` | `ClassName`, `ActivityName`, `ActorUid`, `ActorEmail`, `DataplaneId`, `HttpMethod`, `UrlPath`, `Decision`, `Detail`, `TraceId`, `Hash`, `PrevHash`, `Ocsf` |
| `boolean` | `Truncated` |

## 追踪

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `CONTROL_PLANE_OTEL_ENABLED` | 自动 | 启用追踪。设置了 OTLP 基础端点或追踪端点时自动启用。 |
| `CONTROL_PLANE_OTEL_SERVICE_NAME` | `litellm-control-plane` | OpenTelemetry 服务名称。 |
| `CONTROL_PLANE_OTEL_IDENTITY_ATTRIBUTES` | `true` | 在追踪属性中包含调用者 ID 与角色。 |

以下 OTLP 设置用于配置审计日志与追踪的导出器。

| 环境变量 | 默认值 | 用途 |
| --- | --- | --- |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | `console` | 导出器协议。OTLP/HTTP 设为 `http/protobuf`，OTLP/gRPC 设为 `grpc`。设置了端点时默认使用 OTLP/HTTP。 |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | 未设置 | 收集器基础端点。 |
| `OTEL_EXPORTER_OTLP_LOGS_ENDPOINT` | 未设置 | 完整日志端点，例如 `https://otel.internal.example.com/v1/logs`。需要 `otlp` 审计目的端。 |
| `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` | 未设置 | 完整追踪端点，例如 `https://otel.internal.example.com/v1/traces`。 |
| `OTEL_EXPORTER_OTLP_HEADERS` | 未设置 | 逗号分隔的 `key=value` 请求头，用于收集器身份验证。 |
