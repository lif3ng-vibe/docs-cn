---
title: ID-JAG
sidebar_label: 概览
---

# ID-JAG

ID-JAG（[Identity Assertion JWT Authorization Grant](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-identity-assertion-authz-grant)，身份断言 JWT 授权许可）允许一个应用代表已登录用户去访问另一个服务。身份提供商（IdP）负责批准这次交换，而目标服务的授权服务器在签发访问令牌之前，会应用自己的访问策略。

LiteLLM 既可以充当资源端应用，也可以充当请求方应用：

| 指南 | 使用场景 | LiteLLM 的职责 |
|-------|----------|------------------|
| [LiteLLM 作为资源端应用](./resource_app.md) | 应用需要通过 LiteLLM 运行推理，或访问 MCP 工具。 | 在 `POST /token` 接受 ID-JAG，并为该用户签发 LiteLLM 凭据。 |
| [LiteLLM 作为请求方应用](./requesting_app.md) | 使用 LiteLLM 的智能体需要访问一个带独立授权服务器的 MCP 服务器。 | 把用户的身份断言兑换成 ID-JAG，再用它换取 MCP 访问令牌。 |

:::info 何时使用 ID-JAG

当应用需要代表已登录用户执行操作，而你希望由 IdP 控制哪些应用可以请求访问时，使用 ID-JAG。IdP 与目标服务的授权服务器都必须支持 ID-JAG。

要用已有的 JWT 直接访问 LiteLLM，可以[把它的 claims 映射到用户与团队](https://docs.litellm.ai/docs/proxy/jwt_user_team_auth)，或[映射到虚拟密钥（virtual key）](../jwt_key_mapping.md)。至于与上游 MCP 服务器之间的其他令牌交换流程，见 [OBO 令牌交换](../../mcp_obo_auth.md)。

:::

## 工作原理

这次交换涉及四种角色：

| 角色 | 职责 |
|------|----------------|
| 请求方应用（requesting app，即 client） | 代表用户请求访问。 |
| IdP 授权服务器 | 校验用户的身份断言，并按其访问策略签发 ID-JAG。 |
| 资源授权服务器 | 校验 ID-JAG，应用自己的访问策略，并签发访问令牌。它的 issuer 标识就是 ID-JAG 的 `aud` claim。 |
| 资源服务器（resource server） | 接受访问令牌，用于授权 API 请求。 |

```mermaid
sequenceDiagram
    autonumber
    participant Client as Requesting app
    participant IdP as IdP authorization server
    participant RAS as Resource authorization server
    participant API as Resource server

    Note over Client,IdP: The user has signed in through SSO
    Client->>IdP: Exchange the user's identity assertion (RFC 8693)
    IdP->>IdP: Check access policy
    IdP-->>Client: ID-JAG for the resource authorization server
    Client->>RAS: Redeem ID-JAG (RFC 7523 jwt-bearer grant)
    RAS-->>Client: Access token
    Client->>API: Request with access token
    API-->>Client: Response
```

## 身份提供商配置

### Okta

Okta 将 ID-JAG 实现为 [Cross App Access（XAA）](https://developer.okta.com/docs/concepts/xaa/)。把请求方应用注册为 **AI agent**，并在资源端应用上启用 Cross App Access。管理员通过一个 **resource connection** 把两者连接起来，并选择允许的 scopes。

完整配置步骤见 [LiteLLM 作为资源端应用](./resource_app.md#get-started)或 [LiteLLM 作为请求方应用](./requesting_app.md#get-started)中 **Setup** 下的 **Okta** 一节。
