---
title: "GetResponse 凭据"
---


GetResponse 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 GetResponse 的身份验证。

这些凭据可用于以下节点的身份验证：

* [GetResponse](/integrations/builtin/app-nodes/n8n-nodes-base-getresponse/)
* [GetResponse Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-getresponsetrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [GetResponse](https://www.getresponse.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [GetResponse 的 API 文档](https://apidocs.getresponse.com/v3)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**：要查看或生成 API key，前往 **Integrations and API > API**。更详细的说明参见 [GetResponse Help Center](https://www.getresponse.com/help/where-do-i-find-the-api-key.html)。

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要：

* 一个 **Client ID**：[注册你的应用](https://apidocs.getresponse.com/v3/authentication/oauth2)后生成。
* 一个 **Client Secret**：[注册你的应用](https://apidocs.getresponse.com/v3/authentication/oauth2)后作为 **Client Secret Key** 生成。

注册应用时，从 n8n 复制 **OAuth Redirect URL**，填入 GetResponse 的 **Redirect URL** 中。

:::note
**带 localhost 的 Redirect URL**

Redirect URL 应是你所在域名下的 URL，例如：`https://mytemplatemaker.example.com/gr_callback`。GetResponse 不接受 localhost 回调 URL。为本地环境配置凭据的方法参见 [FAQ](#configure-oauth2-credentials-for-a-local-environment)。
:::

## 为本地环境配置 OAuth2 凭据 <a id="configure-oauth2-credentials-for-a-local-environment"></a>

GetResponse 不接受 localhost 回调 URL。按以下步骤为本地环境配置 OAuth 凭据：

1. 使用 [ngrok](https://ngrok.com/) 把运行在 `5678` 端口上的本地服务器暴露到互联网。在终端中运行以下命令：

```sh
ngrok http 5678
```

2. 在一个新的终端中运行以下命令。把 `<YOUR-NGROK-URL>` 替换为上一步得到的 URL。`N8N_WEBHOOK_URL` 从 n8n 2.30.0 起可用；更早的版本使用 `WEBHOOK_URL`。

```sh
export N8N_WEBHOOK_URL=<YOUR-NGROK-URL>
```

3. 按照[使用 OAuth2](#using-oauth2) 中的说明配置你的凭据，把这个 URL 作为你的 **Redirect URL**。

