---
title: "常见问题"
---


本文介绍 n8n（一个工作流自动化平台）中 Chat Trigger 节点的常见问题与疑问，包含问题的具体说明和建议的解决方法。

以下是 [Chat Trigger 节点](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/)的一些常见错误与问题，以及解决或排查的步骤。

## 从网站向内嵌的 Chat Trigger 节点传递数据 <a id="pass-data-from-a-website-to-an-embedded-chat-trigger-node"></a>

在网站中[嵌入](https://www.npmjs.com/package/@n8n/chat) Chat Trigger 节点时，你可能想向 Chat Trigger 传递额外信息，例如传递存储在站点 cookie 中的用户 ID。

为此，在内嵌聊天窗口中传给 `createChat` 函数的 JSON 对象里使用 `metadata` 字段：

```javascript
createChat({
	webhookUrl: 'YOUR_PRODUCTION_WEBHOOK_URL',
	metadata: {
		'YOUR_KEY': 'YOUR_DATA'
	};
});
```

`metadata` 字段可以包含任意数据，这些数据会随其他输出数据一起出现在 Chat Trigger 的输出中。之后，你可以像往常一样用 n8n 的[数据处理功能](/build/work-with-data/)从下游节点查询并处理这些数据。

## Chat Trigger 节点不获取之前的消息 <a id="chat-trigger-node-doesnt-fetch-previous-messages"></a>

配置 Chat Trigger 节点时，如果不注意会话加载的配置方式，可能会在获取之前的消息时遇到问题。这通常表现为 `workflow could not be started!` 错误。

在 Chat Trigger 中，**Load Previous Session** 选项使用 `sessionID` 获取某个会话之前的聊天消息。把 **Load Previous Session** 设为 **From memory** 时，几乎总是最好把[同一个记忆节点](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/#load-previous-session)同时连接到工作流中的 Chat Trigger 和 Agent：

1. 在 **Chat Trigger** 节点中，把 **Load Previous Session** 选项设为 **From Memory**。只有把聊天设为公开可用时才会显示该选项。
2. 把一个 **Simple Memory** 节点连接到 **Memory** 连接点。
3. 把同一个 **Simple Memory** 节点连接到 **Agent** 的 **Memory** 连接点。
4. 在 **Simple Memory** 节点中，把 **Session ID** 设为 **Connected Chat Trigger Node**。

如果你记忆节点中的 **Session ID** 想设为 **Define below**，可能就需要给 Chat Trigger 和 Agent 分别连接不同的记忆节点。

如果会话 ID 来自表达式，同一个表达式必须对连接到它的每个节点都有效。如果该表达式与需要记忆的某个节点不兼容，可能就需要使用独立的记忆节点，以便按节点定制会话 ID 表达式。
