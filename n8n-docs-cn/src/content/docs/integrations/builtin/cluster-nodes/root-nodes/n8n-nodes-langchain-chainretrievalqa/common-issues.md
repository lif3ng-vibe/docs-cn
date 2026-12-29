---
title: "Common issues"
---

本文档记录自动化工作流平台 n8n 中 Question and Answer Chain 节点的常见问题与疑问，包含问题详情和建议的解决方法。

以下是 [Question and Answer Chain 节点](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/)的一些常见错误和问题，以及解决或排查它们的步骤。

## No prompt specified error <a id="no-prompt-specified-error"></a>

当 **Prompt** 为空或无效时会显示这个错误。

以下两种场景下你可能会遇到它：

1. 你把 **Prompt** 设为 **Define below**，而 **Text** 里的表达式没有生成值。
   * 解决方法：在 **Text** 字段里输入有效的提示词。
   * 确保所有表达式引用的字段有效，并且解析结果是有效输入而不是 null。
2. 你把 **Prompt** 设为 **Connected Chat Trigger Node**，而传入数据中存在 null 值。
   * 解决方法：确保输入中包含 `chatInput` 字段。可以添加一个 [Edit Fields (Set)](/integrations/builtin/core-nodes/n8n-nodes-base-set/) 节点，把传入字段名改成 `chatInput`。
   * 从输入节点的 `chatInput` 字段中移除所有 null 值。

## A Retriever sub-node must be connected error <a id="a-retriever-sub-node-must-be-connected-error"></a>

当 n8n 在没有连接检索器（retriever）的情况下尝试执行节点时，会显示这个错误。

解决方法：节点展开时，点击屏幕底部的 + Retriever 按钮；节点未展开时，点击 Retriever + 连接点。随后 n8n 会打开一个可用的检索器列表供你选择。

## Can't produce longer responses <a id="cant-produce-longer-responses"></a>

如果需要生成比 Question and Answer Chain 节点默认输出更长的回复，可以尝试以下一种或多种技巧：

* **换用更健谈的模型**：有些 AI 模型的输出比其他模型更简洁。把模型换成上下文窗口更大、输出更详细的型号，可以增加回复的字数。
* **调高最大 token 数**：许多模型节点（例如 [OpenAI Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatopenai/#maximum-number-of-tokens)）提供 **Maximum Number of Tokens** 选项。设置它可以提高模型生成回复时可用的最大 token 数。
* **分阶段构建更长的回复**：想要更详细的回答，可以用多种 AI 节点分阶段构建回复。你可以让 AI 把单个问题拆成多个提示词，分别生成回复，然后再把各段回复组合成最终答复。虽然细节不同，但[这个用 AI 写 WordPress 文章的模板](https://n8n.io/workflows/2187-write-a-wordpress-post-with-ai-starting-from-a-few-keywords/)很好地展示了这个思路。
