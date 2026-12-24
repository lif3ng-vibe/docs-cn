---
title: "Typeform 凭据"
---


Typeform 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Typeform 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Typeform Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-typeformtrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Typeform 的 API 文档](https://www.typeform.com/developers/get-started/)。

## 使用 API token <a id="using-api-token"></a>

配置此凭据需要一个 [Typeform](https://typeform.com/) 账户，以及：

* 一个个人 **Access Token**

获取个人 access token 的步骤：

1. 登录你的 Typeform 账户。
2. 选择右上角的个人头像，前往 **Account > Your settings >** [**Personal Tokens**](https://admin.typeform.com/user/tokens)。
3. 选择 **Generate a new token**。
4. 为 token 输入 **Name**，例如 `n8n integration`。
5. **Scopes** 选择 **Custom scopes**，然后选择这些 scope：
   * Forms: Read
   * Webhooks: Read, Write
6. 选择 **Generate token**。
7. 复制该 token，填入你的 n8n 凭据。

更多信息参见 Typeform 的 [Personal access token 文档](https://www.typeform.com/developers/get-started/personal-access-token/)。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要一个 [Typeform](https://typeform.com/) 账户，以及：

* **Client ID**：注册应用时生成。
* **Client Secret**：注册应用时生成。

获取 Client ID 和 Client Secret 的方法是注册一个新的 Typeform 应用：

1. 登录你的 Typeform 账户。
2. 在左上角选择组织下拉菜单，选择 **Developer apps**。
3. 选择 **Register a new app**。
4. 输入一个有意义的 **App Name**，例如 `n8n OAuth2 integration`。
5. 把你的 n8n 基础 URL 填入 **App website**，例如 `https://n8n-sample.app.n8n.cloud/`。
6. 从 n8n 复制 **OAuth Redirect URL**，填入 Typeform 的 **Redirect URI(s)**。
7. 选择 **Register app**。
8. 复制 **Client Secret**，填入你的 n8n 凭据。
9. 在 Typeform 中选择 **Got it**，关闭 Client Secret 弹窗。
10. **Developer apps** 面板会显示你的新应用。复制 **Client ID**，填入你的 n8n 凭据。
11. 在 n8n 中填好 **Client ID** 和 **Client Secret** 后，选择 **Connect my account**，按屏幕提示完成应用授权。

更多信息参见 [Create applications that integrate with Typeform's APIs](https://www.typeform.com/developers/get-started/applications/#1-create-an-application-in-the-typeform-admin-panel)。

## 设置自定义 scope <a id="setting-custom-scopes"></a>

Typeform OAuth2 凭据默认使用以下 scope：

* `forms:read`
* `webhooks:read`
* `webhooks:write`

要为凭据选择其他 scope，请开启 **Custom Scopes** 开关并编辑 **Enabled Scopes** 字段。移除默认 scope 时务必小心，否则可能导致 [Typeform Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-typeformtrigger/) 节点无法工作。

可用 scope 的完整列表参见 Typeform 的 [Scopes 文档](https://www.typeform.com/developers/get-started/scopes/)。
