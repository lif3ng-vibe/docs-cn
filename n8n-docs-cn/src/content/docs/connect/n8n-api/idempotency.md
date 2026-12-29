---
title: "幂等性"
description: "使用 Idempotency-Key 请求头重试 n8n 公共 API 的 POST 请求。"
---


使用 `Idempotency-Key` 请求头重试 n8n 公共 API 的 POST 请求。

在公共 API 的 POST 请求中带上 `Idempotency-Key` 请求头，重试时就会返回第一次成功响应，而不是再次运行请求。

:::note
**功能可用性**

n8n API 的幂等性自 n8n 2.45.0 起在以下环境可用：

* **n8n Cloud**：Starter、Pro、企业版
* **自托管**：所有版本（edition）

免费试用不支持。
:::

该请求头是可选的。如果不带，每个 POST 会照常运行。

## 发送幂等键

在第一个 POST 上设置 `Idempotency-Key` 请求头，重试时再次发送相同的请求头。每个不同的请求使用一个新键。版本 4 的 UUID 是一个稳妥的选择。n8n 并不强制要求这种格式。

值必须是 1 到 128 个可见 ASCII 字符：字母、数字和符号，不能有空格。n8n 会忽略键前后的空格。空值或只有空格的值等同于不带该请求头。

```shell
curl -X POST \
  'https://<your-instance>/api/v1/workflows' \
  -H 'accept: application/json' \
  -H 'X-N8N-API-KEY: <your-api-key>' \
  -H 'Idempotency-Key: <idempotency-key>' \
  -H 'Content-Type: application/json' \
  -d '<workflow-json>'
```

将 `<workflow-json>` 替换为工作流请求体。如何创建 API 密钥参阅[身份验证](/connect/n8n-api/authentication/)。

键过长，或包含空格及其他不允许的字符时，会返回 `400` 且不会创建资源。错误信息为 `Idempotency-Key must be 1 to 128 visible ASCII characters.`

## 使用该键的请求

n8n 会在创建内容或启动工作的 POST 请求上使用该请求头，例如创建工作流，或调用 `POST /api/v1/executions/<execution-id>/retry`。[端点参考](/connect/n8n-api/api-reference/)会在每个接受它的 POST 上标注该请求头。

n8n 会忽略 `GET`、`PUT`、`PATCH` 和 `DELETE` 上的该请求头。

## n8n 保留响应多久

n8n 会将第一次成功响应保留 12 小时（自你发送该键起算）。在此窗口内重试会返回该响应，不会再次运行 POST。

12 小时后，相同的键会再次运行 POST，可能创建重复资源。下一次操作请发送新键。

键属于用户，而不是某个 API 密钥。同一用户的两个 API 密钥共享已存储的响应。不同用户使用相同的键则视为另一个请求。

## 重试相同的请求

再次发送相同的键，并保证路径、查询字符串和请求体完全一致，包括 JSON 字段的顺序和空格。匹配成功时，返回与第一次响应相同的状态码和 JSON 响应体。

返回文件的 POST 不适用此机制。重试它会再次运行请求。

### 相同的键，不同的请求

如果路径、查询字符串或请求体不同，n8n 会返回 `422`，且不运行 POST：

```json
{
	"message": "This Idempotency-Key was already used with a different request."
}
```

对变更后的请求发送新键。第一个资源保持不变。

### 请求仍在进行中

如果第一个请求尚未完成，n8n 会返回 `409`：

```json
{
	"message": "A request with this Idempotency-Key is already in progress."
}
```

请等待，然后再次发送相同的键和相同的请求。同一时间用同一个键发两个请求不会创建两个资源：一个请求完成工作，另一个收到 `409`；如果第一个请求已经完成，后者会收到第一次的响应。

## 请求失败时

POST 失败时，n8n 不会保留该响应。用相同的键和相同的请求重试会再次运行 POST。

如果第一个 POST 因请求体无效而返回 `400`，请修正请求体后再次发送相同的键。

## 幂等键的限制

幂等请求头只作用于 `/api/v1` 下的公共 API 端点。

## 相关资源

* [n8n API](/connect/n8n-api/)
* [身份验证](/connect/n8n-api/authentication/)
* [分页](/connect/n8n-api/pagination/)
* [速率限制](/connect/n8n-api/rate-limits/)
* [执行限制与用量](/connect/n8n-api/execution-limits/)
* [使用 API 演练场](/connect/n8n-api/use-an-api-playground/)
* [端点参考](/connect/n8n-api/api-reference/)
