---
title: "Twist 凭据"
---


Twist 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Twist 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Twist](/integrations/builtin/app-nodes/n8n-nodes-base-twist/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Twist](https://twist.com/) 账户。
* [创建一个 general integration](https://twist.com/app_console/create_app)，并配置一个有效的 OAuth Redirect URL。更多信息参见 [使用 OAuth2](#using-oauth2)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

关于该服务身份验证的更多信息，参见 [Twist 的 API 文档](https://developer.twist.com/v3/#authorization)。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要：

* **Client ID**：创建 general integration 后生成。
* **Client Secret**：创建 general integration 后生成。

生成 Client ID 和 Client Secret 的方法是[创建一个 general integration](https://twist.com/app_console/create_app)。

为集成的 **OAuth Authentication** 使用以下设置：

* 从 n8n 复制 **OAuth Redirect URL**，填入 Twist 的 **OAuth 2 redirect URL**。<br>

  <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>自托管 n8n 的 OAuth Redirect URL</strong></p><p>Twist 不接受 <code>localhost</code> 的重定向 URL。重定向 URL 必须是你自己域名下的 URL，例如：<code>https://mytemplatemaker.example.com/gr_callback</code>。如果你的 n8n <strong>OAuth Redirect URL</strong> 包含 localhost，请参考下文<a href="#local-environment-redirect-url">本地环境的重定向 URL</a>，生成一个 Twist 允许的 URL。</p></div>
* 选择 **Update OAuth settings** 保存这些更改。
* 从 Twist 复制 **Client ID** 和 **Client Secret**，填入 n8n 中对应的字段。

### 本地环境的重定向 URL <a id="local-environment-redirect-url"></a>

Twist 不接受 localhost 的回调 URL。按照以下步骤即可为本地环境配置 OAuth 凭据：

1. 用 [ngrok](https://ngrok.com/) 把运行在端口 `5678` 的本地服务器暴露到互联网。在终端中运行以下命令：

```sh
ngrok http 5678
```

2. 在新终端中运行以下命令。把 `<YOUR-NGROK-URL>` 替换为上一步得到的 URL。`N8N_WEBHOOK_URL` 自 n8n 2.30.0 起可用；更早的版本请使用 `WEBHOOK_URL`。

```sh
export N8N_WEBHOOK_URL=<YOUR-NGROK-URL>
```

3. 把生成的 URL 作为 Twist 中的 **OAuth 2 redirect URL** 使用。
