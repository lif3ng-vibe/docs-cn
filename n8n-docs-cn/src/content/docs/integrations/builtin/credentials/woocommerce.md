---
title: "WooCommerce 凭据"
---


WooCommerce 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 WooCommerce 的身份验证。

这些凭据可用于以下节点的身份验证：

* [WooCommerce](/integrations/builtin/app-nodes/n8n-nodes-base-woocommerce/)
* [WooCommerce Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-woocommercetrigger/)

## 前置条件 <a id="prerequisites"></a>

* 在你的 WordPress 网站上安装 [WooCommerce](https://woocommerce.com/) 插件。
* 在 WordPress 中，前往 **Settings > Permalinks**，把 WordPress 固定链接设置为 **Plain** 以外的任意选项。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [WooCommerce 的 REST API 文档](https://developer.woocommerce.com/docs/getting-started-with-the-woocommerce-rest-api/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* **Consumer Key**：生成 API key 时创建。
* **Consumer Secret**：生成 API key 时创建。
* **WooCommerce URL**

生成 API key 并设置凭据的步骤：

1. 前往 **WooCommerce > Settings > Advanced > Rest API > Add key**。
2. 在 **Permissions** 下拉菜单中选择 **Read/Write**。
3. 复制生成的 **Consumer Key** 和 **Consumer Secret**，填入你的 n8n 凭据。
4. 把你的 WordPress 站点 URL 填入 **WooCommerce URL**。
5. 默认情况下，n8n 通过 Authorization header 传递你的凭据信息。如果需要改为以查询字符串参数传递，请开启 **Include Credentials in Query**。

更多信息参见 [Generate Keys](https://developer.woocommerce.com/docs/getting-started-with-the-woocommerce-rest-api/#3-generate-keys)。

## 解决 "Consumer key is missing" 错误 <a id="resolve-consumer-key-is-missing-error"></a>

尝试连接凭据时，你可能会收到这样的错误：`Consumer key is missing`。

这是因为通过 SSL 进行身份验证时，服务器无法解析 Authorization header 中的信息。

要解决此问题，请开启 **Include Credentials in Query** 开关，改为以查询字符串参数传递 consumer key/secret，然后重试凭据。
