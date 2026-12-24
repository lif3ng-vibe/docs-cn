---
title: "常见问题"
---


n8n（自动化工作流平台）中 Telegram 节点常见问题与疑问的文档。包含问题的详细说明和建议的解决方案。

以下是 [Telegram 节点](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/)的一些常见错误和问题，以及解决或排查它们的步骤。

## 把机器人添加到 Telegram 频道 <a id="add-a-bot-to-a-telegram-channel"></a>

机器人要向频道发送消息，必须先把机器人添加到该频道。如果你没有把机器人添加到频道，会看到类似这样的报错：`Error: Forbidden: bot is not a participant of the channel`。

把机器人添加到频道的步骤：

1. 在 Telegram 应用中进入目标频道，选择频道名称。
2. 把频道名称标注为 **public channel**（公开频道）。
3. 选择 **Administrators** > **Add Admin**。
4. 搜索机器人的用户名并选中它。
5. 选择右上角的对勾，把机器人添加到频道。

## 获取 Chat ID <a id="get-the-chat-id"></a>

只有公开频道才能使用 `@channelusername`。要与 Telegram 群组交互，你需要该群组的 Chat ID。

获取该 ID 的三种方式：

1. 通过 Telegram Trigger：在工作流中使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点获取 Chat ID。该节点可在不同事件上触发，并在成功执行后返回 Chat ID。
2. 通过网页浏览器：在浏览器中打开 Telegram 并进入群聊。群组的 Chat ID 就是字母 g 后面的那串数字。在 n8n 中填写群组 Chat ID 时，需要在前面加上 `-`。
3. 把 Telegram 的 [@RawDataBot](https://t.me/RawDataBot) 邀请进群组：添加后，该机器人会输出一个包含 `chat` 对象的 JSON 文件，其中的 `id` 就是群组 Chat ID。之后把 RawDataBot 从群组中移除。

## 每秒发送超过 30 条消息 <a id="send-more-than-30-messages-per-second"></a>

Telegram API 有[限制](https://core.telegram.org/bots/faq#broadcasting-to-users)：每秒最多只能发送 30 条消息。按以下步骤发送超过 30 条消息：

1. **Loop Over Items 节点**：使用 [Loop Over Items](/integrations/builtin/core-nodes/n8n-nodes-base-splitinbatches/) 节点从数据库中最多获取 30 个 Chat ID。
2. **Telegram 节点**：把 Telegram 节点与 Loop Over Items 节点连接起来。使用 **Expression Editor** 从 Loop Over Items 节点中选取 Chat ID。
3. **Code 节点**：把 [Code](/integrations/builtin/core-nodes/n8n-nodes-base-code/) 节点与 Telegram 节点连接起来。使用 Code 节点在获取下一批 Chat ID 前等待几秒，再把该节点与 Loop Over Items 节点连接起来。

你也可以直接使用这个[工作流](https://n8n.io/workflows/772)。

## 移除已发送消息中的 n8n 署名 <a id="remove-the-n8n-attribution-from-sent-messages"></a>

如果你使用该节点[发送 Telegram 消息](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#send-message)，消息末尾会自动附加上 n8n 署名：

> This message was sent automatically with n8n

要移除该署名：

1. 在节点的 **Additional Fields** 部分，选择 **Add Field**。
2. 选择 **Append n8n attribution**。
3. 关闭开关。

更多信息参见 [Send Message additional fields](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#send-message-additional-fields)。
