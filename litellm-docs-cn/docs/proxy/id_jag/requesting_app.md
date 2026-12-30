---
title: LiteLLM 作为请求方应用
sidebar_label: LiteLLM 作为请求方应用
toc_max_heading_level: 2
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import IdJagScreenshot from '@site/src/components/IdJagScreenshot';

# LiteLLM 作为请求方应用

让 LiteLLM 代表已登录用户调用 MCP 工具。LiteLLM 先把用户的登录令牌换成 ID-JAG，再到 MCP 服务器的授权服务器把 ID-JAG 换成访问令牌。

## 工作原理

```mermaid
sequenceDiagram
    autonumber
    participant Agent
    participant LiteLLM
    participant IdP as Identity provider
    participant RAS as Resource authorization server
    participant MCP as MCP server

    Note over LiteLLM,IdP: The user has signed in to LiteLLM through SSO
    Agent->>LiteLLM: Call MCP tools with the user's credential
    LiteLLM->>IdP: Exchange the user's token for an ID-JAG
    IdP-->>LiteLLM: ID-JAG
    LiteLLM->>RAS: Exchange the ID-JAG for an access token
    RAS-->>LiteLLM: Access token
    LiteLLM->>MCP: Call tools with the access token
    MCP-->>LiteLLM: Result
    LiteLLM-->>Agent: Result
```

## 前提条件

:::info
本功能需要企业版许可、数据库，以及 [LiteLLM SSO](../admin_ui_sso.md)。
:::

## 配置步骤 {#get-started}

选择你的身份提供商。

<Tabs groupId="id-jag-idp" queryString="idp">
<TabItem value="okta" label="Okta" default>

本流程使用你在 Okta 中已有的 LiteLLM OIDC 应用。

### 1. 将 LiteLLM 注册为 AI agent {#okta}

在 **Applications and Resources > Applications** 中打开 LiteLLM。

1. 在 **Grant type** 下，启用 **Authorization Code** 和 **Refresh Token**。
2. 在 **Assignments** 中，分配将要测试此流程的用户。
3. 打开 **Machine Assignments > Resources**，选择 **Register AI agent**。在 **User access and authentication** 下，选择 **Select an existing app**，选中 LiteLLM，并完成注册。

<IdJagScreenshot
  src="/img/id-jag/okta-oidc-grant-types.jpg"
  alt="Okta grant types with Authorization Code and Refresh Token selected"
  caption="启用 Authorization Code 和 Refresh Token"
  width={690}
  height={126}
/>

<IdJagScreenshot
  src="/img/id-jag/okta-agent-link-litellm.jpg"
  alt="Okta AI agent registration with Select an existing app and LiteLLM Admin UI selected"
  caption="把该 agent 关联到你已有的 LiteLLM 应用"
  width={880}
  height={510}
/>

在该 agent 的 **Client registration** 中，选择 **Client secret** 认证方式。把它的 client ID 和 secret 用作 LiteLLM SSO 设置中的 `GENERIC_CLIENT_ID` 与 `GENERIC_CLIENT_SECRET`。SSO issuer 使用 `https://your-org.okta.com`。

<IdJagScreenshot
  src="/img/id-jag/okta-agent-client-credentials.jpg"
  alt="Okta client registration showing masked client secret and client ID fields"
  caption="Client secret 与 client ID"
  width={800}
  height={330}
/>

### 2. 配置 MCP 资源端应用 {#okta-connect-resource}

MCP 授权服务器必须接受来自你的 Okta 组织的 ID-JAG。如果资源端是另一个 LiteLLM 代理，请按照它的[资源端应用配置](./resource_app.md#get-started)操作。

1. 在 MCP 授权服务器上，把 LiteLLM 注册为一个 client。保存它的 client ID 与 secret，以及服务器的 issuer 和 token 端点，第 4 步会用到。
2. 在 Okta 的 **Applications and Resources > Applications** 中，使用该提供商的 SSO 设置新建或打开 MCP 资源端应用，并分配来自 LiteLLM 应用的那些用户。
3. 打开 **Machine Assignments > Callers > Cross App Access > Edit**，启用 XAA。把 **Issuer URL** 设为 MCP 授权服务器的 issuer，并添加它支持的 scopes。

<IdJagScreenshot
  src="/img/id-jag/okta-mcp-xaa-issuer-scopes.jpg"
  alt="Okta XAA settings with the as.mcp.example.com issuer and mcp.tools.read scope"
  caption="MCP 资源的 XAA 配置示例"
  width={400}
  height={532}
/>

### 3. 将 LiteLLM 连接到资源 {#okta-resource-connection}

回到 LiteLLM AI agent 的 **Resource connections** 标签页，添加 MCP 资源端应用。

| 字段 | 取值 |
|-------|-------|
| 在本应用中注册的 AI agent client ID | 步骤 2 中 MCP 授权服务器的 client ID。 |
| Resource identifier | MCP 服务的资源 URL。 |
| Scopes | 选择 **Allow specific scopes**，并勾选 LiteLLM 可以请求的 scopes。 |

<IdJagScreenshot
  src="/img/id-jag/okta-mcp-resource-connection.jpg"
  alt="Okta resource connection with client ID litellm-client, resource https://mcp.example.com, and mcp.tools.read scope"
  caption="将 LiteLLM 连接到 MCP 资源"
  width={510}
  height={608}
/>

如果该 agent 的状态是 **STAGED**，请将其激活。

### 4. 配置 LiteLLM {#okta-configure-sso}

ID-JAG 交换使用你的 Okta SSO 凭据。把 `RESOURCE_AS_CLIENT_SECRET` 设为 LiteLLM 在 MCP 授权服务器处的 client secret。

把这些配置加入你现有的部署。用步骤 2 和步骤 3 得到的值替换示例 URL、`<resource-client-id>` 和 scopes。

<Tabs groupId="id-jag-deployment">
<TabItem value="helm" label="Helm" default>

```yaml title="values.yaml"
envVars:
  GENERIC_SCOPE: "openid profile email offline_access"
environmentSecrets: [litellm-id-jag]
proxy_config:
  mcp_servers:
    internal_tools:
      url: "https://mcp.example.com/mcp"
      transport: http
      auth_type: oauth2_id_jag
      token_exchange_endpoint: "https://your-org.okta.com/oauth2/v1/token"
      client_id: os.environ/GENERIC_CLIENT_ID
      client_secret: os.environ/GENERIC_CLIENT_SECRET
      id_jag_subject_source: refresh_token
      id_jag_resource_token_endpoint: "https://as.mcp.example.com/oauth2/token"
      id_jag_resource_client_id: "<resource-client-id>"
      id_jag_resource_client_secret: os.environ/RESOURCE_AS_CLIENT_SECRET
      audience: "https://as.mcp.example.com"
      id_jag_resource: "https://mcp.example.com"
      scopes: [mcp.tools.read]
```

</TabItem>
<TabItem value="terraform" label="Terraform">

把这些输入加入你现有的 [LiteLLM AWS 或 Google Cloud 模块](https://docs.litellm.ai/docs/proxy/deploy/terraform)。在 AWS 上把 `var.resource_client_secret_ref` 设为资源 client secret 的 ARN，在 Google Cloud 上设为 Secret Manager 资源 ID。

```hcl title="Existing LiteLLM module inputs"
gateway_extra_env = { GENERIC_SCOPE = "openid profile email offline_access" }
backend_extra_env = { GENERIC_SCOPE = "openid profile email offline_access" }
gateway_extra_secrets = { RESOURCE_AS_CLIENT_SECRET = var.resource_client_secret_ref }
backend_extra_secrets = { RESOURCE_AS_CLIENT_SECRET = var.resource_client_secret_ref }
proxy_config = {
  mcp_servers = {
    internal_tools = {
      url                                = "https://mcp.example.com/mcp"
      transport                          = "http"
      auth_type                          = "oauth2_id_jag"
      token_exchange_endpoint            = "https://your-org.okta.com/oauth2/v1/token"
      client_id                          = "os.environ/GENERIC_CLIENT_ID"
      client_secret                      = "os.environ/GENERIC_CLIENT_SECRET"
      id_jag_subject_source              = "refresh_token"
      id_jag_resource_token_endpoint     = "https://as.mcp.example.com/oauth2/token"
      id_jag_resource_client_id          = "<resource-client-id>"
      id_jag_resource_client_secret      = "os.environ/RESOURCE_AS_CLIENT_SECRET"
      audience                           = "https://as.mcp.example.com"
      id_jag_resource                    = "https://mcp.example.com"
      scopes                             = ["mcp.tools.read"]
    }
  }
}
```

运行 `terraform plan`，然后运行 `terraform apply`。

</TabItem>
</Tabs>

</TabItem>
<TabItem value="other" label="其他 IdP">

本流程使用你现有的 OIDC SSO 配置。你的 IdP 必须支持用 OIDC ID token 进行 ID-JAG 交换。

### 1. 为 LiteLLM 启用 ID-JAG {#other-register-clients}

为 LiteLLM 的 SSO client 启用 ID-JAG 交换；如果你的 IdP 要求单独的交换 client，就另外注册一个。使用 client secret 认证（`client_secret_post`），并允许它兑换签发给 SSO 应用的 ID token。

保存交换 client 的 ID、secret 和 ID-JAG token 端点。示例从 `IDP_EXCHANGE_CLIENT_SECRET` 读取它的 secret。

### 2. 配置 MCP 资源端应用 {#other-connect-resource}

在 MCP 授权服务器上，把 LiteLLM 注册为允许兑换 ID-JAG 的 client。为你的 IdP 配置信任关系并映射其用户。保存 LiteLLM 的资源 client ID 与 secret、服务器的 issuer 和 token 端点，以及它支持的 scopes。

如果资源端是另一个 LiteLLM 代理，请按照它的[资源端应用配置](./resource_app.md#get-started)操作。

### 3. 将 LiteLLM 连接到资源 {#other-resource-connection}

在你的 IdP 中，把 MCP 授权服务器的 issuer 注册为资源受众（audience）。允许步骤 1 中 LiteLLM 的交换 client 为该资源及其 scopes 请求 ID-JAG。分配将要测试此流程的用户。

在这条连接中使用步骤 2 得到的资源 client ID。

### 4. 配置 LiteLLM {#other-configure-sso}

把 `IDP_EXCHANGE_CLIENT_SECRET` 设为步骤 1 的交换 secret，把 `RESOURCE_AS_CLIENT_SECRET` 设为步骤 2 的资源 client secret。

把这些配置加入你现有的部署。用你的提供商的值替换示例 URL、client ID 和 scopes。

<Tabs groupId="id-jag-deployment">
<TabItem value="helm" label="Helm" default>

```yaml title="values.yaml"
environmentSecrets: [litellm-id-jag]
proxy_config:
  mcp_servers:
    internal_tools:
      url: "https://mcp.example.com/mcp"
      transport: http
      auth_type: oauth2_id_jag
      token_exchange_endpoint: "https://idp.example.com/oauth2/token"
      client_id: "<idp-exchange-client-id>"
      client_secret: os.environ/IDP_EXCHANGE_CLIENT_SECRET
      id_jag_resource_token_endpoint: "https://as.mcp.example.com/oauth2/token"
      id_jag_resource_client_id: "<resource-client-id>"
      id_jag_resource_client_secret: os.environ/RESOURCE_AS_CLIENT_SECRET
      audience: "https://as.mcp.example.com"
      scopes: [mcp.tools.read]
```

</TabItem>
<TabItem value="terraform" label="Terraform">

把这些输入加入你现有的 [LiteLLM AWS 或 Google Cloud 模块](https://docs.litellm.ai/docs/proxy/deploy/terraform)。这些 secret 引用在 AWS 上是 ARN，在 Google Cloud 上是 Secret Manager 资源 ID。

```hcl title="Existing LiteLLM module inputs"
gateway_extra_secrets = {
  IDP_EXCHANGE_CLIENT_SECRET = var.idp_exchange_client_secret_ref
  RESOURCE_AS_CLIENT_SECRET  = var.resource_client_secret_ref
}
backend_extra_secrets = {
  IDP_EXCHANGE_CLIENT_SECRET = var.idp_exchange_client_secret_ref
  RESOURCE_AS_CLIENT_SECRET  = var.resource_client_secret_ref
}
proxy_config = {
  mcp_servers = {
    internal_tools = {
      url                                = "https://mcp.example.com/mcp"
      transport                          = "http"
      auth_type                          = "oauth2_id_jag"
      token_exchange_endpoint            = "https://idp.example.com/oauth2/token"
      client_id                          = "<idp-exchange-client-id>"
      client_secret                      = "os.environ/IDP_EXCHANGE_CLIENT_SECRET"
      id_jag_resource_token_endpoint     = "https://as.mcp.example.com/oauth2/token"
      id_jag_resource_client_id          = "<resource-client-id>"
      id_jag_resource_client_secret      = "os.environ/RESOURCE_AS_CLIENT_SECRET"
      audience                           = "https://as.mcp.example.com"
      scopes                             = ["mcp.tools.read"]
    }
  }
}
```

运行 `terraform plan`，然后运行 `terraform apply`。

</TabItem>
</Tabs>

如果你的 IdP 要求资源标识符，请添加 `id_jag_resource`，取值为 MCP 服务的资源 URL。

</TabItem>
</Tabs>

## 测试认证

选择与配置时相同的身份提供商。

<Tabs groupId="id-jag-idp" queryString="idp">
<TabItem value="okta" label="Okta" default>

### 登录并调用 MCP 服务器 {#okta-test}

部署完成后，通过 Okta 登录 `https://litellm.example.com/ui`。使用该用户拥有 `internal_tools` 访问权限的凭据：

```bash
curl -X POST "https://litellm.example.com/internal_tools/mcp" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "x-litellm-api-key: Bearer <user-credential>" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

响应成功时会列出该服务器的工具。

</TabItem>
<TabItem value="other" label="其他 IdP">

### 登录并调用 MCP 服务器 {#other-test}

部署完成后，通过你的 IdP 登录 `https://litellm.example.com/ui`。使用该用户拥有 `internal_tools` 访问权限的凭据：

```bash
curl -X POST "https://litellm.example.com/internal_tools/mcp" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "x-litellm-api-key: Bearer <user-credential>" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

响应成功时会列出该服务器的工具。

</TabItem>
</Tabs>

## 故障排查

<Tabs groupId="id-jag-idp" queryString="idp">
<TabItem value="okta" label="Okta" default>

| 响应或日志 | 原因与修复 |
|-----------------|---------------|
| `401 invalid_client` | 让 IdP 的 client 凭据与该 AI agent 的 **Client registration** 保持一致。 |
| `invalid_target` | 让 `audience` 与资源端应用的 **Issuer URL** 一致，让 `id_jag_resource` 与其资源标识符一致。 |
| `unauthorized_client` | 在该 agent 的 **Resource connection** 上允许所请求的 scopes。 |
| `requested_token_type invalid or not supported` | ID-JAG 交换请使用 `https://<your-org>.okta.com/oauth2/v1/token`。 |
| SAML subject 导致的 `invalid_grant` | 设置 `id_jag_subject_source: refresh_token`，并把 SAML 应用的 audience 设为该 AI agent 的 client ID。检查断言是否过期。[Okta SAML 配置](https://developer.okta.com/docs/guides/xaa-request-token-ex/saml2/main/)。 |
| `412`：凭据缺失或过期 | 重新登录 LiteLLM。如果缺少 refresh token，检查登录日志，并在 Okta 应用上启用 **Refresh Token**。 |
| 登录日志报告多个 refresh token client | 给所有使用 `id_jag_subject_source: refresh_token` 的服务器配置相同的 `client_id` 和 `token_exchange_endpoint`。 |
| 资源授权服务器拒绝 ID-JAG | 检查资源 client 凭据，并让 `audience` 和 `id_jag_resource_token_endpoint` 与资源授权服务器保持一致。 |
| MCP 服务器收到了用户凭据 | 请把凭据放在 `x-litellm-api-key` 中发送。 |
| 连接时返回 `503` | 检查数据库连通性。 |
| 没有工具；`_meta` 中包含 `http_status: 412` | 调用 `/internal_tools/mcp` 查看完整错误。 |

</TabItem>
<TabItem value="other" label="其他 IdP">

| 响应或日志 | 原因与修复 |
|-----------------|---------------|
| ID-JAG 交换拒绝了 subject | 确认 IdP 接受该断言的 issuer，以及用于 ID-JAG 交换的 token 类型。 |
| `412`：没有存储断言 | 配置好 MCP 服务器后，通过 LiteLLM SSO 重新登录。 |
| `412`：断言已过期 | 重新登录。要让 OIDC 断言自动续期，可配置 SSO 应用签发 refresh token。 |
| `412`：没有存储 refresh token | 检查登录日志，以及 IdP 是否支持该 client 的 refresh token 交换，然后重新登录。 |
| `412`：refresh token 已过期 | 重新登录。 |
| 登录日志报告多个 refresh token client | 给所有使用 `id_jag_subject_source: refresh_token` 的服务器配置相同的 `client_id` 和 `token_exchange_endpoint`。 |
| 资源授权服务器拒绝 ID-JAG | 检查资源 client 凭据，并让 `audience` 和 `id_jag_resource_token_endpoint` 与资源授权服务器保持一致。 |
| MCP 服务器收到了用户凭据 | 请把凭据放在 `x-litellm-api-key` 中发送。 |
| 连接时返回 `503` | 检查数据库连通性。 |
| 没有工具；`_meta` 中包含 `http_status: 412` | 调用 `/internal_tools/mcp` 查看完整错误。 |

</TabItem>
</Tabs>

## 相关指南

交换涉及的角色见 [ID-JAG 概览](./overview.md)；如果另一个应用需要 LiteLLM 凭据，见 [LiteLLM 作为资源端应用](./resource_app.md)。

登录请配置 [OIDC SSO](../admin_ui_sso.md)；调用方对 MCP 服务器的访问权限请用 [MCP 访问控制](https://docs.litellm.ai/docs/proxy/access_management/mcp)授予。
