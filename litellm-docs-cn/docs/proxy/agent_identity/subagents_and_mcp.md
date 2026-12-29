---
title: 子智能体与 MCP
sidebar_label: 子智能体与 MCP
description: 配置多智能体委派：Okta 令牌交换、上游 MCP 服务器凭据，以及面向托管智能体的入站 Okta Cross App Access（ID-JAG）。
---

# 子智能体与 MCP

Microsoft Entra 每用户 MCP OAuth <SinceVersion v="1.105.0" /> · Okta 智能体链与 ID-JAG <SinceVersion v="1.114.0" />

本指南面向已在 LiteLLM 中跑通 Okta 或 Microsoft Entra 智能体的平台管理员。用下表判断哪些小节适用于你的身份提供商：

| 模式 | Okta | Microsoft Entra |
| --- | --- | --- |
| [通过每用户 OAuth 连接外部 MCP 服务器](https://docs.litellm.ai/docs/proxy/agent_identity/subagents_and_mcp#connect-an-external-mcp-server-with-per-user-oauth-okta-and-microsoft-entra) | 支持 | 支持 |
| [用 Okta `act` 链把工作委派给子智能体](https://docs.litellm.ai/docs/proxy/agent_identity/subagents_and_mcp#delegate-work-to-subagents-with-okta-act-chains-okta-only) | 支持 | 不支持 |
| [用 Okta ID-JAG 连接内部 MCP 服务器](https://docs.litellm.ai/docs/proxy/agent_identity/subagents_and_mcp#connect-an-internal-mcp-server-with-okta-id-jag-okta-only) | 支持 | 不支持 |
| [通过入站 Okta Cross App Access（ID-JAG）调用 LiteLLM](https://docs.litellm.ai/docs/proxy/agent_identity/subagents_and_mcp#call-litellm-with-inbound-okta-cross-app-access-id-jag-okta-only) | 支持 | 不支持 |

如果你还没有注册第一个智能体，请先完成 [Okta 设置](./okta_setup.md)或 [Microsoft Entra 设置](./entra_setup.md)。

## 开始之前

请确认你已具备：

- 一个可用的 LiteLLM 企业版（Enterprise）代理，已启用 PostgreSQL 和 Agent Identity。
- 你的 LiteLLM 主密钥（`<LITELLM_MASTER_KEY>`）。
- 至少一个通过 [Okta 设置](./okta_setup.md)或 [Microsoft Entra 设置](./entra_setup.md)注册的智能体。

## 用 Okta `act` 链把工作委派给子智能体（仅 Okta）

当聊天应用调用助手、助手又调用调研子智能体时，每一跳都会用 RFC 8693 令牌交换与 Okta 交换父令牌。Okta 会在令牌上保留原始员工，并把每个调用方智能体的 client ID 依次压入嵌套的 `act` 声明（claim）。

![多智能体委派链：聊天应用与助手交换令牌，助手与调研子智能体交换令牌，LiteLLM 强制执行已绑定子智能体自身的权限，同时在 agent_actor_chain 中记录最多 5 个令牌行为者 ID。](./subagent-chain.svg)

### LiteLLM 如何校验已绑定的子智能体链

当 LiteLLM 收到带有 `act` 链的令牌时，会执行以下检查：

1. **绑定行为者归属**：当最外层的 `act.sub` 匹配某个已绑定的 Okta 智能体时，权限归该子智能体所有，且令牌的 `cid` 必须与之匹配。如果最外层的 `act.sub` 没有绑定，LiteLLM 可以回退到一个符合条件的 `cid` 绑定。
2. **委派模式**：子智能体必须使用 `execution_mode: "delegated"` 或 `"both"`。
3. **调用方权限**：已登录员工必须有调用该子智能体的权限，可以直接授予其用户账户，也可以通过其所在团队授予。
4. **审计链日志**：LiteLLM 会把令牌 `act` 声明中最多 5 个调用方 ID 记录到花费日志的 `metadata.agent_actor_chain` 字段。该字段以逗号分隔的字符串存储，例如 `"0oa1research,0oa1assistant,0oa1chatapp"`。

### 注册助手与子智能体对

要配置两跳的助手与子智能体流程，请按以下步骤操作：

1. 注册助手，使用它自己的 Okta `client_id`（`0oa1assistant`）、`execution_mode: "delegated"`，以及它自己的 `object_permission`。
2. 注册子智能体，使用它自己的 Okta `client_id`（`0oa1research`）、`execution_mode: "delegated"`，以及范围更窄的 `object_permission`。
3. 把两个 `agent_id` 直接授予该员工，或者把两个 ID 都加入该员工所在团队的 `object_permission.agents`。

### 验证子智能体的花费日志

先通过助手发送一个请求，再通过子智能体发送第二个请求，然后检查 LiteLLM 花费日志：

- 助手调用会把 `metadata.actor_agent_id` 记录为助手的 `agent_id`。
- 子智能体调用会把 `metadata.actor_agent_id` 记录为子智能体的 `agent_id`，`metadata.verified_human_user_id` 保持不变，并且 `metadata.agent_actor_chain` 以逗号分隔的字符串记录最多 5 跳。

## 把智能体连接到 MCP 服务器

在下面两种凭据模式中，LiteLLM 会先检查 MCP 权限，然后为 MCP 服务器单独获取一份上游凭据。上游 MCP 服务器收到的是这份获取到的资源令牌，而不是智能体的网关令牌。

本指南涵盖每用户 OAuth 和 Okta `oauth2_id_jag`。其他 MCP 认证模式则可以使用为上游用途显式提供的凭据。

![LiteLLM 处每用户 OAuth 和 Okta ID-JAG 的 MCP 凭据边界：LiteLLM 检查智能体和用户的 MCP 权限，单独获取一份上游凭据（每用户 OAuth 或 Okta ID-JAG 资源令牌），并把这份获取到的令牌发送给 MCP 服务器。](./mcp-credential-boundary.svg)

### 通过每用户 OAuth 连接外部 MCP 服务器（Okta 和 Microsoft Entra）

当每位员工都要在外部工具（如 Linear 或 GitHub）上授权自己的账户时，请使用每用户 OAuth。

1. 按照 [MCP 每用户认证](../../mcp_per_user_auth.md)配置 MCP 服务器，并让员工连接其外部账户。
2. 把该 MCP 服务器或其 `mcp_access_groups` 授予智能体的 `object_permission`。
3. 把同一个 MCP 服务器或 `mcp_access_groups` 直接授予员工，或通过其团队授予。委派的 MCP 工具调用要求智能体和通过校验的员工都拥有访问权限。
4. 通过委派智能体发送一次工具调用。LiteLLM 会同时校验这两项授权，并把员工存储的 OAuth 令牌发送给 MCP 服务器。

### 用 Okta ID-JAG 连接内部 MCP 服务器（仅 Okta）

当 LiteLLM 需要在内部 MCP 服务器的 Okta 授权服务器上，用用户身份断言（identity assertion）换取上游令牌时，请使用 Okta Cross App Access（`oauth2_id_jag`）。

1. 在 `config.yaml` 中添加该 MCP 服务器，使用 `oauth2_id_jag` 和 `private_key_jwt` 认证。Okta 要求 ID-JAG 交换使用签名的 client assertion，而不是静态的 `client_secret`：

```yaml
mcp_servers:
  spend_service:
    url: "https://spend-mcp.internal.example.com/mcp"
    transport: "http"
    auth_type: "oauth2_id_jag"
    token_exchange_endpoint: "https://acme.okta.com/oauth2/v1/token"
    id_jag_resource_token_endpoint: "https://acme.okta.com/oauth2/<resource-auth-server-id>/v1/token"
    audience: "https://acme.okta.com/oauth2/<resource-auth-server-id>"
    client_id: "0oa1litellmrequestor"
    client_private_key: os.environ/XAA_PRIVATE_KEY
    client_private_key_id: "<jwks_kid>"
    client_assertion_signing_alg: RS256
    scopes: ["spend:read"]
```

其中：

- `token_exchange_endpoint` 是你的 Okta org 授权服务器令牌端点，用于第一跳。
- `id_jag_resource_token_endpoint` 是 MCP 服务器的资源授权服务器令牌端点，用于第二跳。
- `audience` 是资源授权服务器的标识符。
- `client_private_key` 和 `client_private_key_id` 是 LiteLLM 请求方应用的 PEM 私钥和密钥 ID。

2. 确保与 Okta 进行第一跳令牌交换时有可用的用户身份断言：可以在员工通过 SSO 登录时捕获，也可以为出站交换显式提供。

注意 IdP 令牌交换与 MCP 服务器调用之间的边界：

- 在 `oauth2_id_jag` 的 tools 路径上，LiteLLM 的解析器会先尝试把入站 bearer 令牌提取为交换主体，然后才检查 SSO 断言存储。
- 智能体的网关访问令牌并不是 Okta 在第一跳所期望的用户 ID 令牌，所以不要把它当作主体断言来用。
- 在单服务器 MCP 请求中，如果没有可用的主体断言，LiteLLM 会返回 `412 Precondition Failed`。

完整的 Okta 请求方应用配置请参见 [LiteLLM 作为请求方应用](../id_jag/requesting_app.md)和 [MCP ID-JAG](../../mcp_id_jag.md)。

## 通过入站 Okta Cross App Access（ID-JAG）调用 LiteLLM（仅 Okta）

Okta 智能体可以不必在每次请求中都携带自定义授权服务器的访问令牌，而是在 LiteLLM 的 `POST /token` 兑换 ID-JAG 断言。org JWKS URL 和客户端认证配置请参见 [LiteLLM 作为资源端应用](../id_jag/resource_app.md)。

### 入站 ID-JAG 的前提条件

在 `POST /token` 兑换断言之前，请确认以下各项全部满足：

- **Okta org issuer 已配置**：在 `general_settings.litellm_jwtauth.issuers` 下添加你的 Okta org issuer（`https://acme.okta.com`），并带上 `agent_identity_provider: okta`、`okta_org` 和通过校验的 `audience`。这个 org issuer 与直接 Okta 访问令牌所用的自定义授权服务器（`https://acme.okta.com/oauth2/default`）是分开的。漏掉 `okta_org` 或 `audience` 会导致 issuer 配置校验失败。
- **请求方应用已加入白名单**：把请求方 Okta 应用列入 `general_settings.litellm_jwtauth.id_jag_requesting_apps`。
- **网关 URL 和 Redis 已设置**：在 LiteLLM 上配置 `PROXY_BASE_URL` 和共享 Redis。
- **没有 JWT 到虚拟密钥的映射**：在该部署上禁用 JWT 到虚拟密钥（virtual key）的映射。把 IdP JWT 映射到虚拟密钥的部署无法使用这种授权方式。
- **资源与作用域匹配**：仅有来自直接 Okta 绑定的 `litellm.invoke` 作用域，无法通过对话调用的入站兑换。请在断言中请求裸的 `PROXY_BASE_URL` 资源，并在绑定所要求的作用域之外附带 `litellm:llm`；或者注册一个作用域要求相匹配的独立绑定。

### LiteLLM 如何标记并校验兑换后的令牌

当入站 ID-JAG 断言匹配到某个已注册的委派智能体绑定时，LiteLLM 会执行以下步骤：

1. LiteLLM 校验断言、检查 `required_scopes`，并检查通过校验的员工的调用方权限。
2. LiteLLM 在签发的 LiteLLM 访问令牌上打上 `agent_id` 和该绑定当前 `revision` 的标记。
3. 在之后每次使用该标记令牌的请求中，LiteLLM 都会检查智能体是否启用，以及 `binding.revision` 是否仍然匹配。

### 入站 ID-JAG：禁用与解绑的区别

禁用智能体与解绑其身份，对已标记的 ID-JAG 令牌有不同的影响：

| 操作 | API 负载 | 对绑定 `revision` 的影响 | 下次调用的报错 | 如何恢复访问 |
| --- | --- | --- | --- | --- |
| **禁用** | `{"enabled": false}` | 保持当前 `revision` 不变 | `Agent execution is disabled` | 设置 `{"enabled": true}`。已有的未过期标记令牌会重新可用。 |
| **解绑** | `{"identity": null}` | 将绑定标记为非激活、禁用智能体并轮换 `revision` | 解绑期间报 `Agent execution is disabled`；重新绑定后报 `Agent binding changed; redeem a new assertion` | 绑定一个新身份，设置 `{"enabled": true}`，然后在 `POST /token` 兑换新的 ID-JAG 断言。 |

这两种操作都不会取消已进入 LiteLLM 的请求，也不会在其他服务上吊销原始的 IdP 令牌。

## 接下来做什么？

- 在[最佳实践与故障排查](./best_practices.md)中查看生产环境安全与错误修复方法。
- 在 [LiteLLM 作为资源端应用](../id_jag/resource_app.md)和 [LiteLLM 作为请求方应用](../id_jag/requesting_app.md)中配置完整的 Okta Cross App Access。
