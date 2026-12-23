---
title: 面向客户的智能体花费追踪
sidebar_label: 面向客户
description: 将智能体的模型花费归因到外部客户，并在 LiteLLM 客户管理门户中核对用量。
---

<SinceVersion v="1.114.0" />

当 Okta 智能体代表外部客户发起请求时，请使用本指南追踪模型花费。用**客户管理**（Customer Management）查看成员的总用量，用**花费日志**（Spend Logs）确认单次请求向哪个客户计费。

关于已登录员工的身份，请参见[追踪员工花费](./spend_tracking_internal_users.md)。一个委派请求可以同时记录员工和客户。对于只使用 `user` 字段的旧集成，请参见[在既有集成中追踪扁平的终端用户 ID](https://docs.litellm.ai/docs/proxy/agent_identity/spend_tracking_customers#track-a-flat-end-user-id-in-an-existing-integration)。

## 开始之前

- [将你的智能体接入 Okta](./okta_setup.md)，并确认测试模型请求成功。请求请使用该智能体的 Okta 访问令牌。
- 准备好 `curl`、网关 URL 和该智能体的 Okta 访问令牌。在 shell 中设置 `LITELLM_BASE_URL` 和 `OKTA_ACCESS_TOKEN`。
- 以代理管理员身份打开 `http://localhost:4000/ui`（换成你网关的地址）。确认你能打开 **Logs** 和 **Customer Management > Customers**。
- 确认你的网关使用下文展示的默认请求头名称。要让这套请求头示例生效，请在全局和每个签发者配置中都保持三个 `customer_*_jwt_field` 设置为未设置。如果你的部署映射了客户声明（claim），即使该声明缺失，LiteLLM 也会忽略客户请求头。那种配置请参见[从 JWT 声明追踪客户](../customer_management/jwt-customer-identity.md)。
- [注册一个客户组织和成员](../customer_management/track-customer-spend.md#2-import-a-customer)，或确认你的应用/网关允许自动注册客户。本指南使用示例中的 `Acme` 组织和 `acme-alice` 成员。如果你注册的是不同的值，请在请求和两个验证步骤中使用你自己的值。

## 代表客户发送模型请求

让后端从已认证的客户会话中取出客户组织别名和成员 ID，并作为请求头附在智能体的模型请求上：

```bash
curl --include --fail-with-body "$LITELLM_BASE_URL/v1/chat/completions" \
  --header "Authorization: Bearer $OKTA_ACCESS_TOKEN" \
  --header "Content-Type: application/json" \
  --header "x-litellm-customer-org-alias: Acme" \
  --header "x-litellm-customer-member-id: acme-alice" \
  --data '{
    "model": "my-allowed-model",
    "messages": [{"role": "user", "content": "Say hello."}]
  }'
```

其中：

- `LITELLM_BASE_URL` 是网关的根 URL，例如 `http://localhost:4000`。
- `OKTA_ACCESS_TOKEN` 是该智能体的 Okta 访问令牌，来自[获取令牌](./okta_setup.md#%E8%8E%B7%E5%8F%96%E4%BB%A4%E7%89%8C)。
- `Acme` 是客户组织别名。
- `acme-alice` 是客户成员 ID。
- `my-allowed-model` 是该智能体可以调用的模型别名。

预期返回 HTTP `200`，且 `choices` 数组非空。复制响应头中的 `x-litellm-call-id`。`200` 只说明模型响应了，并不说明向谁计了费。

如果 LiteLLM 返回 HTTP `403` 并报 `Unknown customer`，请检查别名和成员 ID 是否与某个已注册客户匹配，或改为允许自动注册客户。

## 在花费日志中验证客户归因

在管理界面（Admin UI）中，打开你网关上的 `/ui/logs/?log_id=<CALL_ID>`，并把 `CALL_ID` 换成刚才复制的调用 ID。在请求详情中，确认 **Customer** 显示的是 `Acme` 组织和成员 `acme-alice`。要看原始字段，请[按调用 ID 查询花费日志 API](../customer_management/track-customer-spend.md#7-debug-a-request-in-spend-logs)，并检查：

| 字段 | 预期值 |
| --- | --- |
| `metadata.user_api_key_customer_org_alias` | `Acme` |
| `metadata.user_api_key_customer_member_id` | `acme-alice` |

如果日志里的客户不对，或者没有客户，请检查后端发送的请求头名称和取值，然后确认 JWT 配置没有设置客户声明映射。

## 在客户管理门户中查看成员用量

要查看该成员的汇总用量：

1. 在管理界面中打开 **Customer Management > Customers**。
2. 选择 **Acme**，用 **Select Time Range** 把这次请求的时间范围包含进来。
3. 在 **Top customer members** 下选择 **Alice**。表格会在名称下方显示成员 ID `acme-alice`。如果你注册成员时没有别名，就直接选择 `acme-alice`。查看请求数和花费。零成本请求也会显示请求次数和 Token 数。

记账在后台运行。如果记账完成后请求仍未出现，请检查日期范围和两个请求头。如果新组织或新成员缺失，请检查[客户管理容量限制](../customer_management/track-customer-spend.md#%E5%85%8D%E8%B4%B9%E5%B1%82%E9%99%90%E5%88%B6)。

## 在既有集成中追踪扁平的终端用户 ID

如果你的集成使用旧版终端用户追踪，请发送同一个模型请求但不带客户管理请求头，并在 JSON 请求体中加入 `"user": "cust_123"`：

```json
{
  "model": "my-allowed-model",
  "user": "cust_123",
  "messages": [{"role": "user", "content": "Say hello."}]
}
```

其中：

- `my-allowed-model` 是该智能体可以调用的模型别名。
- `cust_123` 是你既有集成所追踪的终端用户 ID。

打开 **Logs**，按 **End User** 过滤 `cust_123`。花费日志会把该请求的 `user` 值存为 `end_user`。它不会改变通过校验的员工 ID，也不会创建客户管理成员。要查看旧版总计，请打开 **Usage > Customer Usage**。

## 接下来做什么？

- [设置预算并查看客户用量](../customer_management/track-customer-spend.md)。
- [从旧版终端用户追踪迁移到客户管理](../customers.md#%E4%BB%8E%E6%97%A7%E7%89%88%E7%BB%88%E7%AB%AF%E7%94%A8%E6%88%B7%E8%BF%BD%E8%B8%AA%E8%BF%81%E7%A7%BB)。
