---
title: "消息操作"
---


n8n（自动化工作流平台）中 Telegram 节点消息操作（Message operations）的文档。包含配置所有消息操作的详细说明。

这些操作用于在聊天中发送、编辑和删除消息，向聊天发送文件，以及在聊天中置顶/取消置顶消息。Telegram 节点本身的更多信息参见 [Telegram](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/)。

:::note
**把机器人添加到频道**

要使用大多数操作，你必须把机器人添加到频道，这样它才能向该频道发送消息。更多信息参见[常见问题 | 把机器人添加到 Telegram 频道](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#add-a-bot-to-a-telegram-channel)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

:::note
**AI 工具调用中的人在回路**

此节点可用作 AI 智能体工具调用的人工审核步骤。以这种方式配置时，AI 智能体会在执行需要监督的工具前暂停，并通过该服务请求人工批准。更多信息参见 [AI 工具调用中的人在回路](/build/integrate-ai/ai-examples/human-in-the-loop-for-tools/)。
:::

## Delete Chat Message <a id="delete-chat-message"></a>

此操作使用 Bot API 的 [deleteMessage](https://core.telegram.org/bots/api#deletemessage) 方法从聊天中删除消息。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Delete Chat Message**。
* **Chat ID**：输入你要从中删除消息的频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Message ID**：输入你要删除的消息的唯一标识符。

更多信息参见 Telegram Bot API 的 [deleteMessage](https://core.telegram.org/bots/api#deletemessage) 文档。

## Edit Message Text <a id="edit-message-text"></a>

此操作使用 Bot API 的 [editMessageText](https://core.telegram.org/bots/api#editmessagetext) 方法编辑已有消息的文本。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Edit Message Text**。
* **Chat ID**：输入目标频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Message ID**：输入你要编辑的消息的唯一标识符。
* **Reply Markup**：选择是否使用 **Inline Keyboard** 来显示 InlineKeyboardMarkup（选 **None** 则不使用）。此参数设置 `reply_markup`。更多信息参见 [InlineKeyboardMarkup](https://core.telegram.org/bots/api#inlinekeyboardmarkup) 文档。
* **Text**：输入要把消息编辑成的新文本。

更多信息参见 Telegram Bot API 的 [editMessageText](https://core.telegram.org/bots/api#editmessagetext) 文档。

### Edit Message Text 附加字段 <a id="edit-message-text-additional-fields"></a>

使用 **Additional Fields** 进一步细化节点行为。选择 **Add Field** 添加以下任意字段：

* **Disable WebPage Preview**：选择是否要为该消息中的链接启用链接预览（关闭）或禁用链接预览（开启）。此参数会为 `is_disabled` 设置 `link_preview_options`。更多信息参见 [LinkPreviewOptions](https://core.telegram.org/bots/api#linkpreviewoptions) 文档。
* **Parse Mode**：选择消息使用 **HTML**（默认）、**Markdown (Legacy)** 还是 **MarkdownV2** 解析。此参数设置 `parse_mode`。

## Pin Chat Message <a id="pin-chat-message"></a>

此操作使用 Bot API 的 [pinChatMessage](https://core.telegram.org/bots/api#pinchatmessage) 方法为聊天置顶消息。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Pin Chat Message**。
* **Chat ID**：输入你要置顶消息的频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Message ID**：输入你要置顶的消息的唯一标识符。

更多信息参见 Telegram Bot API 的 [pinChatMessage](https://core.telegram.org/bots/api#pinchatmessage) 文档。

### Pin Chat Message 附加字段 <a id="pin-chat-message-additional-fields"></a>

使用 **Additional Fields** 进一步细化节点行为。选择 **Add Field** 添加以下任意字段：

* **Disable Notifications**：默认情况下，Telegram 会通知所有聊天成员消息已被置顶。如果不想发出这些通知，请开启此开关。该设置会把 `disable_notification` 参数设为 `true`。

## Send Animation <a id="send-animation"></a>

此操作使用 Bot API 的 [sendAnimation](https://core.telegram.org/bots/api#sendanimation) 方法向聊天发送 GIF 或无声音、大小不超过 50 MB 的 H.264/MPEG-4 AVC 视频。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Send Animation**。
* **Chat ID**：输入你要向其发送动图的频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Binary File**：要从节点自身发送二进制文件，请开启此选项。开启后，必须填写包含要发送文件的 **Input Binary Field**。
* **Animation**：如果不使用 **Binary File**，在此填写要发送的动图。可传入 `file_id` 发送 Telegram 服务器上已有的文件（推荐），或传入 HTTP URL 让 Telegram 从互联网获取文件。
* **Reply Markup**：使用此参数设置更多界面选项。这些选项及用法的更多信息参见 [Reply Markup 参数](#reply-markup-parameters)。

更多信息参见 Telegram Bot API 的 [sendAnimation](https://core.telegram.org/bots/api#sendanimation) 文档。

### Send Animation 附加字段 <a id="send-animation-additional-fields"></a>

使用 **Additional Fields** 中的可选字段（来自 Telegram 的 sendAnimation 方法）进一步细化节点行为。选择 **Add Field** 添加以下任意字段：

* **Caption**：输入动图的说明文字，最多 1024 个字符。
* **Disable Notification**：选择静默发送通知（开启）还是以标准通知发送（关闭）。
* **Duration**：输入动图的时长（秒）。
* **Height**：输入动图的高度。
* **Parse Mode**：输入用于相关文本的解析器。选项包括 **HTML**（默认）、**Markdown (Legacy)** 和 **MarkdownV2**。这些选项的更多信息参见 Telegram 的 [Formatting options](https://core.telegram.org/bots/api#formatting-options)。
* **Reply To Message ID**：如果该消息是回复，输入它所回复消息的 ID。
* **Message Thread ID**：输入论坛（forum）目标消息串（话题）的唯一标识符；仅限论坛超级群组。
* **Thumbnail**：添加所发送文件的缩略图。如果该文件的缩略图可由服务端生成，请忽略此字段。缩略图应满足以下规格：
  * JPEG 格式
  * 大小小于 200 KB
  * 宽度和高度小于 320px。
* **Width**：输入视频片段的宽度。

### Send Audio <a id="send-audio"></a>

此操作使用 Bot API 的 [sendAudio](https://core.telegram.org/bots/api#sendaudio) 方法向聊天发送音频文件，并在音乐播放器中显示。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Send Audio**。
* **Chat ID**：输入你要向其发送音频的频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Binary File**：要从节点自身发送二进制文件，请开启此选项。开启后，必须填写包含要发送文件的 **Input Binary Field**。
* **Audio**：如果不使用 **Binary File**，在此填写要发送的音频。可传入 `file_id` 发送 Telegram 服务器上已有的文件（推荐），或传入 HTTP URL 让 Telegram 从互联网获取文件。
* **Reply Markup**：使用此参数设置更多界面选项。这些选项及用法的更多信息参见 [Reply Markup 参数](#reply-markup-parameters)。

更多信息参见 Telegram Bot API 的 [sendAudio](https://core.telegram.org/bots/api#sendaudio) 文档。

### Send Audio 附加字段 <a id="send-audio-additional-fields"></a>

使用 **Additional Fields** 中的可选字段（来自 Telegram 的 sendAudio 方法）进一步细化节点行为。选择 **Add Field** 添加以下任意字段：

* **Caption**：输入音频的说明文字，最多 1024 个字符。
* **Disable Notification**：选择静默发送通知（开启）还是以标准通知发送（关闭）。
* **Duration**：输入音频的时长（秒）。
* **Parse Mode**：输入用于相关文本的解析器。选项包括 **HTML**（默认）、**Markdown (Legacy)** 和 **MarkdownV2**。这些选项的更多信息参见 Telegram 的 [Formatting options](https://core.telegram.org/bots/api#formatting-options)。
* **Performer**：输入表演者姓名。
* **Reply To Message ID**：如果该消息是回复，输入它所回复消息的 ID。
* **Message Thread ID**：输入论坛（forum）目标消息串（话题）的唯一标识符；仅限论坛超级群组。
* **Title**：输入音频曲目的名称。
* **Thumbnail**：添加所发送文件的缩略图。如果该文件的缩略图可由服务端生成，请忽略此字段。缩略图应满足以下规格：
  * JPEG 格式
  * 大小小于 200 KB
  * 宽度和高度小于 320px。

## Send Chat Action <a id="send-chat-action"></a>

当你需要告知用户机器人一侧正在处理某些事情时，可以使用此操作。该状态使用 Bot API 的 [sendChatAction](https://core.telegram.org/bots/api#sendchataction) 方法设置，持续时间不超过 5 秒。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Send Chat Action**。
* **Chat ID**：输入你要向其发送聊天动作的频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Action**：选择要播报给用户的机器人动作。可选项包括：**Find Location**（查找位置）、**Typing**（输入中）、**Recording**（正在录制）音频或视频，以及 **Uploading**（正在上传）各类文件。

更多信息参见 Telegram Bot API 的 [sendChatAction](https://core.telegram.org/bots/api#sendchataction) 文档。

## Send Document <a id="send-document"></a>

此操作使用 Bot API 的 [sendDocument](https://core.telegram.org/bots/api#senddocument) 方法向聊天发送文档。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Send Document**。
* **Chat ID**：输入你要向其发送文档的频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Binary File**：要从节点自身发送二进制文件，请开启此选项。开启后，必须填写包含要发送文件的 **Input Binary Field**。
* **Document**：如果不使用 **Binary File**，在此填写要发送的文档。可传入 `file_id` 发送 Telegram 服务器上已有的文件（推荐），或传入 HTTP URL 让 Telegram 从互联网获取文件。
* **Reply Markup**：使用此参数设置更多界面选项。这些选项及用法的更多信息参见 [Reply Markup 参数](#reply-markup-parameters)。

更多信息参见 Telegram Bot API 的 [sendDocument](https://core.telegram.org/bots/api#sendchataction) 文档。

### Send Document 附加字段 <a id="send-document-additional-fields"></a>

使用 **Additional Fields** 中的可选字段（来自 Telegram 的 sendDocument 方法）进一步细化节点行为。选择 **Add Field** 添加以下任意字段：

* **Caption**：输入文件的说明文字，最多 1024 个字符。
* **Disable Notification**：选择静默发送通知（开启）还是以标准通知发送（关闭）。
* **Parse Mode**：输入用于相关文本的解析器。选项包括 **HTML**（默认）、**Markdown (Legacy)** 和 **MarkdownV2**。更多信息参见 [Formatting options](https://core.telegram.org/bots/api#formatting-options)。
* **Reply To Message ID**：如果该消息是回复，输入它所回复消息的 ID。
* **Message Thread ID**：输入论坛（forum）目标消息串（话题）的唯一标识符；仅限论坛超级群组。
* **Thumbnail**：添加所发送文件的缩略图。如果该文件的缩略图可由服务端生成，请忽略此字段。缩略图应满足以下规格：
  * JPEG 格式
  * 大小小于 200 KB
  * 宽度和高度小于 320px。

## Send Location <a id="send-location"></a>

此操作使用 Bot API 的 [sendLocation](https://core.telegram.org/bots/api#sendlocation) 方法向聊天发送地理位置。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Send Location**。
* **Chat ID**：输入你要向其发送位置的频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Latitude**：输入位置的纬度。
* **Longitude**：输入位置的经度。
* **Reply Markup**：使用此参数设置更多界面选项。这些选项及用法的更多信息参见 [Reply Markup 参数](#reply-markup-parameters)。

更多信息参见 Telegram Bot API 的 [sendLocation](https://core.telegram.org/bots/api#sendlocation) 文档。

### Send Location 附加字段 <a id="send-location-additional-fields"></a>

使用 **Additional Fields** 中的可选字段（来自 Telegram 的 sendLocation 方法）进一步细化节点行为。选择 **Add Field** 添加以下任意字段：

* **Disable Notification**：选择静默发送通知（开启）还是以标准通知发送（关闭）。
* **Reply To Message ID**：如果该消息是回复，输入它所回复消息的 ID。
* **Message Thread ID**：输入论坛（forum）目标消息串（话题）的唯一标识符；仅限论坛超级群组。

## Send Media Group <a id="send-media-group"></a>

此操作使用 Bot API 的 [sendMediaGroup](https://core.telegram.org/bots/api#sendmediagroup) 方法发送一组照片和/或视频。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Send Media Group**。
* **Chat ID**：输入你要向其发送媒体组的频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Media**：使用 **Add Media** 向媒体组添加不同类型的媒体。对每个媒体项，选择：
  * **Type**：该媒体的类型。可选 **Photo** 或 **Video**。
  * **Media File**：输入要发送的媒体文件。可传入 `file_id` 发送 Telegram 服务器上已有的文件（推荐），或传入 HTTP URL 让 Telegram 从互联网获取文件。
  * **Additional Fields**：对每个媒体文件，可以选择添加以下字段：
    * **Caption**：输入文件的说明文字，最多 1024 个字符。
    * **Parse Mode**：输入用于相关文本的解析器。选项包括 **HTML**（默认）、**Markdown (Legacy)** 和 **MarkdownV2**。更多信息参见 [Formatting options](https://core.telegram.org/bots/api#formatting-options)。

更多信息参见 Telegram Bot API 的 [sendMediaGroup](https://core.telegram.org/bots/api#sendmediagroup) 文档。

### Send Media Group 附加字段 <a id="send-media-group-additional-fields"></a>

使用 **Additional Fields** 中的可选字段（来自 Telegram 的 sendMediaGroup 方法）进一步细化节点行为。选择 **Add Field** 添加以下任意字段：

* **Disable Notification**：选择静默发送通知（开启）还是以标准通知发送（关闭）。
* **Reply To Message ID**：如果该消息是回复，输入它所回复消息的 ID。
* **Message Thread ID**：输入论坛（forum）目标消息串（话题）的唯一标识符；仅限论坛超级群组。

## Send Message <a id="send-message"></a>

此操作使用 Bot API 的 [sendMessage](https://core.telegram.org/bots/api#sendmessage) 方法向聊天发送消息。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Send Message**。
* **Chat ID**：输入你要向其发送消息的频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Text**：输入要发送的文本，实体解析（entities parsing）后最多 4096 个字符。

更多信息参见 Telegram Bot API 的 [sendMessage](https://core.telegram.org/bots/api#sendmessage) 文档。

:::caution
**Send Message 限制**

Telegram 限制每秒最多发送 30 条消息。如果预计会触及该限制，参见[每秒发送超过 30 条消息](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#send-more-than-30-messages-per-second)了解建议的解决方法。
:::

### Send Message 附加字段 <a id="send-message-additional-fields"></a>

使用 **Additional Fields** 中的可选字段（来自 Telegram 的 sendMessage 方法）进一步细化节点行为。选择 **Add Field** 添加以下任意字段：

* **Append n8n Attribution**：选择是否在消息末尾附上 `This message was sent automatically with n8n` 这句话（开启为附上，默认；关闭为不附上）。
* **Disable Notification**：选择静默发送通知（开启）还是以标准通知发送（关闭）。
* **Disable WebPage Preview**：选择是否要为该消息中的链接启用链接预览（关闭）或禁用链接预览（开启）。此参数会为 `is_disabled` 设置 `link_preview_options`。更多信息参见 [LinkPreviewOptions](https://core.telegram.org/bots/api#linkpreviewoptions) 文档。
* **Parse Mode**：输入用于相关文本的解析器。选项包括 **HTML**、**Markdown (Legacy)** 和 **MarkdownV2**。如果不设置此字段，**Send Message** 操作会应用 **Markdown (Legacy)** 而不是 **HTML**。请转义不属于有效格式语法的 Markdown 字符，否则 Telegram API 可能返回 HTTP 400 错误。请显式设置解析模式，并让文本格式与之匹配。这些选项的更多信息参见 Telegram 的 [Formatting options](https://core.telegram.org/bots/api#formatting-options)。
* **Reply To Message ID**：如果该消息是回复，输入它所回复消息的 ID。
* **Message Thread ID**：输入论坛（forum）目标消息串（话题）的唯一标识符；仅限论坛超级群组。

## Send and Wait for Response <a id="send-and-wait-for-response"></a>

此操作使用 Bot API 的 [`sendMessage`](https://core.telegram.org/bots/api#sendmessage) 方法向聊天发送消息，并暂停工作流执行，直到用户确认该操作。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Send and Wait for Response**。
* **Chat ID**：输入你要向其发送消息的频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Message**：输入要发送的文本。
* **Response Type**：要使用的批准或响应类型：
  * **Approval**：用户可以直接在消息中批准或不批准。
  * **Free Text**：用户可以通过表单提交响应。
  * **Custom Form**：用户可以通过自定义表单提交响应。

更多信息参见 Telegram Bot API 的 [`sendMessage`](https://core.telegram.org/bots/api#sendmessage) 文档。

:::caution
**Send Message 限制**

Telegram 限制每秒最多发送 30 条消息。如果预计会触及该限制，参见[每秒发送超过 30 条消息](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#send-more-than-30-messages-per-second)了解建议的解决方法。
:::

### Send and Wait for Response 附加字段 <a id="send-and-wait-for-response-additional-fields"></a>

附加字段取决于你选择的 **Response Type**。

#### Approval <a id="approval"></a>

**Approval** 响应类型会添加以下选项：

* **Type of Approval**：只显示批准按钮，还是同时显示批准和不批准按钮。
* **Button Label**：批准或不批准按钮的标签。批准与不批准操作分别默认为 `✅ Approve` 和 `❌ Decline`。
* **Limit Wait Time**：工作流是否会在指定时限后自动恢复执行。可以是一段时间间隔，也可以是某个具体时刻。
* **Approve Within Chat**：审批人是否只需单击消息上的按钮即可响应，而无需在浏览器中打开链接。你可以在 **Advanced Interactivity** 部分标题下找到它。更多信息参见下文[在聊天内审批](#approve-within-chat)。

#### 在聊天内审批 <a id="approve-within-chat"></a>

:::note
**前置要求**

要使用 **Approve Within Chat**，你的 n8n 实例必须能通过 HTTPS 从互联网访问，端口为 `443`、`80`、`88` 或 `8443`（Telegram 支持 Webhook 的端口）。Telegram 一侧无需注册任何内容，也无需配置额外的密钥：n8n 会使用你已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)为你注册 Webhook。
:::

开启 **Approve Within Chat** 后，审批人只需单击消息上的按钮即可响应，而无需在浏览器中打开链接：

* 节点的输出会包含响应者的 Telegram 用户 ID、用户名和姓名。
* 你可以限制谁有权响应。其他人的点击不会结束该次执行，且对方会看到一条提示其未获授权的弹窗。
* 决策产生后，n8n 会编辑该消息：具体方式取决于下文的 **After Decision** 选项。

Telegram 只允许每个机器人使用一个 Webhook。如果你还在同一个机器人上使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点，n8n 会自动在触发器与 **Approve Within Chat** 之间共用该 Webhook：无需第二个机器人。如果该触发器在此功能可用之前就已激活，请重新激活其工作流（或更新到最新版本），以便按钮点击能到达 n8n。如果该机器人的 Webhook 已被 n8n 之外的程序占用，请为 **Approve Within Chat** 使用另一个机器人，或关闭该选项。

:::note
**回退为链接按钮**

如果你的实例无法通过公网 HTTPS 访问，或者你关闭了 **Approve Within Chat**，节点会改为发送链接按钮。
:::

:::note
**私聊、群组和频道**

按钮点击在私聊、群组和频道中的表现一致。与其他 **Message** 操作一样，机器人必须是频道成员才能在其中发送和编辑消息。更多信息参见[常见问题 | 把机器人添加到 Telegram 频道](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#add-a-bot-to-a-telegram-channel)。
:::

开启 **Approve Within Chat** 后，其下方会显示以下字段（同属 **Advanced Interactivity** 部分）：

* **Restrict Who Can Approve**：允许批准或拒绝的 Telegram 用户 ID。多个 ID 用逗号分隔。如果留空，任何能看到消息的人都可以响应。
* **Unauthorized Reply**：向点击了按钮但不在审批人列表中的人显示的 Telegram 弹窗消息。
* **After Decision**：有人响应后消息的处理方式：
  * **Show Outcome and Remove Buttons**：移除按钮，并添加一行显示批准或拒绝者。
  * **Remove Buttons Only**：仅移除按钮，不添加结果说明。
  * **Keep Message Unchanged**：消息保持原样。

#### Free Text <a id="free-text"></a>

使用 Free Text 响应类型时，可使用以下选项：

* **Message Button Label**：消息按钮使用的标签。默认为 `Respond`。
* **Response Form Title**：用户填写响应的表单的标题。
* **Response Form Description**：用户填写响应的表单的描述。
* **Response Form Button Label**：表单上提交响应按钮的标签。默认为 `Submit`。
* **Limit Wait Time**：工作流是否会在指定时限后自动恢复执行。可以是一段时间间隔，也可以是某个具体时刻。

#### Custom Form <a id="custom-form"></a>

使用 Custom Form 响应类型时，你可以用所需的字段和选项搭建一个表单。

你可以按照 [n8n Form 触发器的表单元素](/integrations/builtin/core-nodes/n8n-nodes-base-formtrigger/#form-elements)中列出的设置来自定义每个表单元素。要添加更多字段，请选择 **Add Form Element** 按钮。

此外还可以使用以下选项：

* **Message Button Label**：消息按钮使用的标签。默认为 `Respond`。
* **Response Form Title**：用户填写响应的表单的标题。
* **Response Form Description**：用户填写响应的表单的描述。
* **Response Form Button Label**：表单上提交响应按钮的标签。默认为 `Submit`。
* **Limit Wait Time**：工作流是否会在指定时限后自动恢复执行。可以是一段时间间隔，也可以是某个具体时刻。

## Send Photo <a id="send-photo"></a>

此操作使用 Bot API 的 [sendPhoto](https://core.telegram.org/bots/api#sendphoto) 方法向聊天发送照片。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Send Photo**。
* **Chat ID**：输入你要向其发送照片的频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Binary File**：要从节点自身发送二进制文件，请开启此选项。开启后，必须填写包含要发送文件的 **Input Binary Field**。
* **Photo**：如果不使用 **Binary File**，在此填写要发送的照片。可传入 `file_id` 发送 Telegram 服务器上已有的文件（推荐），或传入 HTTP URL 让 Telegram 从互联网获取文件。
* **Reply Markup**：使用此参数设置更多界面选项。这些选项及用法的更多信息参见 [Reply Markup 参数](#reply-markup-parameters)。

更多信息参见 Telegram Bot API 的 [sendPhoto](https://core.telegram.org/bots/api#sendphoto) 文档。

### Send Photo 附加字段 <a id="send-photo-additional-fields"></a>

使用 **Additional Fields** 中的可选字段（来自 Telegram 的 sendPhoto 方法）进一步细化节点行为。选择 **Add Field** 添加以下任意字段：

* **Caption**：输入文件的说明文字，最多 1024 个字符。
* **Disable Notification**：选择静默发送通知（开启）还是以标准通知发送（关闭）。
* **Parse Mode**：输入用于相关文本的解析器。选项包括 **HTML**（默认）、**Markdown (Legacy)** 和 **MarkdownV2**。这些选项的更多信息参见 Telegram 的 [Formatting options](https://core.telegram.org/bots/api#formatting-options)。
* **Reply To Message ID**：如果该消息是回复，输入它所回复消息的 ID。
* **Message Thread ID**：输入论坛（forum）目标消息串（话题）的唯一标识符；仅限论坛超级群组。

## Send Sticker <a id="send-sticker"></a>

此操作使用 Bot API 的 [sendSticker](https://core.telegram.org/bots/api#sendsticker) 方法发送静态 .WEBP、动态 .TGS 或视频 .WEBM 贴纸。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Send Sticker**。
* **Chat ID**：输入你要向其发送贴纸的频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Binary File**：要从节点自身发送二进制文件，请开启此选项。开启后，必须填写包含要发送文件的 **Input Binary Field**。
* **Sticker**：如果不使用 **Binary File**，在此填写要发送的贴纸。可传入 `file_id` 发送 Telegram 服务器上已有的文件（推荐），或传入 HTTP URL 让 Telegram 从互联网获取文件。
* **Reply Markup**：使用此参数设置更多界面选项。这些选项及用法的更多信息参见 [Reply Markup 参数](#reply-markup-parameters)。

更多信息参见 Telegram Bot API 的 [sendSticker](https://core.telegram.org/bots/api#sendsticker) 文档。

### Send Sticker 附加字段 <a id="send-sticker-additional-fields"></a>

使用 **Additional Fields** 中的可选字段（来自 Telegram 的 sendSticker 方法）进一步细化节点行为。选择 **Add Field** 添加以下任意字段：

* **Disable Notification**：选择静默发送通知（开启）还是以标准通知发送（关闭）。
* **Reply To Message ID**：如果该消息是回复，输入它所回复消息的 ID。
* **Message Thread ID**：输入论坛（forum）目标消息串（话题）的唯一标识符；仅限论坛超级群组。

## Send Video <a id="send-video"></a>

此操作使用 Bot API 的 [sendVideo](https://core.telegram.org/bots/api#sendvideo) 方法向聊天发送视频。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Send Video**。
* **Chat ID**：输入你要向其发送视频的频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Binary File**：要从节点自身发送二进制文件，请开启此选项。开启后，必须填写包含要发送文件的 **Input Binary Field**。
* **Video**：如果不使用 **Binary File**，在此填写要发送的视频。可传入 `file_id` 发送 Telegram 服务器上已有的文件（推荐），或传入 HTTP URL 让 Telegram 从互联网获取文件。
* **Reply Markup**：使用此参数设置更多界面选项。这些选项及用法的更多信息参见 [Reply Markup 参数](#reply-markup-parameters)。

更多信息参见 Telegram Bot API 的 [sendVideo](https://core.telegram.org/bots/api#sendvideo) 文档。

### Send Video 附加字段 <a id="send-video-additional-fields"></a>

使用 **Additional Fields** 中的可选字段（来自 Telegram 的 sendVideo 方法）进一步细化节点行为。选择 **Add Field** 添加以下任意字段：

* **Caption**：输入视频的说明文字，最多 1024 个字符。
* **Disable Notification**：选择静默发送通知（开启）还是以标准通知发送（关闭）。
* **Duration**：输入视频的时长（秒）。
* **Height**：输入视频的高度。
* **Parse Mode**：输入用于相关文本的解析器。选项包括 **HTML**（默认）、**Markdown (Legacy)** 和 **MarkdownV2**。这些选项的更多信息参见 Telegram 的 [Formatting options](https://core.telegram.org/bots/api#formatting-options)。
* **Reply To Message ID**：如果该消息是回复，输入它所回复消息的 ID。
* **Message Thread ID**：输入论坛（forum）目标消息串（话题）的唯一标识符；仅限论坛超级群组。
* **Thumbnail**：添加所发送文件的缩略图。如果该文件的缩略图可由服务端生成，请忽略此字段。缩略图应满足以下规格：
  * JPEG 格式
  * 大小小于 200 KB
  * 宽度和高度小于 320px。
* **Width**：输入视频的宽度。

## Unpin Chat Message <a id="unpin-chat-message"></a>

此操作使用 Bot API 的 [unpinChatMessage](https://core.telegram.org/bots/api#unpinchatmessage) 方法取消置顶聊天中的消息。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Pin Chat Message**。
* **Chat ID**：输入你要从中取消置顶消息的频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Message ID**：输入你要取消置顶的消息的唯一标识符。

更多信息参见 Telegram Bot API 的 [unpinChatMessage](https://core.telegram.org/bots/api#unpinchatmessage) 文档。

## Reply Markup 参数 <a id="reply-markup-parameters"></a>

对于大多数 **Message** 的 **Send** 类操作（例如 Send Animation、Send Audio），可以使用 **Reply Markup** 参数设置更多界面选项：

* **Force Reply**：Telegram 客户端会表现得就像用户已选中机器人的消息并点击了 **Reply**，自动向用户显示回复界面。此选项的进一步说明参见 [Force Reply 参数](#force-reply-parameters)。
* **Inline Keyboard**：在消息旁边显示内联键盘（inline keyboard）。此选项的进一步说明参见 [Inline Keyboard 参数](#inline-keyboard-parameters)。
* **Reply Keyboard**：显示带有回复选项的自定义键盘。此选项的进一步说明参见 [Reply Keyboard 参数](#reply-keyboard-parameters)。
* **Reply Keyboard Remove**：Telegram 客户端会移除当前的自定义键盘，并显示默认的字母键盘。此选项的进一步说明参见 [Reply Keyboard 参数](#reply-keyboard-remove-parameters)。

:::note
**Telegram Business 账户**

Telegram 会在频道中，以及以 Telegram Business 账户名义发送的消息中，限制以下选项：

* Force Reply
* Reply Keyboard
* Reply Keyboard Remove
  :::

### Force Reply 参数 <a id="force-reply-parameters"></a>

如果你想打造对用户友好的分步式界面，又不想牺牲隐私模式（privacy mode），**Force Reply** 会很有用。

如果选择 **Reply Markup > Force Reply**，可以从以下 **Force Reply** 参数中进行选择：

* **Force Reply**：开启后向用户显示回复界面，就像他们已选中机器人的消息并点击了 **Reply**。
* **Selective**：如果只想让以下用户强制回复，请开启此项：
  * 在消息文本中被 `@mentioned`（@提及）的用户。
  * 原消息的发送者（如果本条 Send Animation 消息是对某条消息的回复）。

更多信息参见 [ForceReply](https://core.telegram.org/bots/api#forcereply)。

### Inline Keyboard 参数 <a id="inline-keyboard-parameters"></a>

如果选择 **Reply Markup > Inline Keyboard**，可以使用 **Add Button** 选项定义要显示的内联键盘按钮。要添加更多键盘行，请使用 **Add Keyboard Row**。

更多信息参见 [InlineKeyboardMarkup](https://core.telegram.org/bots/api#inlinekeyboardmarkup) 和 [InlineKeyboardButtons](https://core.telegram.org/bots/api#inlinekeyboardbutton)。

### Reply Keyboard 参数 <a id="reply-keyboard-parameters"></a>

如果选择 **Reply Markup > Reply Keyboard**，可以使用 **Reply Keyboard** 部分定义 Reply Keyboard 中的按钮和行。

使用 **Reply Keyboard Options** 进一步细化键盘行为：

* **Resize Keyboard**：选择是否请求 Telegram 客户端在垂直方向调整键盘大小以获得最佳适配（开启），还是使用与应用标准键盘相同的高度（关闭）。
* **One Time Keyboard**：选择 Telegram 客户端是否应在用户使用后立即隐藏键盘（开启），还是继续显示（关闭）。
* **Selective**：如果只想让以下用户看到键盘，请开启此项：
  * 在消息文本中被 `@mentioned`（@提及）的用户。
  * 原消息的发送者（如果本条 Send Animation 消息是对某条消息的回复）。

更多信息参见 [ReplyKeyboardMarkup](https://core.telegram.org/bots/api#replykeyboardmarkup)。

### Reply Keyboard Remove 参数 <a id="reply-keyboard-remove-parameters"></a>

如果选择 **Reply Markup > Reply Keyboard Remove**，可以从以下 **Reply Keyboard Remove** 参数中进行选择：

* **Remove Keyboard**：选择是否请求 Telegram 客户端移除自定义键盘（开启），还是保留（关闭）。
* **Selective**：如果只想为以下用户移除键盘，请开启此项：
  * 在消息文本中被 `@mentioned`（@提及）的用户。
  * 原消息的发送者（如果本条 Send Animation 消息是对某条消息的回复）。

更多信息参见 [ReplyKeyboardRemove](https://core.telegram.org/bots/api#replykeyboardremove)。

