---
title: "Facebook Lead Ads 凭据"
---


Facebook Lead Ads 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Facebook Lead Ads 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Facebook Lead Ads trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebookleadadstrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Facebook Lead Ads 的文档](https://developers.facebook.com/docs/marketing-api/guides/lead-ads/)。

你可以在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/facebook-lead-ads-trigger/)。

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要一个 [Meta for Developers](https://developers.facebook.com/) 账户，以及：

* 一个 **Client ID**
* 一个 **Client Secret**

要获取这两者，需要创建一个带 Facebook Login 或 Facebook Login for Business 产品的 [Meta 应用](https://developers.facebook.com/docs/development/create-an-app)。

以下是以 **Facebook Login for Business** 创建应用并设置凭据的步骤：

1. 前往 Meta Developer 的 [App Dashboard](https://developers.facebook.com/apps) 并选择 **Create App**。
2. 如果你有 business portfolio 并且准备好把应用连接到它，选择该 business portfolio。如果你没有 business portfolio，或还没准备好把应用连接到 portfolio，选择 **I don’t want to connect a business portfolio yet**，然后选择 **Next**。页面会打开 **Use cases** 页。
3. 选择 **Other**，然后选择 **Next**。
4. 选择 **Business**，然后选择 **Next**。
5. 完善基本信息：
   * 添加一个 **App name**。
   * 添加一个 **App contact email**。
   * 这一步同样可以连接 business portfolio，也可以跳过。
6. 选择 **Create app**。页面会打开 **Add products to your app** 页。
7. 选择 **Facebook Login for Business**。页面会打开该产品的 **Settings** 页。
8. 从你的 n8n 凭据中复制 **OAuth Redirect URL**。
9. 在你的 Meta 应用设置的 **Client OAuth settings** 中，把该 URL 粘贴为 **Valid OAuth Redirect URIs**。
10. 在左侧菜单中选择 **App settings > Basic**。
11. 复制 **App ID**，作为 **Client ID** 填入你的 n8n 凭据。
12. 复制 **App Secret**，作为 **Client Secret** 填入你的 n8n 凭据。

现在你的凭据应该可以成功连接了，但在把它用于 [Facebook Lead Ads trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebookleadadstrigger/) 之前，你还需要走完让 Meta 应用上线的流程。你需要做的事概要如下：

1. 在你的 Meta 应用中，在左侧菜单中选择 **App settings > Basic**。
2. 输入一个 **Privacy Policy URL**。（让应用“上线”前必须填写。）
3. 选择 **Save changes**。
4. 在页面顶部，把 **App Mode** 从 **Development** 切换为 **Live**。
5. Facebook Login for Business 需要为 `public_profile` 申请 Advanced Access。要添加它，前往 **App Review > Permissions and Features**。
6. 搜索 `public_profile` 并选择 **Request advanced access**。
7. 完成[企业验证](https://www.facebook.com/business/tools/meta-verified-for-business/)（business verification）的步骤。
8. 使用 [Lead Ads Testing Tool](https://developers.facebook.com/tools/lead-ads-testing) 触发一些演示表单提交，测试你的工作流。

关于创建应用、Privacy Policy URL 这类必填字段以及添加产品的更多信息，参见 Meta 的 [Create an app](https://developers.facebook.com/docs/development/create-an-app) 文档。

关于应用模式及切换到 **Live** 模式的更多信息，参见 [App Modes](https://developers.facebook.com/docs/development/build-and-test/app-modes) 和 [Publish | App Types](https://developers.facebook.com/docs/development/release#app-types)。

