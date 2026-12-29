---
title: "Google Vertex Chat Model"
---


了解如何在 n8n 中使用 Google Vertex Chat Model 节点。参考技术文档，把 Google Vertex Chat Model 节点集成到你的工作流中。

用 Google Vertex AI Chat Model 节点，把 Google 的 Vertex AI 聊天模型接入对话智能体[^1]。

本页列出 Google Vertex AI Chat Model 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

使用 [Google Vertex AI 凭据](/integrations/builtin/credentials/googlevertexai/)，把项目和区域与服务账号详情一起存储。此节点也支持 [Google Service Account 凭据](/integrations/builtin/credentials/google/service-account/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Authentication**：选择 **Google Service Account**（默认）或 **Google Vertex AI**。
* **Project ID**：使用 **Google Service Account** 身份验证时，n8n 会用服务账号的访问权限加载项目列表。从列表中选择一个项目，或手动输入项目 ID。使用 **Google Vertex AI** 身份验证时，请在凭据中配置项目。
* **Model Name**：输入用于生成补全内容的模型名称，例如 `gemini-2.5-flash`。可用模型列表参见 [Google models](https://cloud.google.com/vertex-ai/generative-ai/docs/learn/models)。
* **Region**：选择 **Default (Use Credential Region)** 以使用凭据中设置的区域。要覆盖它，请选择 **Global**、**EU (Multi-Region)** 或 **US (Multi-Region)**。

## 节点选项 <a id="node-options"></a>

* **Maximum Number of Tokens**：输入使用的最大 token 数，它决定补全内容的长度。
* **Sampling Temperature**：用此选项控制采样过程的随机性。温度越高，采样越多样，但产生幻觉的风险也越大。
* **Thinking Budget**：控制思考型模型的推理 token。设为 `0` 可禁用自动思考，设为 `-1` 为动态思考，留空则为自动模式。
* **Top K**：输入模型生成下一个 token 时考虑的候选 token 数量。
* **Top P**：用此选项设置补全内容采用的概率。取较低值可忽略可能性较低的选项。
* **Safety Settings**：Gemini 支持可调整的安全设置。可用的过滤器及级别参见 Google 的 [Gemini API safety settings](https://ai.google.dev/docs/safety_setting_gemini)。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Google Vertex Chat Model 节点文档集成模板](https://n8n.io/integrations/google-vertex-chat-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 Google Vertex AI 文档](https://docs.langchain.com/oss/javascript/integrations/chat/google_vertex_ai)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: AI 智能体是能够响应请求、做出决策并为用户执行实际任务的人工智能系统。它们使用大语言模型（LLM）来理解用户输入，并根据自己掌握的信息和资源，决定如何最佳地处理请求。
