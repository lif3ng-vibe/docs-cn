---
title: 身份验证
sidebar_label: 概览
description: 选择用户和应用访问 LiteLLM 的身份验证方式。
---

# 身份验证

{/* keep-version-note */}

身份验证（authentication）用于识别调用 LiteLLM 或登录管理界面（Admin UI）的用户或应用。

在[访问管理](./access_management/inheritance.md)中配置该身份可以使用和管理的内容。

## 选择流程

| 流程 | 适用场景 | 指南 |
| --- | --- | --- |
| 虚拟密钥（virtual key） | 使用 LiteLLM 凭证调用网关。 | [使用虚拟密钥](./api_key_auth.md) |
| 单点登录（SSO） | 通过组织的身份提供商登录。 | [OIDC](./admin_ui_sso.md)、[SAML](./saml_sso.md) |
| 身份映射 | 将身份提供商的令牌映射为 LiteLLM 身份。 | [用户与团队](./jwt_user_team_auth.md)、[虚拟密钥](./jwt_key_mapping.md) |
| SPIFFE | 让工作负载使用其 SPIFFE JWT-SVID 调用网关（v1.116.0+）。 | [SPIFFE 工作负载](./spiffe_auth.md) |
| Agent Identity | 将每个 AI 智能体绑定到 Microsoft Entra（v1.105.0+）或 Okta（v1.114.0+）应用，强制执行智能体级权限，并审计被委托的调用。 | [Agent Identity](./agent_identity/overview.md) |
| ID-JAG | 让应用以已登录用户的身份跨服务执行操作。 | [ID-JAG](./id_jag/overview.md) |
| 自定义身份验证 | 使用你自己的处理程序对调用方进行身份验证。 | [自定义身份验证](./custom_auth.md) |
| 客户端证书 | 在入口处要求客户端证书，再用 LiteLLM 密钥对该请求授权。 | [基于 mTLS 的客户端身份验证](./deploy/mtls.md) |

可以使用[身份感知代理（Identity-Aware Proxy）](./deploy/iap/overview.md)在流量到达 LiteLLM 之前校验员工或工作负载的身份，随后 LiteLLM 再应用自己的身份验证与权限控制。

## 单点登录

使用基于 OAuth 2.0 构建的身份层 [OpenID Connect（OIDC）](./admin_ui_sso.md)登录管理界面。如果你的组织使用 SAML 登录，也可以改用 [SAML](./saml_sso.md)。

## 身份映射

应用可以直接把身份提供商的 JWT 发给 LiteLLM。LiteLLM 会校验该令牌，然后将其 claims 映射到[用户与团队](./jwt_user_team_auth.md)，或映射到一把已有的[虚拟密钥](./jwt_key_mapping.md)。

对于机器对机器（machine-to-machine）的请求，请映射那些标识应用或工作负载的 claims。

## 委托身份

[ID-JAG](./id_jag/overview.md) 用于连接以已登录用户身份行事的应用。当另一个应用需要代替该用户调用 LiteLLM，或 LiteLLM 需要为其调用某个 MCP 服务器时，可以使用它。

身份提供商与目标服务的授权服务器都必须支持 ID-JAG。
