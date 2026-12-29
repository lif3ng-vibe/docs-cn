---
title: "Common issues"
---


本文档记录自动化工作流平台 n8n 中 Simple Memory 节点的常见问题与疑问，包含问题详情和建议的解决方法。

以下是 [Simple Memory 节点](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorybufferwindow/)的一些常见错误和问题，以及解决或排查它们的步骤。

## 单一记忆实例 <a id="single-memory-instance"></a>

如果你在工作流中添加了不止一个 Simple Memory 节点，默认情况下所有节点访问的是同一个记忆实例。执行会覆盖现有记忆内容的破坏性操作时要小心，例如 [Chat Memory Manager](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorymanager/) 节点中的 override all messages 操作。如果你在工作流中需要多个记忆实例，请在不同的记忆节点中设置不同的会话 ID。

## 管理会话 ID <a id="managing-the-session-id"></a>

在大多数情况下，`sessionId` 会自动从 **On Chat Message** 触发器获取。但你可能会遇到包含 `No sessionId` 字样的错误。

如果遇到此错误，先检查 Chat 触发器的输出，确保其中包含 `sessionId`。

如果你没有使用 **On Chat Message** 触发器，就需要手动管理会话。

在测试场景下，你可以使用 `my_test_session` 这样的静态键。但如果采用这种方式，在发布工作流之前务必设置好正式的会话管理，以免在线上环境出现问题。
