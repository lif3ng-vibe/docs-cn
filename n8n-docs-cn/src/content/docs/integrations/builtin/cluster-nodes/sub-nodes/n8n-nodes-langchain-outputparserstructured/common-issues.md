---
title: "Common issues"
---


本文档记录自动化工作流平台 n8n 中 Structured Output Parser 节点的常见问题与疑问，包含问题详情和建议的解决方法。

以下是 [Structured Output Parser 节点](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-outputparserstructured/)的一些常见错误和问题，以及解决或排查它们的步骤。

## 处理参数 <a id="processing-parameters"></a>

Structured Output Parser 节点是一个子节点（sub-node）[^1]。在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括[根节点](#user-content-fn-2)[^2]）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 name 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 name 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。

## 将 Structured Output Parser 节点添加到 AI 节点 <a id="adding-the-structured-output-parser-node-to-ai-nodes"></a>

你可以把输出解析器节点挂载到部分 [AI 根节点](/integrations/builtin/cluster-nodes/root-nodes/)上。

要把 Structured Output Parser 添加到节点，请在你想要格式化输出的 AI 根节点中启用 **Require Specific Output Format** 选项。启用该选项后，会显示一个新的 **output parser** 挂载点。点击 **output parser** 挂载点，即可把 Structured Output Parser 节点添加到该节点。

## 使用 Structured Output Parser 格式化中间步骤 <a id="using-the-structured-output-parser-to-format-intermediary-steps"></a>

Structured Output Parser 节点用于结构化 AI 智能体的最终输出。它并不用于结构化要传给其他 AI 工具或阶段的中间输出。

要让中间输出采用特定格式，请在 **AI Agent** 的 **System Message** 中写明响应结构。这条消息可以包含 schema 或示例响应，供智能体用作生成结果的模板。

## 结构化智能体的输出 <a id="structuring-output-from-agents"></a>

在使用[智能体](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)时，结构化输出解析往往并不可靠。

如果你的工作流使用了智能体，n8n 建议使用一个单独的 [LLM 链](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainllm/)来接收智能体的数据并解析。这比直接在智能体工作流中解析能得到更好、更一致的结果。

[^1]: n8n 集群节点由一个根节点和一个或多个子节点组成。子节点扩展根节点的功能，可以访问特定服务或资源，或提供特定类型的专用处理，例如计算器功能。

[^2]: 每个 n8n 集群节点都包含一个根节点，由它定义集群的主要功能。一个或多个子节点挂载到根节点上以扩展其功能。
