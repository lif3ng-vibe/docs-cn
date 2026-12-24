---
title: "Telegram"
---


n8n（自动化工作流平台）中 Telegram 节点的文档。包含操作与配置的详细说明，以及示例和凭据信息的链接。

用 Telegram 节点自动化 [Telegram](https://telegram.org/) 中的工作，并把 Telegram 与其他应用集成。n8n 内置支持丰富的 Telegram 功能，包括获取文件，以及删除和编辑消息。

本页列出 Telegram 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
:::

## 操作 <a id="operations"></a>

* [**Chat** 操作](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/chat-operations/)
  * [**Get**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/chat-operations/#get-chat)：获取聊天的最新信息。
  * [**Get Administrators**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/chat-operations/#get-administrators)：获取聊天中所有管理员的列表。
  * [**Get Member**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/chat-operations/#get-chat-member)：获取聊天成员的详细信息。
  * [**Leave**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/chat-operations/#leave-chat)：退出聊天。
  * [**Set Description**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/chat-operations/#set-description)：设置聊天的描述。
  * [**Set Title**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/chat-operations/#set-title)：设置聊天的标题。
* [**Callback** 操作](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/callback-operations/)
  * [**Answer Query**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/callback-operations/#answer-query)：对来自[内联键盘](https://core.telegram.org/bots/features#inline-keyboards)的回调查询（callback query）发送应答。
  * [**Answer Inline Query**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/callback-operations/#answer-inline-query)：对来自内联查询（inline query）的回调查询发送应答。
* [**File** 操作](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/file-operations/)
  * [**Get File**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/file-operations/#get-file)：从 Telegram 获取文件。
* [**Message** 操作](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/)<br>

  * [**Delete Chat Message**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#delete-chat-message)：删除聊天消息。
  * [**Edit Message Text**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#edit-message-text)：编辑已有消息的文本。
  * [**Pin Chat Message**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#pin-chat-message)：在聊天中置顶消息。
  * [**Send Animation**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#send-animation)：向聊天发送动图。
    * 适用于 GIF 或无声音的 H.264/MPEG-4 AVC 视频，大小不超过 50 MB。
  * [**Send Audio**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#send-audio)：向聊天发送音频文件，并在音乐播放器中显示。
  * [**Send Chat Action**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#send-chat-action)：告知用户机器人一侧正在处理某些事情。该状态的持续时间不超过 5 秒。
  * [**Send Document**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#send-document)：向聊天发送文档。
  * [**Send Location**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#send-location)：向聊天发送地理位置。
  * [**Send Media Group**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#send-media-group)：发送一组照片和/或视频。
  * [**Send Message**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#send-message)：向聊天发送消息。
  * [**Send Photo**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#send-photo)：向聊天发送照片。
  * [**Send Sticker**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#send-sticker)：向聊天发送贴纸（sticker）。
    * 适用于静态 .WEBP、动态 .TGS 或视频 .WEBM 贴纸。
  * [**Send Video**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#send-video)：向聊天发送视频。
  * [**Unpin Chat Message**](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/message-operations/#unpin-chat-message)：取消置顶聊天中的消息。

  <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>把机器人添加到频道</strong></p><p>要使用大多数 <strong>Message</strong> 操作，你必须把机器人添加到频道，这样它才能向该频道发送消息。更多信息参见 <a href="/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#add-a-bot-to-a-telegram-channel">常见问题 | 把机器人添加到 Telegram 频道</a>。</p></div>

  ## 模板与示例

[浏览 n8n-nodes-base.telegram 的集成模板](https://n8n.io/integrations/telegram)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Telegram 的 API 文档](https://core.telegram.org/bots/api)。

n8n 为 Telegram 提供了触发器节点。更多信息参见 [Telegram Trigger 节点文档](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/)。

## 常见问题 <a id="common-issues"></a>

常见错误或问题及建议的解决步骤，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/)。
