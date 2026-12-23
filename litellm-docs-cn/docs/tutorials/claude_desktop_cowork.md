---
title: Claude Desktop（Cowork）
sidebar_label: Claude Desktop（Cowork）
description: 把 Claude Desktop（Cowork、Chat 与 Code 会话）指向 LiteLLM 作为其推理网关，支持通过 LiteLLM JWT 认证做单点登录（SSO）或使用静态虚拟密钥，让 MCP 服务器以同一身份经由 LiteLLM MCP 网关接入，还覆盖设备群推广与人们真正会踩到的那些坑。
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Claude Desktop（Cowork）集成

启用第三方推理的 Claude Desktop 会把 Cowork、Chat 和 Code 会话发起的每一次模型调用都发往你指定的网关，而 LiteLLM 正是这个网关：统一的日志、按用户和按团队的预算、模型访问控制，背后还可以挂任何 Claude 部署（Anthropic、Bedrock、Vertex AI、Foundry），全程无需再动客户端。本页介绍设备向 LiteLLM 认证的两种方式——通过你的身份提供商做单点登录（SSO），无需发放或轮换密钥，花费归到个人名下；以及静态虚拟密钥（virtual key），是最快的试用方式。之后还会介绍模型选择器里会出现什么、同一身份如何经由 LiteLLM MCP 网关访问 MCP 服务器、如何把配置推广到整个设备群，以及出问题时该检查什么。

<iframe
  src="https://www.loom.com/embed/adb864c1f7c74de3bfc9584ca6d32080"
  frameBorder="0"
  allowFullScreen
  style={{ width: '100%', aspectRatio: '16/9', maxWidth: '900px', marginBottom: '20px' }}
></iframe>

## 工作原理

Claude Desktop 对待 LiteLLM 的方式与对待 Anthropic 自家 API 一样：启动时通过 `GET /v1/models` 发现模型，把聊天流量连同流式与工具调用一起发往 `POST /v1/messages`，每个请求都携带 `Authorization: Bearer <credential>`。这份凭据要么是一把 LiteLLM 虚拟密钥，要么在使用单点登录时是身份提供商签发给登录用户的 ID 令牌——LiteLLM 通过 [JWT 认证](../proxy/token_auth.md)在每个请求上校验它，并将其映射到一个 LiteLLM 用户及其团队。

| 设置 | 值 |
|---|---|
| 网关基础 URL | `https://your-litellm-proxy.com`，不带 `/v1` 后缀 |
| 凭据（单点登录） | 用户的 ID 令牌，由 LiteLLM JWT 认证校验 |
| 凭据（静态密钥） | 一把 LiteLLM 虚拟密钥 |
| 用到的端点 | `GET /v1/models`、`POST /v1/messages`，以及 MCP 服务器用的 `POST /mcp` |
| LiteLLM 版本 | 模型发现需 v1.98.0 或更高，`issuers` JWT 配置需 v1.89.0 或更高 |
| Claude Desktop 版本 | 单点登录需 1.6889.0 或更高（`external-idp` 键名需 2.7032.0 或更高），claude.ai 导入需 1.10628.0 或更高 |

## 方案 A：通过你的身份提供商实现单点登录（SSO）

使用单点登录（`inferenceCredentialKind: interactive`，Claude Desktop 2.7032.0 及更高版本也接受 `external-idp` 这个写法）时，Claude Desktop 会在系统浏览器里向你的身份提供商发起 OpenID Connect 登录（带 PKCE 的授权码流程），把刷新令牌保存在操作系统的安全存储中，并把 ID 令牌作为 bearer 凭据发送给 LiteLLM。LiteLLM 会用提供商的签名密钥校验签名，并核对签发者（issuer）与受众（audience），然后把令牌中的声明（claims）映射到一个 LiteLLM 用户，并经由 groups 声明映射到 LiteLLM 团队。没有人需要发放或轮换密钥；从身份提供商移除的用户会在令牌过期后失去访问权；MFA 和条件访问策略照常生效；用户唯一看到的就是一个 **Sign in to your organization** 按钮。这条路要求 LiteLLM 后面接了数据库，因为用户和花费都要写入其中。

### 1. 在身份提供商中注册 Claude Desktop

Claude Desktop 是原生应用，因此注册为公共客户端（PKCE，无客户端密钥），并使用回环重定向 URI。

<Tabs>
<TabItem value="entra" label="Microsoft Entra ID">

在 Entra 管理中心创建一个仅允许你目录内账户使用的应用注册，然后在 **Authentication** 下添加 **Mobile and desktop applications** 平台，自定义重定向 URI 填 `http://127.0.0.1/callback`。请用 `127.0.0.1` 而不是 `localhost`，并保留 `/callback` 路径，而且必须加在这个平台下面：只有它允许使用任意本地端口，而应用正需要这一点，因为它在登录时会挑选一个空闲端口。不需要客户端密钥或 API 权限。记下 **Application (client) ID** 和 **Directory (tenant) ID**。

签发者（issuer）是 `https://login.microsoftonline.com/YOUR_TENANT_ID/v2.0`，签名密钥位于 `https://login.microsoftonline.com/YOUR_TENANT_ID/discovery/v2.0/keys`。稳定的用户 id 声明是 `oid`。想按组把用户映射到 LiteLLM 团队，请在 **Token configuration** 下向 ID 令牌添加 **groups** 声明，它承载的是组对象 id。

</TabItem>
<TabItem value="okta" label="Okta">

在 Okta 管理控制台创建一个 **OIDC, Native Application** 类型的应用集成，授权类型勾选 **Authorization Code** 和 **Refresh Token**。Okta 对重定向 URI 做精确匹配（包括端口），所以选一个固定端口（例如 `53180`），注册 `http://127.0.0.1:53180/callback`，并在下文的 Claude Desktop 中设置同一端口。为应获得访问权的用户或组分配该应用。

签发者是 `https://YOUR_ORG.okta.com`，即普通的组织 URL，而不是以 `/.well-known/openid-configuration` 结尾的元数据 URI（自定义授权服务器的签发者是 `https://YOUR_ORG.okta.com/oauth2/AUTH_SERVER_ID`）；签名密钥位于 `https://YOUR_ORG.okta.com/oauth2/v1/keys`。稳定的用户 id 声明是 `sub`。为做团队映射，请向 ID 令牌添加 `groups` 声明。

</TabItem>
<TabItem value="cognito" label="AWS Cognito">

在 Cognito 控制台打开你的用户池，创建一个 **Mobile app** 应用类型的客户端。这是控制台里的公共客户端类型（PKCE，无客户端密钥），也正是桌面应用需要的类型：**Traditional web application** 类型会生成客户端密钥，此后 Cognito 在每次令牌请求上都要求这个密钥，而 Claude Desktop 作为公共客户端从不发送密钥，并且密钥创建后无法移除，所以用 web 类型客户端登录总会在令牌交换这一步失败。Cognito 对重定向 URI 做精确匹配（包括端口），所以选一个固定端口（例如 `53180`），把 `http://127.0.0.1:53180/callback` 填为返回 URL（Cognito 允许 `127.0.0.1` 使用明文 `http`），并在下文的 Claude Desktop 中设置同一端口。

创建完成后，打开该应用客户端的 **Login pages** 配置，启用 OpenID Connect 作用域 `openid`、`profile` 和 `email`。用户池还需要在 **Branding > Domain** 下配置一个域，因为 Cognito 的 authorize 与 token 端点都挂在这个域上；签发者 URL 处的 discovery 文档会自动指向它们。

签发者是 `https://cognito-idp.REGION.amazonaws.com/USER_POOL_ID`，签名密钥位于 `https://cognito-idp.REGION.amazonaws.com/USER_POOL_ID/.well-known/jwks.json`。稳定的用户 id 声明是 `sub`；对于用户池组中的用户，组成员关系放在 `cognito:groups` 声明里。

</TabItem>
</Tabs>

### 2. 配置 LiteLLM 校验令牌

用一个 `issuers` 条目向 LiteLLM 描述身份提供商（需要 LiteLLM v1.89.0 或更高）。每个条目把一个 `iss` 值绑定到它的签名密钥和受众，并携带该提供商的声明字段名，因此多个提供商可以并存。受众就是你注册的客户端 id：ID 令牌的 `aud` 是它被签发给的客户端，校验它才能防止同一个租户里为其他应用签发的令牌打到你的网关上。

<Tabs>
<TabItem value="entra" label="Microsoft Entra ID">

```yaml title="config.yaml"
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_upsert: true
    issuers:
      - issuer: https://login.microsoftonline.com/YOUR_TENANT_ID/v2.0
        jwks_url: https://login.microsoftonline.com/YOUR_TENANT_ID/discovery/v2.0/keys
        audience: YOUR_CLIENT_ID
        user_id_jwt_field: oid
        user_email_jwt_field: email
        team_ids_jwt_field: groups

model_list:
  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: {{anthropic_large}}
    litellm_params:
      model: anthropic/{{anthropic_large}}
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: claude-haiku-4-5
    litellm_params:
      model: anthropic/claude-haiku-4-5
      api_key: os.environ/ANTHROPIC_API_KEY
```

</TabItem>
<TabItem value="okta" label="Okta">

```yaml title="config.yaml"
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_upsert: true
    issuers:
      - issuer: https://YOUR_ORG.okta.com
        jwks_url: https://YOUR_ORG.okta.com/oauth2/v1/keys
        audience: YOUR_CLIENT_ID
        user_id_jwt_field: sub
        user_email_jwt_field: email
        team_ids_jwt_field: groups

model_list:
  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: {{anthropic_large}}
    litellm_params:
      model: anthropic/{{anthropic_large}}
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: claude-haiku-4-5
    litellm_params:
      model: anthropic/claude-haiku-4-5
      api_key: os.environ/ANTHROPIC_API_KEY
```

</TabItem>
<TabItem value="cognito" label="AWS Cognito">

```yaml title="config.yaml"
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_upsert: true
    issuers:
      - issuer: https://cognito-idp.REGION.amazonaws.com/USER_POOL_ID
        jwks_url: https://cognito-idp.REGION.amazonaws.com/USER_POOL_ID/.well-known/jwks.json
        audience: YOUR_CLIENT_ID
        user_id_jwt_field: sub
        user_email_jwt_field: email
        team_ids_jwt_field: cognito:groups

model_list:
  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: {{anthropic_large}}
    litellm_params:
      model: anthropic/{{anthropic_large}}
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: claude-haiku-4-5
    litellm_params:
      model: anthropic/claude-haiku-4-5
      api_key: os.environ/ANTHROPIC_API_KEY
```

上面这份配置校验的是 ID 令牌，即默认的 bearer 凭据。如果你在 Claude Desktop 中改设 `bearerTokenType: access_token`，请把 `audience: YOUR_CLIENT_ID` 换成 `disable_audience_validation: true`，因为 Cognito 的访问令牌带的是 `client_id` 声明而没有 `aud` 声明；同一个条目同时设置这两个键的配置会被 LiteLLM 拒绝。

</TabItem>
</Tabs>

`jwks_url` 是可选的：不填时，LiteLLM 会从 `{issuer}/.well-known/openid-configuration` 读取 `jwks_uri`。无论哪种方式，LiteLLM 都要通过网络从身份提供商拉取签名密钥，所以代理所在的网络必须能对它发起出站 HTTPS；在锁紧的 VPC 里，请放行这条出站流量，否则最早的几个认证请求会一直等密钥直到失败。`user_id_upsert: true` 会在首个请求时创建 LiteLLM 用户，因此花费按人在 **Internal Users** 下累计，`oid` 或 `sub` 值也会落在每一条花费日志上；`user_allowed_email_domain: yourcompany.com` 会拒绝来自其他邮件域的令牌。`team_ids_jwt_field: groups` 把令牌中的组成员关系变成 LiteLLM 团队成员关系：创建一个 `team_id` 等于该组 id 的团队（Entra 组对象 id、Okta 组名），该团队的 `models`、`max_budget`、速率限制和 MCP 服务器权限就会作用于组里的每个人。LiteLLM 在令牌第一次带上该组时把用户加入团队，因此用户也会出现在团队成员列表里；只属于一个团队的用户，即使后续令牌省略了该声明，也仍会解析到这个团队。组的声明匹配不到任何团队的令牌仍会被接受为该用户，但没有团队预算、也没有任何 MCP 服务器，所以不需要团队就删掉这一行。`iss` 匹配不到任何条目的令牌会回退到 `JWT_PUBLIC_KEY_URL`、`JWT_AUDIENCE` 和 `JWT_ISSUER` 环境变量——这正是 [JWT 认证](../proxy/token_auth.md)描述的单提供商配置，在这里同样可用。

:::warning[`public_key_url` 和 `audience` 不是 `litellm_jwtauth` 的配置键]
Anthropic 的网关指南把 `public_key_url` 和 `audience` 直接写在 `litellm_jwtauth` 下面。LiteLLM 没有这些键，启动时会报 `ValueError: Invalid arguments provided: ...` 并点名 `public_key_url` 和 `audience`，直接拒绝启动。请像上文那样把它们放进 `issuers` 条目，或者把 `JWT_PUBLIC_KEY_URL` 和 `JWT_AUDIENCE` 设为环境变量。
:::

### 3. 配置 Claude Desktop

打开配置窗口：先 **Help > Troubleshooting > Enable Developer Mode**，再 **Developer > Configure Third-Party Inference…**。在 **Connection** 区把 **Inference provider** 设为 **Gateway**，**Gateway base URL** 填你的代理 URL，**Credential kind** 选 **Interactive sign-in**——这会隐藏 API 密钥输入框并展开 **Gateway SSO IdP (OIDC)**：填入第 1 步拿到的 **Client ID** 和 **Issuer URL**；**Scopes** 留空即为默认值 `openid profile email offline_access`（Cognito 例外：要显式填 `openid profile email`，因为 Cognito 没有 `offline_access` 作用域，请求了它登录会以 `invalid_scope` 失败；不过 Cognito 无论如何都会签发刷新令牌）；Okta 和 Cognito 还要填 **Redirect port**（`53180`）。**Apply Changes** 把配置写入这台设备，试用这就够了；**Export** 则生成用于整个设备群的托管配置（见[推广到整个设备群](#rolling-out-to-a-fleet)）。

导出的这些键（以 macOS `.mobileconfig` 负载为例）：

```xml
<key>inferenceProvider</key>
<string>gateway</string>
<key>inferenceGatewayBaseUrl</key>
<string>https://your-litellm-proxy.com</string>
<key>inferenceCredentialKind</key>
<string>interactive</string>
<key>inferenceGatewayOidc</key>
<string>{"issuer":"https://login.microsoftonline.com/YOUR_TENANT_ID/v2.0","clientId":"YOUR_CLIENT_ID"}</string>
```

Okta 对应的 JSON 是 `{"issuer":"https://YOUR_ORG.okta.com","clientId":"YOUR_CLIENT_ID","redirectPort":53180}`；Cognito 对应的是 `{"issuer":"https://cognito-idp.REGION.amazonaws.com/USER_POOL_ID","clientId":"YOUR_CLIENT_ID","redirectPort":53180,"scopes":"openid profile email"}`。`inferenceGatewayOidc` 是单个键，它的值是一个 JSON 字符串（Windows 上是 `REG_SZ`，Linux 的 `managed-settings.json` 里是原生对象）；`inferenceGatewayOidc.clientId` 这类点分键永远不会被读取。`bearerTokenType` 保持默认值 `id_token`，这正是 `issuers` 条目所校验的东西；Google Workspace 在这里需要 `access_token`，因为它在刷新时不会签发新的 ID 令牌，用 `id_token` 的话用户每小时都会被要求重新登录。

这段 JSON 还接受 `redirectHost: "localhost"`，把回调地址挪到 `http://localhost:PORT/callback`，适用于注册的重定向 URI 用的是 `localhost` 的身份提供商。在 Entra 上，`inferenceGatewayOidcAuthFlow: broker` 会通过操作系统的身份代理（Windows 上的 Web Account Manager、macOS 上的 Company Portal）而不是浏览器登录，可满足要求受管设备的条件访问（Conditional Access）策略；此时应用注册还需要在同一平台下添加代理重定向 URI `ms-appx-web://Microsoft.AAD.BrokerPlugin/YOUR_CLIENT_ID` 和 `msauth.com.anthropic.claudefordesktop://auth`，而 Linux 没有身份代理。

Claude Desktop 2.7032.0 重命名了这些键：`inferenceCredentialKind: external-idp`（JSON 放在 `inferenceIdpOidc` 里），以及替代 `inferenceGatewayOidcAuthFlow` 的 `inferenceIdpAuthFlow`。上文那些旧键没有设定退役日期、继续有效，新版本会把它们读作 `external-idp`，所以在设备群里的每台设备都升级到 2.7032.0 或更高之前可以一直沿用；应用内窗口对这个选项显示的名称仍然是 **Interactive sign-in**。旧配置留下、设置了 `inferenceGatewayAuthScheme: sso` 的 profile 必须在 2026 年 10 月 7 日前改用 `inferenceCredentialKind`；过了这个日期，应用会把该值报告为无效，并且在没有其他凭据键的情况下，不带任何凭据地发起网关连接。

### 4. 验证

下次启动时，用户会看到 **Sign in to your organization**，在浏览器中完成登录，回到应用后模型选择器里已经填好了你代理上的模型。在 LiteLLM 管理界面里，**Logs** 会把每个请求归到该用户的 id 下，**Internal Users** 里能看到已创建的用户及其花费。这些端点也可以在 shell 里用你的提供商为该客户端 id 签发的任意 ID 令牌来验证：

```bash
curl https://your-litellm-proxy.com/v1/models \
  -H "Authorization: Bearer $ID_TOKEN" -H "anthropic-version: 2023-06-01"

curl -N https://your-litellm-proxy.com/v1/messages \
  -H "Authorization: Bearer $ID_TOKEN" -H "anthropic-version: 2023-06-01" -H "content-type: application/json" \
  -d '{"model":"{{anthropic}}","max_tokens":64,"stream":true,"messages":[{"role":"user","content":"hello"}]}'
```

第一个请求返回 Anthropic 形态的模型列表，选择器正是基于它构建的；第二个请求流式返回一条回复。带 `Audience doesn't match` 的 `401` 表示令牌签发给的客户端 id 与 `audience` 中的不一致；`Missing JWT Public Key URL from environment.` 表示令牌的 `iss` 没有匹配到任何 `issuers` 条目；`Token Expired` 是应用会自行解决的状态——刷新令牌即可，刷新失败时则会提示 **Sign in again**。

## 方案 B：静态虚拟密钥

[虚拟密钥](../proxy/virtual_keys.md)适合概念验证、共享工位，或者已经在按团队发放密钥的网关。同一份托管配置上的所有人共用这把密钥和它的预算，而轮换密钥意味着重新推送一份配置——这正是设备群最终都会走向单点登录的原因。

在 LiteLLM 管理界面的 **Virtual Keys > + Create New Key** 下创建密钥，限定到 Claude 模型并设置 `max_budget`，然后复制它。在 Claude Desktop 中，先在 **Help > Troubleshooting** 下启用 Developer Mode，打开 **Developer > Configure Third-Party Inference…**，把 **Inference provider** 设为 **Gateway**，填入 **Gateway base URL**，并把密钥填为 **Gateway API key**，**Credential kind** 保持 **Static API key**、**Gateway auth scheme** 保持 **Bearer**（LiteLLM 也接受 `x-api-key`），然后点击 **Apply Changes**。

<img src="https://colony-recorder.s3.amazonaws.com/files/2026-04-22/64274593-33e6-4a7b-a7f3-a08f8aea8209/ascreenshot_8a9c909a978544888dafb6e0c7e3f468_text_export.jpeg" alt="Enable Developer Mode under Help > Troubleshooting" style={{ maxWidth: '700px', marginBottom: '20px' }} />

<img src="https://colony-recorder.s3.amazonaws.com/files/2026-04-22/dbb36dff-bbbe-4ddd-b30e-25b2c41bff47/ascreenshot_a7516b203052432f9a1d08cbe92cd214_text_export.jpeg" alt="Developer > Configure Third-Party Inference" style={{ maxWidth: '700px', marginBottom: '20px' }} />

<img src="https://colony-recorder.s3.amazonaws.com/files/2026-04-22/2d0daa12-d874-42ca-bc3e-f38c27c701e4/ascreenshot_8c8be28828974c10ab53124fa13e67c3_text_export.jpeg" alt="Gateway URL and API key fields" style={{ maxWidth: '700px', marginBottom: '20px' }} />

<img src="https://colony-recorder.s3.amazonaws.com/files/2026-04-22/6a5b1233-de81-48be-8a17-e026d3dd9b49/ascreenshot_23dbd432db6d4f90ab5b0d598edd5a40_text_export.jpeg" alt="Create a virtual key in the LiteLLM UI" style={{ maxWidth: '700px', marginBottom: '20px' }} />

<img src="https://colony-recorder.s3.amazonaws.com/files/2026-04-22/9e72faf1-0b5e-49d5-8ac4-b64dcd2b2f94/ascreenshot_813a1b584a1f4523ab7f7702f5985be0_text_export.jpeg" alt="Claude Desktop connected through LiteLLM" style={{ maxWidth: '700px', marginBottom: '20px' }} />

导出的形态是 `inferenceProvider: gateway`、`inferenceGatewayBaseUrl` 和 `inferenceGatewayApiKey`，只有当你选了 `x-api-key` 时才额外有 `inferenceGatewayAuthScheme: x-api-key`。此后，请求会以这把密钥的名义出现在 **Logs** 和 **Usage** 里。

## 模型选择器中的模型 {#models-in-the-picker}

Claude Desktop 通过 `GET /v1/models` 构建选择器，只保留 id 中包含 `claude` 或 `anthropic` 的条目（不区分大小写），所以起作用的是你 `model_list` 里的 `model_name`，而不是背后的上游 id：由 Bedrock 或 Vertex AI 提供的 `{{anthropic}}` 能通过，`smart-router` 则不行。LiteLLM 不会返回能让不透明别名通过过滤的 `anthropic_family_tier` 字段，所以要么在名字里带上 `claude`，要么把模型列进 `inferenceModels`——后者会以你给出的条目精确替代模型发现（第一个是默认项）。LiteLLM 在每个模型上会返回 `display_name`（部署未设置 `model_info.display_name` 时就是 `model_name`）和来自模型信息的 `max_input_tokens`；应用把 `max_input_tokens` 达到 1,000,000 以上的发现模型视为支持 1M，因此 `{{anthropic}}` 和 `{{anthropic_large}}` 仅凭模型发现就能拿到 1M 选择器条目。手写的 `inferenceModels` 列表长这样：

```json
[
  {"name": "{{anthropic}}", "supports1m": true},
  {"name": "{{anthropic_large}}", "labelOverride": "Opus 5 via LiteLLM"},
  {"name": "claude-haiku-4-5"}
]
```

`supports1m` 会为该模型增加第二个 1M 上下文选择器条目（字符串简写 `"{{anthropic}}[1m]"` 效果相同）；只能在 `name` 与你代理返回的 id 完全一致、且部署确实接受 1M token 请求时才设置它，再加 `prefer1m: true` 可让 1M 条目成为默认选项。`anthropicFamilyTier`（`sonnet`、`opus`、`haiku`、`fable`、`mythos`）配合 `isFamilyDefault: true`，告诉应用裸档位别名（如 sonnet）应解析到哪个条目。Claude for Teams 或 Enterprise 组织还需要把每个网关模型名加进 `availableModels` 允许清单，否则会显示为灰色不可选；[搭配 Claude Code 与 Claude Desktop 使用 Auto Router](./claude_code_autorouter.md)介绍了允许清单规则，以及如何把 auto router 放在一个选择器可接受的名字后面。LiteLLM 后面的非 Claude 模型，只要 `model_name` 包含 `claude`，也能以同样方式工作；给这些条目加上 `drop_params: true`，这样 Cowork 和 Code 会话发送的 Anthropic 专属请求字段在提供商没有对应物时会被丢弃，而不是让整个请求失败。

## 经由 LiteLLM MCP 网关的 MCP 服务器 {#mcp-servers-through-the-litellm-mcp-gateway}

Claude Desktop 上的受管 MCP 服务器对应 `managedMcpServers` 条目。把它们指向 LiteLLM 的 [MCP 网关](../mcp.md)而不是各个上游服务器，就能让 MCP 流量与推理共享同一套日志、访问控制和身份。LiteLLM 把所有已配置的服务器都暴露在一个 streamable HTTP 端点上，即 `https://your-litellm-proxy.com/mcp`，用同一份 bearer 凭据认证；`x-mcp-servers` 请求头可以把一个条目收窄到指定服务器（按服务器的路径 `/mcp/<server_name>` 也能做到），工具则以 `<server>-<tool>` 的形式出现。

```yaml title="config.yaml"
mcp_servers:
  deepwiki:
    url: https://mcp.deepwiki.com/mcp
    transport: http
  github:
    url: https://api.githubcopilot.com/mcp
    transport: http
    auth_type: bearer_token
    auth_value: os.environ/GITHUB_TOKEN
```

对服务器的访问是授予出来的，而不是默认就有：登录用户只能看到其团队、密钥或组织被允许使用的服务器，其余服务器在 `tools/list` 中根本不出现。使用单点登录时，授权挂在令牌中的组映射到的那个团队上，所以请创建这个团队，并把服务器放进它的 `object_permission`（同一次调用还会设置该组能用的模型和预算）：

```bash
curl -X POST https://your-litellm-proxy.com/team/new \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" -H "content-type: application/json" \
  -d '{"team_id": "GROUP_ID_FROM_THE_TOKEN", "team_alias": "Claude Desktop users",
       "models": ["{{anthropic}}", "{{anthropic_large}}", "claude-haiku-4-5"], "max_budget": 500,
       "object_permission": {"mcp_servers": ["deepwiki", "github"]}}'
```

低风险的服务器也可以用 `allow_all_keys: true` 对所有人开放（[公共 MCP 服务器](../mcp_control.md#公共-mcp-服务器allow_all_keys)），[MCP 访问控制](../mcp_control.md)则涵盖访问组与按工具划分的权限。在 Claude Desktop 一侧，静态虚拟密钥写在该条目的 headers 里：

```json
[
  {
    "name": "litellm",
    "transport": "http",
    "url": "https://your-litellm-proxy.com/mcp",
    "headers": {"Authorization": "Bearer sk-...", "x-mcp-servers": "deepwiki,github"}
  }
]
```

静态 headers 无法携带登录用户本人的令牌，所以单点登录的设备群改用 `headersHelper`：这是一个由 Claude Desktop 执行的可执行文件，它把 headers 以扁平 JSON 对象的形式打印出来，按 `headersHelperTtlSec` 设定的周期重跑，服务器回答 401 或 403 时也会重跑（需要 Claude Desktop 1.46388.1 或更高）。让这个辅助程序为同一个应用注册获取 ID 令牌，聊天与 MCP 的花费就能落在同一个 LiteLLM 用户上。`toolPolicy` 是一张从工具名到 `allow`、`ask` 或 `blocked` 的映射，用来按工具设置确认策略。需要用户自己登录上游（GitHub、Atlassian 等）的服务器，可以在按服务器的 URL `https://your-litellm-proxy.com/mcp/<server_name>` 上设置 `"oauth": true`，配合 LiteLLM 的 [MCP OAuth 透传](../mcp_oauth_passthrough.md)或[网关托管的 DCR 桥接](../mcp_oauth_passthrough.md#gateway-hosted-sign-in-dcr-bridge)；只有当服务器对未认证请求回答 HTTP 401 时，Claude Desktop 才会启动该登录流程，回调地址是回环的 `http://127.0.0.1:53280/callback`。标记为 `available_on_public_internet: false` 的服务器会对私有网段之外（或你设置的 `mcp_internal_ip_ranges` 之外）的调用方隐藏，公网上的笔记本就只能看到其余的服务器（[公网上的 MCP 服务器](../mcp_public_internet.md)）。

Claude Desktop 内置的连接器（`"server": "microsoft365"`、`"github"`、`"websearch"`）在应用内部直接调用相应厂商自己的 API，从不经过 LiteLLM；只有 `url` 条目才会经过它。想让 GitHub 或 Microsoft 365 的流量也归 LiteLLM 管，可以把厂商的 MCP 服务器配置为代理上的一个 `mcp_servers` 条目，再让一个 `url` 条目指向它。

在网关部署上，Claude Desktop 会保持 MCP 工具搜索关闭，于是每个服务器的每一个工具 schema 都会内联进每个请求，带很多 MCP 工具的会话每一两轮就要压缩一次上下文。`toolSearchEnabled: true`（需要 Claude Desktop 1.21459.0 或更高）改为按需加载 schema；此后请求会在 `anthropic-beta` 中携带 `tool-search-tool-2025-10-19` 值，并包含延迟工具加载与 `tool_reference` 内容块，LiteLLM 会在 `/v1/messages` 上把这些转发给 Anthropic 部署。

## 推广到整个设备群 {#rolling-out-to-a-fleet}

配置窗口中的 **Export** 会把你刚应用的配置转换成 MDM 期望的模板：macOS 的 `.mobileconfig`、Windows 的 `.reg` 文件或 ADMX，或 Intune OMA-URI JSON。托管配置在 macOS 上读取自 `/Library/Managed Preferences/<user>/com.anthropic.claudefordesktop.plist`，Windows 上是 `HKLM\SOFTWARE\Policies\Claude`（或 `HKCU`），Linux 上是 `/etc/claude-desktop/managed-settings.json`；而 **Apply Changes** 写入的是 `~/Library/Application Support/Claude-3p/configLibrary/`、`%LOCALAPPDATA%\Claude-3p\configLibrary\` 和 `~/.config/Claude-3p/configLibrary/`。`bootstrapUrl` 让设备从你自建的服务器而不是 MDM 配置文件获取同一份配置；LiteLLM 目前不提供 bootstrap 端点。Anthropic 的 [Enterprise Admin Console](https://claude.com/docs/third-party/claude-desktop/admin-console)（beta 中）是第三条路，既不需要配置文件也不需要服务器：由 Anthropic 托管配置，每位用户用工作邮箱的 Claude 账号登录一次后，应用就会为其所在组下载设置。MDM 配置文件里只要设置了更新键以外的任何键，设备就会忽略该控制台。

在 LiteLLM 后面还有两个键值得注意。`inferenceCustomHeaders` 是一个 JSON 对象，其中的额外请求头会随每次推理与发现请求一起发送（只能放路由与租户类请求头，绝不能放凭据），配置就是靠它在每个请求上盖上 `x-litellm-tags` 戳记；[标签预算](../proxy/tag_budgets.md)、[标签路由](../proxy/tag_routing.md)和 Usage 页面都按它分组，`{"x-litellm-tags": "claude-desktop,finance"}` 就能让一个部门拥有自己的预算，无需单设密钥或团队。`inferenceStreamIdleTimeoutSec`（300 到 1800）延长 Cowork 或 Code 会话在流式响应上等待模型输出的时长，但前提是 LiteLLM 在上游模型沉默期间写入 SSE 保活心跳——这默认是关闭的；在 `litellm_settings` 下设置 `sse_keepalive_ping_interval_seconds: 15` 可以对所有部署开启它（[保活心跳](../proxy/timeout.md#为空闲流式连接发送保活心跳)）。没有任何内容的响应仍按默认超时处理。

## 迁移用户的 claude.ai 聊天记录 {#bringing-users-claudeai-chats-over}

从个人 Claude 订阅迁到网关的用户，一开始看到的是空的侧边栏。标准版 Claude Desktop 把聊天记录存在该账号的 claude.ai 上，而启用第三方推理的 Claude Desktop 没有 Anthropic 账号，会把 Chat 和 Cowork 的历史保存在设备上（macOS 上位于 `~/Library/Application Support/Claude-3p/`）。切换不会删除任何东西：旧聊天在 claude.ai 上仍可查看，两种模式也能在同一台机器上共存——登录界面上的 Anthropic 选项可以随时切回标准版，网关数据不受影响。只是这些旧记录不会自己出现在网关版应用里。

Anthropic 正是为这种迁移提供了导入功能，默认关闭。请把 `claudeAiImport` 加入托管配置（MDM 配置文件或 bootstrap 响应——Anthropic 的参考文档说明该键从这两处读取）；如果 Chat 还没开，再加上 `chatTabEnabled`，因为在第三方推理模式下 Chat 界面默认是关的。`claudeAiImport` 是单个键，其值是一个 JSON 对象，形式与上文的 `inferenceGatewayOidc` 相同（`.mobileconfig` 或 `.reg` 里是 JSON 字符串，bootstrap 响应或 `managed-settings.json` 里是原生对象），需要 Claude Desktop 1.10628.0 或更高：

```json
{
  "chatTabEnabled": true,
  "claudeAiImport": {"enabled": true, "exportEnabled": true, "bannerBehavior": "show"}
}
```

`bannerBehavior` 让迁移变成用户自助完成的事：`show` 会在新聊天或新任务顶部放一条导入提示，用户不需要知道设置页的存在；`detect` 则只在装有早期 Claude 安装所留下会话的机器上显示。不设置它，应用就不会显示任何提示。

之后每位用户打开 **Settings > Import & export**，点击 **Import…**，并在向导中登录 claude.ai；**Fetch export** 会拉取他的聊天与项目，复制到网关版应用中。不想在应用里登录 claude.ai 的用户，可以在 claude.ai 的 **Settings > Privacy > Export data** 下载 zip（邮件里的链接 24 小时有效），再用 **Choose file…** 选中它；同一个向导也会拾取早期标准版安装留在机器上的 Cowork 和 Code 会话。导入的聊天从侧边栏打开，点击 **Trust and resume** 后即可继续对着你的代理对话。导入是一次性复制，可以重跑而不会产生重复项；附件和项目知识文件永远不会跟过来（这是 claude.ai 的策略，两条路径都适用）；claude.ai Team 或 Enterprise 工作区的成员，只有当所有者在工作区的数据与隐私设置中打开 **Allow members to export their own data** 之后才能导出。`exportEnabled` 会在同一个设置页加上 **Export…**，把这台机器上的聊天与会话打包成 zip，便于通过同一个向导迁移到另一台设备。Anthropic 的[导入指南](https://claude.com/docs/third-party/claude-desktop/import)每一步都有截图。

## 提示词缓存

Cowork 和 Code 会话每一轮都会发送 `cache_control` 断点，让提供商复用工具定义、系统提示词和此前的轮次，而不是把它们当新输入重新计费；LiteLLM 会在 `/v1/messages` 上转发这些断点。会话的第一次请求之后，大多数响应的 `usage` 里 `cache_read_input_tokens` 应远大于零。如果每一轮都是零，说明断点之前有什么在请求之间发生了变化，最常见的是某个回调或防护栏在每个请求上改写系统提示词或工具列表——请检查服务 Claude 模型的这条路由上到底跑了什么。

## 用量归属

单点登录下，每个请求都归属于从令牌 upsert 出来的 LiteLLM 用户，当 groups 声明映射到某个团队时也归属于该团队，于是 **Usage** 能按人和按团队拆分花费，预算也在两个层级上分别生效。静态密钥下，密钥就是归属单位，按团队或按用途一把密钥、各自配 `max_budget`，是实践中可用的粒度。两种方式下，来自 `inferenceCustomHeaders` 的 `x-litellm-tags` 都能加第三个维度（比如部门或成本中心），而不改变认证者是谁。

## 故障排查

**模型选择器为空，或连接测试通过却看不到任何 Claude 模型**。模型发现只保留 id 中包含 `claude` 或 `anthropic` 的条目；请重命名 `model_name` 或设置 `inferenceModels`。低于 v1.98.0 的 LiteLLM 只以 OpenAI 形态回答 `/v1/models`，应用无法解析；请升级，或设置 `inferenceModels` 让应用跳过发现。

**登录成功、标签页关闭，但 `GET /v1/models` 回答 401**。代理的 `general_settings` 下没有 `enable_jwt_auth: true`，于是 bearer 令牌落到虚拟密钥认证上、密钥查找失败；登录看起来仍然正常，因为浏览器那一步只涉及身份提供商。较新的 LiteLLM 版本会在 401 响应体里说明这一点："This key has the structure of a JWT, but JWT auth is not enabled on this proxy"。把第 2 步的 JWT 配置加上即可。

**浏览器落在身份提供商自己的错误页上，显示 `redirect_mismatch`**。客户端上没有注册这个回调，或者提供商对端口做精确匹配而 Claude Desktop 挑了一个临时端口。用固定端口注册 `http://127.0.0.1:PORT/callback`，并把该端口填为 **Redirect port**；Okta 和 Cognito 都是精确匹配。

**（Cognito）登录直接弹回 `127.0.0.1`，带 `error=invalid_request&error_description=invalid_scope`**。请求申请了应用客户端没有的作用域。要么是 **Scopes** 留空了，默认集合会申请 `offline_access`，而 Cognito 不支持它；要么是 OIDC 作用域没有在应用客户端的 **Login pages** 配置里启用。把 **Scopes** 设为 `openid profile email`，并在应用客户端上启用这三个作用域。

**每个请求都报 `Authentication Error, Missing JWT Public Key URL from environment.`**。令牌的 `iss` 没有匹配到任何 `issuers` 条目（把令牌中的 `iss` 声明与 `issuer` 值对比一下；Entra 令牌末尾带 `/v2.0`），也没有设置 `JWT_PUBLIC_KEY_URL` 回退。

**启动时报 `ValueError: Invalid arguments provided`，并点名 `public_key_url` 和 `audience`**。配置照抄了 Anthropic 的片段。把这两个值挪进一个 `issuers` 条目。

**报 `Authentication Error, Validation fails: Audience doesn't match`**。令牌签发给了别的客户端 id；`audience` 必须是 Claude Desktop 应用注册的客户端 id，且 `bearerTokenType` 必须保持 `id_token`，因为访问令牌的受众是它申请的那个 API。

**报 `Token Expired`，或用户每小时都被要求重新登录**。刷新需要 `offline_access` 作用域，默认作用域集合包含它；`id_token` 模式下自定义 `scopes` 值必须显式列出它。Google Workspace 在 `id_token` 模式下无论如何都会每小时重新提示；此时请用 `bearerTokenType: access_token`。

**报 `gateway SSO: server does not advertise device_authorization_endpoint`**。应用读不到 `inferenceGatewayOidc`（或 `inferenceIdpOidc`），通常是因为它被按点分键推送，或 JSON 无效。请在配置窗口里重新导出。

**报 `OIDC discovery failed (HTTP 404)` 或 `(HTTP 405)`**。`issuer` 填成了元数据 URI 而不是签发者基础 URL；去掉 `/.well-known/openid-configuration` 后缀。

**浏览器显示 Connected，应用却报 `Token exchange failed (HTTP 401)`**。身份提供商注册的是机密（Web）客户端，期待一个密钥。请改为注册 Native application（Okta）、Mobile and desktop applications 平台（Entra）或 Mobile app 客户端（Cognito）；客户端类型创建后无法更改，Cognito 的客户端密钥创建后也无法移除，所以只能新建一个客户端。

**刚启用 JWT 认证后，`GET /v1/models` 不可达或超时，而此前网关一直秒答**。第一个需要校验的请求会让代理从 `jwks_url` 拉取签名密钥，而代理网络到身份提供商的出站流量被封，就会卡住这次拉取。在代理容器里执行 `curl -m 5 <jwks_url>` 应能拿到密钥集合；如果一直挂着，就放行这条出站流量。

**LiteLLM MCP 端点上的 `tools/list` 返回为空**。登录用户在任何服务器上都没有授权：令牌中的组没有匹配到团队，或团队的 `object_permission` 里没有列 `mcp_servers`。把这些服务器加进团队，或在服务器上设置 `allow_all_keys: true`。

**请求非 Claude 模型时失败并返回 400**。Cowork 和 Code 会话会发送 Anthropic 专属字段；在该 `model_list` 条目上设置 `drop_params: true`。

**1M 上下文窗口条目不见了**。走模型发现时，是模型在 LiteLLM 模型信息里的 `max_input_tokens` 低于 1,000,000；走 `inferenceModels` 时，是 `supports1m` 所在条目的 `name` 与你代理返回的 id 不是完全一致。

**从个人 Claude 订阅迁到网关的用户看不到任何旧聊天**。没有删除任何东西；聊天仍存在该账号的 claude.ai 上，网关版应用保存的是自己的本地历史。打开 `claudeAiImport`，并让用户执行 **Settings > Import & export > Import…**（见[迁移用户的 claude.ai 聊天记录](#bringing-users-claudeai-chats-over)）。

**Settings > Import & export 提示此部署未启用导入**。托管配置里缺少 `claudeAiImport`，或它的 `enabled` 不是 `true`；设备上的托管配置优先于任何本地应用的设置，所以这个键必须写进托管配置里。

## 相关文档

- [JWT 认证](../proxy/token_auth.md)：所有 `litellm_jwtauth` 选项，包括角色映射与 JWT 到虚拟密钥的映射
- [虚拟密钥](../proxy/virtual_keys.md)
- [MCP 网关](../mcp.md)、[MCP 访问控制](../mcp_control.md)与 [MCP OAuth 透传](../mcp_oauth_passthrough.md)
- [搭配 Claude Code 与 Claude Desktop 使用 Auto Router](./claude_code_autorouter.md)
- [Claude Code 快速上手](./claude_responses_api.md)
- Anthropic 面向第三方推理版 Claude Desktop 的[网关指南](https://claude.com/docs/third-party/claude-desktop/gateway)、[配置参考](https://claude.com/docs/third-party/claude-desktop/configuration)、[MCP 服务器与扩展](https://claude.com/docs/third-party/claude-desktop/extensions)和[导入指南](https://claude.com/docs/third-party/claude-desktop/import)
