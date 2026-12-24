---
title: "Slack 凭据"
---


Slack 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Slack 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Slack](/integrations/builtin/app-nodes/n8n-nodes-base-slack/)
* [Slack Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-slacktrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token：
  * [Slack Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-slacktrigger/) 节点必需。
  * 可用于 [Slack](/integrations/builtin/app-nodes/n8n-nodes-base-slack/) 节点，但不推荐。
* OAuth2：
  * [Slack](/integrations/builtin/app-nodes/n8n-nodes-base-slack/) 节点的推荐方式。
  * 不适用于 [Slack Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-slacktrigger/) 节点。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Slack 的 API 文档](https://api.slack.com/apis)。

## 使用 API access token <a id="using-api-access-token"></a>

配置此凭据需要一个 [Slack](https://slack.com/) 账户，以及：

* 一个 **Access Token**

要生成 access token，先创建一个 Slack 应用。n8n 建议通过 manifest 创建应用，一步配好所有 scopes：

### 为 API access token 通过 manifest 创建应用

1. 打开你的 [Slack API Apps](https://api.slack.com/apps) 页面。
2. 选择 **Create New App > From a manifest**。
3. 选择你要开发应用的 **Workspace**，然后选择 **Next**。
4. 选择 **JSON** 标签页，把默认 manifest 替换为下面的 JSON。如有需要，调整 [scopes](#scopes)。
5. 选择 **Next**。
6. 查看摘要并选择 **Create**。此时会打开应用详情。

```json
{
	"display_information": {
		"name": "n8n integration"
	},
	"features": {
		"bot_user": {
			"display_name": "n8n integration"
		}
	},
	"oauth_config": {
		"scopes": {
			"bot": [
				"channels:read",
				"channels:history",
				"chat:write",
				"files:read",
				"files:write",
				"groups:read",
				"groups:history",
				"im:read",
				"im:history",
				"mpim:read",
				"mpim:history",
				"reactions:read",
				"reactions:write",
				"usergroups:read",
				"usergroups:write",
				"users.profile:read",
				"users:read"
			]
		}
	},
	"settings": {
		"org_deploy_enabled": false,
		"socket_mode_enabled": false,
		"token_rotation_enabled": false
	}
}
```

### 为 API access token 从零开始创建应用

1. 打开你的 [Slack API Apps](https://api.slack.com/apps) 页面。
2. 选择 **Create New App > From scratch**。
3. 输入一个 **App Name**。
4. 选择你要开发应用的 **Workspace**。
5. 选择 **Create App**。此时会打开应用详情。
6. 在左侧菜单的 **Features** 下，选择 **OAuth & Permissions**。
7. 在 **Scopes** 部分为你的应用选择合适的 scopes。推荐 scopes 列表参见 [Scopes](#scopes)。

然后安装应用并复制令牌：

1. 在左侧菜单的 **Features** 下，选择 **OAuth & Permissions**。
2. 在 **OAuth Tokens** 部分，选择 **Install to Workspace**。你必须是一名 Slack workspace 管理员才能完成此操作。
3. 选择 **Allow**。
4. 复制 **Bot User OAuth Token**，作为 **Access Token** 填入你的 n8n 凭据。
5. 如果该凭据用于 [Slack Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-slacktrigger/) 节点，请按 [Slack Trigger 配置](#slack-trigger-configuration)中的步骤完成应用设置。

更多信息参见 Slack API 的 [Quickstart](https://api.slack.com/quickstart)。

### Slack Trigger 配置 <a id="slack-trigger-configuration"></a>

要将你的 Slack 应用与 [Slack Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-slacktrigger/) 节点配合使用：

1. 在 Slack 中前往 [Your Apps](https://api.slack.com/apps/)，选择你要使用的应用。
2. 前往 **Features** > **Event Subscriptions**。
3. 打开 **Enable Events** 开关。
4. 在 n8n 中复制 **Webhook URL**，作为 **Request URL** 填入你的 Slack 应用。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>Request URL</strong></p><p>Slack 只允许每个应用使用一个 request URL。如果你想测试工作流，需要采用以下方式之一：</p><ul><li>先用你的 <strong>Test URL</strong> 测试，确认一切正常后再把 Slack 应用切换为 <strong>Production URL</strong></li><li>使用 <strong>Production URL</strong> 并开启执行日志。</li></ul></div>
5. 验证通过后，选择要订阅的 bot 事件。使用 n8n 中的 **Trigger on** 字段过滤这些请求。
   * 要使用列表中没有的事件，请把它添加为 bot 事件，并在 n8n 节点中选择 **Any Event**。

更多信息参见 [Quickstart | Configuring the app for event listening](https://api.slack.com/quickstart#listening)。

:::note
Slack 验证 **Request URL** 后，你也可以在应用的 manifest 中管理事件订阅：前往 **Settings** > **App Manifest**，编辑 `settings.event_subscriptions` 块。
:::

为了额外的安全性，n8n 建议为你的 Slack Trigger 启用请求签名验证：

1. 在 Slack 中前往 [Your Apps](https://api.slack.com/apps/)，选择你要使用的应用。
2. 前往 **Settings** > **Basic Information**。
3. 复制 **Signing Secret** 的值。
4. 在 n8n 中，把这个值粘贴到凭据的 **Signature Secret** 字段中。

[Slack 中的审批](/integrations/builtin/app-nodes/n8n-nodes-base-slack/approvals/)也需要 **Signature Secret** 字段。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

如果你在[自托管 n8n](/deploy/host-n8n/) 且需要从零开始配置 OAuth2，你需要一个 [Slack](https://slack.com/) 账户，以及：

* 一个 **Client ID**
* 一个 **Client Secret**

要获得两者，先创建一个 Slack 应用。n8n 建议通过 manifest 创建应用，一步配好 scopes 和重定向 URL：

### 为 OAuth2 通过 manifest 创建应用

1. 在 n8n 中，从你的 Slack 凭据复制 **OAuth Callback URL**。
2. 打开你的 [Slack API Apps](https://api.slack.com/apps) 页面。
3. 选择 **Create New App > From a manifest**。
4. 选择你要开发应用的 **Workspace**，然后选择 **Next**。
5. 选择 **JSON** 标签页，把默认 manifest 替换为下面的 JSON。把 `<your-oauth-callback-url>` 替换为你从 n8n 复制的 URL，如有需要，调整 [scopes](#scopes)。
6. 选择 **Next**。
7. 查看摘要并选择 **Create**。此时会打开应用详情。

```json
{
	"display_information": {
		"name": "n8n integration"
	},
	"features": {
		"bot_user": {
			"display_name": "n8n integration"
		}
	},
	"oauth_config": {
		"redirect_urls": [
			"<your-oauth-callback-url>"
		],
		"scopes": {
			"bot": [
				"channels:read",
				"channels:history",
				"chat:write",
				"files:read",
				"files:write",
				"groups:read",
				"groups:history",
				"im:read",
				"im:history",
				"mpim:read",
				"mpim:history",
				"reactions:read",
				"reactions:write",
				"usergroups:read",
				"usergroups:write",
				"users.profile:read",
				"users:read"
			],
			"user": [
				"channels:write",
				"groups:write",
				"search:read",
				"search:read.public",
				"search:read.private",
				"search:read.im",
				"search:read.mpim",
				"stars:read",
				"stars:write",
				"users.profile:write"
			]
		}
	},
	"settings": {
		"org_deploy_enabled": false,
		"socket_mode_enabled": false,
		"token_rotation_enabled": false
	}
}
```

<details>

<summary>仅含 user scopes 的 manifest</summary>

一些 Slack API 端点（包括 Slack 的 MCP 端点）只能使用 user token，不能使用 bot token。如果你需要 user token，请改用这个 manifest。它把所有 scopes 都作为 user scopes 请求：

```json
{
	"display_information": {
		"name": "n8n integration"
	},
	"oauth_config": {
		"redirect_urls": [
			"<your-oauth-callback-url>"
		],
		"scopes": {
			"user": [
				"channels:read",
				"channels:write",
				"channels:history",
				"chat:write",
				"files:read",
				"files:write",
				"groups:read",
				"groups:write",
				"groups:history",
				"im:read",
				"im:history",
				"mpim:read",
				"mpim:history",
				"reactions:read",
				"reactions:write",
				"stars:read",
				"stars:write",
				"usergroups:read",
				"usergroups:write",
				"users.profile:read",
				"users.profile:write",
				"users:read",
				"search:read",
				"search:read.public",
				"search:read.private",
				"search:read.im",
				"search:read.mpim"
			]
		}
	},
	"settings": {
		"org_deploy_enabled": false,
		"socket_mode_enabled": false,
		"token_rotation_enabled": false
	}
}
```

</details>

### 为 OAuth2 从零开始创建应用

1. 打开你的 [Slack API Apps](https://api.slack.com/apps) 页面。
2. 选择 **Create New App > From scratch**。
3. 输入一个 **App Name**。
4. 选择你要开发应用的 **Workspace**。
5. 选择 **Create App**。此时会打开应用详情。
6. 在左侧菜单的 **Features** 下，选择 **OAuth & Permissions**。
7. 在 **Redirect URLs** 部分，选择 **Add New Redirect URL**。
8. 复制 n8n 的 **OAuth Callback URL**，作为新的 Redirect URL 填入 Slack。
9. 选择 **Add**。
10. 选择 **Save URLs**。
11. 在 **Scopes** 部分为你的应用选择合适的 scopes。scopes 列表参见 [Scopes](#scopes)。

然后完成应用与 n8n 的连接：

1. 在 **Settings > Basic Information** 中，打开 **App Credentials** 部分。
2. 复制 **Client ID** 和 **Client Secret**，粘贴到 n8n 中对应的字段里。
3. 在左侧菜单的 **Features** 下，选择 **OAuth & Permissions**。
4. 在 **OAuth Tokens** 部分，选择 **Install to Workspace**。你必须是一名 Slack workspace 管理员才能完成此操作。
5. 选择 **Allow**。
6. 此时，你应该可以在 n8n 凭据中选择 OAuth 按钮来完成连接。

更多信息参见 Slack API 的 [Quickstart](https://api.slack.com/quickstart)。关于 OAuth 流程本身的更多细节，参见 Slack 的 [Installing with OAuth](https://api.slack.com/authentication/oauth-v2) 文档。

## Scopes <a id="scopes"></a>

Scopes 决定应用拥有哪些权限。

* 如果你想让应用代表授权它的用户执行操作，请在 **User Token Scopes** 部分添加所需的 scopes。
* 如果你在构建 bot，请在 **Bot Token Scopes** 部分添加所需的 scopes。

以下是 OAuth 凭据默认请求的 scopes 列表，是不错的起点。上面的应用 manifest 已包含这些 scopes：

| **Scope 名称**        | **说明**                                               |
| --------------------- | ------------------------------------------------------ |
| `channels:read`       |                                                        |
| `channels:write`      | 不可用作 bot token scope                               |
| `channels:history`    |                                                        |
| `chat:write`          |                                                        |
| `files:read`          |                                                        |
| `files:write`         |                                                        |
| `groups:read`         |                                                        |
| `groups:write`        | 用于私有频道管理操作                                   |
| `groups:history`      |                                                        |
| `im:read`             |                                                        |
| `im:history`          |                                                        |
| `mpim:read`           |                                                        |
| `mpim:history`        |                                                        |
| `reactions:read`      |                                                        |
| `reactions:write`     |                                                        |
| `stars:read`          | 不可用作 bot token scope                               |
| `stars:write`         | 不可用作 bot token scope                               |
| `usergroups:read`     |                                                        |
| `usergroups:write`    |                                                        |
| `users.profile:read`  |                                                        |
| `users.profile:write` | 不可用作 bot token scope                               |
| `users:read`          |                                                        |
| `search:read`         | 已被 Slack 弃用；为 <= 2.6 的节点版本保留              |
| `search:read.public`  | 用于公开频道消息搜索                                   |
| `search:read.private` | 不可用作 bot token scope                               |
| `search:read.im`      | 不可用作 bot token scope                               |
| `search:read.mpim`    | 不可用作 bot token scope                               |

### 选择 OAuth2 凭据请求的 scopes

:::note
**功能可用性**

Slack OAuth2 凭据的自定义 scopes 自 n8n 2.20.0 起可用。
:::

默认情况下，连接时 Slack OAuth2 凭据会请求一组固定的 user scopes。要更改这组列表：

1. 在 n8n 凭据中打开 **Custom Scopes**。此时会出现 **User Scope** 字段，其中已填入默认 scopes。
2. 编辑 **User Scope** 中以空格分隔的列表。
3. 连接凭据。

移除默认 scope 可能导致 Slack 节点的某些操作无法工作。

Slack 会向已有令牌添加 scopes，但从不移除它们。如果凭据已连接而你移除了 scopes，重新连接并不会把它们从令牌中移除。请先吊销旧令牌（例如从你的 Slack workspace 中卸载该应用），然后再重新连接凭据。详情参见 Slack 的 [Installing with OAuth](https://docs.slack.dev/authentication/installing-with-oauth)。

## 常见问题 <a id="common-issues"></a>

### 令牌过期 <a id="token-expired"></a>

Slack 提供了可为 bot 和 user 令牌开启的 **token rotation**。开启后每个令牌都会在 12 小时后过期。这对测试可能有用，但使用开启了此功能的令牌的 n8n 凭据会在过期后失效。如果你要在生产环境中使用 Slack 凭据，此功能必须**关闭**。

要检查你的 Slack 应用是否开启了 token rotation，参见 [Slack API Documentation | Token Rotation](https://api.slack.com/authentication/rotation)。

:::note
**如果你的应用使用了 token rotation**

请注意，如果你的 Slack 应用已使用 token rotation，就无法再关闭它。你需要创建一个新的 Slack 应用并禁用 token rotation。
:::
