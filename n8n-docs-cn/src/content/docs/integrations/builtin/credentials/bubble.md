---
title: "Bubble 凭据"
---


Bubble 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Bubble 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Bubble](/integrations/builtin/app-nodes/n8n-nodes-base-bubble/)

:::note
**API 访问**

你需要付费套餐才能访问 Bubble API。
:::

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Bubble 的 API 文档](https://manual.bubble.io/help-guides/integrations/api)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要一个付费的 [Bubble](https://bubble.io) 账户，以及：

* 一个 **API Token**
* 一个 **App Name**
* 你的 **Domain**（如果你使用自定义域名）

设置时需要先创建一个应用：

1. 前往 Bubble 的 [**Apps**](https://bubble.io/home/apps) 页面。
2. 选择 **Create an app**。
3. 为应用输入 **Name**，例如 `n8n-integration`。
4. 选择 **Get started**。应用详情会打开。
5. 在左侧导航中选择 **Settings**（齿轮图标）。
6. 选择 **API** 标签页。
7. 在 **Public API Endpoints** 部分，勾选 **Enable Data API** 复选框。
8. 页面会显示 **Data API root URL**，例如：`https://n8n-integration.bubbleapps.io/version-test/api/1.1/obj`。
9. 复制 URL 中 `https://` 之后、`.bubbleapps.io` 之前的部分，作为 **App Name** 填入 n8n。在上面的例子中，应填入 `n8n-integration`。
10. 选择 **Generate a new API token**。
11. 输入 **API Token Label**，例如 `n8n integration`。
12. 复制 **Private key**，作为 **API Token** 填入你的 n8n 凭据。
    * 生成 API token 的更多信息参见 [Data API | Authentication](https://manual.bubble.io/core-resources/api/the-bubble-api/the-data-api/authentication)。
13. 在 n8n 中，选择最符合你的应用的 **Environment**：
    * 未部署的应用选择 **Development**，访问地址为 `https://appname.bubbleapps.io/version-test` 或 `https://www.mydomain.com/version-test`。
    * 已[部署](https://manual.bubble.io/help-guides/getting-started/navigating-the-bubble-editor/deploying-your-app)的应用选择 **Live**，访问地址为 `https://appname.bubbleapps.io` 或 `https://www.mydomain.com`。
14. 在 n8n 中，选择你的 **Hosting**：
    * 如果未设置自定义域名，选择 **Bubble Hosting**。
    * 如果已设置[自定义域名](https://manual.bubble.io/help-guides/getting-started/navigating-the-bubble-editor/tabs-and-sections/settings-tab/web-app/custom-domain-and-dns)，选择 **Self Hosted** 并输入你的自定义 **Domain**。

更多信息参见 Bubble 的 [Creating and managing apps](https://manual.bubble.io/help-guides/getting-started/creating-and-managing-apps) 文档。
