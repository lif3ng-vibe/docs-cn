---
title: "Calendly 凭据"
---


Calendly 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Calendly 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Calendly Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-calendlytrigger/)

:::caution
**支持的 Calendly 套餐**

Calendly Trigger 节点依赖 Calendly 的 Webhook。Calendly 只在付费套餐中提供 Webhook 访问。
:::

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Personal Access Token
* OAuth2

## 必需的 scopes <a id="required-scopes"></a>

要在 n8n 中使用 Calendly 节点和触发器，你的凭据必须具有以下 scopes：

* `users:read`：读取用户信息
* `webhooks:read`：读取 Webhook 订阅
* `webhooks:write`：创建和管理 Webhook 订阅
* `scheduled_events:read`：读取日程事件信息

Personal Access Token 也需要相同的 scopes。在 Calendly 中创建 Personal Access Token 时，选择上面列出的相同 scopes。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Calendly 的 API 文档](https://developer.calendly.com/getting-started)。

## 使用 Personal Access Token <a id="using-personal-access-token"></a>

要配置此凭据，你需要一个 [Calendly](https://www.calendly.com/) 账户，以及：

* 一个 **Personal Access Token**

获取 access token 的步骤：

1. 前往 Calendly 的 [**Integrations & apps**](https://calendly.com/integrations) 页面。
2. 选择 [**API & Webhooks**](https://calendly.com/integrations/api_webhooks)。
3. 在 **Your Personal Access Tokens** 中，选择 **Generate new token**。
4. 为 access token 输入一个 **Name**，例如 `n8n integration`。
5. 选择 **Create token**。
6. 选择 **Copy token**，并填入你的 n8n 凭据。

更多信息参见 [Calendly 的 API 身份验证文档](https://developer.calendly.com/docs/authentication/how-to-authenticate-with-personal-access-tokens)。

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要一个 [Calendly developer](https://developer.calendly.com) 账户，以及：

* 一个 **Client ID**
* 一个 **Client Secret**

获取这两项需要在 Calendly 中创建一个新的 OAuth 应用：

1. 登录 Calendly 的开发者门户，前往 [**My apps**](https://developer.calendly.com/console/apps)。
2. 选择 **Create new app**。
3. 输入 **Name of app**，例如 `n8n integration`。
4. 在 **Kind of app** 中，选择 **Web**。
5. 在 **Environment type** 中，根据你的用途选择对应的环境：**Sandbox** 或 **Production**。
   * Calendly 建议先从 **Sandbox** 开始开发，准备好上线后再为 **Production** 创建第二个应用。
6. 从 n8n 复制 **OAuth Redirect URL**，作为 **Redirect URI** 填入 OAuth 应用。
7. 在 **Scopes** 部分，添加以下必需的 scopes：
   * `users:read`
   * `webhooks:read`
   * `webhooks:write`
   * `scheduled_events:read`
8. 选择 **Save & Continue**。应用详情会显示出来。
9. 复制 **Client ID**，填入 n8n 的 **Client ID**。
10. 复制 **Client secret**，填入 n8n 的 **Client Secret**。
11. 在 n8n 中选择 **Connect my account**，按屏幕提示完成凭据授权。

更多信息参见 [Registering your application with Calendly](https://developer.calendly.com/docs/authentication/creating-an-oauth-app)。

:::note
**本地 OAuth2 测试**

使用隧道（如 ngrok 或 Cloudflare Tunnel）测试 OAuth2 时，要通过你用作 **OAuth Redirect URL** 的同一个公网 URL 打开 n8n。否则 OAuth 回调可能失败，因为 n8n 的会话 cookie 属于另一个主机。
:::
