---
title: "使用 API 演练场"
description: "如何使用 API 演练场试用 n8n 的公共 REST API。"
---


如何使用 API 演练场（playground）试用 n8n 的公共 REST API。

本文档站点提供一个演练场用于测试调用。自托管用户还可以使用实例内置的演练场。

## 文档站点演练场 <a id="documentation-playground"></a>

你可以在本站的[端点参考](/connect/n8n-api/api-reference/)中测试 API 调用。你需要设置服务器的 base URL 和实例名称，并添加一个 API 密钥。

n8n 使用 [Scalar 的](https://github.com/scalar/scalar)开源 API 平台来支撑这一功能。

:::caution
**API 密钥与数据会暴露**

使用演练场时，请使用权限范围有限的测试 API 密钥和测试数据。演练场发出的所有调用都会经过 Scalar 的代理服务器。
:::

:::caution
**真实数据**

你可以访问自己的线上数据。这对试用请求很有用，但请注意：你可能会更改或删除真实数据。
:::

## 内置演练场 <a id="built-in-playground"></a>

:::note
**功能可用性**

以下环境提供 API 演练场：

* **自托管**：所有版本（edition）

n8n Cloud 不提供。
:::

自托管版本的 n8n API 自带内置的 Swagger UI 演练场。它提供交互式文档，你可以在其中试用请求。访问演练场的路径取决于你的部署方式。

n8n 根据环境变量中设置的值构造路径：

```shell
N8N_HOST:N8N_PORT/N8N_PATH/api/v<api-version-number>/docs
```

API 版本号为 `1`。将来可能会有多个版本可用。

:::caution
**真实数据**

如果你在 API 演练场中选择 **Authorize** 并输入你的 API 密钥，就可以访问自己的线上数据。这对试用请求很有用，但请注意：你可能会更改或删除真实数据。
:::

API 内置了关于凭据格式的文档，可通过 `credentials` 端点访问：

```shell
N8N_HOST:N8N_PORT/N8N_PATH/api/v<api-version-number>/credentials/schema/{credentialTypeName}
```

:::note
**如何找到 `credentialTypeName`**

要确定类型，请将工作流下载为 JSON 并查看它。例如，对 Google Drive 节点来说，`{credentialTypeName}` 是 `googleDriveOAuth2Api`：

```json
{
    ...,
    "credentials": {
        "googleDriveOAuth2Api": {
        "id": "9",
        "name": "Google Drive"
        }
    }
}
```

:::

## 相关资源

* [n8n API](/connect/n8n-api/)
* [身份验证](/connect/n8n-api/authentication/)
* [分页](/connect/n8n-api/pagination/)
* [幂等性](/connect/n8n-api/idempotency/)
* [速率限制](/connect/n8n-api/rate-limits/)
* [执行限制与用量](/connect/n8n-api/execution-limits/)
* [端点参考](/connect/n8n-api/api-reference/)
