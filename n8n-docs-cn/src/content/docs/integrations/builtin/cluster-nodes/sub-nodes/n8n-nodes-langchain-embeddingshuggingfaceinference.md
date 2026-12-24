---
title: "Embeddings HuggingFace Inference"
---


了解如何在 n8n 中使用 Embeddings HuggingFace Inference 节点。参考技术文档，把 Embeddings HuggingFace Inference 节点集成到你的工作流中。

用 Embeddings HuggingFace Inference 节点为给定文本生成嵌入（embedding）[^1]。

本页列出 Embeddings HuggingFace Inference 的节点参数，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Hugging Face 凭据](/integrations/builtin/credentials/huggingface/)文档。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Model**：选择用于生成嵌入的模型。

可用模型参见 [Hugging Face 模型文档](https://huggingface.co/models?other=embeddings)。

## 节点选项 <a id="node-options"></a>

* **Custom Inference Endpoint**：输入你部署在 HuggingFace 上的模型 URL。设置此项后，n8n 会忽略 **Model Name**。

更多信息参见 [HuggingFace 的推理指南](https://huggingface.co/inference-endpoints)。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Embeddings HuggingFace Inference 节点文档集成模板](https://n8n.io/integrations/embeddings-hugging-face-inference)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 嵌入（embedding）是用向量表示数据的数值形式。AI 通过把值映射到多个维度来解读复杂数据和关系。向量数据库（向量存储）就是为存储和访问嵌入而设计的数据库。
