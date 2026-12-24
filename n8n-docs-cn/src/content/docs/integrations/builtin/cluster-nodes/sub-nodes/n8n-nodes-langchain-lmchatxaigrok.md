---
title: "xAI Grok Chat Model"
---


了解如何在 n8n 中使用 xAI Grok Chat Model 节点。参考技术文档，把 xAI Grok Chat Model 节点集成到你的工作流中。

用 xAI Grok Chat Model 节点访问 xAI Grok 的大语言模型，用于对话式 AI 和文本生成任务。

本页列出 xAI Grok Chat Model 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [xAI 凭据文档](/integrations/builtin/credentials/xai/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Model**：选择生成补全内容的模型。n8n 会从 xAI Grok API 动态加载可用模型。更多信息参见 [xAI Grok 模型文档](https://docs.x.ai/docs/models)。

## 节点选项 <a id="node-options"></a>

* **Frequency Penalty**：用此选项控制模型重复自己的几率。值越高，模型重复自己的可能性越小。
* **Maximum Number of Tokens**：输入使用的最大 token 数，它决定补全内容的长度。大多数模型的上下文长度为 2048 token，最新型号最多支持 32,768 token。
* **Response Format**：选择 **Text** 或 **JSON**。**JSON** 可确保模型返回有效的 JSON。
* **Presence Penalty**：用此选项控制模型谈论新话题的几率。值越高，模型谈论新话题的可能性越大。
* **Sampling Temperature**：用此选项控制采样过程的随机性。温度越高，采样越多样，但产生幻觉的风险也越大。
* **Timeout**：输入单个请求的最长时间，单位毫秒。
* **Max Retries**：输入请求的最大重试次数。
* **Top P**：用此选项设置补全内容采用的概率。取较低值可忽略可能性较低的选项。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 xAI Grok Chat Model 节点文档集成模板](https://n8n.io/integrations/xai-grok-chat-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [xAI Grok 的 API 文档](https://docs.x.ai/docs/api-reference)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
