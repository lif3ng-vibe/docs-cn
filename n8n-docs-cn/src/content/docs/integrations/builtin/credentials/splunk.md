---
title: "Splunk 凭据"
---


Splunk 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Splunk 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Splunk](/integrations/builtin/app-nodes/n8n-nodes-base-splunk/)

## 前置条件 <a id="prerequisites"></a>

* [下载并安装](https://www.splunk.com/en_us/download/splunk-enterprise.html) Splunk Enterprise。
* 在 **Settings > Tokens** 中[启用令牌身份验证](https://docs.splunk.com/Documentation/Splunk/9.2.1/Security/EnableTokenAuth)。

:::note
**免费试用的 Splunk Cloud Platform 账户无法访问 REST API**

免费试用的 Splunk Cloud Platform 账户没有 REST API 访问权限。请确保你拥有必要的权限。更多细节参见 [Access requirements and limitations for the Splunk Cloud Platform REST API](https://docs.splunk.com/Documentation/SplunkCloud/8.2.2203/RESTTUT/RESTandCloud)。
:::

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API auth token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Splunk 的 Enterprise API 文档](https://docs.splunk.com/Documentation/Splunk/latest/RESTREF/RESTprolog)。

## 使用 API auth token <a id="using-api-auth-token"></a>

配置此凭据需要：

* 一个 **Auth Token**：启用令牌身份验证后，在 **Settings > Tokens** 中创建 auth token。更多信息参见 [Creating authentication tokens](https://docs.splunk.com/Documentation/Splunk/9.2.1/Security/CreateAuthTokens)。
* 一个 **Base URL**：你的 Splunk 实例的地址。应包含协议、域名和端口，例如：`https://localhost:8089`。
* **Allow Self-Signed Certificates**：开启后，即使 SSL 校验失败 n8n 也会建立连接。

## 所需能力 <a id="required-capabilities"></a>

你的 Splunk 平台账户和角色必须具备特定能力（capability）才能创建身份验证令牌：

* `edit_tokens_own`：如果你要为自己创建令牌，需要此项。
* `edit_tokens_all`：如果你要为实例上的任意用户创建令牌，需要此项。

更多信息参见 [Define roles on the Splunk platform with capabilities](https://docs.splunk.com/Documentation/Splunk/9.2.1/Security/Rolesandcapabilities)。
