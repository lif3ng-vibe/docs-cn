---
title: "Google Gemini"
---


了解如何在 n8n 中使用 Google Gemini 节点。参考技术文档，把 Google Gemini 节点集成到你的工作流中。

:::note
在 n8n Cloud 上，你可以使用[网关额度](/deploy/use-n8n-cloud/gateway-credits/)来运行 Google Gemini 节点，而不必使用自己的 Google API key。在节点的凭据字段中选择 **Use Gateway credits**，即可在没有 Google 账户的情况下运行该节点。
:::

用 Google Gemini 节点自动化 Google Gemini 中的工作，并把 Google Gemini 与其他应用集成。n8n 内置支持广泛的 Google Gemini 功能，包括对音频、视频、图像、文档和文件进行分析、生成和转录。

本页列出 Google Gemini 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Google Gemini(PaLM) 凭据文档](/integrations/builtin/credentials/googleai/)。
:::

## 操作 <a id="operations"></a>

* Audio:
  * Analyze Audio: Take in audio and answer questions about it.
  * Transcribe a Recording: Transcribes audio into text.
* Document:
  * Analyze Document: Take in documents and answer questions about them.
* File Search:
  * Create File Search Store: Create a new File Search store for RAG (Retrieval Augmented Generation)
  * Delete File Search Store: Delete File Search Store
  * List File Search Stores: List all File Search stores owned by the user
  * Upload to File Search Store: Upload a file to a File Search store for RAG (Retrieval Augmented Generation)
* Image:
  * Analyze Image: Take in images and answer questions about them.
  * Generate an Image: Creates an image from a text prompt.
  * Edit Image: Upload one or more images and apply edits based on a prompt
* Media File:
  * Upload Media File: Upload a file to the Google Gemini API for later user.
* Text:
  * Message a Model: Create a completion with a Google Gemini model.
* Video:
  * Analyze Video: Take in videos and answer questions about them.
  * Generate a Video: Creates a video from a text prompt.
  * Download Video: Download a generated video from the Google Gemini API using a URL.

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Google Gemini 节点的集成模板](https://n8n.io/integrations/google-gemini)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Google Gemini 的文档](https://ai.google.dev/gemini-api/docs)。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
