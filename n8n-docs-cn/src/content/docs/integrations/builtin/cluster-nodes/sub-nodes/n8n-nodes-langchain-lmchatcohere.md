---
title: "Cohere Chat Model"
---


了解如何在 n8n 中使用 Cohere Chat Model 节点。参考技术文档，把 Cohere Chat Model 节点集成到你的工作流中。

用 Cohere Chat Model 节点访问 Cohere 的大语言模型，用于对话式 AI 和文本生成任务。

本页列出 Cohere Chat Model 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Cohere 凭据](/integrations/builtin/credentials/cohere/)文档。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Model**：选择将生成补全内容的模型。n8n 会从 Cohere API 动态加载可用模型。更多信息参见 [Cohere 模型文档](https://docs.cohere.com/v2/docs/models#command)。

## 节点选项 <a id="node-options"></a>

* **Sampling Temperature**：用此选项控制采样过程的随机性。温度越高，采样越多样，但产生幻觉的风险也越大。
* **Max Retries**：输入请求重试的最大次数。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Cohere Chat Model 节点文档集成模板](https://n8n.io/integrations/cohere-chat-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Cohere 的 API 文档](https://docs.cohere.com/v2/reference/about)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
