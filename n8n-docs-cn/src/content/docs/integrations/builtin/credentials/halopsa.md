---
title: "HaloPSA 凭据"
---


HaloPSA 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 HaloPSA 的身份验证。

这些凭据可用于以下节点的身份验证：

* [HaloPSA](/integrations/builtin/app-nodes/n8n-nodes-base-halopsa/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [HaloPSA](https://halopsa.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [HaloPSA 的 API 文档](https://usehalo.com/halopsa/guides/1823/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 选择你的 **Hosting Type**：
  * **On Premise Solution**：如果你在自己的服务器上托管 Halo 应用，选这一项
  * **Hosted Solution Of Halo**：如果你的应用由 Halo 托管，选这一项。选择此项时需要提供你的 **Tenant**。
* **HaloPSA Authorisation Server URL**：Authorisation Server URL 显示在 HaloPSA 的 **Configuration > Integrations > Halo API** 中的 [API Details](https://www.usehalo.com/guides/1737) 里。
* **Resource Server** URL：Resource Server 显示在 HaloPSA 的 **Configuration > Integrations > Halo API** 中的 [API Details](https://www.usehalo.com/guides/1737) 里。
* 一个 **Client ID**：在 Halo API 设置中注册应用后获得。详细步骤参见 [HaloPSA 的 Authorisation 文档](https://usehalo.com/halopsa/guides/1823/)。n8n 建议使用以下设置：
  * 选择 `Client Credentials` 作为 **Authentication Method**。
  * 使用 `all` 权限。
* 一个 **Client Secret**：在 Halo API 设置中注册应用后获得。
* 你的 **Tenant** 名称：如果 **Hosting Type** 选择 **Hosted Solution of Halo**，则必须提供租户名称。租户名称显示在 HaloPSA 的 **Configuration > Integrations > Halo API** 中的 [API Details](https://www.usehalo.com/guides/1737) 里。

HaloPSA 会同时使用应用权限和 agent 权限来决定 API 访问权限。
