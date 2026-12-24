---
title: "Basic LLM Chain"
---

了解如何在 n8n 中使用 Basic LLM Chain 节点。参考技术文档，把 Basic LLM Chain 节点集成到你的工作流中。

用 Basic LLM Chain 节点设置模型要使用的提示词，并可选地为响应配置一个解析器。

本页列出 Basic LLM Chain 节点的节点参数，并提供更多资源的链接。

:::note
**示例与模板**

入门用例示例和模板，参见 n8n 的 [Basic LLM Chain 集成](https://n8n.io/integrations/basic-llm-chain/)页面。
:::

## 节点参数 <a id="node-parameters"></a>

### Prompt <a id="prompt"></a>

选择节点构建提示词（也就是用户查询或聊天输入）的方式。

可选：

* **Take from previous node automatically**：选择此项时，节点期望前一个节点提供名为 `chatInput` 的输入。
* **Define below**：选择此项时，在 **Prompt (User Message)** 字段中提供静态文本或生成动态内容的表达式，作为提示词。

### Require Specific Output Format <a id="require-specific-output-format"></a>

此参数控制是否要求节点按特定格式输出。打开后，n8n 会提示你给节点连接以下输出解析器之一：

* [Auto-fixing Output Parser](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-outputparserautofixing/)
* [Item List Output Parser](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-outputparseritemlist/)
* [Structured Output Parser](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-outputparserstructured/)

## 聊天消息 <a id="chat-messages"></a>

当你使用聊天模型来设置消息时，请使用 **Chat Messages**。

如果没有连接聊天模型，n8n 会忽略这些选项。选择你希望节点使用的 **Type Name or ID**：

#### AI <a id="ai"></a>

在 **Message** 字段中输入一段预期的示例响应。模型会在自己的消息中尝试以同样的方式回应。

#### System <a id="system"></a>

输入一条系统 **Message**，与用户输入一起传给模型，帮助引导模型该做什么。

这个选项适合用来定义语气之类的东西，例如：`Always respond talking like a pirate`。

#### User <a id="user"></a>

输入一段示例用户输入。它与 AI 选项搭配使用有助于提升智能体的输出质量。两者一起提供了输入与预期响应（即 **AI Message**）的示例，供模型参照。

选择以下输入类型之一：

* **Text**：以文本 **Message** 的形式输入示例用户输入。
* **Image (Binary)**：从前一个节点选择一个二进制输入。输入 **Image Data Field Name**，标明前一个节点中包含图像数据的二进制字段。
* **Image (URL)**：用此选项从 URL 输入图像。输入 **Image URL**。

对于两种 **Image** 类型，都请选择 **Image Details**，控制模型如何处理图像并生成对图像的文字理解。可选：

* **Auto**：模型使用 auto 设置，根据图像输入的大小自行决定用 Low 还是 High。
* **Low**：模型收到一个 512px x 512px 的低分辨率图像版本，用 65 个 token 的预算来表示该图像。这能让 API 响应更快、消耗更少的输入 token。适用于不需要高细节的用例。
* **High**：模型先访问低分辨率图像，然后根据输入图像的尺寸生成 512px 方块的细节裁剪。每个细节裁剪消耗两倍的 token 预算（65 个），总计 129 个。适用于需要高细节的用例。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Basic LLM Chain 节点文档的集成模板](https://n8n.io/integrations/basic-llm-chain)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 模型文档](https://docs.langchain.com/oss/javascript/langchain/models)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 常见问题 <a id="common-issues"></a>

以下是 Basic LLM Chain 节点的一些常见错误和问题，以及解决或排查它们的步骤。

### No prompt specified error <a id="no-prompt-specified-error"></a>

当 **Prompt** 为空或无效时会显示这个错误。

以下两种场景下你可能会遇到这个错误：

1. 你把 **Prompt** 设为 **Define below**，但没有在 **Text** 字段中输入任何内容。
   * 解决方法：在 **Text** 字段里输入有效的提示词。
2. 你把 **Prompt** 设为 **Connected Chat Trigger Node**，而传入数据中没有名为 `chatInput` 的字段。
   * 节点期望有 `chatInput` 字段。如果前一个节点没有这个字段，可以添加一个 [Edit Fields (Set)](/integrations/builtin/core-nodes/n8n-nodes-base-set/) 节点，把传入字段名改成 `chatInput`。
