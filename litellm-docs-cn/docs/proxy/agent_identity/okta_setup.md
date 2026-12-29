---
title: Okta 设置
sidebar_label: Okta 设置
description: 逐步点击指南，将 Okta 智能体接入 LiteLLM，支持自主与委派两种工作流。
---

# Okta 设置

<SinceVersion v="1.114.0" />

按照本指南将一个 Okta 应用接入 LiteLLM 智能体，并验证一次模型请求。如果你管理 Okta，请完成步骤 1，然后把签发者 URI、受众（audience）和 client ID 交给管理 LiteLLM 的人。如果你管理 LiteLLM，请在步骤 2–5 中使用这些值。任何 client secret 都请通过你的密钥管理器传递，不要与配置值放在一起。

LiteLLM 不会从 Okta 导入或同步智能体。在步骤 3 中，请注册一个新智能体，或[把应用绑定到已有智能体](https://docs.litellm.ai/docs/proxy/agent_identity/okta_setup#bind-an-okta-app-to-an-existing-agent)。本指南覆盖直接的 Okta 访问令牌；令牌交换请参见 [Okta Cross App Access](./subagents_and_mcp.md#%E9%80%9A%E8%BF%87%E5%85%A5%E7%AB%99-okta-cross-app-accessid-jag%E8%B0%83%E7%94%A8-litellm%E4%BB%85-okta)。

{/* TODO: Add a Loom walkthrough of the Okta console and LiteLLM setup. */}

## 开始之前

请确认你已具备：

- 支持 Okta Agent Identity 的 LiteLLM 企业版网关，且后端为 PostgreSQL。受支持的版本请参见 [Agent Identity](./overview.md)。
- **Okta 管理控制台**的访问权限，且能创建应用和编辑自定义授权服务器。
- `curl`、你的网关 URL 和 LiteLLM 主密钥。在 shell 中通过你的密钥管理器设置 `LITELLM_MASTER_KEY`。如有需要，把命令中的 `http://localhost:4000` 替换为你的网关 URL。
- 在 LiteLLM 中配置好的模型。请把每个示例中的 `my-allowed-model` 替换为它的模型别名。

选择一条路径并在整个指南中保持一致：

| 如果智能体运行在…… | 选择此模式 | 在 Okta 中配置 | 注册后继续 |
| --- | --- | --- | --- |
| 后台，没有登录的员工 | `autonomous` | 带 Client Credentials 的 API Services 应用 | 直接跳到[步骤 5](https://docs.litellm.ai/docs/proxy/agent_identity/okta_setup#step-5-get-an-okta-token-and-send-a-test-request)。 |
| 代表一位已登录员工 | `delegated` | 带 Authorization Code 的 OpenID Connect 应用 | 先完成[步骤 4](https://docs.litellm.ai/docs/proxy/agent_identity/okta_setup#step-4-provision-the-employee-and-grant-caller-access-delegated-only)，再做步骤 5。 |

## 步骤 1：在 Okta 中设置授权服务器和应用

### 1a. 复制你的授权服务器信息

1. 登录 **Okta 管理控制台**。
2. 打开 **Security > API > Authorization Servers**。
3. 点击你的自定义授权服务器（例如 **default**）。
4. 从 **Settings** 标签页复制两个值：
   - **Issuer URI**（例如 `https://acme.okta.com/oauth2/default`）
   - **Audience**（例如 `api://litellm-gateway`）

:::tip 直接令牌需要自定义授权服务器
直接的 Okta 访问令牌要求自定义授权服务器 URL 带 `/oauth2/<server-id>`（例如 `https://acme.okta.com/oauth2/default`）。不带 `/oauth2/<server-id>` 的组织 URL（即 `https://acme.okta.com`）只能用于[入站 Okta Cross App Access（ID-JAG）](./subagents_and_mcp.md#%E9%80%9A%E8%BF%87%E5%85%A5%E7%AB%99-okta-cross-app-accessid-jag%E8%B0%83%E7%94%A8-litellm%E4%BB%85-okta)。LiteLLM 会拒绝在组织 URL 上以 `autonomous` 模式创建 Okta 智能体，或把智能体切换到这种配置，返回 400 <SinceVersion v="1.117.0" />。你需要改用自定义授权服务器的 issuer，或把 `execution_mode` 设为 `delegated` 或 `both`。
:::

### 1b. 为 LiteLLM 添加一个 scope

1. 在同一个授权服务器里，打开 **Scopes** 标签页。
2. 点击 **Add Scope**。
3. 把 **Name** 设为 `litellm.invoke`，然后点击 **Create**。
4. 在 **Access Policies** 标签页，打开适用于你应用的那条规则。确认该规则允许你选择的授权类型，并在 **Scopes requested** 中包含 `litellm.invoke`。设为 **Any scopes** 的规则同样允许 `litellm.invoke`。

### 1c. 为你的智能体创建一个 Okta 应用

打开 **Applications > Applications > Create App Integration**：

- **自主：** 选择 **API Services**，为应用命名，选择 **Save**。复制 **Client ID**，并把 **Client secret** 存入你的密钥管理器。
- **委派：** 选择 **OIDC - OpenID Connect**，并按你的应用情况选择 **Web Application** 或 **Native Application**。启用 **Authorization Code**，填写你应用的 **Sign-in redirect URI**，并分配允许登录的员工或组。选择 **Save** 并复制 **Client ID**。

## 步骤 2：将 LiteLLM 连接到你的 Okta 服务器

在 `config.yaml` 中，启用 JSON Web Token（JWT）认证，并把 Okta 签发者加入已有的 `issuers` 列表。保留已配置的其他签发者：

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    issuers:
      - issuer: "https://acme.okta.com/oauth2/default"
        jwks_url: "https://acme.okta.com/oauth2/default/v1/keys"
        audience: "api://litellm-gateway"
        agent_identity_provider: okta
        okta_org: "acme.okta.com"
        user_id_jwt_field: "sub"
```

其中：

- `issuer`：步骤 1a 中的 **Issuer URI**。
- `jwks_url`：你的 Issuer URI 末尾加 `/v1/keys`。LiteLLM 用这个 URL 校验 Okta 令牌签名。
- `audience`：步骤 1a 中的 **Audience**。不要关闭受众校验；如果在 Okta 智能体签发者上关闭它，LiteLLM 会拒绝启动。
- `agent_identity_provider: okta`：告诉 LiteLLM，来自这个服务器的 Okta 令牌可用于认证已注册的智能体。
- `okta_org`：你的 Okta 域名，不含空格或斜杠（例如 `acme.okta.com`）。
- `user_id_jwt_field`：用于委派调用，指定令牌中保存员工 LiteLLM `user_id` 的字段名，例如 `sub`。若要按邮箱匹配，请使用 `user_email_jwt_field` 并填入保存邮箱地址的字段名。

### 验证步骤 2

重启 LiteLLM，然后向 LiteLLM 查询当前生效的 Okta 签发者：

```bash
curl --fail-with-body "http://localhost:4000/v1/agents/identity/providers/okta" \
  --header "Authorization: Bearer $LITELLM_MASTER_KEY"
```

其中 `LITELLM_MASTER_KEY` 是你网关的主密钥。

预期得到一个包含你完整签发者 URI 的列表，例如：

```json
["https://acme.okta.com/oauth2/default"]
```

如果列表里缺少签发者，请检查 `litellm_jwtauth` 是否位于 `general_settings` 之下。确认 `enable_jwt_auth: true`、`audience`、`agent_identity_provider: okta` 和 `okta_org` 都已设置，然后重启 LiteLLM。

## 步骤 3：在 LiteLLM 中注册或更新你的智能体

新智能体请选择：后台智能体用**选项 A**，面向员工的助手用**选项 B**。如果该智能体在 LiteLLM 中已存在，请直接跳到[将 Okta 应用绑定到已有智能体](https://docs.litellm.ai/docs/proxy/agent_identity/okta_setup#bind-an-okta-app-to-an-existing-agent)。

### 选项 A：自主智能体（无人类参与）

```bash
curl --fail-with-body "http://localhost:4000/v1/agents" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "agent_name": "nightly-triage-agent",
    "execution_mode": "autonomous",
    "enabled": true,
    "identity": {
      "provider": "okta",
      "issuer": "https://acme.okta.com/oauth2/default",
      "client_id": "<OKTA_CLIENT_ID>",
      "required_scopes": ["litellm.invoke"]
    },
    "object_permission": {
      "models": ["my-allowed-model"]
    }
  }'
```

其中：

- `LITELLM_MASTER_KEY` 是你网关的主密钥。
- `https://acme.okta.com/oauth2/default` 是步骤 1a 的签发者 URI。
- `OKTA_CLIENT_ID` 是步骤 1c 中 API Services 应用的 client ID。
- `my-allowed-model` 是允许该智能体使用的 LiteLLM 模型别名。

预期响应中会有一个 `agent_id`。复制它并继续[发送请求前检查智能体](https://docs.litellm.ai/docs/proxy/agent_identity/okta_setup#check-the-agent-before-sending-a-request)。

### 选项 B：委派智能体（代表员工行事）

```bash
curl --fail-with-body "http://localhost:4000/v1/agents" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "agent_name": "eng-assistant",
    "execution_mode": "delegated",
    "enabled": true,
    "identity": {
      "provider": "okta",
      "issuer": "https://acme.okta.com/oauth2/default",
      "client_id": "<OKTA_CLIENT_ID>",
      "required_scopes": ["litellm.invoke"]
    },
    "object_permission": {
      "models": ["my-allowed-model"]
    }
  }'
```

其中：

- `LITELLM_MASTER_KEY` 是你网关的主密钥。
- `https://acme.okta.com/oauth2/default` 是步骤 1a 的签发者 URI。
- `OKTA_CLIENT_ID` 是步骤 1c 中 OpenID Connect 应用的 client ID。
- `my-allowed-model` 是允许该智能体使用的 LiteLLM 模型别名。员工本人也需要能访问这个别名。

预期响应中会有一个 `agent_id`。复制它并继续[发送请求前检查智能体](https://docs.litellm.ai/docs/proxy/agent_identity/okta_setup#check-the-agent-before-sending-a-request)。

### 将 Okta 应用绑定到已有智能体

保留智能体已有的 ID，用 `PATCH /v1/agents/{agent_id}` 挂上 Okta 应用。绑定应用不会改变智能体的启用状态。本示例为面向员工的助手使用委派模式；后台智能体请使用 `autonomous`。

```bash
curl --fail-with-body --request PATCH "http://localhost:4000/v1/agents/<AGENT_ID>" \
  --header "Authorization: Bearer $LITELLM_MASTER_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "execution_mode": "delegated",
    "identity": {
      "provider": "okta",
      "issuer": "<OKTA_ISSUER>",
      "client_id": "<OKTA_CLIENT_ID>",
      "required_scopes": ["litellm.invoke"]
    }
  }'
```

其中：

- `AGENT_ID` 是已有的 LiteLLM 智能体 ID。可从管理界面（Admin UI）中的智能体详情或 `GET /v1/agents` 复制。
- `LITELLM_MASTER_KEY` 是保存 LiteLLM 主密钥的环境变量。
- `OKTA_ISSUER` 是步骤 1a 的签发者 URI，例如 `https://acme.okta.com/oauth2/default`。
- `OKTA_CLIENT_ID` 是步骤 1c 中 Okta 应用的 Client ID。

在 **Identity Provider** 下提供 **Okta** 选项的管理界面版本中，打开 **Agentic > Agents** 并选择你的智能体，再打开 **Settings > Edit Settings**。在 **Agent Identity** 下选择 **Okta**，选定受信任的签发者，填入 client ID 和所需 scope。把执行模式设置成与 Okta 授权类型一致，然后选择 **Save Changes**。如果 UI 中没有 Okta 选项，请使用上面的 API 请求。

### 发送请求前检查智能体

使用注册时返回的智能体 ID，或已有智能体的 ID：

```bash
curl --fail-with-body "http://localhost:4000/v1/agents/<AGENT_ID>/identity" \
  --header "Authorization: Bearer $LITELLM_MASTER_KEY"
```

其中：

- `AGENT_ID` 是 LiteLLM 智能体 ID。
- `LITELLM_MASTER_KEY` 是保存 LiteLLM 主密钥的环境变量。

对于一个可以接受调用的智能体，预期响应包含以下字段：

```json
{
  "enabled": true,
  "execution_mode": "delegated",
  "identity": {
    "active": true,
    "provider": "okta",
    "issuer": "https://acme.okta.com/oauth2/default",
    "client_id": "<OKTA_CLIENT_ID>"
  }
}
```

其中：

- `delegated` 是所选模式。后台智能体应为 `autonomous`。
- `https://acme.okta.com/oauth2/default` 是步骤 1a 的签发者 URI。
- `OKTA_CLIENT_ID` 是步骤 1c 中 Okta 应用的 client ID。

如果 LiteLLM 拒绝该签发者，请重复[验证步骤 2](https://docs.litellm.ai/docs/proxy/agent_identity/okta_setup#verify-step-2)，并使用网关返回的完整 URI。如果 `identity.active` 为 `false`，或绑定与你的应用不匹配，请用正确的签发者和 client ID 重复绑定步骤。

如果 `enabled` 为 `false`，请在启用前检查该智能体的模型和工具授权。启用智能体的方法是重复一次 PATCH 请求，请求体只带 `{"enabled": true}`。再跑一次身份检查，确认 `enabled` 已为 `true`。

委派智能体请继续[步骤 4](https://docs.litellm.ai/docs/proxy/agent_identity/okta_setup#step-4-provision-the-employee-and-grant-caller-access-delegated-only)，自主智能体请直接跳到[步骤 5](https://docs.litellm.ai/docs/proxy/agent_identity/okta_setup#step-5-get-an-okta-token-and-send-a-test-request)。

## 步骤 4：为员工开通账户并授予调用方访问权限（仅委派）

如果你创建的是自主智能体，可跳过本步骤。

该员工需要一个 LiteLLM 用户记录、调用该智能体的权限，以及模型别名的访问权。智能体自身的模型授权不会把模型访问权带给员工。

### 将 Okta 员工匹配到 LiteLLM 用户

如果你按 ID 匹配用户，请确认员工的 LiteLLM `user_id` 等于所配置 Okta 令牌声明的值。如果需要一个访问令牌来查看该声明，请按委派路径执行[获取令牌](https://docs.litellm.ai/docs/proxy/agent_identity/okta_setup#get-a-token)，然后回到这里再发送模型请求。

如果该用户不存在，请创建一个测试用户。示例使用 `sub`，并且不创建虚拟密钥（virtual key）：

```bash
curl --fail-with-body "http://localhost:4000/user/new" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "<OKTA_USER_SUB>",
    "user_email": "alice@acme.com",
    "auto_create_key": false
  }'
```

其中：

- `LITELLM_MASTER_KEY` 是你网关的主密钥。
- `OKTA_USER_SUB` 是员工 Okta 访问令牌中 `sub` 的值。如果你配置了别的 ID 声明，请使用那个声明的值。
- `alice@acme.com` 是员工的邮箱地址。如果你按邮箱匹配用户，请改为核对存储的 `user_email` 是否等于所配置的邮箱声明。

预期响应中包含该员工的 `user_id`。如果用户已存在，请检查其记录，而不是创建重复用户。

### 授予团队调用该智能体的权限

你可以把智能体直接授予员工，也可以通过其所属团队授予。本示例通过团队授予。请使用测试员工已加入的团队，先获取该团队当前的智能体授权：

```bash
curl --fail-with-body "http://localhost:4000/team/info?team_id=<TEAM_ID>" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

其中 `TEAM_ID` 是该员工的 LiteLLM 团队 ID，`LITELLM_MASTER_KEY` 是你网关的主密钥。

在响应中找到 `team_info.object_permission.agents`。下面的更新请求要把已有智能体 ID 一并传入，让它们保持可访问。如果列表为空或不存在，则只传新的智能体 ID：

```bash
curl --fail-with-body "http://localhost:4000/team/update" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "team_id": "<TEAM_ID>",
    "object_permission": {
      "agents": ["<AGENT_ID>"]
    }
  }'
```

其中：

- `LITELLM_MASTER_KEY` 是你网关的主密钥。
- `TEAM_ID` 是你刚刚查询的同一个团队 ID。
- `AGENT_ID` 是步骤 3 的 LiteLLM 智能体 ID。

再跑一次团队查询。确认 `team_info.object_permission.agents` 包含该智能体 ID 以及之前的所有条目。在以员工身份登录之前，请确认该员工可以使用步骤 3 中选定的模型别名。

## 步骤 5：获取 Okta 令牌并发送测试请求

### 获取令牌

**自主智能体：** 使用步骤 1c 的 client ID 和 client secret，直接向 Okta 请求令牌：

```bash
curl --fail-with-body "<OKTA_ISSUER>/v1/token" \
  --user "<OKTA_CLIENT_ID>:$OKTA_CLIENT_SECRET" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&scope=litellm.invoke"
```

其中：

- `OKTA_ISSUER` 是步骤 1a 的签发者 URI。
- `OKTA_CLIENT_ID` 是步骤 1c 中 API Services 应用的 client ID。
- `OKTA_CLIENT_SECRET` 是该应用的 client secret。请在 shell 中通过你的密钥管理器设置。

预期响应中会有 `access_token`。如果 Okta 返回 `The NHI Authentication Tokens SKU is not enabled`，说明你的 Okta 组织需要开通该功能才能在 API Services 应用上使用 Client Credentials。

**委派智能体：** 以测试员工身份登录你的应用。应用必须使用 Authorization Code，重定向 URI 用步骤 1c 中注册的那个，并请求 `litellm.invoke`。请使用返回的访问令牌，而不是 ID 令牌。如果登录失败，请检查应用分配，并确认请求使用的是已注册的重定向 URI。

### 使用 Okta 令牌调用 LiteLLM

在 shell 中把 `OKTA_ACCESS_TOKEN` 设为你刚获取的访问令牌。这次请求请使用 Okta 令牌而不是主密钥：

```bash
curl --include --fail-with-body "http://localhost:4000/v1/chat/completions" \
  -H "Authorization: Bearer $OKTA_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "my-allowed-model",
    "messages": [{"role": "user", "content": "Say hello."}]
  }'
```

其中 `OKTA_ACCESS_TOKEN` 是来自 Okta 的访问令牌，`my-allowed-model` 是步骤 3 的模型别名。

预期返回 HTTP `200`，响应体中 `choices` 数组非空。复制响应头中的 `x-litellm-call-id`，用来定位对应的花费日志。如果请求失败，请参考[故障排查指南](./best_practices.md)，并检查所选模式对应的权限。

### 验证步骤 5

再跑一次[智能体状态检查](https://docs.litellm.ai/docs/proxy/agent_identity/okta_setup#check-the-agent-before-sending-a-request)，确认 `last_authenticated_at` 反映了你的测试调用。然后[按 call ID 打开花费日志](../customer_management/track-customer-spend.md#7-debug-a-request-in-spend-logs)，确认 `metadata.actor_agent_id` 与该智能体一致。对于委派调用，还要确认 `metadata.verified_human_user_id` 与该员工的 LiteLLM 用户 ID 一致。

## 接下来做什么？

- [为客户追踪智能体花费](./spend_tracking_customers.md)。
- [为内部用户追踪智能体花费](./spend_tracking_internal_users.md)。
- [设置子智能体与 MCP 工具](./subagents_and_mcp.md)。
