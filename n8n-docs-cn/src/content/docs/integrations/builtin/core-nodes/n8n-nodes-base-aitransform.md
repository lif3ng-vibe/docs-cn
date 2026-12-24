---
title: "AI 转换（AI Transform）"
---


本文介绍 n8n（一个工作流自动化平台）中的 AI Transform 节点，包含使用指引和示例链接。

用 AI Transform 节点根据你的提示词生成代码片段。AI 能感知上下文，理解工作流中的节点及其数据类型。

:::note
**功能可用性**

AI Transform 节点适用于：

* **n8n Cloud**：所有套餐

自托管 n8n 不支持该节点。
:::

## 节点参数 <a id="node-parameters"></a>

### Instructions <a id="instructions"></a>

输入你给 AI 的提示词，然后点击 **Generate code** 按钮，自动填充 **Transformation Code**。例如，你可以指定要如何处理或分类数据。更多信息参见[撰写高质量提示词](/build/code-in-n8n/get-coding-help-from-ai/#writing-good-prompts)。

提示词需用平实的英文书写，长度不超过 500 个字符。

### Transformation Code <a id="transformation-code"></a>

节点生成的代码片段为只读。要修改这段代码，请调整 **Instructions** 中的提示词，或将其复制粘贴到 [Code](/integrations/builtin/core-nodes/n8n-nodes-base-code/) 节点中。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 AI Transform 节点的集成模板](https://n8n.io/integrations/ai-transform)或[搜索全部模板](https://n8n.io/workflows/)
