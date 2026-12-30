---
title: LiteLLM 作为资源端应用
sidebar_label: LiteLLM 作为资源端应用
toc_max_heading_level: 2
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import IdJagScreenshot from '@site/src/components/IdJagScreenshot';

# LiteLLM 作为资源端应用

让一个应用把 ID-JAG 兑换成 LiteLLM 访问令牌，再用它代表已有的 LiteLLM 用户运行推理或调用 MCP 工具。

## 工作原理

令牌由 LiteLLM 的 `POST /token` 端点签发，`/v1/chat/completions` 等推理端点和 MCP 网关都接受它。

```mermaid
sequenceDiagram
    autonumber
    participant Agent as Requesting app
    participant IdP as Identity provider
    participant LiteLLM as LiteLLM

    Note over Agent,IdP: The user has signed in to the requesting app
    Agent->>IdP: Exchange the user's token for an ID-JAG targeting LiteLLM
    IdP->>IdP: Check access policy
    IdP-->>Agent: ID-JAG
    Agent->>LiteLLM: POST /token with ID-JAG and client authentication
    LiteLLM->>LiteLLM: Verify assertion, resolve user and team
    LiteLLM-->>Agent: LiteLLM access token
    Agent->>LiteLLM: Run inference or call MCP tools as allowed by scope
```

## 前提条件

:::info
本功能需要企业版许可、数据库、共享 Redis 和 JWT 认证。请先完成[身份提供商配置](../token_auth.md)。通过 `litellm_settings.cache`（使用 Redis 的 `cache_params`）或 `general_settings.coordination_redis` 配置 Redis，确保每份 ID-JAG 在所有 worker 与副本之间只被兑换一次。设置 `PROXY_BASE_URL`，并在允许列表中加入至少一个请求方应用，才能启用该授权方式。
:::

## 配置步骤 {#get-started}

选择你的身份提供商，查看完整配置。

<Tabs groupId="id-jag-idp" queryString="idp">
<TabItem value="okta" label="Okta" default>

<span id="okta" />

本流程假设 LiteLLM 已经注册在 Okta 中。它使用 [Okta Cross App Access](https://developer.okta.com/docs/guides/xaa-agent-to-app/main/) 和一个 OIDC 请求方应用。请把 `your-org.okta.com` 和 `litellm.example.com` 替换为你自己的域名。

### 1. 在 Okta 中注册请求方应用

在 **Applications and Resources > Applications** 中，为将要调用 LiteLLM 的应用新建或选择一个 **OIDC Web Application**。

<IdJagScreenshot
  src="/img/id-jag/okta-oidc-web-app.jpg"
  alt="Okta application integration dialog with OIDC and Web Application selected"
  caption="为请求方应用创建一个 OIDC Web Application"
  width={800}
  height={724}
/>

配置请求方应用，让用户能够通过 Okta 登录：

1. 在 **Grant type** 下，选择 **Authorization Code**。
2. 在 **Sign-in redirect URIs** 中，填入请求方应用登录配置中的回调 URL。登录完成后 Okta 会把用户送回这里。
3. 保存该应用。打开 **Assignments**，分配你将用来测试此流程的 Okta 用户。

<IdJagScreenshot
  src="/img/id-jag/okta-oidc-sign-in-callback.jpg"
  alt="Okta sign-in redirect URI set to https://agent.example.com/callback"
  caption="设置请求方应用的回调 URL"
  width={690}
  height={184}
/>

在该应用的 **Machine Assignments > Resources** 标签页中，选择 **Register AI agent** 并完成注册。

在该 agent 的 **Client registration** 中，使用 client secret 认证。把它的 client ID 和 secret 以 `IDP_CLIENT_ID` 和 `IDP_CLIENT_SECRET` 保存到请求方应用中。它们同时也是该应用的 OIDC 登录凭据。如果 agent 状态为 **STAGED**，请将其激活。

<IdJagScreenshot
  src="/img/id-jag/okta-agent-client-credentials.jpg"
  alt="Okta client registration showing masked client secret and client ID fields"
  caption="Client secret 与 client ID"
  width={800}
  height={330}
/>

### 2. 将请求方应用连接到 LiteLLM

在 **Applications and Resources > Applications** 中，打开你已有的 LiteLLM 应用。在 **Assignments** 下，确认步骤 1 中的用户已分配给它。

打开 **Machine Assignments > Callers > Cross App Access > Edit**，启用 XAA。把 **Issuer URL** 设为你的 LiteLLM URL。把 `litellm:mcp` 和 `litellm:llm` 定义为支持的 scopes。本单租户示例中 **Audience/tenant ID** 留空。

| 值 | URL |
|-------|-----|
| Issuer URL / ID-JAG audience | `https://litellm.example.com` |
| Token endpoint | `https://litellm.example.com/token` |
| Authorization server metadata | `https://litellm.example.com/.well-known/oauth-authorization-server` |
| Native client discovery | `https://litellm.example.com/.well-known/litellm-cli-auth` |

<IdJagScreenshot
  src="/img/id-jag/okta-xaa-issuer-scopes.jpg"
  alt="Okta Cross App Access settings with the bare-origin LiteLLM issuer and litellm:mcp and litellm:llm scopes"
  caption="LiteLLM 的 XAA 配置示例"
  width={400}
  height={932}
/>

在该 AI agent 的 **Resource connections** 标签页中，选择你的 LiteLLM 应用。把在 LiteLLM 中注册的 client ID 设为 `agent-client`，把 **Resource identifier** 设为 `https://litellm.example.com`，并选择 **Allow specific scopes**。然后选择要允许的 scopes：

<IdJagScreenshot
  src="/img/id-jag/okta-litellm-resource-connection.jpg"
  alt="Okta resource connection with client ID agent-client, resource https://litellm.example.com, and litellm:mcp and litellm:llm scopes"
  caption="将请求方应用连接到 LiteLLM"
  width={510}
  height={670}
/>

| 授予的 scope | 访问范围 |
|---------------|--------|
| `litellm:mcp` | 仅 MCP 网关路由。 |
| `litellm:llm` | 仅 LLM API 路由。 |
| `litellm:mcp litellm:llm` | 同时包括 MCP 网关与 LLM API 路由。 |
| 无 scope | 在用户与团队权限范围内的完整访问，与 `lite login` 相同。 |

### 3. 配置 LiteLLM

用请求方应用的 client ID 及其现有 client secret 配置 LiteLLM。示例使用 `agent-client`，并从 `AGENT_CLIENT_SECRET` 读取它的 secret。

<Tabs groupId="id-jag-deployment">
<TabItem value="helm" label="Helm" default>

```yaml title="values.yaml"
envVars:
  PROXY_BASE_URL: "https://litellm.example.com"
environmentSecrets: [litellm-id-jag]
proxy_config:
  general_settings:
    enable_jwt_auth: true
    litellm_jwtauth:
      id_jag_requesting_apps:
        - client_id: agent-client
          client_secret: os.environ/AGENT_CLIENT_SECRET
```

</TabItem>
<TabItem value="terraform" label="Terraform">

把这些输入加入你现有的 [LiteLLM AWS 或 Google Cloud 模块](https://docs.litellm.ai/docs/proxy/deploy/terraform)。在 AWS 上把 `var.agent_client_secret_ref` 设为 secret 的 ARN，在 Google Cloud 上设为 Secret Manager 资源 ID。

```hcl title="Existing LiteLLM module inputs"
gateway_extra_env = { PROXY_BASE_URL = "https://litellm.example.com" }
backend_extra_env = { PROXY_BASE_URL = "https://litellm.example.com" }
gateway_extra_secrets = { AGENT_CLIENT_SECRET = var.agent_client_secret_ref }
backend_extra_secrets = { AGENT_CLIENT_SECRET = var.agent_client_secret_ref }
proxy_config = {
  general_settings = {
    enable_jwt_auth = true
    litellm_jwtauth = {
      id_jag_requesting_apps = [{
        client_id     = "agent-client"
        client_secret = "os.environ/AGENT_CLIENT_SECRET"
      }]
    }
  }
}
```

运行 `terraform plan`，然后运行 `terraform apply`。

</TabItem>
</Tabs>

新建或选择一个邮箱与该 IdP 账号一致的 LiteLLM 用户，并让该用户有权访问你要调用的模型或 MCP 工具。部署完成后，确认发现文档中列出了 `urn:ietf:params:oauth:grant-type:jwt-bearer`：

```bash
curl -s https://litellm.example.com/.well-known/oauth-authorization-server \
  | jq '.grant_types_supported'
```

在你现有的 JWT 配置中，issuer 使用 Okta 的组织级 issuer（`https://your-org.okta.com`），JWKS URL 使用 `https://your-org.okta.com/oauth2/v1/keys`。

</TabItem>
<TabItem value="other" label="其他 IdP">

你的 IdP 必须支持签发 ID-JAG，并接受 OIDC ID token 作为 subject。示例使用 client secret 认证；请选择你的提供商支持的方式。

### 1. 注册请求方应用 {#other-register-requesting-app}

在你的 IdP 中创建一个 OIDC client。启用 Authorization Code，注册请求方应用的登录回调 URL，并分配允许登录的用户。用提供商的 issuer 和 `openid profile email` scopes 配置该应用的 OIDC 登录。

为该 client 启用 ID-JAG 令牌交换。把它的凭据以 `IDP_CLIENT_ID` 和 `IDP_CLIENT_SECRET` 保存，并记下提供商元数据中的 issuer、JWKS URL 和 ID-JAG token 端点。

### 2. 将 LiteLLM 注册为资源 {#other-register-resource}

在你的 IdP 中登记以下取值：

| 设置 | 取值 |
|---------|-------|
| 资源 issuer / ID-JAG 受众（audience） | `https://litellm.example.com` |
| Token 端点 | `https://litellm.example.com/token` |
| 授权服务器元数据 | `https://litellm.example.com/.well-known/oauth-authorization-server` |
| 原生 client 发现端点 | `https://litellm.example.com/.well-known/litellm-cli-auth` |
| 资源标识符 | `https://litellm.example.com` |
| 请求方应用在 LiteLLM 处的 client ID | `agent-client` |

允许请求方应用为你的测试用户访问该资源。IdP 必须把 `agent-client` 写入 ID-JAG 的 `client_id` claim。选择要允许的 scopes：

| 授予的 scope | 访问范围 |
|---------------|--------|
| `litellm:mcp` | 仅 MCP 网关路由。 |
| `litellm:llm` | 仅 LLM API 路由。 |
| `litellm:mcp litellm:llm` | 同时包括 MCP 网关与 LLM API 路由。 |
| 无 scope | 在用户与团队权限范围内的完整访问，与 `lite login` 相同。 |

### 3. 配置 LiteLLM {#other-configure-litellm}

用请求方应用的 client ID 及其现有 client secret 配置 LiteLLM。示例使用 `agent-client`，并从 `AGENT_CLIENT_SECRET` 读取它的 secret。

<Tabs groupId="id-jag-deployment">
<TabItem value="helm" label="Helm" default>

```yaml title="values.yaml"
envVars:
  PROXY_BASE_URL: "https://litellm.example.com"
environmentSecrets: [litellm-id-jag]
proxy_config:
  general_settings:
    enable_jwt_auth: true
    litellm_jwtauth:
      id_jag_requesting_apps:
        - client_id: agent-client
          client_secret: os.environ/AGENT_CLIENT_SECRET
```

</TabItem>
<TabItem value="terraform" label="Terraform">

把这些输入加入你现有的 [LiteLLM AWS 或 Google Cloud 模块](https://docs.litellm.ai/docs/proxy/deploy/terraform)。在 AWS 上把 `var.agent_client_secret_ref` 设为 secret 的 ARN，在 Google Cloud 上设为 Secret Manager 资源 ID。

```hcl title="Existing LiteLLM module inputs"
gateway_extra_env = { PROXY_BASE_URL = "https://litellm.example.com" }
backend_extra_env = { PROXY_BASE_URL = "https://litellm.example.com" }
gateway_extra_secrets = { AGENT_CLIENT_SECRET = var.agent_client_secret_ref }
backend_extra_secrets = { AGENT_CLIENT_SECRET = var.agent_client_secret_ref }
proxy_config = {
  general_settings = {
    enable_jwt_auth = true
    litellm_jwtauth = {
      id_jag_requesting_apps = [{
        client_id     = "agent-client"
        client_secret = "os.environ/AGENT_CLIENT_SECRET"
      }]
    }
  }
}
```

运行 `terraform plan`，然后运行 `terraform apply`。

</TabItem>
</Tabs>

新建或选择一个邮箱与该 IdP 账号一致的 LiteLLM 用户，并让该用户有权访问你要调用的模型或 MCP 工具。部署完成后，确认发现文档中列出了 `urn:ietf:params:oauth:grant-type:jwt-bearer`：

```bash
curl -s https://litellm.example.com/.well-known/oauth-authorization-server \
  | jq '.grant_types_supported'
```

</TabItem>
</Tabs>

## 测试认证

选择与配置时相同的身份提供商。

<Tabs groupId="id-jag-idp" queryString="idp">
<TabItem value="okta" label="Okta" default>

### 1. 登录并请求 ID-JAG {#4-sign-in-and-request-an-id-jag}

配置请求方应用的 OIDC 登录：issuer 用 `https://your-org.okta.com`，scopes 用 `openid profile email`。以分配好的测试用户登录，并把登录响应中的 `id_token` 保存为 `ID_TOKEN`。把 `REQUESTED_SCOPES="litellm:mcp litellm:llm"` 设好即可尝试下面两个示例，也可以只请求资源连接上允许的某一个 scope。

使用[配置步骤 1](https://docs.litellm.ai/docs/proxy/id_jag/resource_app#1-register-the-requesting-app-in-okta)中该 agent 的 Okta 凭据来[交换 ID token](https://developer.okta.com/docs/guides/xaa-request-token-ex/openidconnect/main/)：

```bash title="Request an ID-JAG" showLineNumbers
curl -s -X POST https://your-org.okta.com/oauth2/v1/token \
  -d grant_type=urn:ietf:params:oauth:grant-type:token-exchange \
  -d requested_token_type=urn:ietf:params:oauth:token-type:id-jag \
  -d subject_token_type=urn:ietf:params:oauth:token-type:id_token \
  --data-urlencode "subject_token=$ID_TOKEN" \
  -d audience=https://litellm.example.com \
  -d resource=https://litellm.example.com \
  --data-urlencode "scope=$REQUESTED_SCOPES" \
  --data-urlencode "client_id=$IDP_CLIENT_ID" \
  --data-urlencode "client_secret=$IDP_CLIENT_SECRET"
```

把响应中的 `access_token` 保存为 `ID_JAG`。

### 2. 获取 LiteLLM 访问令牌 {#5-get-a-litellm-access-token}

以 `jwt-bearer` 授权方式把 ID-JAG 作为 `assertion` 发送。client ID 和 secret 要用请求方应用**在 LiteLLM 处**的那一套，即在 `id_jag_requesting_apps` 中配置的值。

```bash title="Get a LiteLLM credential" showLineNumbers
curl -s -X POST https://litellm.example.com/token \
  -d grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer \
  -d client_id=agent-client \
  --data-urlencode "client_secret=$AGENT_CLIENT_SECRET" \
  --data-urlencode "assertion=$ID_JAG"
```

机密客户端（confidential client）也可以用 HTTP Basic 认证（`-u "agent-client:$AGENT_CLIENT_SECRET"`）代替表单中的 client ID 和 secret 字段。公开客户端（public client）只发送 `client_id`，不带 secret。

```json
{
  "access_token": "LneZuxEFqvemEwK6lRzgg6BN...",
  "token_type": "Bearer",
  "expires_in": 86400,
  "scope": "litellm:mcp litellm:llm",
  "user_id": "user@example.com",
  "team_id": "125eca86-fbde-44de-8cb9-cf1432933fcd"
}
```

把 `access_token` 保存为 `LITELLM_ACCESS_TOKEN`。`scope` 回显实际授予的 scope，它限制了可访问的路由。不会签发 refresh token；凭据过期后，重新请求一份新的 ID-JAG 并再次兑换即可。

### 3. 调用 LiteLLM {#6-call-litellm}

在该 scope 与用户 LiteLLM 权限允许的范围内，使用这个访问令牌发起调用。花费会计入对应请求的 `user_id` 和 `team_id`。

<Tabs>
<TabItem value="inference" label="推理" default>

把 `<your-model-name>` 替换为你代理上已配置的某个模型。

```bash title="Run inference" showLineNumbers
curl -s https://litellm.example.com/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"model":"<your-model-name>","messages":[{"role":"user","content":"Hello"}]}'
```

</TabItem>
<TabItem value="mcp" label="MCP 工具">

```bash title="List MCP tools" showLineNumbers
curl -s -X POST https://litellm.example.com/mcp \
  -H "Authorization: Bearer $LITELLM_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

</TabItem>
</Tabs>

</TabItem>
<TabItem value="other" label="其他 IdP">

### 1. 登录并请求 ID-JAG {#other-request-id-jag}

以分配好的用户登录请求方应用。把登录响应中的 `id_token` 保存为 `ID_TOKEN`，并设置 `REQUESTED_SCOPES="litellm:mcp litellm:llm"` 来尝试下面两个示例。若想限制访问范围，在你的 IdP 策略允许的前提下只请求一个 scope。

把下面的 token 端点替换为你提供商的 ID-JAG 端点，并使用[配置步骤 1](#other-register-requesting-app)中的 IdP client 凭据：

```bash title="Request an ID-JAG" showLineNumbers
curl -s -X POST https://idp.example.com/oauth2/v1/token \
  -d grant_type=urn:ietf:params:oauth:grant-type:token-exchange \
  -d requested_token_type=urn:ietf:params:oauth:token-type:id-jag \
  -d subject_token_type=urn:ietf:params:oauth:token-type:id_token \
  --data-urlencode "subject_token=$ID_TOKEN" \
  -d audience=https://litellm.example.com \
  -d resource=https://litellm.example.com \
  --data-urlencode "scope=$REQUESTED_SCOPES" \
  --data-urlencode "client_id=$IDP_CLIENT_ID" \
  --data-urlencode "client_secret=$IDP_CLIENT_SECRET"
```

把响应中的 `access_token` 保存为 `ID_JAG`。

### 2. 获取 LiteLLM 访问令牌 {#other-get-access-token}

以 `jwt-bearer` 授权方式把 ID-JAG 作为 `assertion` 发送。client ID 和 secret 要用请求方应用**在 LiteLLM 处**的那一套，即在 `id_jag_requesting_apps` 中配置的值。

```bash title="Get a LiteLLM credential" showLineNumbers
curl -s -X POST https://litellm.example.com/token \
  -d grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer \
  -d client_id=agent-client \
  --data-urlencode "client_secret=$AGENT_CLIENT_SECRET" \
  --data-urlencode "assertion=$ID_JAG"
```

机密客户端（confidential client）也可以用 HTTP Basic 认证（`-u "agent-client:$AGENT_CLIENT_SECRET"`）代替表单中的 client ID 和 secret 字段。公开客户端（public client）只发送 `client_id`，不带 secret。

```json
{
  "access_token": "LneZuxEFqvemEwK6lRzgg6BN...",
  "token_type": "Bearer",
  "expires_in": 86400,
  "scope": "litellm:mcp litellm:llm",
  "user_id": "user@example.com",
  "team_id": "125eca86-fbde-44de-8cb9-cf1432933fcd"
}
```

把 `access_token` 保存为 `LITELLM_ACCESS_TOKEN`。`scope` 回显实际授予的 scope，它限制了可访问的路由。不会签发 refresh token；凭据过期后，重新请求一份新的 ID-JAG 并再次兑换即可。

### 3. 调用 LiteLLM {#other-call-litellm}

在该 scope 与用户 LiteLLM 权限允许的范围内，使用这个访问令牌发起调用。花费会计入对应请求的 `user_id` 和 `team_id`。

<Tabs>
<TabItem value="inference" label="推理" default>

把 `<your-model-name>` 替换为你代理上已配置的某个模型。

```bash title="Run inference" showLineNumbers
curl -s https://litellm.example.com/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"model":"<your-model-name>","messages":[{"role":"user","content":"Hello"}]}'
```

</TabItem>
<TabItem value="mcp" label="MCP 工具">

```bash title="List MCP tools" showLineNumbers
curl -s -X POST https://litellm.example.com/mcp \
  -H "Authorization: Bearer $LITELLM_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

</TabItem>
</Tabs>

</TabItem>
</Tabs>

## 故障排查

<Tabs groupId="id-jag-idp" queryString="idp">
<TabItem value="okta" label="Okta" default>

| 响应或日志 | 原因与修复 |
|-----------------|---------------|
| Okta 返回 `invalid_target` 或 `unauthorized_client` | 在 **Directory > AI Agents > Resource connections** 下，检查 LiteLLM 的 issuer URL、允许的 scopes、用户分配情况，以及 agent 是否已激活。 |
| `400 unsupported_grant_type` | 检查企业版许可、数据库、共享 Redis、JWT 认证、`PROXY_BASE_URL`，以及请求方应用允许列表是否非空。配置变更后请重启。此网关上不要设置 `virtual_key_claim_field`、`jwt_client_id_field` 和 `spiffe_trust_domain`。 |
| `400 invalid_request`：缺少 `client_id` 或 `assertion` | 通过表单或 HTTP Basic 认证发送 `client_id`，并把 ID-JAG 放在 `assertion` 表单字段中。 |
| `401 invalid_client` | 与允许列表中的 client ID 和 secret 保持一致。只为机密客户端配置 secret。 |
| `400 invalid_grant`：`typ` 错误或 JWT 格式损坏 | 发送 IdP 交换返回的 ID-JAG，而不是用户的登录令牌或普通 bearer token。 |
| `400 invalid_grant`：断言已被兑换 | 请求一份新的 ID-JAG。每份断言只能兑换一次。 |
| `400 invalid_grant`；日志报告受众不匹配 | 把 **Machine Assignments > Callers > Issuer URL** 设为裸源（bare origin），即 `<PROXY_BASE_URL>`。检查协议头（scheme）和末尾斜杠。 |
| `400 invalid_grant`；日志报告 issuer 不受信任或缺少签名密钥 | 使用 Okta 的 issuer `https://your-org.okta.com` 和 JWKS URL `https://your-org.okta.com/oauth2/v1/keys`。 |
| `400 invalid_grant`；日志报告 `client_id` 不匹配 | 把 **AI agent's client ID registered in this app** 设为该 agent 发送给 LiteLLM 的那个 ID。 |
| `400 invalid_grant`；日志报告用户不存在 | 把 Okta 的 `email` 或 `sub` 映射到一个已存在的 LiteLLM 用户。 |
| `400 invalid_request`：团队选择或成员资格问题 | 发送 `x-litellm-team-id`，取值为该用户某个团队的 ID 或别名。 |
| `503 temporarily_unavailable`：无法读取用户团队 | 重试即可，断言尚未被消耗。 |
| 在 `/mcp` 上使用 ID-JAG 时返回 `401` | 先到 `/token` 兑换，再使用返回的 `access_token`。 |

</TabItem>
<TabItem value="other" label="其他 IdP">

| 响应或日志 | 原因与修复 |
|-----------------|---------------|
| `400 unsupported_grant_type` | 检查企业版许可、数据库、共享 Redis、JWT 认证、`PROXY_BASE_URL`，以及请求方应用允许列表是否非空。配置变更后请重启。此网关上不要设置 `virtual_key_claim_field`、`jwt_client_id_field` 和 `spiffe_trust_domain`。 |
| `400 invalid_request`：缺少 `client_id` 或 `assertion` | 通过表单或 HTTP Basic 认证发送 `client_id`，并把 ID-JAG 放在 `assertion` 表单字段中。 |
| `401 invalid_client` | 与允许列表中的 client ID 和 secret 保持一致。只为机密客户端配置 secret。 |
| `400 invalid_grant`：`typ` 错误或 JWT 格式损坏 | 发送 IdP 交换返回的 ID-JAG，而不是用户的登录令牌或普通 bearer token。 |
| `400 invalid_grant`：断言已被兑换 | 请求一份新的 ID-JAG。每份断言只能兑换一次。 |
| `400 invalid_grant`；日志报告受众不匹配 | 让 IdP 的资源受众与裸源 `<PROXY_BASE_URL>` 一致。检查协议头（scheme）和末尾斜杠。 |
| `400 invalid_grant`；日志报告 issuer 不受信任或缺少签名密钥 | 让 `issuers[].issuer` 与断言的 `iss` 一致，并为该 issuer 配置 JWKS。 |
| `400 invalid_grant`；日志报告 `client_id` 不匹配 | 配置 IdP，把该应用在 LiteLLM 处的 client ID 写入断言。 |
| `400 invalid_grant`；日志报告用户不存在 | 创建对应的 LiteLLM 用户，或修正用户 ID/email claim 的映射。 |
| `400 invalid_request`：团队选择或成员资格问题 | 发送 `x-litellm-team-id`，取值为该用户某个团队的 ID 或别名。 |
| `503 temporarily_unavailable`：无法读取用户团队 | 重试即可，断言尚未被消耗。 |
| 在 `/mcp` 上使用 ID-JAG 时返回 `401` | 先到 `/token` 兑换，再使用返回的 `access_token`。 |

</TabItem>
</Tabs>

## 相关指南

交换涉及的角色见 [ID-JAG 概览](./overview.md)；如果 LiteLLM 需要代表用户调用上游 MCP 服务器，见 [LiteLLM 作为请求方应用](./requesting_app.md)。

issuer 与签名密钥的配置见[身份提供商配置](../token_auth.md)。用户的资源权限请通过 [LLM 访问控制](https://docs.litellm.ai/docs/proxy/access_management/llm)和 [MCP 访问控制](https://docs.litellm.ai/docs/proxy/access_management/mcp)配置。
