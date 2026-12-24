---
title: "WordPress 凭据"
---


WordPress 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 WordPress 的身份验证。

这些凭据可用于以下节点的身份验证：

* [WordPress](/integrations/builtin/app-nodes/n8n-nodes-base-wordpress/)

## 前置条件 <a id="prerequisites"></a>

* **Basic auth**：创建一个 [WordPress](https://wordpress.com/) 账户，或在服务器上部署 WordPress。
* **OAuth2**：创建一个能访问 [developer portal](https://developer.wordpress.com/apps/) 的 [WordPress.com](https://wordpress.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [WordPress 的 API 文档](https://developer.wordpress.com/docs/api/)。

## 使用 basic auth <a id="using-basic-auth"></a>

配置此凭据需要：

* 你的 WordPress **Username**（用户名）
* 一个 WordPress 应用 **Password**（密码）
* 你的 **WordPress URL**
* 决定是否**忽略 SSL 问题**

使用这套凭据共分三步：

1. [启用两步验证](#enable-two-step-authentication)。
2. [创建应用密码](#create-an-application-password)。
3. [设置凭据](#set-up-the-credential)。

每一步的详细说明见下文。

### 启用两步验证 <a id="enable-two-step-authentication"></a>

要生成应用密码，必须先在 WordPress 中启用两步验证（Two-Step Authentication）。如果你已经启用，可[跳到下一节](#create-an-application-password)。

1. 打开你的 WordPress [profile](https://wordpress.com/me)。
2. 在左侧菜单中选择 **Security**。
3. 选择 **Two-Step Authentication**，会打开 **Two-Step Authentication** 页面。
4. 如果两步验证尚未启用，你必须先启用它。
5. 选择用身份验证器应用还是短信验证码来启用，然后按屏幕说明操作。

详细步骤参见 WordPress 的 [Enable Two-Step Authentication](https://wordpress.com/support/security/two-step-authentication/)。

### 创建应用密码 <a id="create-an-application-password"></a>

启用两步验证后，就可以生成应用密码了：

1. 在 WordPress 的 **Security >** [**Two-Step Authentication**](https://wordpress.com/me/security/two-step) 页面，在 **Application passwords** 区域选择 **+ Add new application password**。
2. 输入 **Application name**，例如 `n8n integration`。
3. 选择 **Generate Password**。
4. 复制生成的密码，稍后在 n8n 凭据中使用。

### 设置凭据 <a id="set-up-the-credential"></a>

1. 在 n8n 凭据中填入你的 WordPress **Username**。
2. 把上面复制的应用密码作为 **Password** 填入 n8n 凭据。
3. 把你的 WordPress 站点 URL 填入 **WordPress URL**。
4. 可选：用 **Ignore SSL Issues** 选择 n8n 凭据在 SSL 证书校验失败时是否仍继续连接（开启）或遵循 SSL 证书校验（关闭）。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**仅限 WordPress.com**

OAuth2 身份验证只适用于 WordPress.com 托管的站点。自托管的 WordPress 请改用 basic auth。
:::

配置此凭据需要：

* **Client ID**：创建 WordPress.com 开发者应用时生成。
* **Client Secret**：创建 WordPress.com 开发者应用时生成。
* 你的 **WordPress.com Site**：你的 `.wordpress.com` 子域名或自定义域名（例如 `myblog.wordpress.com` 或 `myblog.com`）。

创建这套凭据分两步：

1. [创建开发者应用](#create-a-developer-application)。
2. [设置 OAuth2 凭据](#set-up-the-oauth2-credential)。

### 创建开发者应用 <a id="create-a-developer-application"></a>

1. 前往你的 WordPress.com [developer applications](https://developer.wordpress.com/apps/) 页面。
2. 选择 **Create New Application**。
3. 为你的应用输入 **Name**，例如 `n8n integration`。
4. 从 n8n 的 **OAuth2 (WordPress.com)** 凭据界面复制 **OAuth Redirect URL**，粘贴到 WordPress 的 **Redirect URLs** 字段。
5. 按你的应用情况填写 **Description**、**Website URL** 和其他字段。
6. 选择 **Create** 保存应用。
7. 回到你的 WordPress.com [developer applications](https://developer.wordpress.com/apps/) 页面，点击刚创建的集成。
8. 复制 **Client ID** 和 **Client Secret**。

### 设置 OAuth2 凭据 <a id="set-up-the-oauth2-credential"></a>

1. 在 n8n 的 **OAuth2 (WordPress.com)** 凭据界面中，粘贴上一步的 **Client ID** 和 **Client Secret**。
2. 在 **WordPress.com Site** 字段中填入你的 WordPress.com 站点标识，例如 `myblog.wordpress.com`。
3. 点击 **Connect to WordPress**。

更多信息参见 WordPress 的 [OAuth2 身份验证文档](https://developer.wordpress.com/docs/oauth2/)。
