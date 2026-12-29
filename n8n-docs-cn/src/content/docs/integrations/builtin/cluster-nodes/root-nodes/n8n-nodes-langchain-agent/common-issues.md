---
title: "Common issues"
---

本文档记录自动化工作流平台 n8n 中 AI Agent 节点的常见问题与疑问，包含问题详情和建议的解决方法。

以下是 [AI Agent 节点](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)的一些常见错误和问题，以及解决或排查它们的步骤。

## Internal error: 400 Invalid value for 'content' <a id="internal-error-400-invalid-value-for-content"></a>

完整的报错信息可能如下：

```
Internal error
Error: 400 Invalid value for 'content': expected a string, got null.
<stack-trace>
```

如果 **Prompt** 输入中包含 null 值，就可能出现这个错误。

以下两种场景下你可能会遇到它：

1. 你把 **Prompt** 设为 **Define below**，而 **Text** 里的表达式没有生成值。
   * 解决方法：确保表达式引用的字段有效，并且解析结果是有效输入而不是 null。
2. 你把 **Prompt** 设为 **Connected Chat Trigger Node**，而传入数据中存在 null 值。
   * 解决方法：从输入节点的 `chatInput` 字段中移除所有 null 值。

## Error in sub-node Simple Memory <a id="error-in-sub-node-simple-memory"></a>

当 n8n 在运行 [Simple Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorybufferwindow/) 子节点时遇到问题，就会显示这个错误。

它最常出现在你的工作流或你复制的工作流模板使用了旧版 Simple Memory 节点（曾用名 "Window Buffer Memory"）的情况下。

试着把 Simple Memory 节点从工作流中删除再重新添加，这样能确保你用的是该节点的最新版本。

## A Chat Model sub-node must be connected error <a id="a-chat-model-sub-node-must-be-connected-error"></a>

当 n8n 在没有连接聊天模型（chat model）的情况下尝试执行节点时，会显示这个错误。

解决方法：节点展开时，点击屏幕底部的 + Chat Model 按钮；节点收起时，点击 Chat Model + 连接点。随后 n8n 会打开一个聊天模型列表供你选择。

## No prompt specified error <a id="no-prompt-specified-error"></a>

当智能体期望自动从前一个节点获取提示词时，会出现这个错误。通常发生在你使用[聊天触发器节点](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/)时。

解决方法：找到 AI Agent 节点的 **Prompt** 参数，把它从 **Connected Chat Trigger Node** 改为 **Define below**。这样你就可以手动构建提示词，引用其他节点的输出数据或添加静态文本。
