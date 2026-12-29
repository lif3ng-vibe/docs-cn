---
title: "Anthropic"
---


了解如何在 n8n 中使用 Anthropic 节点。参考技术文档，把 Anthropic 节点集成到你的工作流中。

:::note
在 n8n Cloud 上，你可以使用[网关额度](/deploy/use-n8n-cloud/gateway-credits/)来运行 Anthropic 节点，而不必使用自己的 Anthropic API key。在节点的凭据字段中选择 **Use Gateway credits**，即可在没有 Anthropic 账户的情况下运行该节点。
:::

用 Anthropic 节点自动化 Anthropic 中的工作，并把 Anthropic 与其他应用集成。n8n 内置支持广泛的 Anthropic 功能，包括分析、上传、获取和删除文档、文件与图像，以及生成、改进提示词或将提示词模板化。

本页列出 Anthropic 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Anthropic 凭据文档](/integrations/builtin/credentials/anthropic/)。
:::

## 操作 <a id="operations"></a>

* Document:
  * Analyze Document: Take in documents and answer questions about them.
* File:
  * Upload File: Upload a file to the Anthropic API for later user.
  * Get File Metadata: Get metadata for a file from the Anthropic API.
  * List Files: List files from the Anthropic API.
  * Delete File: Delete a file from the Anthropic API.
* Image:
  * Analyze Image: Take in images and answer questions about them.
* Prompt:
  * Generate Prompt: Generate a prompt for a model.
  * Improve Prompt: Improve a prompt for a model.
  * Templatize Prompt: Templatize a prompt for a model.
* Text:
  * Message a Model: Create a completion with an Anthropic model.

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Anthropic 节点的集成模板](https://n8n.io/integrations/anthropic)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Anthropic 的文档](https://docs.anthropic.com/en/api/overview)。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
