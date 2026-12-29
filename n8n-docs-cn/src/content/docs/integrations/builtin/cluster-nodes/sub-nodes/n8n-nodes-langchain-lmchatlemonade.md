---
title: "Lemonade Chat Model"
---


了解如何在 n8n 中使用 Lemonade Chat Model 节点。参考技术文档，把 Lemonade Chat Model 节点集成到你的工作流中。

用 Lemonade Chat Model 节点，可以在 n8n 内运行由 Lemonade 服务器管理的、支持聊天的语言模型。该节点充当兼容 LangChain 的聊天模型根节点，适用于对话式工作负载。你可以选择托管在 Lemonade 服务器上的模型，并通过常用的采样和解码选项控制生成行为。

本页列出节点参数，以及用于细化生成的可用选项。

:::note
**凭据**

本节点的身份验证信息参见 [Lemonade 凭据文档](/integrations/builtin/credentials/lemonade/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

### Model <a id="model"></a>

生成补全内容的模型。模型通过 Lemonade 服务器加载和管理。此参数为必填。选择你的 Lemonade 服务器提供的模型名称（例如 "gpt-4" 这样的模型别名，或 Lemonade 暴露的任意自定义模型名）。

模型由 Lemonade 服务器提供；如果你没有看到预期的模型，请检查你的 Lemonade 服务器配置和凭据。

## 节点选项 <a id="node-options"></a>

用这些选项进一步细化节点的行为。

### Sampling Temperature <a id="sampling-temperature"></a>

控制生成文本的随机性。值越低，输出越聚焦、越确定；值越高，输出越多样、越随机。

| 属性 | 值     |
| -------- | ------ |
| 类型     | number |
| 必填 | no     |
| 默认值  | 0.7    |

### Top P <a id="top-p"></a>

控制模型生成文本时可以从哪些词中选择。值越低，越会逐步排除可能性最低的选项，使模型只能从更小、置信度更高的候选池中挑选。

| 属性 | 值     |
| -------- | ------ |
| 类型     | number |
| 必填 | no     |
| 默认值  | 1      |

### Frequency Penalty <a id="frequency-penalty"></a>

调整对已出现在生成文本中的 token 的惩罚。正值抑制重复，负值鼓励重复。

| 属性 | 值     |
| -------- | ------ |
| 类型     | number |
| 必填 | no     |
| 默认值  | 0      |

### Presence Penalty <a id="presence-penalty"></a>

根据 token 在目前已生成文本中的出现情况调整惩罚。正值会惩罚已出现过的 token，从而鼓励多样性。

| 属性 | 值     |
| -------- | ------ |
| 类型     | number |
| 必填 | no     |
| 默认值  | 0      |

### Max Tokens to Generate <a id="max-tokens-to-generate"></a>

生成的最大 token 数。设为 -1 表示不限制。把它设成很大的值时要小心，可能产生很长的输出。

| 属性 | 值     |
| -------- | ------ |
| 类型     | number |
| 必填 | no     |
| 默认值  | -1     |

### Stop Sequences <a id="stop-sequences"></a>

以逗号分隔的停止序列列表，模型遇到这些序列就会停止生成文本。用它为响应定义明确的终止字符串。

| 属性 | 值     |
| -------- | ------ |
| 类型     | string |
| 必填 | no     |
| 默认值  | ""     |

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Lemonade Chat Model 节点文档集成模板](https://n8n.io/integrations/lemonade-chat-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Lemonade Server 的文档](https://lemonade-server.ai/docs/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
