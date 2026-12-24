---
title: "Twake 凭据"
---


Twake 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Twake 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Twake](/integrations/builtin/app-nodes/n8n-nodes-base-twake/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Twake](https://twake.app/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Cloud API key
* Server API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Twake 的文档](https://help.twake.app/en/latest/)。

## 使用 Cloud API key <a id="using-cloud-api-key"></a>

配置此凭据需要：

* **Workspace Key**：在把 **n8n** 应用安装到你的 Twake Cloud 环境并选择 **Configure** 时生成。更详细的步骤参见 [How to connect n8n to Twake](https://help.twake.app/en/latest/applications/connectors/index.html#how-to-connect-n8n-to-twake)。

## 使用 Server API key <a id="using-server-api-key"></a>

配置此凭据需要：

* **Host URL**：你的 Twake 自托管实例的 URL。
* **Public ID**：创建应用时生成。
* **Private API Key**：创建应用时生成。

生成 **Public ID** 和 **Private API Key** 的方法是创建一个 Twake 应用：

1. 前往 **Workspace Settings > Applications and connectors > Access your applications and connectors > Create an application**。
2. 填写合适的信息。
3. 创建应用后，查看它的 **API Details**。
4. 复制 **Public identifier**，作为 n8n 的 **Public ID** 填入。
5. 复制 **Private key**，作为 n8n 的 **Private API Key** 填入。
