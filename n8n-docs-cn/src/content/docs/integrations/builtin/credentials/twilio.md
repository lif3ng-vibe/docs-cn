---
title: "Twilio 凭据"
---


Twilio 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Twilio 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Twilio](/integrations/builtin/app-nodes/n8n-nodes-base-twilio/)
* [Twilio trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-twiliotrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* **Auth token**：Twilio 建议此方式只用于本地测试。
* **API key**：Twilio 建议生产环境使用此方式。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Twilio 的 API 文档](https://www.twilio.com/docs)。

## 使用 Auth Token <a id="using-auth-token"></a>

配置此凭据需要一个 [Twilio](https://twilio.com/) 账户，以及：

* 你的 Twilio **Account SID**
* 你的 Twilio **Auth Token**

设置凭据的步骤：

1. 在 n8n 中，将 **Auth Type** 选为 **Auth Token**。
2. 在 Twilio 中，前往 **Console Dashboard > Account Info**。
3. 复制你的 **Account SID**，填入 n8n 凭据。它充当用户名。
4. 复制你的 **Auth Token**，填入 n8n 凭据。它充当密码。

更多信息参见 [Auth Tokens and How to Change Them](https://help.twilio.com/articles/223136027-Auth-Tokens-and-How-to-Change-Them)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要一个 [Twilio](https://twilio.com/) 账户，以及：

* 你的 Twilio **Account SID**
* 一个 **API Key SID**：创建 API key 时生成。
* 一个 **API Key Secret**：创建 API key 时生成。

设置凭据的步骤：

1. 在 n8n 中，将 **Auth Type** 选为 **API Key**。
2. 在 Twilio 中，前往 **Console Dashboard > Account Info**。
3. 复制你的 **Account SID**，填入 n8n 凭据。
4. 在 Twilio 中，前往你账户的 [**API keys & tokens**](https://www.twilio.com/console/project/api-keys) 页面。
5. 选择 **Create API Key**。
6. 为 API key 输入 **Friendly name**，例如 `n8n integration`。
7. 选择你的 **Key type**。**Main** 和 **Standard** 都可以配合 n8n 使用。更多信息参见 [选择 API key 类型](#selecting-an-api-key-type)。
8. 选择 **Create API Key** 完成 key 的创建。
9. 在 **Copy secret key** 页面，复制随 key 显示的 **SID**，填入 n8n 凭据的 **API Key SID**。
10. 在 **Copy secret key** 页面，复制随 key 显示的 **Secret**，填入 n8n 凭据的 **API Key Secret**。

更详细的步骤参见 [Create an API key](https://www.twilio.com/docs/iam/api-keys#create-an-api-key)。

### 选择 API key 类型 <a id="selecting-an-api-key-type"></a>

创建 Twilio API key 时必须选择一种 key 类型。n8n 凭据支持 **Main** 和 **Standard** 两种 key 类型。

各 API key 类型的更多细节：

* **Main**：此 key 类型提供的访问级别与在 API 请求中使用 Account SID 和 Auth Token 相同。
* **Standard**：此 key 类型可以访问 Twilio API 中的全部功能，但 API key 资源和 Account 资源除外。
* **Restricted**：此 key 类型处于 beta 阶段。n8n 尚未针对该类型测试凭据；如果你尝试使用，遇到问题请告诉我们。

key 类型的更多信息参见 [Types of API keys](https://www.twilio.com/docs/iam/api-keys#types-of-api-keys)。
