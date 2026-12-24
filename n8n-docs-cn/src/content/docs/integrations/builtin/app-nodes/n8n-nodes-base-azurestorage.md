---
title: "Azure Storage"
---


了解如何在 n8n 中使用 Azure Storage 节点。参考技术文档，把 Azure Storage 节点集成到你的工作流中。

Azure Storage 节点内置支持丰富的功能，包括创建、获取和删除 blob 与容器（container）。用此节点自动化 Azure Storage 服务中的工作，或把它与你工作流中的其他服务集成。

本页列出 Azure Storage 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

此节点的身份验证信息参见 [Azure Storage 凭据文档](/integrations/builtin/credentials/azurestorage/)。
:::

## 操作 <a id="operations"></a>

* **Blob**
  * **Create blob**: Create a new blob or replace an existing one.
  * **Delete blob**: Delete an existing blob.
  * **Get blob**: Retrieve data for a specific blob.
  * **Get many blobs**: Retrieve a list of blobs.
* **Container**
  * **Create container**: Create a new container.
  * **Delete container**: Delete an existing container.
  * **Get container**: Retrieve data for a specific container.
  * **Get many containers**: Retrieve a list of containers.

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Azure Storage 节点的集成模板](https://n8n.io/integrations/azure-storage)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Microsoft 的 Azure Storage 文档](https://learn.microsoft.com/en-us/rest/api/storageservices/)。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
