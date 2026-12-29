---
title: "端点参考"
description: "由 OpenAPI 规范生成的 n8n 公共 REST API 端点参考。"
---


由 OpenAPI 规范生成的 n8n 公共 REST API 端点参考。

本节是由 OpenAPI 规范生成的 n8n 公共 REST API 完整端点参考。你可以用它浏览所有可用操作，并查看参数、请求体和响应 schema。

该参考与最新的稳定版 n8n 发布版本保持一致。如果你运行的是 beta 版本，较新的端点可能尚未出现在这里。

:::note
**功能可用性**

n8n API 可用于：

* **n8n Cloud**：Starter、Pro、Enterprise
* **自托管**：所有版本

免费试用不包含此功能。
:::

## 开始之前

* **身份验证**：每个请求都需要 API key。请参考[身份验证](/connect/n8n-api/authentication/)。
* **设置基础 URL**：
  * n8n Cloud：`https://<your-instance>.app.n8n.cloud/api/v1`
  * 自托管：`https://<your-domain>/api/v1`
* 对较大的结果集**进行分页**。请参考[分页](/connect/n8n-api/pagination/)。
* 用 `Idempotency-Key` 请求头**重试 POST 请求**。请参考[幂等性](/connect/n8n-api/idempotency/)。

## 浏览端点

端点在左侧边栏中按资源分组，位于 **n8n API** 之下：Workflow、Execution、Credential、User、Audit、Tags、Source Control、Variables、Data Table、Projects 等。每个页面记录该资源的操作和 schema。

:::note
**安全地试用 API**

要进行真实调用实验，可使用[内置的 API playground](/connect/n8n-api/use-an-api-playground/)（仅限自托管 n8n），或把请求指向一个测试工作流或测试实例。
:::

## 相关资源

* [n8n API](/connect/n8n-api/)
* [身份验证](/connect/n8n-api/authentication/)
* [分页](/connect/n8n-api/pagination/)
* [幂等性](/connect/n8n-api/idempotency/)
* [速率限制](/connect/n8n-api/rate-limits/)
* [执行限制与用量](/connect/n8n-api/execution-limits/)
* [使用 API playground](/connect/n8n-api/use-an-api-playground/)
