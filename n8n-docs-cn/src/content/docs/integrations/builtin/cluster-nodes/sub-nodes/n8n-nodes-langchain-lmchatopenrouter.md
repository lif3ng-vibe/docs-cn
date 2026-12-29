---
title: "OpenRouter Chat Model"
---


了解如何在 n8n 中使用 OpenRouter Chat Model 节点。参考技术文档，把 OpenRouter Chat Model 节点集成到你的工作流中。

用 OpenRouter Chat Model 节点，把 OpenRouter 的聊天模型接入对话智能体。

本页列出 OpenRouter Chat Model 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [OpenRouter 凭据文档](/integrations/builtin/credentials/openrouter/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

### Model <a id="model"></a>

选择用于生成补全内容的模型。

n8n 会从 OpenRouter 动态加载模型，你只会看到自己账户可用的模型。

## 节点选项 <a id="node-options"></a>

用这些选项进一步细化节点的行为。

### Reasoning effort <a id="reasoning-effort"></a>

用此选项控制模型在响应前进行多少推理。可选 **Minimal**、**Low**、**Medium**、**High** 或 **Extra High**。默认为 **Medium**。值越高，响应可能越准确、越详细，但模型响应所需的时间也越长。

n8n 会以 `reasoning.effort` 请求参数的形式把这个值发送给 OpenRouter。

:::note
**功能可用性**

**Reasoning Effort** 选项从 n8n 2.45.0 起可用。
:::

### Frequency Penalty <a id="frequency-penalty"></a>

用此选项控制模型重复自己的几率。值越高，模型重复自己的可能性越小。

### Maximum Number of Tokens <a id="maximum-number-of-tokens"></a>

输入使用的最大 token 数，它决定补全内容的长度。

### Response Format <a id="response-format"></a>

选择 **Text** 或 **JSON**。**JSON** 可确保模型返回有效的 JSON。

### Presence Penalty <a id="presence-penalty"></a>

用此选项控制模型谈论新话题的几率。值越高，模型谈论新话题的可能性越大。

### Sampling Temperature <a id="sampling-temperature"></a>

用此选项控制采样过程的随机性。温度越高，采样越多样，但产生幻觉的风险也越大。

### Timeout <a id="timeout"></a>

输入单个请求的最长时间，单位毫秒。

### Max Retries <a id="max-retries"></a>

输入请求的最大重试次数。

### Top P <a id="top-p"></a>

用此选项设置补全内容采用的概率。取较低值可忽略可能性较低的选项。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 OpenRouter Chat Model 节点文档集成模板](https://n8n.io/integrations/openrouter-chat-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

OpenRouter 与 OpenAI 的 API 兼容，更多关于该服务的信息，参见 [LangChain 的 OpenAI 文档](https://docs.langchain.com/oss/javascript/integrations/chat/openai)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
