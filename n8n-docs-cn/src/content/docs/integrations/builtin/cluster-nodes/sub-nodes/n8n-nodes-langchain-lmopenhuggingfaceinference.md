---
title: "Hugging Face Inference Model"
---


了解如何在 n8n 中使用 Hugging Face Inference Model 节点。参考技术文档，把 Hugging Face Inference Model 节点集成到你的工作流中。

用 Hugging Face Inference Model 节点使用 Hugging Face 的模型。

本页列出 Hugging Face Inference Model 节点的节点参数，并提供更多资源的链接。

此节点不支持工具，因此无法与 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 节点配合使用。请改为将它与 [Basic LLM Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainllm/) 节点连接。

:::note
**凭据**

本节点的身份验证信息参见 [Hugging Face 凭据文档](/integrations/builtin/credentials/huggingface/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Model**：选择用于生成补全内容的模型。

## 节点选项 <a id="node-options"></a>

* **Custom Inference Endpoint**：输入自定义推理端点的 URL。
* **Frequency Penalty**：用此选项控制模型重复自己的几率。值越高，模型重复自己的可能性越小。
* **Maximum Number of Tokens**：输入使用的最大 token 数，它决定补全内容的长度。
* **Presence Penalty**：用此选项控制模型谈论新话题的几率。值越高，模型谈论新话题的可能性越大。
* **Sampling Temperature**：用此选项控制采样过程的随机性。温度越高，采样越多样，但产生幻觉的风险也越大。
* **Top K**：输入模型生成下一个 token 时考虑的候选 token 数量。
* **Top P**：用此选项设置补全内容采用的概率。取较低值可忽略可能性较低的选项。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Hugging Face Inference Model 节点文档集成模板](https://n8n.io/integrations/hugging-face-inference-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
