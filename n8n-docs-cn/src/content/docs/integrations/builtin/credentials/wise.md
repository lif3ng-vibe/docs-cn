---
title: "Wise 凭据"
---


Wise 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Wise 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Wise](/integrations/builtin/app-nodes/n8n-nodes-base-wise/)
* [Wise Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-wisetrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Wise](https://wise.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Wise 的 API 文档](https://docs.wise.com/api-docs/api-reference)。

## 使用 API token <a id="using-api-token"></a>

配置此凭据需要：

* **API Token**：前往你的 **user menu > Settings > API tokens** 生成 API token。把生成的 API key 填入你的 n8n 凭据。更多信息参见 [Getting started with the API](https://wise.com/help/articles/2958107/getting-started-with-the-api)。
* **Environment**（环境）：选择与你的 Wise 账户环境最匹配的环境。
  * 如果你在用 Wise test sandbox 账户，选择 **Test**。
  * 否则选择 **Live**。
* **Private Key (Optional)**：对于要求强客户认证（Strong Customer Authentication，SCA）的 live 端点，需要生成一对公私钥。在此处填入私钥。更多信息参见 [添加私钥](#add-a-private-key)。
  * 如果你用的是 **Test** 环境，只有当你在这个[公钥管理页面](https://wise-sandbox.com/your-account/integrations-and-tools/api-tokens/public-keys)启用了强客户认证（SCA）时才需要填私钥。

## 添加私钥 <a id="add-a-private-key"></a>

Wise 会用强客户认证（SCA）保护部分 live 端点和操作。详情参见 [Strong Customer Authentication & 2FA](https://docs.wise.com/guides/developer/auth-and-security/sca-and-2fa)。

如果你请求了要求 SCA 的端点，Wise 会返回 403 Forbidden HTTP 状态码。返回的错误类似这样：

> This request requires Strong Customer Authentication (SCA). Please add a key pair to your account and n8n credentials. See <https://docs.wise.com/guides/developer/auth-and-security/sca-and-2fa>

要使用要求 SCA 的端点，请生成一对 RSA 密钥，并把相应的密钥信息分别添加到 Wise 和 n8n：

1. 生成一对 RSA 密钥：

   ```sh
   $ openssl genrsa -out private.pem 2048 
   $ openssl rsa -pubout -in private.pem -out public.pem
   ```
2. 把公钥 `public.pem` 的内容添加到 Wise 的 **user menu > Settings > API tokens > Manage public keys**。
3. 把私钥 `private.pem` 的内容填入 n8n 的 **Private Key (Optional)**。

更多信息参见 [Personal API tokens](https://docs.wise.com/guides/developer/auth-and-security/personal-api-token)。
