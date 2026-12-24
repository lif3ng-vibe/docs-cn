---
title: "回调操作"
---


n8n（自动化工作流平台）中 Telegram 节点回调操作（Callback operations）的文档。包含配置所有回调操作的详细说明。

这些操作用于响应来自内联键盘或内联查询的回调查询（callback query）。Telegram 节点本身的更多信息参见 [Telegram](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/)。

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## Answer Query <a id="answer-query"></a>

此操作使用 Bot API 的 [answerCallbackQuery](https://core.telegram.org/bots/api#answercallbackquery) 方法，对来自[内联键盘](https://core.telegram.org/bots/features#inline-keyboards)的回调查询发送应答。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Callback**。
* **Operation**：选择 **Answer Query**。
* **Query ID**：输入你要应答的查询的唯一标识符。
  * 要把 Query ID 直接传入该节点，可使用以 **Callback Query** 触发的 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。
* **Results**：输入一个 JSON 序列化的数组，作为对该查询的应答结果。关于数组格式的更多信息，参见 Telegram 的 [InlineQueryResults](https://core.telegram.org/bots/api#inlinequeryresult) 文档。

更多信息参见 Telegram Bot API 的 [answerCallbackQuery](https://core.telegram.org/bots/api#answercallbackquery) 文档。

### Answer Query 附加字段 <a id="answer-query-additional-fields"></a>

使用 **Additional Fields** 进一步细化节点行为。选择 **Add Field** 添加以下任意字段：

* **Cache Time**：输入客户端可以缓存回调查询结果的最长时间（秒）。此方法中 Telegram 默认为 `0` 秒。
* **Show Alert**：Telegram 可以把应答显示为聊天界面顶部的通知，或以警告（alert）形式显示。选择保留默认的通知显示（关闭），还是以警告形式显示应答（开启）。
* **Text**：如果希望应答显示文本，在此输入不超过 200 个字符的文本。
* **URL**：输入将由用户客户端打开的 URL。更多信息参见 Telegram Bot API [answerCallbackQuery](https://core.telegram.org/bots/api#answercallbackquery) 文档中 **url** 参数的说明。

## Answer Inline Query <a id="answer-inline-query"></a>

此操作使用 Bot API 的 [answerInlineQuery](https://core.telegram.org/bots/api#answerinlinequery) 方法，对来自内联查询的回调查询发送应答。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **Callback**。
* **Operation**：选择 **Answer Inline Query**。
* **Query ID**：输入你要应答的查询的唯一标识符。
  * 要把 Query ID 直接传入该节点，可使用以 **Inline Query** 触发的 [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/) 节点。
* **Results**：输入一个 JSON 序列化的数组，作为对该查询的应答结果。关于数组格式的更多信息，参见 Telegram 的 [InlineQueryResults](https://core.telegram.org/bots/api#inlinequeryresult) 文档。

Telegram 允许每个查询最多包含 50 个结果。

更多信息参见 Telegram Bot API 的 [answerInlineQuery](https://core.telegram.org/bots/api#answerinlinequery) 文档。

### Answer Inline Query 附加字段 <a id="answer-inline-query-additional-fields"></a>

使用 **Additional Fields** 进一步细化节点行为。选择 **Add Field** 添加以下任意字段：

* **Cache Time**：客户端可以缓存回调查询结果的最长时间（秒）。此方法中 Telegram 默认为 `300` 秒。
* **Show Alert**：Telegram 可以把应答显示为聊天界面顶部的通知，或以警告（alert）形式显示。选择保留默认的通知显示（关闭），还是以警告形式显示应答（开启）。
* **Text**：如果希望应答显示文本，在此输入不超过 200 个字符的文本。
* **URL**：输入将由用户客户端打开的 URL。
