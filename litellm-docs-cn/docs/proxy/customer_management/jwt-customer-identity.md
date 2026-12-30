---
title: 来自 JWT 声明的客户身份
sidebar_label: 从 JWT 声明获取身份
description: 使用签名的 JWT 声明追踪客户花费，或用 JWT 标识应用并在请求头中传递客户身份。
---

# 来自 JWT 声明的客户身份

先[启用 JWT 鉴权](../token_auth.md)，然后选择 LiteLLM 从哪里读取客户身份。你可以把客户组织与成员放进签名的声明（claim）中，也可以用 JWT 标识应用，再通过请求头传递客户身份。

## 在 JWT 声明中发送客户身份

要在不带客户请求头的情况下追踪客户花费，可以把客户身份包含在签名的 JWT 中。在 `general_settings.litellm_jwtauth` 下配置声明路径。

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    customer_org_alias_jwt_field: "customer.org_alias"
    customer_member_id_jwt_field: "customer.member_id"
    customer_team_id_jwt_field: "customer.team_id"
```

你的身份提供方（identity provider）可以签发带有这些声明的令牌：

```json
{
  "customer": {
    "org_alias": "example-org",
    "member_id": "member-123",
    "team_id": "example-org:default"
  }
}
```

以 `Authorization: Bearer <JWT>` 的形式发送令牌。LiteLLM 会在读取客户身份之前先校验令牌。一旦映射了任意客户声明，JWT 请求就只从令牌中获取客户身份，并忽略客户请求头（包括自定义的请求头名称）。缺失的客户声明不会回退到请求头。不使用 JWT 的请求仍然会读取请求头。

组织别名与成员 ID 使用与请求头相同的查找、自动注册、预算和花费追踪。新成员会加入该组织的 `default` 团队。可选的客户团队声明选择的是该成员团队中的一个，而不是普通的 LiteLLM 团队，也不能用它追加团队成员。省略它即使用成员的默认团队。

对于多个身份提供方，请在 `litellm_jwtauth.issuers` 的每个条目上设置同样的字段。当某个 issuer 的声明提供了取值时，该 issuer 专属的映射会覆盖全局映射。这些客户映射与 `org_id_jwt_field`、`team_id_jwt_field` 以及旧版的 `end_user_id_jwt_field` 相互独立。

## JWT 中携带应用、请求头中携带客户 {#app-jwt-customer-headers}

把 JWT 的 `client_id` 映射到代表该应用的 LiteLLM 团队。`client_id` 的取值必须与 LiteLLM 团队 ID 一致。三个 `customer_*_jwt_field` 设置都保持不设置（全局与各 issuer 配置中皆然），LiteLLM 就会从请求头读取客户。

默认使用 `x-litellm-customer-org-alias` 和 `x-litellm-customer-member-id`。如果调用方已经在发送 `X-Tenant-ID` 和 `X-User-ID`，可以让 LiteLLM 改读这些名称：

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    team_id_jwt_field: client_id
  customer_org_alias_header: X-Tenant-ID
  customer_member_id_header: X-User-ID
```

配置的名称会替换对应的默认值。租户请求头携带客户组织**别名**，用户请求头携带客户成员 **ID**。请在同一请求中同时发送这两个请求头和 JWT。把 `example-model` 替换为应用团队可用的模型。

```bash
curl https://your-proxy.example.com/v1/chat/completions \
  -H "Authorization: Bearer ${LITELLM_JWT}" \
  -H "Content-Type: application/json" \
  -H "X-Tenant-ID: example-org" \
  -H "X-User-ID: member-123" \
  -d '{"model":"example-model","messages":[{"role":"user","content":"Hello"}]}'
```

LiteLLM 会把应用团队与客户组织、客户成员记录在同一条花费日志上。

### 要求携带指定的客户请求头

除非你明确要求，客户请求头都是可选的。把 `required_customer_headers` 设为调用方必须发送的实际请求头名称：组织请求头用 `["X-Tenant-ID"]`，成员请求头用 `["X-User-ID"]`，两个都要则同时列出这两个名称。

对于同时服务内部流量和客户流量的网关，可以在普通的 LiteLLM 团队或虚拟密钥（virtual key）上通过其 `metadata` 配置这项要求。它们是该应用对应的 LiteLLM 团队和密钥，与用于客户预算的客户组织、客户团队、客户成员相互独立。

用 `/team/update` 为一个 LiteLLM 团队要求租户请求头：

```bash
curl https://your-proxy.example.com/team/update \
  -H "Authorization: Bearer ${LITELLM_MASTER_KEY}" \
  -H "Content-Type: application/json" \
  -d '{"team_id":"customer-app","metadata":{"required_customer_headers":["X-Tenant-ID"]}}'
```

这项要求会作用于该团队的虚拟密钥、通过 `team_id_jwt_field` 映射到该团队的 JWT 请求，以及解析到该团队的 OAuth2 或可信 OAuth2 代理请求。用 `/team/new` 创建团队时，同样的 metadata 也适用。

用 `/key/update` 为单个虚拟密钥要求用户请求头：

```bash
curl https://your-proxy.example.com/key/update \
  -H "Authorization: Bearer ${LITELLM_MASTER_KEY}" \
  -H "Content-Type: application/json" \
  -d '{"key":"sk-your-virtual-key","metadata":{"required_customer_headers":["X-User-ID"]}}'
```

只有代理管理员能在团队和密钥上设置、修改或清除这项策略。密钥所有者仍可编辑无关字段，但替换后的 metadata 必须保留已存储的策略。批量密钥更新与密钥轮换也受同样的保护。只有代理管理员能把密钥移出设有必填请求头的团队，或解除这种关联。

同样的 metadata 也适用于 `/key/generate`。团队与密钥的要求会叠加。上面那个团队中的密钥，如果自身 metadata 又要求 `X-User-ID`，就必须同时携带两个请求头。密钥传空列表不会移除团队层面的要求。没有设置要求的团队和密钥仍将请求头视为可选，除非网关层面有要求。请把这个字段合并进你想保留的既有 metadata 中。

要对每个已认证的推理请求都要求这些请求头，请在 YAML 中设置网关级选项并重启代理：

```yaml
general_settings:
  required_customer_headers: [X-Tenant-ID, X-User-ID]
```

网关级列表也会叠加到团队与密钥的要求上。省略某个范围的设置或使用 `[]`，该范围就不追加要求。团队与密钥的 metadata 也接受该字段为 `null`。网关级设置只存在于 YAML 中，无法通过 Admin API 或仪表板修改，数据库中存储的值会被忽略。范围级的设置使用团队与密钥管理 API，没有专门的仪表板控件。

在适用的推理路由上，LiteLLM 会用现有的鉴权缓存解析已认证的团队，并在客户注册与预算预留之前检查合并后的要求。既有鉴权与预算校验的先后顺序保持不变。更早发生的预算失败可能在缺失请求头检查之前就返回 HTTP 422。自定义鉴权（custom auth）部署保持其现有的 common-checks 契约。启用 `custom_auth_run_common_checks` 可以加载已存储的团队策略，或在自定义鉴权器中返回可信的团队 metadata。

缺失或空白的必填请求头会返回 HTTP 403。请求头名称不区分大小写。健康检查、信息和管理路由不要求这些请求头；这些路由上偶然出现的客户身份请求头也不会触发客户查找或自动注册。JWT 不能替代必填请求头，这项要求也不会改变 LiteLLM 从声明还是从请求头读取客户身份。如果你想让这些请求头用于识别客户，其名称还必须与 `customer_org_alias_header` 和 `customer_member_id_header` 一致。

启用实验性的 Rust 优先转发（`LITELLM_RUST_FIRST=true`）时，如果启动时网关级列表非空，主密钥的 `POST /v1/messages` 请求会被送回 Python 做请求头校验。虚拟密钥与 JWT 请求本来就走 Python，团队与密钥要求在那里检查。

Rust 优先模式不会与 Python 协调配置重载。如果网关启动时没有必填请求头，之后 YAML 发生变化且 Python 重载了文件，Rust 可能仍按启动时的策略放行主密钥的 Messages 请求。一次管理员配置读取就可能触发那次 Python 重载。这是既有的 Rust 优先限制被新的网关级策略暴露出来。在支持协调重载之前，请对该功能保持 `LITELLM_RUST_FIRST=false`。重启整个网关可以恢复一致的启动策略，但无法阻止之后的漂移。

:::warning
客户请求头不由 JWT 签名。只应在调用方可信，或入口（ingress）会剥离入站身份请求头并根据已验证身份重新设置它们的情况下使用。如果不可信的客户端能直接访问代理，请改用签名的客户声明。
:::
