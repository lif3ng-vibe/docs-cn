---
title: "MiniMax Chat Model"
---


了解如何在 n8n 中使用 MiniMax Chat Model 节点。参考技术文档，把 MiniMax Chat Model 节点集成到你的工作流中。

:::note
在 n8n Cloud 上，你可以使用[网关额度（Gateway credits）](/deploy/use-n8n-cloud/gateway-credits/)来运行 MiniMax Chat Model 节点，而不必使用自己的 MiniMax API 密钥。在节点的凭据字段中选择 **Use Gateway credits**，即可在没有 MiniMax 账户的情况下运行该节点。
:::

用 MiniMax Chat Model 节点，把 MiniMax 的聊天模型接入对话智能体[^1]。

本页列出 MiniMax Chat Model 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [MiniMax 凭据文档](/integrations/builtin/credentials/minimax/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Model**：选择生成补全内容的模型。可用模型参见 [MiniMax 的模型文档](https://platform.minimax.io/docs/guides/models-intro)。

## 节点选项 <a id="node-options"></a>

* **Hide Thinking**：开启时（默认），节点会从模型响应中剥离 `<think>` 标签。关闭它可在输出中保留模型的推理过程。
* **Maximum Number of Tokens**：输入使用的最大 token 数，它决定补全内容的长度。
* **Sampling Temperature**：用此选项控制采样过程的随机性。温度越高，采样越多样，但产生幻觉的风险也越大。
* **Timeout**：输入单个请求的最长时间，单位毫秒。
* **Max Retries**：输入请求的最大重试次数。
* **Top P**：用此选项设置补全内容采用的概率。取较低值可忽略可能性较低的选项。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 MiniMax Chat Model 节点文档集成模板](https://n8n.io/integrations/minimax-chat-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [MiniMax 的文档](https://platform.minimax.io/docs/guides/models-intro)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: AI 智能体是能够响应请求、做出决策并为用户执行实际任务的人工智能系统。它们使用大语言模型（LLM）来理解用户输入，并根据自己掌握的信息和资源，决定如何最佳地处理请求。
