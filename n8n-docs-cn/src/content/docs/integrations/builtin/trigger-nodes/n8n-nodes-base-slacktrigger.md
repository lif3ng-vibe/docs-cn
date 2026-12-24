---
title: "Slack Trigger"
---


了解如何在 n8n 中使用 Slack Trigger 节点。参考技术文档，把 Slack Trigger 节点集成到你的工作流中。

用 Slack Trigger 节点响应 [Slack](https://slack.com/) 中的事件，并把 Slack 与其他应用集成。n8n 内置支持多种 Slack 事件，包括新消息、表情回应（reaction）和新频道。

本页列出 Slack Trigger 节点可以响应的事件，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Slack 凭据文档](/integrations/builtin/credentials/slack/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Slack 集成](https://n8n.io/integrations/slack-trigger/) 页面。
:::

## 事件 <a id="events"></a>

* **Any Event**：Slack 中发生任何事件时，节点都会触发。
* **App Home Opened**：用户打开你的 Slack 应用的 [App Home](https://api.slack.com/surfaces/app-home) 标签页时触发。
* **Bot / App Mention**：你的机器人或应用在它所在的频道中被[提及（mention）](https://slack.com/help/articles/205240127-Use-mentions-in-Slack)时触发。
* **File Made Public**：文件被[设为公开](https://slack.com/help/articles/4412651915539-Manage-public-file-sharing)时触发。
* **File Shared**：文件在应用所在的频道中被[共享](https://slack.com/help/articles/201330736-Add-files-to-Slack)时触发。
* **New Message Posted to Channel**：有新消息发布到应用所在的频道时触发。
* **New Public Channel Created**：创建了新的[公开频道（public channel）](https://slack.com/help/articles/360017938993-What-is-a-channel)时触发。
* **New User**：有新用户加入 Slack 时触发。
* **Reaction Added**：应用所在的消息被添加[表情回应](https://slack.com/help/articles/202931348-Use-emoji-and-reactions)时触发。

## 参数 <a id="parameters"></a>

设置好要触发的事件后，用其余参数进一步定义节点的行为：

* **Watch Whole Workspace**：节点是否在工作区的所有频道中监视所选 **Events**（开启）或不监视（关闭，默认）。<br>

  <div data-gb-custom-block data-tag="hint" data-style="warning" class="hint hint-warning"><p><strong>注意</strong></p><p>你的机器人或应用所在的任何频道中，每个事件都会占用一次执行。请谨慎使用！</p></div>
* **Channel to Watch**：选择节点应在其中监视所选 **Events** 的频道。该参数仅在未开启 **Watch Whole Workspace** 时显示。你可以通过以下方式选择频道：
  * **From list**：节点使用你的凭据查询工作区中的频道列表，供你选择想要的频道。
  * **By ID**：输入想要监视的频道 ID。Slack 会在频道详情底部显示频道 ID，并带有一键复制按钮。
  * **By URL**：输入想要监视的频道 URL，格式为 `https://app.slack.com/client/<channel-address>`。
* **Download Files**：是否下载文件并在节点输出中使用（开启）或不使用（关闭，默认）。该参数与 **File Made Public** 和 **File Shared** 事件搭配使用。

## 选项 <a id="options"></a>

点击 **Add Option** 可以进一步细化节点的行为：

* **Resolve IDs**：是否把 ID 解析为对应的名称并返回（开启）或不解析（关闭，默认）。
* **Usernames or IDs to ignore**：选择用户名，或输入以逗号分隔的编码用户 ID 字符串，以忽略来自这些用户的事件。可从列表中选择，或使用[表达式](/build/work-with-data/expressions-versus-data-nodes/)指定 ID。
* **Emoji Names to Filter**：输入以逗号分隔（**不要**用冒号分隔）的表情名称列表（例如 `thumbsup, eyes, white_check_mark`），把 **Reaction Added** 事件限定为仅这些特定表情。留空则对任何表情都会触发。

## 相关资源 <a id="related-resources"></a>

n8n 为 Slack 提供了一个应用节点。更多信息参见 [Slack 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-slack/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/slack-trigger/)。

更多关于该 API 的细节，参见 [Slack 文档](https://api.slack.com/apis/connections/events-api)。

## 所需作用域 <a id="required-scopes"></a>

使用此节点前，你需要在 Slack 中创建一个应用并启用事件订阅。更多信息参见 [Slack 凭据 | Slack Trigger 配置](/integrations/builtin/credentials/slack/#slack-trigger-configuration)。

必须为你的 Slack 应用添加相应的作用域（scope），此触发器节点才能工作。

节点至少需要 [conversations.list](https://api.slack.com/methods/conversations.list) 和 [users.list](https://api.slack.com/methods/users.list) 方法的作用域。更完整的作用域列表参见 [作用域 | Slack 凭据](/integrations/builtin/credentials/slack/#scopes)。

## 验证 Webhook <a id="verify-the-webhook"></a>

:::note
**功能可用性**

使用 Slack Signing Secret 验证传入的 Webhook 请求是否来自 Slack 的功能，从 n8n 1.106.0 起可用。
:::

配置 [Slack 凭据](/integrations/builtin/credentials/slack/#slack-trigger-configuration)时，你可以设置 [Slack Signing Secret](https://api.slack.com/authentication/verifying-requests-from-slack#signing_secrets_admin_page)。设置后，Slack 触发器节点会自动验证请求来自 Slack，且带有可信签名。n8n 建议进行此设置，以确保只处理从 Slack 发来的请求。

## 常见问题 <a id="common-issues"></a>

以下是 Slack Trigger 节点的一些常见错误和问题，以及相应的解决或排查步骤。

### 工作流只在测试或生产环境之一生效 <a id="workflow-only-works-in-testing-or-production"></a>

Slack 只允许每个应用注册一个 Webhook。这意味着，如果不重新配置已注册的 Webhook URL，就不能从测试 URL 切换到生产 URL（或反向切换）。

如果你尝试测试一个已发布的工作流，可能会因此遇到问题。Slack 只会把事件发送到两个 Webhook URL 中的一个，因此另一个永远收不到事件通知。

要绕开这个问题，你可以在测试时停用工作流：

:::caution
**中断生产流量**

这一变通方法会在测试期间临时停用你的生产工作流。工作流处于未发布状态时，将不再接收生产流量。
:::

1. 前往你的工作流页面。
2. 在工作流设置下拉菜单中，点击 **Unpublish** 临时停用工作流。
3. 在 [Slack Trigger 配置](/integrations/builtin/credentials/slack/#slack-trigger-configuration)中修改 **Request URL**，把生产 Webhook URL 换成测试 Webhook URL。
4. 使用测试 Webhook URL 测试你的工作流。
5. 测试完成后，在 [Slack Trigger 配置](/integrations/builtin/credentials/slack/#slack-trigger-configuration)中修改 **Request URL**，把测试 Webhook URL 换回生产 Webhook URL。
6. 点击 **Publish** 重新启用工作流。生产 Webhook URL 应会恢复工作。

### Token 已过期 <a id="token-expired"></a>

Slack 提供**令牌轮换**（token rotation）功能，可为 bot 令牌和用户令牌开启。开启后，每个令牌都会在 12 小时后过期。这对测试可能有用，但启用此功能后，使用这类令牌的 n8n 凭据会在过期后失效。如果要在生产环境中使用你的 Slack 凭据，该功能必须处于**关闭**状态。

要检查你的 Slack 应用是否开启了令牌轮换，参见 [Slack API 文档 | Token Rotation](https://api.slack.com/authentication/rotation)。

:::note
**如果你的应用使用了令牌轮换**

请注意，如果你的 Slack 应用已使用令牌轮换，就无法再将其关闭。你只能新建一个禁用令牌轮换的 Slack 应用。
:::
