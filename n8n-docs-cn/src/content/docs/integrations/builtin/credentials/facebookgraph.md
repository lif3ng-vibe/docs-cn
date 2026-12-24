---
title: "Facebook Graph API 凭据"
---


Facebook Graph API 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Facebook Graph API 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Facebook Graph API](/integrations/builtin/app-nodes/n8n-nodes-base-facebookgraphapi/)

:::note
**Facebook Trigger 凭据**

如果你想为 [Facebook Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/) 节点创建凭据，请按照 [Facebook App 凭据](/integrations/builtin/credentials/facebookapp/)文档中的说明操作。
:::

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2
* App access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Meta 的 Graph API 文档](https://developers.facebook.com/docs/graph-api/overview)。

## 前置条件

无论选择哪种身份验证方式，你都需要一个 [Meta for Developers](https://developers.facebook.com/) 账户和一个 Meta 应用。

## 创建一个 Meta 应用 <a id="create-a-meta-app"></a>

创建 Meta 应用的步骤：

1. 前往 Meta Developer 的 [App Dashboard](https://developers.facebook.com/apps) 并选择 **Create App**。
2. 完善应用详情：
   * 添加一个 **App name**。
   * 添加一个 **App contact email**。
3. 选择与你打算使用 Facebook Graph API 的方式相符的 **Use case**。对于 Meta **Business** 套件中的产品（如 Messenger、Instagram、WhatsApp、Marketing API、App Events、Audience Network、Commerce API、Fundraisers、Jobs、Threat Exchange 和 Webhooks），选择 **Other**，然后选择 **Next**。
4. 在 **App type** 中选择 **Business**，然后选择 **Next**。
5. 如果你有 business portfolio 并且准备好把应用连接到它，选择该 business portfolio。如果你没有 business portfolio，或还没准备好把应用连接到 portfolio，就保持 **No business portfolio selected**。
6. 选择 **Create app**。
7. 页面会打开 **Add products to your app** 页。选择对你的应用有意义的产品。

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>Facebook Login for Business</strong></p><p>如果你打算使用 <a href="#using-oauth2">OAuth2</a> 身份验证类型，必须添加 <strong>Facebook Login for Business</strong>。如果只使用 app access token，则不需要这个产品。</p></div>

关于创建应用、Privacy Policy URL 这类必填字段以及添加产品的更多信息，参见 Meta 的 [Create an app](https://developers.facebook.com/docs/development/create-an-app) 文档。

### 让 Meta 应用上线 <a id="taking-a-meta-app-live"></a>

:::note
**何时让应用上线**

在 **Development** 模式下，只有在应用上拥有角色的人（Administrator、Developer 或 Tester）才能进行身份验证或生成 token。如果你只是连接自己的账户，可以把应用保持在 Development 模式。
:::

1. 在左侧菜单中选择 **App settings > Basic**。
2. 输入一个 **Privacy Policy URL**。（让应用上线前必须填写。）
3. 选择 **Save changes**。
4. 如果你需要让在应用上没有角色的用户进行身份验证，把 **App Mode** 从 **Development** 切换为 **Live**。

关于应用模式及切换到 **Live** 模式的更多信息，参见 [App Modes](https://developers.facebook.com/docs/development/build-and-test/app-modes) 和 [Publish | App Types](https://developers.facebook.com/docs/development/release#app-types)。

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要一个 [Meta for Developers](https://developers.facebook.com/) 账户，以及：

* 一个 **Client ID**
* 一个 **Client Secret**

设置该凭据共有两个步骤：

1. 创建一个 [Meta 应用](#create-a-meta-app)，包含你需要访问的产品。
2. 为该应用[生成 Client ID 和 Client Secret](#generate-a-client-id-and-client-secret)。

### 生成 Client ID 和 Client Secret <a id="generate-a-client-id-and-client-secret"></a>

生成供你的 n8n 凭据和你所选产品使用的 Client ID 和 Client Secret：

1. 前往 Meta Developer 的 [App Dashboard](https://developers.facebook.com/apps)。
2. 在左上角的下拉框中选择你[创建](#create-a-meta-app)的 **Meta App**。
3. 在左侧菜单中选择 **Products** > **Facebook Login for Business** > **Settings**。
4. 把你的 n8n 凭据中的 **OAuth Redirect URL** 复制到 **Valid OAuth Redirect URIs** 输入框中，然后选择 **Save changes**。
5. 在左侧菜单中选择 **App settings** > **Basic**。
6. 复制 **App ID**，作为 **Client ID** 填入你的 n8n 凭据。
7. 复制 **App Secret**，作为 **Client Secret** 填入你的 n8n 凭据。
8. 在你的 n8n 凭据中，选择 **Connect to Facebook Graph (App)**。

更多信息参见 Meta 的 [Facebook Login for Business](https://developers.facebook.com/docs/facebook-login/facebook-login-for-business) 文档。

## 使用 app access token <a id="using-app-access-token"></a>

要配置此凭据，你需要一个 [Meta for Developers](https://developers.facebook.com/) 账户，以及：

* 一个应用的 **Access Token**

设置该凭据共有两个步骤：

1. 创建一个 [Meta 应用](#create-a-meta-app)，包含你需要访问的产品。
2. 为该应用[生成一个 App Access Token](#generate-an-app-access-token)。

### 生成 App Access Token <a id="generate-an-app-access-token"></a>

创建供你的 n8n 凭据和你所选产品使用的 app access token：

1. 打开 [Graph API explorer](https://developers.facebook.com/tools/explorer/)。
2. 在 **Access Token** 部分选择你[创建](#create-a-meta-app)的 **Meta App**。
3. 在 **User or Page** 中选择 **Get App Token**。
4. 选择 **Generate Access Token**。
5. 页面会提示你登录并授予权限，按屏幕上的提示操作即可。

   <div data-gb-custom-block data-tag="hint" data-style="warning" class="hint hint-warning"><p><strong>应用不可用</strong></p><p>在<a href="#taking-a-meta-app-live">让应用上线</a>后，可能需要等几分钟才能生成 access token，期间你可能会收到应用不可用的警告。</p></div>
6. 复制该 token，作为 **Access Token** 填入你的 n8n 凭据。

生成 token 的更多信息，参见 Meta 的 [Your First Request](https://developers.facebook.com/docs/graph-api/get-started#get-started) 说明。

