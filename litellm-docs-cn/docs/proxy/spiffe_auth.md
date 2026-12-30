---
title: 认证 SPIFFE 工作负载
sidebar_label: SPIFFE 工作负载
description: 让工作负载使用从 SPIRE 获取的 JWT-SVID 调用 LiteLLM，并映射到虚拟密钥以获得模型访问、预算和花费追踪。
---

# 认证 SPIFFE 工作负载

<SinceVersion v="1.116.0" />

<EnterpriseFeature feature="JWT authentication" />

让服务和 Agent 使用它们已有的 [SPIFFE](https://spiffe.io/docs/latest/spiffe-about/overview/) 身份调用 LiteLLM。工作负载将其短期的 JWT-SVID 作为 Bearer Token 发送，因此你无需为它分发或轮换 LiteLLM 密钥。

## 工作方式

SPIFFE 为每个工作负载分配一个 ID，例如 `spiffe://example.org/agents/research-bot`。[SPIRE](https://spiffe.io/docs/latest/spire-about/) 这类签发方（issuer）用一个名为 JWT-SVID 的签名令牌来证明该 ID。LiteLLM 通过 [JWT 认证](./token_auth.md)校验它，并对设置了 `spiffe_trust_domain` 的签发方附加额外规则。

LiteLLM 会校验签名、签发方、受众（audience）和过期时间，然后检查 `sub` 是否为该签发方信任域中的 SPIFFE ID。该 ID 映射到一个[虚拟密钥](./virtual_keys.md)（virtual key），由它提供该工作负载可用的模型、MCP 服务器、预算和速率限制。

## 前提条件

你需要一个带 PostgreSQL 数据库的代理和一个名为 `my-model` 的模型，以及一个已注册你工作负载的 SPIRE 部署。LiteLLM 必须能访问 SPIRE 的 [OIDC Discovery Provider](https://github.com/spiffe/spire/blob/main/support/oidc-discovery-provider/README.md)，它负责发布公钥签名密钥。

在 SPIRE 服务器配置中把 `jwt_issuer` 设置为 OIDC Discovery Provider 的 URL。未设置 `jwt_issuer` 时，SPIRE 不会在其令牌中包含 `iss`，而 LiteLLM 用 `iss` 来选择信任域。

```hcl title="server.conf"
server {
  trust_domain = "example.org"
  jwt_issuer   = "https://spire-oidc.example.org"
}
```

## 配置步骤

### 1. 信任 SPIFFE 签发方

将签发方及其信任域加入代理配置，然后重启 LiteLLM。

```yaml title="config.yaml"
general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL
  enable_jwt_auth: true
  litellm_jwtauth:
    issuers:
      - issuer: "https://spire-oidc.example.org"
        jwks_url: "https://spire-oidc.example.org/keys"
        audience: "litellm-proxy"
        spiffe_trust_domain: "example.org"
```

带 `spiffe_trust_domain` 的签发方按 `sub`（其中保存 SPIFFE ID）查找虚拟密钥，并对 ID 没有映射的工作负载返回 `403`。要修改这两个默认行为，可在签发方条目上设置 `virtual_key_claim_field` 或 `unregistered_jwt_client_behavior`。这类签发方不读取这两个设置的全局值。

:::warning 继续拒绝未映射的工作负载

除 `reject` 之外的任何 `unregistered_jwt_client_behavior` 都可能放行一个没有映射的工作负载。使用 `fallback_team_mapping` 时，除非你[强制团队或角色访问控制](./access_management/jwt_permissions.md)，否则该工作负载可以调用代理上的所有模型。在这些取值下，删除映射不会撤销访问权限，只有[封锁虚拟密钥](./virtual_keys.md)才可以。

:::

为 LiteLLM 分配专属的受众，不要与其他服务复用。收到 JWT-SVID 的服务可以在令牌过期前把它重放给任何接受相同受众的其他服务。

### 2. 为工作负载创建密钥

这把密钥保存工作负载的权限，工作负载本身永远不会见到它。

```bash
curl -X POST 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"key_alias": "research-bot", "models": ["my-model"], "max_budget": 50}'
```

### 3. 将 SPIFFE ID 映射到密钥

```bash
curl -X POST 'http://localhost:4000/jwt/key/mapping/new' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "jwt_issuer": "https://spire-oidc.example.org",
    "jwt_claim_name": "sub",
    "jwt_claim_value": "spiffe://example.org/agents/research-bot",
    "key": "<key-from-step-2>"
  }'
```

匹配是精确且区分大小写的，不支持通配符或路径前缀映射，因此每个 SPIFFE ID 都要单独注册。请为服务或 Agent 使用稳定的 ID；如果 ID 每次任务都会变化，就需要每次都新建映射。

## 测试认证

在工作负载上为 LiteLLM 的受众获取一个 JWT-SVID，并把它作为 Bearer Token 发送。

```bash
JWT_SVID="$(spire-agent api fetch jwt \
  -audience litellm-proxy \
  -socketPath /tmp/spire-agent/public/api.sock \
  -output json | jq -r '.[0].svids[0].svid')"

curl 'http://localhost:4000/v1/chat/completions' \
  -H "Authorization: Bearer $JWT_SVID" \
  -H 'Content-Type: application/json' \
  -d '{"model": "my-model", "messages": [{"role": "user", "content": "Hello"}]}'
```

同一个令牌也适用于 `/v1/responses`、`/v1/messages`，以及发往 `/mcp/` 的 MCP 请求。花费会记在映射的密钥上。

JWT-SVID 生命周期很短。请在当前令牌过期前从 Workload API 获取新令牌，而不是把它存进环境变量。

## 信任多个域

为每个信任域添加一个 `issuers` 条目。LiteLLM 只用令牌所属签发方的密钥来校验每个令牌，因此一个域无法为属于另一个域的 ID 签名。

```yaml title="config.yaml"
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    issuers:
      - issuer: "https://spire-oidc.example.org"
        jwks_url: "https://spire-oidc.example.org/keys"
        audience: "litellm-proxy"
        spiffe_trust_domain: "example.org"
      - issuer: "https://spire-oidc.partner.example"
        jwks_url: "https://spire-oidc.partner.example/keys"
        audience: "litellm-proxy"
        spiffe_trust_domain: "partner.example"
```

一旦某个条目设置了 `spiffe_trust_domain`，LiteLLM 就会拒绝任何 `sub` 含 SPIFFE ID 且 `iss` 不匹配任何条目的令牌。`issuers` 并不是面向其他令牌的允许清单：不含 SPIFFE ID 且 `iss` 不匹配任何条目的令牌会回退到全局 JWT 设置。如果只应让这些签发方进行认证，请保持 `JWT_PUBLIC_KEY_URL` 和 `litellm_jwtauth.public_key_url` 不设置。

## LiteLLM 检查什么 {#what-litellm-checks}

这些规则适用于设置了 `spiffe_trust_domain` 的签发方。其他签发方沿用常规的 [JWT 规则](./jwt_auth_reference.md#provider-compatibility)。

| 令牌的组成部分 | 规则 |
| --- | --- |
| `sub` | 必需。必须是签发方信任域内的有效 SPIFFE ID，`spiffe://` 与信任域都为小写。子域不匹配。 |
| `aud` | 必需。必须包含所配置的 `audience`。 |
| `exp` | 必需，且不得是过去的时间。 |
| 算法 | RS256、RS384、RS512、ES256、ES384、PS256、PS384 或 PS512。 |
| `typ` 头 | 存在时必须为 `JWT` 或 `JOSE`。 |
| 签名密钥 | 其 `use` 为 `jwt-svid`、`sig` 或缺失。X.509-SVID 密钥绝不会被使用。 |

`spiffe_trust_domain` 是不带 `spiffe://` 的小写裸域名，例如 `example.org`。名称无效或为空时 LiteLLM 不会启动，包括引用了未设置变量的 `os.environ/`。同一签发方上 `disable_audience_validation` 为 `true`，或另一个条目使用了相同 `issuer` 时，LiteLLM 也不会启动。

## 限制

LiteLLM 只接受 JWT-SVID，不接受 X.509-SVID，也不会从客户端证书中读取 SPIFFE ID；它同样不会使用 Workload API 为自己获取 SVID 来调用模型提供商或 MCP 服务器。要在入口处强制客户端证书，参见[基于 mTLS 的客户端认证](./deploy/mtls.md)。

不支持 ES512 和 ML-DSA 签名。

SPIFFE 签发方会开启虚拟密钥映射，这会影响整个代理而不只是 SPIFFE 工作负载。只要任意签发方设置了 `spiffe_trust_domain`，LiteLLM 就不接受 `POST /token` 上的 [ID-JAG](./id_jag/resource_app.md)，MCP 网关也不再为身份提供商令牌兑换 LiteLLM 凭据，还会拒绝使用 Okta 或 Microsoft Entra 令牌认证的 [Agent Identity](./agent_identity/overview.md) Agent。要使用这些功能，请在单独的代理上运行 SPIFFE 认证。

## 密钥轮换

LiteLLM 会将签发方的签名密钥缓存 `public_key_ttl` 秒（默认 600 秒），并且不会为未知的 `kid` 提前抓取。SPIRE 在用新密钥签名之前就会先发布它，因此计划内轮换不会出现空窗。如果你手动启用新的签发机构，从准备到启用之间至少等待 `public_key_ttl`。

你在 SPIRE 中吊销的密钥在缓存过期前仍然受信任；如果 LiteLLM 无法访问签发方，最多还会再多信任 `public_key_stale_ttl` 一段时间。要立即停用某个工作负载，可以[封锁其虚拟密钥](./virtual_keys.md)。在签发方拒绝未映射工作负载（默认行为）时，删除其映射同样有效。参见[密钥缓存](./jwt_auth_reference.md#caching-public-keys)。

## 故障排查

| 错误 | 检查什么 |
| --- | --- |
| `401` `Issuer (iss) matches no configured SPIFFE issuer` | 令牌的 `iss` 缺失或不匹配任何签发方条目。在 SPIRE 中设置 `jwt_issuer`，并与 `issuer` 精确比较，包括末尾斜杠。 |
| `401` `No matching public key found` | 令牌由 LiteLLM 尚未抓取的密钥签名。手动轮换后请等待 `public_key_ttl`。 |
| `401` `Audience doesn't match` | 用所配置的 `audience` 请求令牌。 |
| `401` `Subject (sub) is not a SPIFFE ID` | 签发方签发了一个非 JWT-SVID 的令牌，或 `sub` 中的 scheme 或信任域含有大写字母。 |
| `401` `Subject (sub) is not in the issuer's SPIFFE trust domain` | 该 ID 属于另一个信任域。检查 `spiffe_trust_domain` 以及是哪个签发方签署了该令牌。 |
| `401` `Token Expired` | 获取一个新的 JWT-SVID。 |
| `403` `JWT Key Mapping: No registered mapping` | 令牌有效，但其 SPIFFE ID 没有映射。将 `jwt_claim_value` 与完整 ID 比较，包括大小写。 |

## 相关指南

更新或删除映射请参见[将身份映射到虚拟密钥](./jwt_key_mapping.md)；每个签发方设置见 [JWT 配置参考](./jwt_auth_reference.md)。
