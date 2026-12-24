---
title: "OpenAI"
---


了解如何在 n8n 中使用 OpenAI 节点。参考技术文档，把 OpenAI 节点集成到你的工作流中。

:::note
在 n8n Cloud 上，你可以使用[网关额度](/deploy/use-n8n-cloud/gateway-credits/)来运行 OpenAI 节点，而不必使用自己的 OpenAI API key。在节点的凭据字段中选择 **Use Gateway credits**，即可在没有 OpenAI 账户的情况下运行该节点。
:::

用 OpenAI 节点自动化 OpenAI 中的工作，并把 OpenAI 与其他应用集成。n8n 内置支持广泛的 OpenAI 功能，包括创建图像和助手，以及与模型对话。

本页列出 OpenAI 节点支持的操作，并提供更多资源的链接。

:::caution
**功能可用性**

OpenAI 节点版本 2 自 n8n 1.117.0 起可用。它支持 OpenAI Responses API，并移除了对 Assistants API 的支持（[OpenAI 已宣布计划退役该 API](https://platform.openai.com/docs/assistants/migration)）。

OpenAI 节点自 n8n 1.29.0 起可用，取代了 OpenAI assistant 节点。
:::

:::note
**凭据**

身份验证的设置指引参见 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
:::

## 操作 <a id="operations"></a>

* **Text**
  * [**Generate a Chat Completion**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/text-operations/#generate-a-chat-completion)
  * [**Generate a Model Response**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/text-operations/#generate-a-model-response)
  * [**Classify Text for Violations**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/text-operations/#classify-text-for-violations)
* **Image**
  * [**Analyze Image**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/image-operations/#analyze-image)
  * [**Generate an Image**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/image-operations/#generate-an-image)
  * [**Edit an Image**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/image-operations/#edit-an-image)
* **Audio**
  * [**Generate Audio**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/audio-operations/#generate-audio)
  * [**Transcribe a Recording**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/audio-operations/#transcribe-a-recording)
  * [**Translate a Recording**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/audio-operations/#translate-a-recording)
* **File**
  * [**Delete a File**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/file-operations/#delete-a-file)
  * [**List Files**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/file-operations/#list-files)
  * [**Upload a File**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/file-operations/#upload-a-file)
* **Video**
  * [**Generate a Video**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/video-operations/#generate-video)
* **Conversation**
  * [**Create a Conversation**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/conversation-operations/#create-a-conversation)
  * [**Get a Conversation**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/conversation-operations/#get-a-conversation)
  * [**Update a Conversation**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/conversation-operations/#update-a-conversation)
  * [**Remove a Conversation**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/conversation-operations/#remove-a-conversation)

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-langchain.openai 的集成模板](https://n8n.io/integrations/openai)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [OpenAI 的文档](https://developers.openai.com/api/docs)。

关于助手如何工作的更多信息，参见 [OpenAI 的 assistants 文档](https://platform.openai.com/docs/assistants/how-it-works/objects)。

处理速率限制的帮助，参见[处理速率限制](/integrations/builtin/handle-rate-limits/)。

该节点通过凭据上的 **Base URL** 覆盖来访问与 OpenAI 兼容的网关或代理。当网关需要这个凭据无法发送的身份验证方式时——例如放在自定义命名标头（而非 `Authorization` 标头）中的 key，或 OAuth2 client credentials——请改用 [**Custom Model Endpoint**](/integrations/builtin/app-nodes/n8n-nodes-langchain-custommodelendpoint/) 节点。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

## 在 OpenAI 助手中使用工具 <a id="using-tools-with-openai-assistants"></a>

有些操作允许你连接工具。[工具](/build/integrate-ai/understand-ai-components/how-tools-work/)就像插件一样，你的 AI 可以用它来访问额外的上下文或资源。

选择 **Tools** 连接器来浏览可用工具并添加它们。

添加工具连线后，OpenAI 节点就变成[根节点](#user-content-fn-1)[^1]，可以与工具子节点[^3]一起组成[集群节点](#user-content-fn-2)[^2]。关于集群节点和根节点的更多信息，参见[节点类型](/integrations/builtin/node-types/#cluster-nodes)。

### 支持工具连接器的操作 <a id="operations-that-support-tool-connectors"></a>

* **Text**
  * [**Generate a Chat Completion**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/text-operations/#generate-a-chat-completion)
  * [**Generate a Model Response**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/text-operations/#generate-a-model-response)

## 常见问题 <a id="common-issues"></a>

常见疑问或问题及建议的解决方案，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/common-issues/)。

[^1]: 每个 n8n 集群节点都包含一个根节点，定义该集群的主要功能。一个或多个子节点连接到根节点，以扩展其功能。

[^2]: 在 n8n 中，集群节点是在工作流中协同工作以提供功能的节点组。它们由一个根节点和一个或多个扩展节点功能的子节点组成。

[^3]: n8n 集群节点由连接到一个根节点的一个或多个子节点组成。子节点扩展根节点的功能，提供对特定服务或资源的访问，或提供特定类型的专用处理，例如计算器功能。
