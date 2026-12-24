---
title: "Discord 凭据"
---


Discord 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Discord 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Discord](/integrations/builtin/app-nodes/n8n-nodes-base-discord/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Discord](https://www.discord.com/) 账户。
* 对于 Bot 和 OAuth2 凭据：
  * [设置你的本地开发环境](https://docs.discord.com/developers/quick-start/getting-started#step-0-project-setup)。
  * [创建一个应用和一个 bot 用户](https://docs.discord.com/developers/quick-start/getting-started#step-1-creating-an-app)。
* 对于 webhook 凭据，[创建一个 webhook](https://support.discord.com/hc/en-us/articles/228383668-Intro-to-Webhooks)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Bot
* OAuth2
* Webhook

不确定该用哪种方式？更多指引参见[选择身份验证方式](#choose-an-authentication-method)。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Discord 的 Developer 文档](https://discord.com/developers/docs/intro)。

## 使用 bot <a id="using-bot"></a>

如果你想用 bot token（而非 OAuth2）把 bot 添加到你的 Discord server，请使用这种方式。

要配置此凭据，你需要：

* 一个 **Bot Token**：创建带 bot 的应用后即会生成。

创建带 bot 的应用并生成 **Bot Token** 的步骤：

1. 如果还没有应用，先在 [developer portal](https://discord.com/developers/applications?new_application=true) 中创建一个应用。
2. 为你的应用输入一个 **Name**。
3. 选择 **Create**。
4. 在左侧菜单中选择 **Bot**。
5. 在 **Token** 下选择 **Reset Token**，生成一个新的 bot token。
6. 复制该 token，填入你的 n8n 凭据。
7. 在 **Bot > Privileged Gateway Intents** 中，添加你希望 bot 拥有的特权 intent。关于特权 intent 的更多信息参见 [Configuring your bot](https://docs.discord.com/developers/quick-start/getting-started#configuring-your-bot)。
   * n8n 建议启用 **SERVER MEMBERS INTENT: Required for your bot to receive events listed under GUILD\_MEMBERS**。
8. 在 **Installation > Installation Contexts** 中，选择你希望 bot 使用的安装上下文：
   * 服务器安装的应用选择 **Guild Install**。（大多数 n8n 用户适用。）
   * 用户安装的应用选择 **User Install**。（对 n8n 用户较少见，但测试时可能有用。）
   * 关于这些安装上下文的更多信息，参见 Discord 的 [Choosing installation contexts](https://docs.discord.com/developers/quick-start/getting-started#choosing-installation-contexts) 文档。
9. 在 **Installation > Install Link** 中，如果尚未选择，选择 **Discord Provided Link**。
10. 仍在 **Installation** 页面中，在 **Default Install Settings** 部分选择 `applications.commands` 和 `bot` scope。关于这些及其他 scope 的更多信息，参见 Discord 的 [Scopes](https://discord.com/developers/docs/topics/oauth2#shared-resources-oauth2-scopes) 文档。
11. 在 **Bot > Bot Permissions** 页面添加权限。更多信息参见 Discord 的 [Permissions](https://discord.com/developers/docs/topics/permissions) 文档。对于 [Discord](/integrations/builtin/app-nodes/n8n-nodes-base-discord/) 节点，n8n 建议选择以下权限：
    * Manage Roles
    * Manage Channels
    * Read Messages/View Channels
    * Send Messages
    * Create Public Threads
    * Create Private Threads
    * Send Messages in Threads
    * Send TTS Messages
    * Manage Messages
    * Manage Threads
    * Embed Links
    * Attach Files
    * Read Message History
    * Add Reactions
12. 把应用添加到你的 server 或测试 server：
    1. 前往 **Installation > Install Link**，复制其中列出的链接。
    2. 把链接粘贴到浏览器中并按 Enter。
    3. 在安装提示中选择 **Add to server**。
    4. 应用添加到你的 server 后，你会在成员列表中看到它。

以上步骤涵盖了设置 n8n 凭据所需的基础功能。创建应用的更多信息（包括以下内容）参见 [Discord Creating an App](https://docs.discord.com/developers/quick-start/getting-started#step-1-creating-an-app) 指南：

* [Fetching your credentials](https://docs.discord.com/developers/quick-start/getting-started#fetching-your-credentials)：把应用的凭据配置到本地开发环境中。
* [Handling interactivity](https://docs.discord.com/developers/quick-start/getting-started#step-3-handling-interactivity)：为交互式 `/slash` 命令设置公共端点的相关信息。

## 使用 OAuth2 <a id="using-oauth2"></a>

如果你想通过 OAuth2 流程把 bot 添加到 Discord server，从而简化应用安装者的操作，请使用这种方式。

要配置此凭据，你需要：

* 一个 **Client ID**
* 一个 **Client Secret**
* 选择将 **Authentication** 放在 **Header** 还是 **Body** 中发送
* 一个 **Bot Token**

创建带 bot 的应用并生成 token 的详情，与上方[使用 bot](#using-bot) 中的步骤相同。

然后：

1. 复制你生成的 **Bot Token**，填入 n8n 凭据。
2. 打开 Discord 应用的 **OAuth2** 页面，获取你的 **Client ID** 并生成 **Client Secret**。把它们填入你的 n8n 凭据。
3. 从 n8n 中复制 **OAuth Redirect URL**，填入 Discord 应用的 **OAuth2 > Redirects** 中。请务必保存这些更改。

## 使用 webhook <a id="using-webhook"></a>

要配置此凭据，你需要：

* 一个 **Webhook URL**：创建 webhook 后即会生成。

要获取 Webhook URL，需要先创建一个 webhook 并复制生成的 URL：

1. 打开你的 Discord **Server Settings**，进入 **Integrations** 标签页。
2. 选择 **Create Webhook** 创建一个新 webhook。
3. 为 webhook 起一个有意义的 **Name**。
4. 选择 **Name** 旁边的 **avatar**，编辑或上传新头像。
5. 在 **CHANNEL** 下拉框中选择 webhook 应发布到的频道。
6. 选择 **Copy Webhook URL** 复制 Webhook URL。把这个 URL 填入你的 n8n 凭据。

更多信息参见 [Discord Making a Webhook 文档](https://support.discord.com/hc/en-us/articles/228383668-Intro-to-Webhooks)。

## 选择身份验证方式 <a id="choose-an-authentication-method"></a>

最简单的安装方式是 **webhook**。你创建 webhook 并把它添加到 Discord server 的单个频道上。Webhook 可以向频道发消息，不需要 bot 用户，也不需要身份验证。但它无法监听或响应用户的请求和命令。如果你只需要一种直接向频道发消息、无需交互或反馈的方式，就用 webhook。

**bot** 是在 webhook 基础上更进一步的交互形态。你把 bot 添加到 Discord server（在 Discord API 文档中称为 `guild`）或用户账户上。添加到 server 的 bot 可以与所有频道上的用户交互，能够管理频道、发送和获取消息、获取所有用户的列表以及更改他们的角色。如果你要构建交互式、复杂或多步骤的工作流，就用 bot。

**OAuth2** 本质上是一种 **bot**，只是用 OAuth2 流程代替了单纯的 bot token。与 bot 一样，你把它添加到 Discord server 或用户账户上。这类凭据具备 bot 的全部功能，还能简化 bot 在你 server 上的安装过程。

