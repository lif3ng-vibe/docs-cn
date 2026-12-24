---
title: "WhatsApp Business Cloud 凭据"
---


WhatsApp Business Cloud 凭据的文档。在 n8n 中使用这些凭据完成 WhatsApp Business Cloud 的身份验证。

这些凭据可用于以下节点的身份验证：

* [WhatsApp Business Cloud](/integrations/builtin/app-nodes/n8n-nodes-base-whatsapp/)
* [WhatsApp Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-whatsapptrigger/)

## 要求 <a id="requirements"></a>

创建 WhatsApp 凭据需要以下 Meta 资产：

* 一个 [Meta developer](https://developers.facebook.com/docs/development/register) 账户：开发者账户让你能够创建和管理 Meta 应用，包括 WhatsApp 集成。

<details>

<summary>设置 Meta developer 账户</summary>

1. 访问 [Facebook Developers site](https://developers.facebook.com)。
2. 点击右上角的 **Getting Started**（如果链接显示为 **My Apps**，说明你已经设置过开发者账户）。
3. 同意条款和条件。
4. 提供一个用于验证的手机号。
5. 选择你的职业或角色。

</details>

* 一个 Meta [business portfolio](https://www.facebook.com/business/help/1710077379203657?id=180505742745347)（商业资产组合）：WhatsApp 消息服务需要一个 Meta business portfolio，旧称 Business Manager 账户。UI 中可能仍会显示其中任意一种叫法。

<details>

<summary>设置 Meta business portfolio</summary>

1. 访问 [Facebook Business site](https://business.facebook.com)。
2. 选择 **Create an account**。
   * 如果你已经有 Facebook Business 账户和 portfolio，但想要新建一个 portfolio，请在左侧菜单打开 business portfolio 选择器，选择 **Create a business portfolio**。
3. 输入 **Business portfolio name**。
4. 输入你的 **name**（姓名）。
5. 输入一个 **business email**（商务邮箱）。
6. 选择 **Submit** 或 **Create**。

</details>

* 一个配置了 WhatsApp 的 Meta [business app](https://developers.facebook.com/documentation/development/create-an-app)（商业应用）：有了开发者账户后，你还需要创建一个 Meta business app。

<details>

<summary>设置带 WhatsApp 的 Meta business app</summary>

1. 访问 [Meta for Developers Apps dashboard](https://developers.facebook.com/apps/)
2. 选择 **Create app**。
3. 在 **Add products to your app** 中，在 WhatsApp 卡片上选择 **Set up**。更多细节参见 Meta 的 [WhatsApp Cloud API get started 指南](https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started)。
4. 此时会打开 WhatsApp 的 **Quickstart** 页面。选择你的 business portfolio。
5. 选择 **Continue**。
6. 在左侧菜单中前往 **App settings** > **Basic**。
7. 为应用设置 **Privacy Policy URL** 和 **Terms of Service URL**。
8. 将 **App Mode** 切换为 **Live**。

</details>

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key：用于 [WhatsApp Business Cloud](/integrations/builtin/app-nodes/n8n-nodes-base-whatsapp/) 节点。
* OAuth2：用于 [WhatsApp Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-whatsapptrigger/) 节点。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [WhatsApp 的 API 文档](https://developers.facebook.com/documentation/business-messaging/whatsapp/overview)。

Meta 把创建 WhatsApp business app 的用户归类为 Tech Provider。更多信息参见 Meta 的 [Become a Tech Provider](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers)。

## 使用 API key <a id="using-api-key"></a>

使用 [WhatsApp Business Cloud](/integrations/builtin/app-nodes/n8n-nodes-base-whatsapp/) 节点需要 WhatsApp API key 凭据。

配置此凭据需要：

* 一个 API **Access Token**
* 一个 **Business Account ID**

生成 access token 的步骤：

1. 访问 [Meta for Developers Apps dashboard](https://developers.facebook.com/apps/)。
2. 选择你的 Meta 应用。
3. 在左侧菜单中选择 **WhatsApp** > **API Setup**。
4. 选择 **Generate access token**，并确认你要授予的访问权限。
5. 复制 **Access token**，作为 **Access Token** 添加到 n8n 中。
6. 复制 **WhatsApp Business Account ID**，作为 **Business Account ID** 添加到 n8n 中。

生成 access token 和查找 WhatsApp Business Account ID 的更多信息，参见 Meta 的 [WhatsApp Cloud API get started 指南](https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started)。

完整验证并上线你的应用还需要进一步配置，包括企业验证和 App Review。更多信息参见 Meta 的 [Become a Tech Provider](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers)。Meta App Review 流程的更多信息参见 [App Review](https://developers.facebook.com/documentation/resp-plat-initiatives/individual-processes/app-review)。

## 使用 OAuth2 <a id="using-oauth2"></a>

使用 [WhatsApp Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-whatsapptrigger/) 节点需要 WhatsApp OAuth2 凭据。

配置此凭据需要：

* **Client ID**
* **Client Secret**

获取这两项的步骤：

1. 访问 [Meta for Developers Apps dashboard](https://developers.facebook.com/apps/)。
2. 选择你的 Meta 应用。
3. 在左侧菜单中选择 **App settings** > **Basic**。
4. 复制 **App ID**，作为 **Client ID** 填入 n8n 凭据。
5. 复制 **App Secret**，作为 **Client Secret** 填入 n8n 凭据。

完整验证并上线你的应用还需要进一步配置，包括企业验证和 App Review。更多信息参见 Meta 的 [Become a Tech Provider](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers)。Meta App Review 流程的更多信息参见 [App Review](https://developers.facebook.com/documentation/resp-plat-initiatives/individual-processes/app-review)。
