---
title: "Magento 2 凭据"
---


Magento 2 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Magento 2 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Magento 2](/integrations/builtin/app-nodes/n8n-nodes-base-magento2/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Magento（Adobe Commerce）](https://business.adobe.com/products/commerce.html) 账户。
* 把你的商店设置为 **Allow OAuth Access Tokens to be used as standalone Bearer tokens**。
  * 进入 **Admin > Stores > Configuration > Services > OAuth > Consumer Settings**。
  * 把 **Allow OAuth Access Tokens to be used as standalone Bearer tokens** 选项设为 **Yes**。
  * 也可以在 CLI 中运行以下命令来启用该设置：

    ```
    bin/magento config:set oauth/consumer/enable_integration_as_bearer 1
    ```

在 n8n 把 Magento 2 凭据更新为使用 OAuth 之前，这一步都是必需的。更多信息参见 [Integration Tokens](https://developer.adobe.com/commerce/webapi/get-started/authentication/gs-authentication-token#integration-tokens)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Magento 的 API 文档](https://developer.adobe.com/commerce/docs/)。

## 使用 API access token <a id="using-api-access-token"></a>

配置此凭据需要：

* 一个 **Host**：填入你的 Magento 商店地址。
* 一个 **Access Token**：从 [**Admin Panel**](https://docs.magento.com/user-guide/stores/admin.html) 获取 access token：
  1. 进入 **System > Extensions > Integrations**。
  2. 添加一个新 Integration。
  3. 进入 **API** 标签页，选择你希望 n8n 集成访问的 Magento 资源。
  4. 在 **Integrations** 页面对新集成选择 **Activate**。
  5. 选择 **Allow** 以显示你的 access token，然后复制并填入 n8n。
