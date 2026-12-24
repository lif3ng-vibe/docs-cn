---
title: "Cohere Model"
---


了解如何在 n8n 中使用 Cohere Model 节点。参考技术文档，把 Cohere Model 节点集成到你的工作流中。

用 Cohere Model 节点使用 Cohere 的模型。

本页列出 Cohere Model 节点的节点参数，并提供更多资源的链接。

此节点不支持工具，因此无法与 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 节点配合使用。请改为将它与 [Basic LLM Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainllm/) 节点连接。

:::note
**凭据**

本节点的身份验证信息参见 [Cohere 凭据文档](/integrations/builtin/credentials/cohere/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点选项 <a id="node-options"></a>

* **Maximum Number of Tokens**：输入使用的最大 token 数，它决定补全内容的长度。
* **Sampling Temperature**：用此选项控制采样过程的随机性。温度越高，采样越多样，但产生幻觉的风险也越大。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Cohere Model 节点文档集成模板](https://n8n.io/integrations/cohere-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 Cohere 文档](https://docs.langchain.com/oss/javascript/integrations/llms/cohere)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
