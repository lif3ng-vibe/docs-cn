---
title: 面向内部员工的智能体花费追踪
sidebar_label: 面向内部员工
description: 将委派智能体的模型花费归因到通过 Okta 登录的员工，并在 LiteLLM 花费日志中核对这两个 ID。
---

<SinceVersion v="1.114.0" />

使用本指南核查是哪位员工和哪个智能体产生了模型花费。员工登录你的应用，LiteLLM 用这次登录获得的 Okta 访问令牌同时识别员工和智能体。

本指南针对委派模式（delegated mode）下的智能体。后台智能体的令牌只能识别智能体本身。如果还要把请求归因到外部客户，请参见[追踪客户花费](./spend_tracking_customers.md)。

## 开始之前

- [以委派模式设置 Okta 智能体](./okta_setup.md#%E9%80%89%E9%A1%B9-b%E5%A7%94%E6%B4%BE%E6%99%BA%E8%83%BD%E4%BD%93%E4%BB%A3%E8%A1%A8%E5%91%98%E5%B7%A5%E8%A1%8C%E4%BA%8B)。如果智能体已存在，请[为其绑定 Okta 应用](./okta_setup.md#%E5%B0%86-okta-%E5%BA%94%E7%94%A8%E7%BB%91%E5%AE%9A%E5%88%B0%E5%B7%B2%E6%9C%89%E6%99%BA%E8%83%BD%E4%BD%93)，并把模式设为 `delegated`。
- [配置员工并授予调用方权限](./okta_setup.md#%E6%AD%A5%E9%AA%A4-4%E4%B8%BA%E5%91%98%E5%B7%A5%E5%BC%80%E9%80%9A%E8%B4%A6%E6%88%B7%E5%B9%B6%E6%8E%88%E4%BA%88%E8%B0%83%E7%94%A8%E6%96%B9%E8%AE%BF%E9%97%AE%E6%9D%83%E9%99%90%E4%BB%85%E5%A7%94%E6%B4%BE)。例如，如果 `user_id_jwt_field` 是 `sub`，那么已登录员工的 `sub` 必须与其 LiteLLM `user_id` 一致。
- 确认员工和智能体都能调用测试中使用的模型别名。
- 让员工通过 Okta Authorization Code 流程登录你的应用，并申请 `litellm.invoke` 作用域（scope）。在 shell 中把 `OKTA_ACCESS_TOKEN` 设为返回的访问令牌，把 `LITELLM_BASE_URL` 设为你的网关 URL，并确保 `curl` 可用。
- 以代理管理员身份打开 `http://localhost:4000/ui`（换成你网关的地址）。确认你能打开 **Logs**。

## 代表员工发送请求

在智能体的模型请求中附上该员工的 Okta 访问令牌。请求体中的 `user` 字段保持不设置，LiteLLM 会从通过校验的令牌中获取员工 ID。

```bash
curl --include --fail-with-body "$LITELLM_BASE_URL/v1/chat/completions" \
  --header "Authorization: Bearer $OKTA_ACCESS_TOKEN" \
  --header "Content-Type: application/json" \
  --data '{
    "model": "my-allowed-model",
    "messages": [{"role": "user", "content": "Say hello."}]
  }'
```

其中：

- `LITELLM_BASE_URL` 是网关的根 URL，例如 `http://localhost:4000`。
- `OKTA_ACCESS_TOKEN` 是员工通过 Okta 登录后得到的委派访问令牌。
- `my-allowed-model` 是智能体和员工都能调用的模型别名。

预期返回 HTTP `200`，且 `choices` 数组非空。复制响应头中的 `x-litellm-call-id`，以便在 **Logs** 中找到这次请求。

## 在花费日志中验证员工与智能体

在你的网关上打开 `/ui/logs/?log_id=<CALL_ID>`，并把 `CALL_ID` 换成刚才复制的调用 ID。要查看原始字段，请[按调用 ID 查询花费日志 API](../customer_management/track-customer-spend.md#7-debug-a-request-in-spend-logs)。确认匹配的日志包含以下取值：

| 字段 | 预期值 |
| --- | --- |
| `user` | 配置阶段确定的员工 LiteLLM `user_id`。 |
| `metadata.verified_human_user_id` | 同一个员工 ID，由 LiteLLM 从 Okta 令牌中解析得出。 |
| `metadata.billing_agent_id` | LiteLLM 注册时使用的 `agent_id`，不是 Okta client ID。 |

如果缺少员工 ID，请检查令牌是否来自员工登录，以及智能体是否使用委派模式。

如果 LiteLLM 返回 HTTP `403`，请把员工令牌中的声明（claim）与其在 LiteLLM 中处于启用状态的用户记录进行核对。然后检查该用户或其团队是否有权调用此智能体，以及该用户和智能体是否都能调用该模型别名。

## 接下来做什么？

- [查看智能体身份故障排查](./best_practices.md)。
- [追踪外部客户的花费](./spend_tracking_customers.md)。
