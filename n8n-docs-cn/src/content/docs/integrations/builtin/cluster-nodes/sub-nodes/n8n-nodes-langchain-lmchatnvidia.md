---
title: "NVIDIA Nemotron Chat Model"
---


了解如何在 n8n 中使用 NVIDIA Nemotron Chat Model 节点。参考技术文档，把 NVIDIA Nemotron Chat Model 节点集成到你的工作流中。

用 NVIDIA Nemotron Chat Model 节点，把 [NVIDIA Nemotron](https://build.nvidia.com/models) 模型接入对话智能体[^1]。该节点既支持托管在 [build.nvidia.com](https://build.nvidia.com/) 上的 Nemotron 模型，也支持自托管的 NVIDIA Inference Microservices（NIM）。

本页列出 NVIDIA Nemotron Chat Model 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [NVIDIA Nemotron 凭据文档](/integrations/builtin/credentials/nvidia/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

### Model <a id="model"></a>

选择用于生成补全内容的 Nemotron 模型。

n8n 会从凭据中配置的端点动态加载 Nemotron 模型。如果 n8n 无法访问该端点，会回退到一份精选的常见 Nemotron 模型 ID 列表。

## 节点选项 <a id="node-options"></a>

用这些选项进一步细化节点的行为。

### Frequency Penalty <a id="frequency-penalty"></a>

用此选项控制模型重复自己的几率。值越高，模型重复自己的可能性越小。

### Maximum Number of Tokens <a id="maximum-number-of-tokens"></a>

输入使用的最大 token 数，它决定补全内容的长度。设为 `-1` 使用模型默认值。

### Response Format <a id="response-format"></a>

选择 **Text** 或 **JSON**。**JSON** 可确保模型返回有效的 JSON。选择 **JSON** 时，请在链或智能体的提示词中包含 `json` 一词。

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

[浏览 NVIDIA Nemotron Chat Model 节点文档集成模板](https://n8n.io/integrations/nvidia-nemotron-chat-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

Nemotron 模型列表参见 [NVIDIA 的 build 目录](https://build.nvidia.com/models)，自托管指引参见 [NIM 文档](https://docs.nvidia.com/nim/)。NVIDIA API 兼容 OpenAI 规范，关于底层客户端的更多信息，参见 [LangChain 的 OpenAI 文档](https://docs.langchain.com/oss/javascript/integrations/chat/openai)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: AI 智能体是能够响应请求、做出决策并为用户执行实际任务的人工智能系统。它们使用大语言模型（LLM）来理解用户输入，并根据自己掌握的信息和资源，决定如何最佳地处理请求。
