---
title: "Adalo 凭据"
---


Adalo 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Adalo 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Adalo](/integrations/builtin/app-nodes/n8n-nodes-base-adalo/)

:::note
**API 访问**

你需要 Team 或 Business 套餐才能使用 Adalo API。
:::

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Adalo 的 API collections 文档](https://help.adalo.com/integrations/the-adalo-api/collections)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要一个 [Adalo](https://www.adalo.com/) 账户，以及：

* 一个 **API Key**
* 一个 **App ID**

获取这些信息需要先创建一个 Adalo 应用：

1. 在顶部导航的应用下拉菜单中，选择 **CREATE NEW APP**。
2. 选择适合你的 App Layout 类型，然后选择 **Next**。
   * 如果你是第一次使用该产品，Adalo 建议使用 **Mobile Only**。
3. 选择一个入门模板，或选择 **Blank**，然后选择 **Next**。
4. 输入 **App Name**，例如 `n8n integration`。
5. 如有需要，为应用选择 **Team**。
6. 选择品牌颜色。
7. 选择 **Create**。应用编辑器会打开。
8. 在左侧菜单中选择 **Settings**（齿轮图标）。
9. 选择 **App Access**。
10. 在 **API Key** 部分，选择 **Generate Key**。
    * 如果你的套餐等级不够，看到的会是升级提示。
11. 复制该密钥，作为 **API Key** 填入你的 n8n 凭据。
12. URL 中 `https://app.adalo.com/apps/` 之后的部分就是 **App ID**。例如，如果你的应用 URL 是 `https://app.adalo.com/apps/b78bdfcf-48dc-4550-a474-dd52c19fc371/app-settings`，那么 `b78bdfcf-48dc-4550-a474-dd52c19fc371` 就是 App ID。复制该值并填入你的 n8n 凭据。

在 Adalo 中创建应用的更多信息参见[创建应用](https://help.adalo.com/design/designing-your-app/creating-an-app)。生成 API key 的更多信息参见 [The Adalo API](https://help.adalo.com/integrations/the-adalo-api)。
