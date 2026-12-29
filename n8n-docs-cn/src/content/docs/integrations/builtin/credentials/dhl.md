---
title: "DHL 凭据"
---


DHL 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 DHL 的身份验证。

这些凭据可用于以下节点的身份验证：

* [DHL](/integrations/builtin/app-nodes/n8n-nodes-base-dhl/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [DHL 的 Developer 文档](https://support-developer.dhl.com/support/home)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要一个 [DHL Developer](https://developer.dhl.com/user/register) 账户，以及：

* 一个 **API Key**

获取 API key 需要先创建一个 app：

1. 在 DHL Developer 门户中，选择用户图标打开你的 [User Apps](https://developer.dhl.com/user/apps) 页面。
2. 选择 **+ Create App**。
3. 输入一个 **App name**，例如 `n8n integration`。
4. 输入一个 **Machine name**，例如 `n8n_integration`。
5. 在 **SELECT APIs** 中选择 **Shipment Tracking - Unified**。该 API 会被添加到 **Add API to app** 部分。
6. 在 **Add API to app** 部分中，选择 **Shipment Tracking - Unified** API 旁边的 **+**。
7. 选择 **Create App**。页面会打开 **Apps** 页，显示你刚创建的 app。
8. 选择你刚创建的 app 查看其详情。
9. 选择 **API Key** 旁边的 **Show key**。
10. 复制该 **API Key**，填入你的 n8n 凭据。

更多信息参见 [How to create an app?](https://support-developer.dhl.com/support/solutions/articles/47001177011-how-to-create-an-app-)。

