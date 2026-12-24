---
title: "Google Service Account"
---


Google service account 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Google 的身份验证。

使用 service account 比 OAuth2 更复杂。开始之前：

* 检查你的节点是否与 Service Account [兼容](/integrations/builtin/credentials/google/#compatible-nodes)。
* 确认你确实需要使用 Service Account。对大多数用例来说，[OAuth2](/integrations/builtin/credentials/google/oauth-single-service/) 是更好的选择。
* 阅读 Google 关于 [Creating and managing service accounts](https://cloud.google.com/iam/docs/creating-managing-service-accounts) 的文档。

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Google Cloud](https://cloud.google.com/) 账户。

## 设置 Service Account <a id="set-up-service-account"></a>

把你的 n8n 凭据连接到 Google Service Account 共有四个步骤：

1. [创建一个 Google Cloud Console 项目](#create-a-google-cloud-console-project)。
2. [启用 API](#enable-apis)。
3. [设置 Google Cloud Service Account](#set-up-google-cloud-service-account)。
4. [完成你的 n8n 凭据](#finish-your-n8n-credential)。

### 创建一个 Google Cloud Console 项目 <a id="create-a-google-cloud-console-project"></a>

首先，创建一个 Google Cloud Console 项目。如果你已有项目，直接跳到下一节：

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

### 设置 Google Cloud Service Account <a id="set-up-google-cloud-service-account"></a>

1. 进入 [Google Cloud Console - Library](https://console.cloud.google.com/apis/library)。确保你处于正确的项目中。

   <figure><img src="/img/G93bi5wbmc-google-cloud-project-dropdown.png" alt=""><figcaption><p>查看 Google Cloud 顶部导航中的项目下拉框</p></figcaption></figure>
2. 打开左侧导航菜单，前往 **APIs & Services > Credentials**。Google 会带你进入 **Credentials** 页面。
3. 选择 **+ Create credentials > Service account**。
4. 在 **Service account name** 中输入名称，在 **Service account ID** 中输入 ID。更多信息参见 [Creating a service account](https://cloud.google.com/iam/docs/creating-managing-service-accounts?hl=en#creating)。
5. 选择 **Create and continue**。
6. 根据你的用例，你可能需要用相应部分来 **Select a role** 和 **Grant users access to this service account**。
7. 选择 **Done**。
8. 在 **Service Accounts** 部分选择你刚创建的 service account，打开 **Keys** 标签页。
9. 选择 **Add key > Create new key**。
10. 在弹出的对话框中选择 **JSON**，然后选择 **CREATE**。Google 会把文件保存到你的电脑上。

### 完成你的 n8n 凭据 <a id="finish-your-n8n-credential"></a>

Google 项目和凭据全部配置完成后，完成 n8n 凭据的设置：

1. 打开下载的 JSON 文件。
2. 复制 `client_email`，作为 **Service Account Email** 填入你的 n8n 凭据。
3. 复制 `private_key`。不要包含两侧的 `"` 引号。把它作为 **Private Key** 填入你的 n8n 凭据。<br>

   <div data-gb-custom-block data-tag="hint" data-style="warning" class="hint hint-warning"><p><strong>旧版本的 n8n</strong></p><p>如果你运行的 n8n 版本低于 0.156.0，请把 JSON 文件中所有的 <code>\n</code> 替换为换行。</p></div>
4. **可选**：选择是否开启 [**Impersonate a User**](https://developers.google.com/identity/protocols/oauth2/service-account#delegatingauthority)（模拟用户）。
   1. 要使用该选项，你必须以 Google Workspace 超级管理员身份为该 service account [启用全域委派](#enable-domain-wide-delegation)。
   2. 输入你想模拟的用户的 **Email**。
5. 如果你打算把这个凭据用于 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点，请开启 **Set up for use in HTTP Request node**。
   1. 开启该设置后，你需要为节点添加 **Scope(s)**。n8n 会预填一些 scope。更多信息参见 [OAuth 2.0 Scopes for Google APIs](https://developers.google.com/identity/protocols/oauth2/scopes)。
6. **Save** 保存你的凭据。

## 视频 <a id="video"></a>

[▶ 嵌入视频 / 内容](https://www.youtube.com/embed/FzQzGODb5Gk?si=YR9vDaTet8vsj-y2)

## 故障排查 <a id="troubleshooting"></a>

### Service Account 无法访问 Google Drive 文件 <a id="service-account-cant-access-google-drive-files"></a>

:::danger
**无法访问我的云端硬盘**

Google 不再允许 2025 年 4 月 15 日之后创建的 Service Account 访问 `my drive`。Service Account 现在只能访问共享云端硬盘（shared drives）。

虽然不推荐，但如果你确实需要用 Service Account 访问 `my drive`，可以通过[启用全域委派](#enable-domain-wide-delegation)来实现。更多信息参见[社区中的这篇帖子](https://community.n8n.io/t/please-please-help-upload-file-google-drive-node-with-service-account-not-working/147750/15)。
:::

Service Account 无法访问未与其关联的用户邮箱共享的 Google Drive 文件和文件夹。

1. 进入 [Google Cloud Console](https://console.cloud.google.com)，复制你的 Service Account 邮箱。
2. 进入你的 [Google Drive](https://drive.google.com)，找到目标文件或文件夹。
3. 右键点击该文件或文件夹，选择 **Share**。
4. 把你的 Service Account 邮箱粘贴到 **Add People and groups** 中。
5. 选择 **Editor** 获得读写权限，或选择 **Viewer** 获得只读权限。

### 启用全域委派 <a id="enable-domain-wide-delegation"></a>

要用 service account 模拟用户，你必须为该 service account 启用全域委派（domain-wide delegation）。

:::caution
**不推荐**

Google 建议你[避免使用全域委派](https://cloud.google.com/iam/docs/best-practices-service-accounts#domain-wide-delegation)，因为它允许模拟任意用户（包括超级管理员），可能带来安全风险。
:::

要把全域权限委派给 service account，你必须是该 Google Workspace 域的超级管理员。然后：

1. 在你的 Google Workspace 域的 [Admin console](https://admin.google.com/) 中，选择汉堡菜单，然后选择 **Security > Access and data control > API Controls**。
2. 在 **Domain wide delegation** 面板中，选择 **Manage Domain Wide Delegation**。
3. 选择 **Add new**。
4. 在 **Client ID** 字段中输入该 service account 的 **Client ID**。获取 Client ID 的方法：
   * 打开你的 Google Cloud Console 项目，然后打开 [Service Accounts](https://console.cloud.google.com/iam-admin/serviceaccounts) 页面。
   * 复制 **OAuth 2 Client ID**，作为 **Domain Wide Delegation** 的 **Client ID** 使用。
5. 在 **OAuth scopes** 字段中输入一个以逗号分隔的 scope 列表，授予你的应用访问权限。例如，如果你的应用需要对 Google Drive API 和 Google Calendar API 的全域完全访问权限，填入：`https://www.googleapis.com/auth/drive, https://www.googleapis.com/auth/calendar`。
6. 选择 **Authorize**。

要模拟 Workspace 中的所有用户，可能需要 5 分钟到 24 小时不等的时间才能生效。

