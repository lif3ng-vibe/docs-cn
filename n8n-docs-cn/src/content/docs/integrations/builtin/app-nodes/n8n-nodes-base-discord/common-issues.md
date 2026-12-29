---
title: "常见问题"
---


n8n（自动化工作流平台）中 Discord 节点常见问题与疑问的文档。包含问题的详细说明和建议的解决方案。

以下是 [Discord 节点](/integrations/builtin/app-nodes/n8n-nodes-base-discord/)的一些常见错误和问题，以及解决或排查它们的步骤。

## 为嵌入内容（embed）添加额外字段 <a id="add-extra-fields-to-embeds"></a>

Discord 消息可以选择包含嵌入内容（embed），这是一种富预览组件，可以包含标题、描述、图片、链接等。

在 **Message** 资源上使用 **Send** 操作时，Discord 节点支持嵌入内容。选择 **Add Embeds** 来设置额外字段，包括 Description、Author、Title、URL 和 URL Image。

要添加默认未包含的字段，把 **Input Method** 设为 **Raw JSON**。然后在 **Value** 参数中填入一个 JSON 对象，定义你想包含的[字段名称](https://discord.com/developers/docs/resources/message#embed-object)和值。

例如，`footer` 和 `fields` 这两个字段在 **Enter Fields** 输入方式下不可用，要包含它们可以使用这样的 JSON 对象：

```json
{
    "author": "My Name",
	"url": "https://discord.js.org",
	"fields": [
		{
			"name": "Regular field title",
			"value": "Some value here"
		}
	],
	"footer": {
		"text": "Some footer text here",
		"icon_url": "https://i.imgur.com/AfFp7pu.png"
	}
}
```

嵌入内容的更多信息参见 [Using Webhooks and Embeds | Discord](https://discord.com/safety/using-webhooks-and-embeds)。

如果你在 Discord 节点中使用嵌入内容时遇到问题，可以用现有的 Discord 凭据，通过 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 向以下 URL 发送 `POST` 请求：

```
https://discord.com/api/v10/channels/<CHANNEL_ID>/messages
```

在请求体中，把嵌入信息放进消息内容里，如下所示：

```json
{
	"content": "Test",
	"embeds": [
		{
			"author": "My Name",
			"url": "https://discord.js.org",
			"fields": [
				{
					"name": "Regular field title",
					"value": "Some value here"
				}
			],
			"footer": {
				"text": "Some footer text here",
				"icon_url": "https://i.imgur.com/AfFp7pu.png"
			}
		}
	]
}
```

## 提及用户与频道 <a id="mention-users-and-channels"></a>

要在 Discord 消息中提及用户和频道，需要按照 [Discord 的消息格式指南](https://discord.com/developers/docs/reference#message-formatting)来编排消息格式。

要提及用户，你需要知道该 Discord 用户的 user ID。注意 user ID 不同于用户的显示名称。同样，要链接到特定频道，你需要频道 ID。

如何开启开发者模式并复制用户或频道 ID，参见 [Discord 关于查找 User/Server/Message ID 的文档](https://support.discord.com/hc/en-us/articles/206346498-Where-can-I-find-my-User-Server-Message-ID)。

拿到用户或频道 ID 后，你可以用以下语法编排消息：

* **用户**：`<@USER_ID>`
* **频道**：`<#CHANNEL_ID>`
* **角色**：`<@&ROLE_ID>`

## 审核操作因权限错误而失败

**Member** 资源上的 **Ban**、**Kick** 和 **Timeout** 操作，要求机器人拥有对应的权限，并且在服务器的角色层级中位于目标成员之上。任一检查不通过时，Discord 会返回 `Missing Permissions` 错误。

请确认：

* 机器人的角色包含所需权限：Ban 和 Unban 需要 **Ban Members**，Kick 需要 **Kick Members**，Timeout 需要 **Moderate Members**。
* 机器人的最高角色高于目标成员的最高角色。Discord 会阻止对角色相同或更高的成员执行审核操作，也会阻止对服务器所有者执行。

你可以在 Discord 服务器设置的 **Roles** 下查看并调整角色及其权限顺序。更新后，重新运行工作流。
