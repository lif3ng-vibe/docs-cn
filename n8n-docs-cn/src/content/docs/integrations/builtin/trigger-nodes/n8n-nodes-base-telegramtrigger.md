---
title: "Telegram Trigger"
---


了解如何在 n8n 中使用 Telegram Trigger 节点。参考技术文档，把 Telegram Trigger 节点集成到你的工作流中。

[Telegram](https://telegram.org/) 是一项基于云端的即时通讯和 IP 语音服务。用户可以发送消息，并互发照片、视频、贴纸、音频和任意类型的文件。本页列出 Telegram Trigger 节点可以响应的事件，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Telegram 凭据文档](/integrations/builtin/credentials/telegram/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Telegram Trigger 集成](https://n8n.io/integrations/telegram-trigger/) 页面。
:::

## 事件 <a id="events"></a>

* **`*`**：除 "Chat Member"、"Message Reaction" 和 "Message Reaction Count" 之外的所有更新（Telegram API 的默认行为，因为它们会产生大量更新调用）。
* **Business Connection**：机器人连接或断开商业账户（business account）时触发，或用户修改了与机器人的现有连接时触发。
* **Business Message**：来自已连接商业账户的新消息到达时触发。
* **Callback Query**：新的传入回调查询（callback query）到达时触发。
* **Channel Post**：任意类型的频道帖子到达时触发——包括文字、照片、贴纸等。
* **Chat Boost**：聊天的 boost 被添加或变更时触发。机器人必须是该聊天的管理员才能接收这些更新。
* **Chat Join Request**：有人发送加入聊天的请求时触发。机器人必须拥有该聊天的 `can_invite_users` 管理员权限才能接收这些更新。
* **Chat Member**：聊天成员的状态更新时触发。机器人必须是该聊天的管理员。
* **Chosen Inline Result**：用户选择 inline 查询的结果并发出时触发。如何为你的机器人启用这些更新，参见 Telegram API 文档中的[收集反馈](https://core.telegram.org/bots/inline#collecting-feedback)。
* **Deleted Business Messages**：已连接商业账户中的消息被删除时触发。
* **Edited Business Message**：已连接商业账户中的消息出现新版本时触发。
* **Edited Channel Post**：机器人已知的频道帖子被编辑出新版本时触发。
* **Edited Message**：机器人已知的消息被编辑出新版本时触发。
* **Inline Query**：新的传入 inline 查询到达时触发。
* **Message**：任意类型的新消息到达时触发——文字、照片、贴纸等。
* **Message Reaction**：用户更改对消息的回应（reaction）时触发。机器人必须是该聊天的管理员。机器人设置的回应不会产生此更新。
* **Message Reaction Count**：带匿名回应的消息其回应数量变更时触发。机器人必须是该聊天的管理员。这些更新会成组发送，延迟可达数分钟。
* **My Chat Member**：机器人在某个聊天中的成员状态更新时触发。对于私聊，只有当用户屏蔽或取消屏蔽机器人时才会收到此更新。
* **Poll**：投票（poll）状态变化时触发。机器人只会收到已停止的投票和机器人自己发送的投票的更新。
* **Poll Answer**：用户在非匿名投票中更改答案时触发。机器人只会收到机器人自己发送的投票中的新票。
* **Pre-Checkout Query**：新的传入预结账查询（pre-checkout query）到达时触发。包含结账的完整信息。
* **Purchased Paid Media**：用户在非频道聊天中购买付费媒体、且带有机器人发送的非空 payload 时触发。
* **Removed Chat Boost**：聊天的 boost 被移除时触发。机器人必须是该聊天的管理员才能接收这些更新。
* **Shipping Query**：新的传入货运查询（shipping query）到达时触发。仅适用于弹性价格的发票。

部分**事件可能需要额外权限**，更多信息参见 [Telegram 的 API 文档](https://core.telegram.org/bots/api#getting-updates)。

## 选项 <a id="options"></a>

* **Download Images/Files**：是否下载附带的图片或文件，以包含在输出数据中。
  * **Image Size**：启用 **Download Images/Files** 时，该选项配置要下载的图片尺寸。默认下载大图。
* **Restrict to Chat IDs**：仅对包含所列聊天 ID 的事件触发。可以填写多个聊天 ID，以逗号分隔。
* **Restrict to User IDs**：仅对包含所列用户 ID 的事件触发。可以填写多个用户 ID，以逗号分隔。

## 相关资源 <a id="related-resources"></a>

n8n 为 Telegram 提供了一个应用节点。更多信息参见 [Telegram 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/telegram-trigger/)。

更多关于该 API 的细节，参见 [Telegram 的 API 文档](https://core.telegram.org/bots/api)。

## 常见问题 <a id="common-issues"></a>

常见疑问、问题及建议的解决方案参见 [常见问题](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/common-issues/)。
