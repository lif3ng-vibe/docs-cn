---
title: "Nextcloud 凭据"
---


Nextcloud 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Nextcloud 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Nextcloud](/integrations/builtin/app-nodes/n8n-nodes-base-nextcloud/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Nextcloud 的 API 文档](https://nextcloud-server.netlify.app/)。

更多关于安装和配置 Nextcloud 的信息，参见 [Nextcloud 的用户手册](https://docs.nextcloud.com/server/stable/user_manual/en/contents.html)。

## 使用 Basic auth <a id="using-basic-auth"></a>

要配置此凭据，你需要一个 [Nextcloud](https://nextcloud.com/) 账户，以及：

* 你的 **WebDAV URL**
* 你的 **User** 名称
* 你的 **Password** 或应用密码

设置步骤：

1. 构造你的 **WebDAV URL**：如果 Nextcloud 位于域名的根目录，输入你访问 Nextcloud 用的 URL，并加上 `/remote.php/webdav/`。例如，如果你通过 `https://cloud.n8n.com` 访问 Nextcloud，你的 WebDAV URL 就是 `https://cloud.n8n.com/remote.php/webdav`。
   * 如果 Nextcloud 安装在子目录中，输入你访问 Nextcloud 用的 URL，并加上 `/<subdirectory>/remote.php/webdav/`，把 `<subdirectory>` 替换为 Nextcloud 所在的子目录名。
   * 构造 WebDAV URL 的更多信息参见 Nextcloud 的 [Third-party WebDAV clients](https://docs.nextcloud.com/server/stable/user_manual/en/files/access_webdav.html#third-party-webdav-clients) 文档。
2. 输入你的 **User** 名称。
3. **Password** 方面，Nextcloud 建议使用应用密码而不是你的用户密码。创建应用密码：
   1. 在 Nextcloud Web 界面中，点击右上角的头像并选择 **Personal settings**。
   2. 在左侧菜单中选择 **Security**。
   3. 滚动到底部的 **App Password** 部分，创建一个新的应用密码。
   4. 复制该应用密码，填入 n8n 作为你的 **Password**。

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要一个 [Nextcloud](https://nextcloud.com/) 账户，以及：

* 一个 **Authorization URL** 和一个 **Access Token URL**：取决于你访问 Nextcloud 用的 URL。
* 一个 **Client ID**：在 **Administrator Security Settings** 中添加 OAuth2 客户端应用后生成。
* 一个 **Client Secret**：在 **Administrator Security Settings** 中添加 OAuth2 客户端应用后生成。
* 一个 **WebDAV URL**：取决于你访问 Nextcloud 用的 URL。

设置步骤：

1. 在 Nextcloud 中，打开你的 **Administrator Security Settings**。
2. 在 **OAuth 2.0 clients** 下找到 **Add client** 部分。
3. 为客户端输入一个 **Name**，例如 `n8n integration`。
4. 复制 n8n 的 **OAuth Callback URL**，填入 **Redirection URI**。
5. 然后在 Nextcloud 中选择 **Add**。
6. 在 n8n 中，更新 **Authorization URL**，把 `https://nextcloud.example.com` 替换为你访问 Nextcloud 用的 URL。例如，如果你通过 `https://cloud.n8n.com` 访问 Nextcloud，Authorization URL 就是 `https://cloud.n8n.com/apps/oauth2/authorize`。
7. 在 n8n 中，更新 **Access Token URL**，把 `https://nextcloud.example.com` 替换为你访问 Nextcloud 用的 URL。例如，如果你通过 `https://cloud.n8n.com` 访问 Nextcloud，Access Token URL 就是 `https://cloud.n8n.com/apps/oauth2/api/v1/token`。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>Pretty URL 配置</strong></p><p><strong>Authorization URL</strong> 和 <strong>Access Token URL</strong> 假定你已把 Nextcloud 配置为使用 <a href="https://docs.nextcloud.com/server/latest/admin_manual/installation/source_installation.html#pretty-urls">Pretty URLs</a>。如果还没有，你必须在 Nextcloud URL 和 <code>/apps/oauth2</code> 部分之间加上 <code>/index.php/</code>，例如：<code>https://cloud.n8n.com/index.php/apps/oauth2/api/v1/token</code>。</p></div>
8. 复制 Nextcloud 为你的 OAuth2 客户端生成的 **Client Identifier**，填入 n8n 作为 **Client ID**。
9. 复制 Nextcloud 的 **Secret**，填入 n8n 作为 **Client Secret**。
10. 在 n8n 中构造你的 **WebDAV URL**：如果 Nextcloud 位于域名的根目录，输入你访问 Nextcloud 用的 URL，并加上 `/remote.php/webdav/`。例如，如果你通过 `https://cloud.n8n.com` 访问 Nextcloud，你的 WebDAV URL 就是 `https://cloud.n8n.com/remote.php/webdav`。
    * 如果 Nextcloud 安装在子目录中，输入你访问 Nextcloud 用的 URL，并加上 `/<subdirectory>/remote.php/webdav/`，把 `<subdirectory>` 替换为 Nextcloud 所在的子目录名。
    * 构造 WebDAV URL 的更多信息参见 Nextcloud 的 [Third-party WebDAV clients](https://docs.nextcloud.com/server/stable/user_manual/en/files/access_webdav.html#third-party-webdav-clients) 文档。

更详细的操作说明参见 Nextcloud 的 [OAuth2 Configuration 文档](https://docs.nextcloud.com/server/latest/admin_manual/configuration_server/oauth2.html)。
