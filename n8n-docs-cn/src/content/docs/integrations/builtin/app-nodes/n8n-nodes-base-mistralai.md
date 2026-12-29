---
title: "Mistral AI"
---


了解如何在 n8n 中使用 Mistral AI 节点。参考技术文档，把 Mistral AI 节点集成到你的工作流中。

用 Mistral AI 节点自动化 Mistral AI 中的工作，并把 Mistral AI 与其他应用集成。n8n 内置支持使用各种模型、文件类型和输入方式提取文本。

本页列出 Mistral AI 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

此节点的身份验证信息参见 [Mistral Cloud 凭据文档](/integrations/builtin/credentials/mistral/)。
:::

## 节点参数 <a id="node-parameters"></a>

* **Resource**：Mistral AI 要操作的资源。当前实现支持 "Document" 资源。
* **Operation**：要执行的操作：
  * **Extract Text**：通过光学字符识别（OCR）从文档或图片中提取文本。
* **Model**：用于当前操作的模型。当前版本要求使用 `mistral-ocr-latest` 模型。
* **Document Type**：要处理的文档格式，可以是 "Document" 或 "Image"。
* **Input Type**：文档的输入方式：
  * **Binary Data**：把文档作为二进制字段传给此节点。
  * **URL**：从给定的 URL 获取文档。
* **Input Binary Field**：当使用 "Binary Data" 输入方式时，定义包含文件的输入二进制字段的名称。
* **URL**：当使用 "URL" 输入方式时，要处理的文档或图片的 URL。

## 节点选项 <a id="node-options"></a>

* **Enable Batch Processing**：是否在同一次 API 调用中处理多个文档。把请求打包在一起可能降低你的成本。
* **Batch Size**：使用 "Enable Batch Processing" 时，设置每批最多处理多少个文档。
* **Delete Files After Processing**：使用 "Enable Batch Processing" 时，处理完成后是否从 Mistral Cloud 删除这些文件。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 MistralAI 节点的集成模板](https://n8n.io/integrations/mistral-ai)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Mistral AI 的文档](https://docs.mistral.ai/api/)。

### 节点不支持你要用的操作时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果该节点不支持你要做的操作，可以用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
