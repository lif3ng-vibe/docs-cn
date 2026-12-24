---
title: "Google Cloud Storage"
---


了解如何在 n8n 中使用 Google Cloud Storage 节点。参考技术文档，把 Google Cloud Storage 节点集成到你的工作流中。

用 Google Cloud Storage 节点自动化 Google Cloud Storage 中的工作，并把 Google Cloud Storage 与其他应用集成。n8n 内置支持丰富的 Google Cloud Storage 功能，包括创建、更新、删除和获取存储桶（bucket）与对象（object）。

本页列出 Google Cloud Storage 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Google Cloud Storage 凭据](/integrations/builtin/credentials/google/)。
:::

## 操作 <a id="operations"></a>

* Bucket
  * Create
  * Delete
  * Get
  * Get Many
  * Update
* Object
  * Create
  * Delete
  * Get
  * Get Many
  * Update

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Google Cloud Storage 节点的集成模板](https://n8n.io/integrations/google-cloud-storage)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

此节点所集成的 API 的详细信息，参见 Google 的 [Cloud Storage API 文档](https://cloud.google.com/storage/docs/apis)。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
