---
title: "Microsoft Foundry Chat Model"
---


了解如何在 n8n 中使用 Microsoft Foundry Chat Model 节点。参考技术文档，把 Microsoft Foundry Chat Model 节点集成到你的工作流中。

Microsoft Foundry Chat Model 节点把对话智能体[^1]连接到你的 Microsoft Foundry 或 Azure OpenAI 资源上的聊天模型。

这个节点此前名为 **Azure AI Foundry Chat Model** 节点和 **Azure OpenAI Chat Model** 节点。

本页列出 Microsoft Foundry Chat Model 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Microsoft Foundry 凭据](/integrations/builtin/credentials/azureopenai/)文档。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Authentication**：选择 **API Key** 或 **Azure Entra ID (OAuth2)**。每个选项使用各自的凭据。
* **Project**：输入拥有该部署的 Microsoft Foundry 项目名称。留空则使用凭据中的 **Project**。经典 Azure OpenAI 资源不使用它。
* **Model (Deployment)**：选择用于生成补全内容的部署。
  * **From List**：从你项目中的部署中选择。列表只显示聊天部署。它需要 Microsoft Foundry 凭据和一个 **Project**（在本字段或凭据中设置）。请先设置 **Project**。
  * **By ID**：输入部署名称。适用于经典 Azure OpenAI 凭据，或不在列表中的部署。
* **Model Family**：选择部署使用的 API 系列。Azure 不会上报这一信息，因此需要你根据部署自行设置。
  * **OpenAI**：适用于 GPT 及其他与 OpenAI 兼容的模型。
  * **Anthropic**：适用于 Claude 模型。这需要使用 Microsoft Foundry 端点类型的凭据。**Frequency Penalty**、**Presence Penalty** 和 **Response Format** 选项对该系列不可用。
* **Use Responses API**：为 OpenAI 系列的部署选择节点调用的 API。这需要使用 Microsoft Foundry 端点类型的凭据。
  * **Off**（默认）：节点调用 Chat Completions API。大多数部署使用此项。
  * **On**：节点调用 Responses API。对于只支持 Responses API 的部署请开启。用 Chat Completions 调用这类部署时，Azure 会返回 `400 Model not supported` 错误。

:::note
**现有工作流**

在这些变更之前创建的工作流保留 **Model (Deployment) Name** 文本字段并使用 Chat Completions。要使用部署列表和 **Use Responses API** 设置，请新建一个节点。
:::

## 节点选项 <a id="node-options"></a>

* **Frequency Penalty**：用此选项控制模型重复自己的概率。值越高，模型重复自己的可能性越低。
* **Maximum Number of Tokens**：输入使用的最大 token 数，它决定补全内容的长度。
* **Response Format**：选择 **Text** 或 **JSON**。**JSON** 可确保模型返回有效的 JSON。
* **Presence Penalty**：用此选项控制模型谈论新话题的概率。值越高，模型谈论新话题的可能性越大。
* **Sampling Temperature**：用此选项控制采样过程的随机性。温度越高，采样越多样，但产生幻觉的风险也越大。**OpenAI** 模型系列的最大值为 2，**Anthropic** 模型系列的最大值为 1。
* **Timeout**：输入请求的最长时间（毫秒）。
* **Max Retries**：输入请求重试的最大次数。
* **Top P**：用此选项设置补全内容采用的概率。取较低值可忽略可能性较低的选项。
* **Extra Body**：输入要添加到请求体的额外 JSON 属性。适用于你的部署支持而其他选项未覆盖的参数。该值必须是 JSON 对象。

## 代理限制 <a id="proxy-limitations"></a>

该节点不支持 [`NO_PROXY` 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Microsoft Foundry Chat Model 节点文档集成模板](https://n8n.io/integrations/azure-openai-chat-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 Azure OpenAI 文档](https://docs.langchain.com/oss/javascript/integrations/chat/azure)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: AI 智能体是能够响应请求、做出决策并为用户执行实际任务的人工智能系统。它们使用大语言模型（LLM）来理解用户输入，并根据自己掌握的信息和资源，决定如何最佳地处理请求。
