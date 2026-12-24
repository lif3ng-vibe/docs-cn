---
title: "聊天操作"
---


n8n（自动化工作流平台）中 Telegram 节点聊天操作（Chat operations）的文档。包含配置所有聊天操作的详细说明。

这些操作用于获取聊天、成员和管理员的信息，退出聊天，以及设置聊天标题和描述。Telegram 节点本身的更多信息参见 [Telegram](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/)。

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## Get Chat <a id="get-chat"></a>

此操作使用 Bot API 的 [getChat](https://core.telegram.org/bots/api#getchat) 方法获取聊天的最新信息。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Chat**。
* **Operation**：选择 **Get**。
* **Chat ID**：输入目标频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。

更多信息参见 Telegram Bot API 的 [getChat](https://core.telegram.org/bots/api#getchat) 文档。

## Get Administrators <a id="get-administrators"></a>

此操作使用 Bot API 的 [getChatAdministrators](https://core.telegram.org/bots/api#getchatadministrators) 方法获取聊天中所有管理员的列表。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Chat**。
* **Operation**：选择 **Get Administrators**。
* **Chat ID**：输入目标频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。

更多信息参见 Telegram Bot API 的 [getChatAdministrators](https://core.telegram.org/bots/api#getchatadministrators) 文档。

## Get Chat Member <a id="get-chat-member"></a>

此操作使用 Bot API 的 [getChatMember](https://core.telegram.org/bots/api#getchatmember) 方法获取聊天成员的详细信息。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Chat**。
* **Operation**：选择 **Get Member**。
* **Chat ID**：输入目标频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **User ID**：输入你要获取其信息的用户的唯一标识符。

更多信息参见 Telegram Bot API 的 [getChatMember](https://core.telegram.org/bots/api#getchatmember) 文档。

## Leave Chat <a id="leave-chat"></a>

此操作使用 Bot API 的 [leaveChat](https://core.telegram.org/bots/api#leavechat) 方法退出聊天。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Chat**。
* **Operation**：选择 **Leave**。
* **Chat ID**：输入你要退出的频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。

更多信息参见 Telegram Bot API 的 [leaveChat](https://core.telegram.org/bots/api#leavechat) 文档。

## Set Description <a id="set-description"></a>

此操作使用 Bot API 的 [setChatDescription](https://core.telegram.org/bots/api#setchatdescription) 方法设置聊天的描述。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Chat**。
* **Operation**：选择 **Set Description**。
* **Chat ID**：输入目标频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Description**：输入要为聊天设置的新描述，最多 255 个字符。

更多信息参见 Telegram Bot API 的 [setChatDescription](https://core.telegram.org/bots/api#setchatdescription) 文档。

## Set Title <a id="set-title"></a>

此操作使用 Bot API 的 [setChatTitle](https://core.telegram.org/bots/api#setchattitle) 方法设置聊天的标题。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Chat**。
* **Operation**：选择 **Set Title**。
* **Chat ID**：输入目标频道的 Chat ID 或用户名，格式为 `@channelusername`。
  * 要把 Chat ID 直接传入该节点，可使用 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。更多信息参见[常见问题 | 获取 Chat ID](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/common-issues/#get-the-chat-id)。
* **Title**：输入要为聊天设置的新标题，最多 255 个字符。

更多信息参见 Telegram Bot API 的 [setChatTitle](https://core.telegram.org/bots/api#setchattitle) 文档。
