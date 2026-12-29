---
title: 最佳实践与故障排查
sidebar_label: 最佳实践与故障排查
description: 生产环境安全实践、阻止受管智能体发起新调用、已退役身份保护，以及 Okta 与 Microsoft Entra Agent Identity 错误的确切修复方法。
---

# 最佳实践与故障排查

Microsoft Entra <SinceVersion v="1.105.0" /> · Okta <SinceVersion v="1.114.0" />

本指南涵盖生产环境安全设置、如何阻止来自受管智能体的调用、常见配置陷阱，以及 Okta 与 Microsoft Entra Agent Identity 相关错误的确切修复方法。

## 生产环境清单

在生产环境运行智能体身份（Agent Identity）之前，请遵循以下五项实践：

1. **为每个智能体创建一个 IdP 应用。**为每个智能体角色单独创建 Okta 应用或 Microsoft Entra 应用注册。共享的 client ID 会把审计轨迹混在一起，并迫使互不相关的智能体共用同一套权限。
2. **锁定 `execution_mode`。**后台工作进程设为 `autonomous`，面向用户的助手设为 `delegated`。只有当一个智能体确实同时以两种方式运行时才使用 `both`。
3. **保持受众校验开启，并要求显式的 scope 或角色。**受众（audience）校验会拒绝为其他 API 签发的令牌。`required_scopes`（Okta 与委派 Entra）和 `required_roles`（自主 Entra）可进一步限制智能体令牌在 LiteLLM 上必须携带哪些权限。
4. **保持 `object_permission` 最小化。**只给每个智能体其工作流所需的模型和 MCP 工具。委派调用绝不会用员工的管理员权限来扩大智能体的允许列表。
5. **在 `/team/update` 时保留已有列表。**调用 `POST /team/update` 之前，先获取该团队当前的 `team_info.object_permission`，以免覆盖已有的 `agents` 或 `mcp_access_groups`。

## 阻止受管智能体发起新调用

LiteLLM 使用缓存的 JWKS 密钥在本地校验 JWT 签名。如果只是在 Okta 或 Microsoft Entra 中停用了应用，已在流转中的令牌在过期前仍然有效。

若要立即阻止该受管智能体的后续调用，请在 LiteLLM 中将其禁用：

```bash
curl -X PATCH "http://localhost:4000/v1/agents/<AGENT_ID>" \
  -H "Authorization: Bearer <LITELLM_MASTER_KEY>" \
  -H "Content-Type: application/json" \
  -d '{"enabled": false}'
```

其中：

- `<AGENT_ID>` 是注册智能体时返回的智能体 ID。
- `<LITELLM_MASTER_KEY>` 是你的 LiteLLM 代理主密钥。

### 禁用与解绑

选择**禁用**可以临时暂停一个智能体，选择**解绑**则永久移除其身份绑定：

- **禁用（`{"enabled": false}`）：**从下一次调用起，LiteLLM 会拒绝以该受管智能体身份认证的后续请求。这覆盖直接的 Okta 令牌、Entra 令牌以及盖戳（stamped）ID-JAG 令牌。绑定会保持当前 `revision`，因此之后再设置 `{"enabled": true}`，可以让未过期的盖戳 ID-JAG 令牌重新生效。
- **解绑（`{"identity": null}`）：**LiteLLM 会把绑定标记为不活跃、轮换其 `revision` 并禁用该智能体。解绑期间，盖戳 ID-JAG 令牌会失败并报 `Agent execution is disabled`。当你绑定新身份并重新启用智能体后，旧的盖戳令牌会失败并报 `Agent binding changed; redeem a new assertion`。重新绑定并启用之后，请在 `POST /token` 兑换一份新的断言（assertion）。
- **已退役身份保护（`retired_identities`）：**一旦某个 `client_id` 或 Okta `workload_principal_id` 被绑定到某个智能体，LiteLLM 会把它记录到该组织或租户的 `retired_identities` 中。把同一 ID 绑定到另一个智能体会返回 `409 Conflict`，从而防止旧令牌或旧日志跨智能体混用。

禁用和解绑都不会撤销已进入 LiteLLM 的请求，也不会在其他服务上吊销原始的 IdP 令牌。

## 常见陷阱

### Okta：来自 `https://<org>.okta.com` 的直接令牌无法绑定到智能体

LiteLLM 只会从自定义授权服务器（`https://<org>.okta.com/oauth2/<server-id>`）解析直接的 Okta 访问令牌。组织授权服务器（`https://<org>.okta.com`）只用于在 `POST /token` 上进行[入站 ID-JAG](./subagents_and_mcp.md#%E9%80%9A%E8%BF%87%E5%85%A5%E7%AB%99-okta-cross-app-accessid-jag%E8%B0%83%E7%94%A8-litellm%E4%BB%85-okta)。

### Entra：除非清单版本设为 2，否则新 API 应用会签发 v1 令牌

新建的 Microsoft Entra API 应用默认签发 v1 访问令牌，即使你调用的是 `/v2.0/token` 端点。打开该 API 应用的 **Manifest**（清单），把 `api.requestedAccessTokenVersion` 设为 `2`，并把 `config.yaml` 中的 `audience` 设为该 API 应用的 **Application (client) ID**（GUID），而不是 `api://<LITELLM_API_APP_ID>`。

### Entra：自主模式会拒绝应用注册的对象 ID

`service_principal_id` 必须是**企业应用程序（Enterprise Application）的对象 ID**，而不是应用注册的对象 ID。Entra 会把企业应用程序的对象 ID 放进访问令牌的 `oid` 声明中。

### Entra：在配置 Microsoft SSO 并且用户完成登录之前，委派调用会失败

LiteLLM 要求设置 `MICROSOFT_TENANT`、`MICROSOFT_CLIENT_ID`、`MICROSOFT_CLIENT_SECRET`，并在你的 SSO 应用上注册 `<PROXY_BASE_URL>/sso/callback`。此外，每位员工必须先完成一次交互式的 Microsoft SSO 登录，委派 Entra 智能体才能代表他们调用 LiteLLM。

### 两者通用：管理员用户通过委派智能体仍然收到 `403`

管理员自身的权限永远不会扩大委派智能体的允许列表。请逐项检查以下三点：

1. 该员工有权访问该智能体，途径可以是直接授权，也可以是其团队上的 `object_permission.agents`。
2. 智能体自身的 `object_permission` 包含所请求的模型或 MCP 工具。
3. 对于委派的 MCP 工具调用，该员工也必须有权访问该 MCP 服务器。

## 错误参考

使用下表排查 LiteLLM 返回的具体错误：

| 错误信息 | 状态码 | 提供商 | 修复方法 |
| --- | --- | --- | --- |
| `Add this issuer to litellm_jwtauth.issuers with an audience and agent_identity_provider: okta first` | `400` | Okta | 在 `general_settings.litellm_jwtauth.issuers` 下添加 `agent_identity_provider: okta`、`okta_org` 和 `audience`，然后重启 LiteLLM。 |
| `Configure trusted JWT issuer and audience validation for this Entra tenant first` | `400` | Entra | 在 `general_settings.litellm_jwtauth.issuers` 下添加 `https://login.microsoftonline.com/<TENANT_ID>/v2.0` 并附带 `audience: "<LITELLM_API_APP_ID>"`，然后重启 LiteLLM。 |
| `Autonomous mode requires the Enterprise application service-principal object ID` | `400` | Entra | 将 `identity.service_principal_id` 设置为企业应用程序对象 ID 的 UUID。 |
| `Delegated agents require Microsoft SSO for the same trusted tenant` | `400` | Entra | 在 LiteLLM 上设置 `MICROSOFT_TENANT`（与 `tenant_id` 一致）、`MICROSOFT_CLIENT_ID` 和 `MICROSOFT_CLIENT_SECRET`，并注册 `<PROXY_BASE_URL>/sso/callback`。 |
| `Bind an identity before enabling this managed agent` | `400` | Both | 重新启用先前已解绑的智能体时，提供一个有效的 `identity` 对象。 |
| `Okta application was already registered to another agent` / `Entra application was already registered to another agent` | `409` | Both | 该 `client_id` 或 `workload_principal_id` 已被另一个智能体占用（处于活跃状态或已在 `retired_identities` 中）。请创建新的 IdP 应用。 |
| `Agent is disabled or no longer bound to an identity` | `403` | Both | 设置 `enabled: true`，或为该智能体重新绑定一个有效身份。 |
| `Agent execution is disabled` | `403` | Okta | 盖戳 ID-JAG 令牌调用了一个已禁用或已解绑的智能体。设置 `enabled: true`（或重新绑定并启用，然后兑换一份新断言）。 |
| `Agent is not enabled for this execution mode` | `403` | Okta | 自主令牌调用了仅支持 `delegated` 的智能体，或者委派/`act` 令牌调用了仅支持 `autonomous` 的智能体。 |
| `Delegated token contradicts the configured agent identity or mode` / `Application token contradicts the configured agent identity or mode` | `403` | Entra | 检查 `execution_mode`、`service_principal_id` 与令牌 `oid` 是否一致，以及令牌携带的是 `scp`（委派）还是 `roles`（自主）。 |
| `Token lacks the required scopes` / `Token lacks the required delegated scopes` / `Token lacks the required application roles` | `403` | Both | 在 Okta 或 Entra 中补授缺失的 scope 或应用角色，或更新绑定上的 `required_scopes` / `required_roles`。 |
| `Token actor does not match its client` | `403` | Okta | 在 `act` 令牌上，`cid` 与绑定到最外层 `act.sub` 的智能体不匹配。 |
| `The delegated person has no LiteLLM user` / `The delegated person has been deactivated` | `403` | Okta | 创建或重新激活与 `user_id_jwt_field` 或 `user_email_jwt_field` 匹配的 LiteLLM 用户。 |
| `The delegated user must first sign in through trusted Microsoft SSO` | `403` | Entra | 让该员工通过 Microsoft SSO 登录一次 LiteLLM。 |
| `Native agent-user authentication is not supported by this binding` | `403` | Entra | 令牌携带了包含 `13` 的 `xms_sub_fct`。请使用标准的委派用户令牌或自主应用令牌。 |
| `Agent binding changed; redeem a new assertion` | `403` | Okta | 智能体解绑后又重新绑定，盖戳 ID-JAG 令牌在此之后被使用。请在 `POST /token` 兑换一份新的 ID-JAG 断言。 |
| `Agent authorization is temporarily unavailable` | `503` | Both | 数据库或缓存查询失败。在存储恢复之前，LiteLLM 会按失败关闭（fail closed）处理。 |
