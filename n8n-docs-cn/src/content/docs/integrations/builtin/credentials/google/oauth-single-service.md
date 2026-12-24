---
title: "Google OAuth2 单服务"
---


Google 单服务 OAuth2 凭据的文档。在 n8n 中使用这些凭据完成 Google 的身份验证。

本文档介绍为单个服务创建 Google 凭据的步骤。这些步骤也有[视频](#video)版本。

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Google Cloud](https://cloud.google.com/) 账户。

## Managed OAuth2 <a id="managed-oauth2"></a>

n8n Cloud 用户可以在以下节点上使用 **Managed OAuth2**：

* [Google Calendar](/integrations/builtin/app-nodes/n8n-nodes-base-googlecalendar/)
* [Google Calendar Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-googlecalendartrigger/)
* [Google Chat](/integrations/builtin/app-nodes/n8n-nodes-base-googlechat/)
* [Google Contacts](/integrations/builtin/app-nodes/n8n-nodes-base-googlecontacts/)
* [Google Docs](/integrations/builtin/app-nodes/n8n-nodes-base-googledocs/)
* [Google Drive](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/)
* [Google Drive Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-googledrivetrigger/)
* [Google Mail](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/)
* [Google Mail Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-gmailtrigger/)
* [Google Sheets](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/)
* [Google Sheets Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-googlesheetstrigger/)
* [Google Slides](/integrations/builtin/app-nodes/n8n-nodes-base-googleslides/)
* [Google Tasks](/integrations/builtin/app-nodes/n8n-nodes-base-googletasks/)
* [YouTube](/integrations/builtin/app-nodes/n8n-nodes-base-youtube/)

要使用 **Managed OAuth2**，在凭据界面点击 **Sign in with Google**。你无需在 Google Cloud Console 或其他地方做任何设置。

![n8n 凭据界面，带 Sign in with Google 按钮和切换到 Custom OAuth2 的下拉框](/img/dXRoLnBuZw-managed-oauth.png)

如果你更想用 Custom OAuth2，用下拉框切换身份验证类型即可。

## Custom OAuth2 <a id="custom-oauth2"></a>

自托管的 n8n 用户无法使用 Managed OAuth2，[上方](#managed-oauth2)未列出的 Google 节点也一样。这时你必须创建自定义的 OAuth2 单服务凭据。也就是说，要在 Google Cloud Console 中创建一个应用，并用 Client ID 和 Client Secret 把它连接到 n8n。

本文档其余部分涵盖完整流程。

## 设置 Custom OAuth2 <a id="set-up-custom-oauth2"></a>

把你的 n8n 凭据连接到 Google 服务共需五个步骤：

1. [创建一个 Google Cloud Console 项目](#create-a-google-cloud-console-project)。
2. [启用 API](#enable-apis)。
3. [配置你的 OAuth 同意屏幕](#configure-your-oauth-consent-screen)。
4. [创建你的 Google OAuth 客户端凭据](#create-your-google-oauth-client-credentials)。
5. [完成你的 n8n 凭据](#finish-your-n8n-credential)。

### 创建一个 Google Cloud Console 项目 <a id="create-a-google-cloud-console-project"></a>

首先，创建一个 Google Cloud Console 项目。如果你已有项目，直接跳到[下一节](#enable-apis)：

1. 用你的 Google 凭据登录 [Google Cloud Console](https://console.cloud.google.com)。
2. 在顶部菜单中，选择顶部导航的项目下拉框并选择 **New project**，或直接前往 [New Project](https://console.cloud.google.com/projectcreate) 页面。
3. 为你的项目输入一个 **Project name**，并选择位置（**Organization** 和/或 **Parent resource**）。
4. 选择 **Create**。
5. 查看顶部导航，确认项目下拉框中已选中你的项目。如果没有，选择你刚创建的项目。

   <figure><img src="/img/G93bi5wbmc-google-cloud-project-dropdown.png" alt=""><figcaption><p>查看 Google Cloud 顶部导航中的项目下拉框</p></figcaption></figure>

### 启用 API <a id="enable-apis"></a>

项目创建好后，启用你需要访问的 API：

1. 进入 [Google Cloud Console - Library](https://console.cloud.google.com/apis/library)。确保你处于正确的项目中。

   <figure><img src="/img/G93bi5wbmc-google-cloud-project-dropdown.png" alt=""><figcaption><p>查看 Google Cloud 顶部导航中的项目下拉框</p></figcaption></figure>
2. 前往 **APIs & Services > Library**。
3. 搜索并选择你想启用的 API。例如，对于 Gmail 节点，搜索并启用 Gmail API。
4. 某些集成需要其他 API，或需要你申请访问权限：<br>

   * Google Perspective：[Request API Access](https://developers.perspectiveapi.com/s/docs-get-started)。
   * Google Ads：获取一个 [Developer Token](https://developers.google.com/google-ads/api/docs/first-call/dev-token)。

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>需要 Google Drive API</strong></p><p>以下集成除了自己的 API 外，还需要 Google Drive API：</p><ul><li>Google Docs</li><li>Google Sheets</li><li>Google Slides</li></ul></div>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>Google Vertex AI API</strong></p><p>除了 Vertex AI API，你还需要启用 <a href="https://console.cloud.google.com/apis/api/cloudresourcemanager.googleapis.com/">Cloud Resource Manager API</a>。</p></div>
5. 选择 **ENABLE**。

### 配置你的 OAuth 同意屏幕 <a id="configure-your-oauth-consent-screen"></a>

如果你此前没有在 Google Cloud 项目中使用过 OAuth，需要先[配置 OAuth 同意屏幕](https://developers.google.com/workspace/guides/configure-oauth-consent)：

1. 进入 [Google Cloud Console - Library](https://console.cloud.google.com/apis/library)。确保你处于正确的项目中。

   <figure><img src="/img/G93bi5wbmc-google-cloud-project-dropdown.png" alt=""><figcaption><p>查看 Google Cloud 顶部导航中的项目下拉框</p></figcaption></figure>
2. 打开左侧导航菜单，前往 **APIs & Services > OAuth consent screen**。Google 会把你重定向到 Google Auth Platform 概览页。
3. 在 **Overview** 标签页选择 **Get started**，开始配置 OAuth 同意。
4. 输入要显示在 OAuth 界面上的 **App name** 和 **User support email**。选择 **Next** 继续。
5. 在 **Audience** 中，如果你的用户只在组织内的 Google workspace 中访问，选择 **Internal**；任何拥有 Google 账户的用户都要能访问，则选择 **External**。关于用户类型的更多信息，参见 Google 的 [User type 文档](https://support.google.com/cloud/answer/15549945?sjid=17061891731152303663-EU#user-type)。选择 **Next** 继续。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>测试模式和测试用户</strong></p><p>如果你选择 <strong>External</strong>，你的应用会默认进入测试（Testing）模式。在这种模式下，只有你手动添加为测试用户的 Google 账户才能完成 OAuth 流程。其他人会看到"access denied"屏幕。如何添加测试用户，参见 <a href="#google-hasnt-verified-this-app">Google hasn't verified this app</a>。</p></div>
6. 选择 Google 应该用来就项目变更联系你的 **Email addresses**。选择 **Next** 继续。
7. 阅读并接受 Google 的用户数据政策。选择 **Continue**，然后选择 **Create**。
8. 在左侧菜单中选择 **Branding**。
9. 在 **Authorized domains** 部分选择 **Add domain**：
   * 如果你使用 n8n 的 Cloud 服务，添加 `n8n.cloud`。
   * 如果你是[自托管](/deploy/host-n8n/)，添加你 n8n 实例的域名。
10. 在页面底部选择 **Save**。

### 创建你的 Google OAuth 客户端凭据 <a id="create-your-google-oauth-client-credentials"></a>

接下来，在 Google 中创建 OAuth 客户端凭据：

1. 进入 [Google Cloud Console](https://console.cloud.google.com/)。确保你处于正确的项目中。
2. 在 **APIs & Services** 部分选择 [**Credentials**](https://console.cloud.google.com/apis/credentials)。
3. 选择 **+ Create credentials** > **OAuth client ID**。
4. 在 **Application type** 下拉框中选择 **Web application**。
5. Google 会自动生成一个 **Name**。把它改成你在控制台里能认出来的名字。
6. 从你的 n8n 凭据中复制 **OAuth Redirect URL**，粘贴到 Google Console 的 **Authorized redirect URIs** 中。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>自托管场景下的 OAuth 重定向 URL</strong></p><p>如果你在本地机器上运行 n8n，使用 Google OAuth 不需要公网域名、SSL 证书或端口转发。出于开发目的，Google 允许把 localhost 作为有效的重定向 URI。你的 n8n OAuth 重定向 URL 大致形如：<code>http://localhost:5678/rest/oauth2-credential/callback</code> 关于可接受的重定向 URI 的更多细节，参见 <a href="https://support.google.com/cloud/answer/15549257?hl=en#zippy=%2Cweb-applications">Google 的重定向 URI 文档</a>。</p></div>
7. 选择 **Create**。

### 完成你的 n8n 凭据 <a id="finish-your-n8n-credential"></a>

Google 项目和凭据全部配置完成后，完成 n8n 凭据的设置：

1. 从 Google 的 **OAuth client created** 弹窗中复制 **Client ID**，填入你的 n8n 凭据。
2. 从同一个 Google 弹窗中复制 **Client Secret**，填入你的 n8n 凭据。
3. 在 n8n 中选择 **Sign in with Google**，完成你的 Google 身份验证。
4. **Save** 保存你的新凭据。

## 视频 <a id="video"></a>

[▶ 嵌入视频 / 内容](https://www.youtube.com/embed/FBGtpWMTppw)

## 故障排查 <a id="troubleshooting"></a>

### Google hasn't verified this app <a id="google-hasnt-verified-this-app"></a>

使用 OAuth 身份验证方式时，你可能会看到 **Google hasn't verified this app** 警告。避免它的方法：

* 如果你的应用 **User Type** 是 **Internal**，用你想要认证的同一个账户来创建 OAuth 凭据。
* 如果你的应用 **User Type** 是 **External**，你可以把自己的邮箱加入该应用的测试者名单：前往 [**Audience**](https://console.cloud.google.com/auth/audience) 页面，把你登录所用的邮箱加入 **Test users** 列表。

如果你需要使用由另一个账户（开发者或其他第三方）生成的凭据，请按照 [Google Cloud 文档 | Authorization errors: Google hasn't verified this app](https://developers.google.com/nest/device-access/reference/errors/authorization#google_hasnt_verified_this_app) 中的说明操作。

### Google Cloud 应用失去授权 <a id="google-cloud-app-becoming-unauthorized"></a>

对于 **Publishing status** 为 **Testing** 且 **User type** 为 **External** 的 Google Cloud 应用，同意授权和 token 会在七天后过期。更多信息参见 [Google Cloud Platform Console Help | Setting up your OAuth consent screen](https://support.google.com/cloud/answer/10311615?hl=en#zippy=%2Ctesting)。要解决这个问题，在 n8n 凭据弹窗中重新连接该应用。

### redirect\_uri\_mismatch <a id="redirecturimismatch"></a>

这个错误说明 n8n 发送的重定向 URI 与你 Google Cloud Console OAuth 客户端中注册的任何 URI 都不匹配。

**修复方法**：从你的 n8n 凭据面板复制 **OAuth Redirect URL**，原样——包括协议（`http` 或 `https`）和端口号——粘贴到你的 Google OAuth 客户端的 **Authorized redirect URIs** 字段中。

### Access denied / "app not verified" <a id="access-denied-app-not-verified"></a>

这通常发生在你的应用仍处于测试（Testing）模式，而你没有把要认证的 Google 账户添加为测试用户时。

**修复方法**：前往 **APIs & Services** > **OAuth consent screen** > **Test users**，添加你要使用的账户。

### invalid\_client <a id="invalidclient"></a>

这个错误通常说明你 n8n 凭据中的 Client ID 或 Client Secret 与 Google Cloud Console 中的不一致。

**修复方法**：回到你在 Google Cloud Console 中的 OAuth 客户端，重新复制这两个值，再重新填入 n8n。复制时注意别带上多余的空格。

