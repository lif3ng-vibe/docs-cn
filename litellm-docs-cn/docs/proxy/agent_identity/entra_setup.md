---
title: Microsoft Entra 设置
sidebar_label: Microsoft Entra 设置
description: 逐步点击指南，将 Microsoft Entra 智能体接入 LiteLLM，支持自主与委派两种工作流。
---

# Microsoft Entra 设置

<SinceVersion v="1.105.0" />

本指南带你一步步把 Microsoft Entra AI 智能体接入 LiteLLM（随 v1.105.0 发布，v1.108.28 LTS 亦可用）。你将配置 Microsoft Entra 使其签发 v2 访问令牌、把 LiteLLM 连接到你的租户、注册智能体、获取 Entra 令牌，并确认返回 `200` 且花费日志（Spend Log）正确归因。

## 开始之前

请确认你已具备：

- 运行中的 LiteLLM 企业版，后端为 PostgreSQL（下文示例中为 `http://localhost:4000`）。
- 你的 LiteLLM 主密钥（`<LITELLM_MASTER_KEY>`）。
- **Microsoft Entra 管理中心**（`entra.microsoft.com`）的访问权限，且能注册应用、编辑应用清单和授予管理员同意。
- 在 LiteLLM 中至少配置了一个模型（下文示例中为 `my-allowed-model`）。
- 对于**委派**智能体：LiteLLM 上已为同一租户配置好可用的 Microsoft SSO（参见 [Admin UI SSO（Microsoft）](../admin_ui_sso.md)）。

## 步骤 1：在 Microsoft Entra 中创建你的应用

### 1a. 复制你的租户 ID

1. 登录 **Microsoft Entra 管理中心**。
2. 打开 **Identity > Overview**（标识 > 概述）。
3. 复制你的 **Tenant ID**（租户 ID，形如 `11111111-2222-3333-4444-555555555555` 的 UUID）。

### 1b. 为 LiteLLM 注册一个 API 应用

这个应用代表你的 LiteLLM 网关，并定义智能体请求的受众（audience）、访问令牌版本和权限。

1. 打开 **Identity > Applications > App registrations > New registration**（标识 > 应用程序 > 应用注册 > 新注册）。
2. 命名为 `litellm-gateway`，点击 **Register**（注册）。
3. 在 **Overview**（概述）页复制 **Application (client) ID**（`<LITELLM_API_APP_ID>`）。Entra 会把这个 GUID 作为 `audience` 写入 v2 访问令牌。
4. 打开 **Manifest**（Microsoft Graph 应用清单），把 `api.requestedAccessTokenVersion` 设为 `2`，然后点击 **Save**（保存）。只调用 `/v2.0/token` 端点并不能让新建的 API 应用从 v1 切换到 v2 访问令牌。
5. 打开 **Expose an API**（公开 API），点击 **Application ID URI** 旁的 **Add**，并接受默认值（`api://<LITELLM_API_APP_ID>`）。智能体在请求 scope 时会用到这个 URI（`api://<LITELLM_API_APP_ID>/.default` 或 `api://<LITELLM_API_APP_ID>/user_impersonation`）。
6. 添加你的智能体模式所需的权限：
   - **委派智能体：** 在 **Expose an API** 上点击 **Add a scope**，把 **Scope name** 设为 `user_impersonation`，选择 **Admins and users**，然后点击 **Add scope**。
   - **自主智能体：** 打开 **App roles > Create app role**，把 **Allowed member types** 设为 **Applications**，把 **Value** 设为 `Agent.Invoke`，然后点击 **Apply**。

### 1c. 为你的智能体注册一个应用

1. 打开 **App registrations > New registration**，为它命名（例如 `entra-batch-agent` 或 `entra-copilot`），点击 **Register**。
2. 复制 **Application (client) ID**。这就是你智能体的 `client_id`。
3. 打开 **API permissions > Add a permission > My APIs > litellm-gateway**：
   - **自主：** 选择 **Application permissions**（应用程序权限），勾选 `Agent.Invoke`，点击 **Add permissions**。
   - **委派：** 选择 **Delegated permissions**（委派权限），勾选 `user_impersonation`，点击 **Add permissions**。
4. 点击 **Grant admin consent for \<your tenant\>**（为租户授予管理员同意）并确认。
5. 打开 **Certificates & secrets > New client secret**，复制密钥值，供智能体请求令牌使用。
6. **仅委派智能体：** 打开 **Authentication > Add a platform**，添加你的聊天应用在 OAuth 2.0 授权码流程中使用的重定向 URI。

### 1d. 复制企业应用程序的对象 ID（仅自主智能体）

如果你的智能体只是委派模式，可跳过本步骤。

1. 打开 **Identity > Applications > Enterprise applications**（标识 > 应用程序 > 企业应用程序）。
2. 搜索你的智能体应用（`entra-batch-agent`）并打开它。
3. 在 **Overview** 页复制 **Object ID**（对象 ID）。这就是你的 `service_principal_id`。

:::caution 不要使用应用注册的对象 ID
Entra 在 **App registrations** 下显示一个对象 ID，在 **Enterprise applications** 下显示另一个对象 ID。`service_principal_id` 始终复制 **Enterprise applications > Overview > Object ID**。Entra 会把这个企业应用程序的对象 ID 放进访问令牌的 `oid` 声明。
:::

## 步骤 2：将 LiteLLM 连接到你的 Entra 租户

打开你的 LiteLLM `config.yaml`。启用 JWT 认证，并使用步骤 1b 中的租户 ID 和 API 应用的 **Application (client) ID**（`<LITELLM_API_APP_ID>`）添加 Entra v2.0 签发者（issuer）：

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    issuers:
      - issuer: "https://login.microsoftonline.com/<TENANT_ID>/v2.0"
        jwks_url: "https://login.microsoftonline.com/<TENANT_ID>/discovery/v2.0/keys"
        audience: "<LITELLM_API_APP_ID>"
```

:::caution 把 `litellm_jwtauth` 嵌套在 `general_settings` 之下
如果把 `litellm_jwtauth` 放在 `config.yaml` 的顶层，LiteLLM 会忽略它，并且 `/v1/agents/identity/providers` 会返回 `[]`。
:::

如果你打算使用**委派**智能体，请在 LiteLLM 上为同一租户配置 Microsoft SSO（参见 [Admin UI SSO（Microsoft）](../admin_ui_sso.md)）。在你的 **SSO 应用注册**（与智能体应用分开）上，把 `<PROXY_BASE_URL>/sso/callback` 注册为重定向 URI，并在 LiteLLM 上设置以下三个环境变量：

```bash
export MICROSOFT_TENANT="<TENANT_ID>"
export MICROSOFT_CLIENT_ID="<SSO_APP_CLIENT_ID>"
export MICROSOFT_CLIENT_SECRET="<SSO_APP_CLIENT_SECRET>"
```

`MICROSOFT_CLIENT_SECRET` 是你 LiteLLM SSO 应用注册的密钥，而不是步骤 1c 中智能体应用的客户端密钥。不设置 `MICROSOFT_CLIENT_SECRET` 时智能体注册仍会成功，但交互式 Microsoft SSO 登录会以 HTTP 500 失败。

### 验证步骤 2

重启 LiteLLM，然后向 LiteLLM 查询当前生效的智能体签发者：

```bash
curl -s "http://localhost:4000/v1/agents/identity/providers" \
  -H "Authorization: Bearer <LITELLM_MASTER_KEY>"
```

预期输出（列表包含所有已配置的智能体签发者；确认你的 Entra 签发者出现在其中）：

```json
["https://login.microsoftonline.com/<TENANT_ID>/v2.0"]
```

如果列表里缺少你的签发者，请检查 `litellm_jwtauth` 是否缩进在 `general_settings` 之下、`enable_jwt_auth: true` 和 `audience` 是否已设置，然后重启 LiteLLM。

## 步骤 3：在 LiteLLM 中注册你的智能体

所有 Entra ID（`tenant_id`、`client_id`、`service_principal_id`）都必须是 UUID。自主智能体选择**选项 A**，委派智能体选择**选项 B**。

### 选项 A：自主智能体（无人类参与）

```bash
curl -X POST "http://localhost:4000/v1/agents" \
  -H "Authorization: Bearer <LITELLM_MASTER_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "agent_name": "entra-batch-agent",
    "execution_mode": "autonomous",
    "enabled": true,
    "identity": {
      "provider": "microsoft_entra",
      "tenant_id": "<TENANT_ID>",
      "client_id": "<AGENT_CLIENT_ID>",
      "service_principal_id": "<ENTERPRISE_APP_OBJECT_ID>",
      "required_roles": ["Agent.Invoke"]
    },
    "object_permission": {
      "models": ["my-allowed-model"]
    }
  }'
```

若还要授予 MCP 工具，请在 `object_permission` 里加上 `"mcp_access_groups": ["<GROUP_NAME>"]`。从响应中复制 `agent_id`。

### 选项 B：委派智能体（代表员工行事）

默认情况下 `required_scopes` 为 `["user_impersonation"]`。如果你希望 LiteLLM 接受为你的 LiteLLM API 应用授予的任意非空 scope，请传入 `"required_scopes": []`。

```bash
curl -X POST "http://localhost:4000/v1/agents" \
  -H "Authorization: Bearer <LITELLM_MASTER_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "agent_name": "entra-copilot",
    "execution_mode": "delegated",
    "enabled": true,
    "identity": {
      "provider": "microsoft_entra",
      "tenant_id": "<TENANT_ID>",
      "client_id": "<AGENT_CLIENT_ID>",
      "required_scopes": ["user_impersonation"]
    },
    "object_permission": {
      "models": ["my-allowed-model"]
    }
  }'
```

如果你设置 `execution_mode: "both"`，那么还要包含 `service_principal_id`。

从响应中复制 `agent_id`。

## 步骤 4：通过 Microsoft SSO 登录并授予调用方访问权限（仅委派）

如果你创建的是自主智能体，可跳过本步骤。

委派 Entra 调用在首次成功之前需要满足两个条件：

1. **一次性的 Microsoft SSO 登录：** 每位员工必须至少通过 Microsoft SSO 登录一次 LiteLLM UI。这次交互式登录会把他们的 Entra `oid` 与其 LiteLLM 用户账户关联起来。在完成首次登录之前，委派调用会失败并报 `The delegated user must first sign in through trusted Microsoft SSO`。
2. **调用方授权：** 把 `agent_id` 直接授予该员工，或授予其所属的团队。若通过团队授予，请先获取该团队并检查 `team_info.object_permission.agents`。如果它是 `null` 或为空，就只传 `["<NEW_AGENT_ID>"]`；否则要把已有 ID 一并传入，以免覆盖：

```bash
curl -s "http://localhost:4000/team/info?team_id=<TEAM_ID>" \
  -H "Authorization: Bearer <LITELLM_MASTER_KEY>"
```

```bash
curl -X POST "http://localhost:4000/team/update" \
  -H "Authorization: Bearer <LITELLM_MASTER_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "team_id": "<TEAM_ID>",
    "object_permission": {
      "agents": ["<NEW_AGENT_ID>"]
    }
  }'
```

## 步骤 5：获取 Entra 令牌并发送测试请求

### 获取令牌

- **自主智能体：** 使用智能体的 Client ID、Client secret 和 Application ID URI scope（`api://<LITELLM_API_APP_ID>/.default`）请求一个 Entra v2.0 访问令牌：

```bash
curl -s -X POST "https://login.microsoftonline.com/<TENANT_ID>/oauth2/v2.0/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=<AGENT_CLIENT_ID>" \
  -d "client_secret=<AGENT_CLIENT_SECRET>" \
  -d "scope=api://<LITELLM_API_APP_ID>/.default" \
  -d "grant_type=client_credentials"
```

从响应中复制 `access_token` 的值。

- **委派智能体：** 让员工通过 Entra 授权码流程登录你的应用并请求 `api://<LITELLM_API_APP_ID>/user_impersonation`，然后复制返回的访问令牌。

### 使用 Entra 令牌调用 LiteLLM

```bash
curl -X POST "http://localhost:4000/v1/chat/completions" \
  -H "Authorization: Bearer <ENTRA_ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "my-allowed-model",
    "messages": [{"role": "user", "content": "Say hello."}]
  }'
```

确认响应返回 HTTP `200`，且 `choices` 数组非空。

### 验证步骤 5

在 LiteLLM 中查看该智能体的状态：

```bash
curl -s "http://localhost:4000/v1/agents/<AGENT_ID>/identity" \
  -H "Authorization: Bearer <LITELLM_MASTER_KEY>"
```

确认 `identity.active` 为 `true`，且 `last_authenticated_at` 与你测试调用的时间一致。在该请求对应的 LiteLLM Spend Logs 中，确认 `metadata.actor_agent_id`（始终会设置）和 `metadata.verified_human_user_id`（委派调用才会设置）。

## 后续步骤

- 在[子智能体与 MCP](./subagents_and_mcp.md)中将智能体接入 MCP 服务器。
- 在[最佳实践与故障排查](./best_practices.md)中了解生产环境安全设置与 Entra 错误修复方法。
