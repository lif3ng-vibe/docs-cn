---
title: "Ollama Model"
---


了解如何在 n8n 中使用 Ollama Model 节点。参考技术文档，把 Ollama Model 节点集成到你的工作流中。

Ollama Model 节点让你能使用本地 Llama 2 模型。

本页列出 Ollama Model 节点的节点参数，并提供更多资源的链接。

此节点不支持工具，因此无法与 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 节点配合使用。请改为将它与 [Basic LLM Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainllm/) 节点连接。

:::note
**凭据**

本节点的身份验证信息参见 [Ollama 凭据文档](/integrations/builtin/credentials/ollama/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Model**：选择生成补全内容的模型。可选：
  * **Llama2**
  * **Llama2 13B**
  * **Llama2 70B**
  * **Llama2 Uncensored**

可用模型的更多信息参见 Ollama 的 [Models Library 文档](https://ollama.com/library)。

## 节点选项 <a id="node-options"></a>

* **Sampling Temperature**：用此选项控制采样过程的随机性。温度越高，采样越多样，但产生幻觉的风险也越大。
* **Top K**：输入模型生成下一个 token 时考虑的候选 token 数量。
* **Top P**：用此选项设置补全内容采用的概率。取较低值可忽略可能性较低的选项。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-langchain.lmollama 集成模板](https://n8n.io/integrations/ollama-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 Ollama 文档](https://docs.langchain.com/oss/javascript/integrations/llms/ollama)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 常见问题 <a id="common-issues"></a>

常见问题及建议的解决方法，参见[常见问题](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmollama/common-issues/)。

### Self-hosted AI Starter Kit <a id="self-hosted-ai-starter-kit"></a>

刚接触 AI 并且在用自托管 n8n？试试 n8n 的 [self-hosted AI Starter Kit](/deploy/host-n8n/deploy-with-the-ai-starter-kit/)，借助 Ollama、Qdrant 和 PostgreSQL 搭建一个用于概念验证或演示的实验环境。
