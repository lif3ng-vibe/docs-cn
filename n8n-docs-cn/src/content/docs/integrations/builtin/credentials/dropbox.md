---
title: "Dropbox 凭据"
---


Dropbox 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Dropbox 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Dropbox](/integrations/builtin/app-nodes/n8n-nodes-base-dropbox/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token：Dropbox 建议用这种方式通过你的用户账户做测试，或授权少量用户访问。
* OAuth2：Dropbox 建议在生产环境中使用这种方式，或测试用户超过 50 人时使用。

:::note
**App 复用**

你可以把应用从 API access token 迁移到 OAuth2：在 n8n 中使用同一个应用创建一个新的 OAuth2 凭据即可。
:::

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Dropbox 的 Developer 文档](https://www.dropbox.com/developers/documentation)。

## 使用 access token <a id="using-access-token"></a>

要配置此凭据，你需要一个 [Dropbox](https://www.dropbox.com/developers) 开发者账户，以及：

* 一个 **Access Token**：创建 Dropbox 应用后即会生成。
* 一个 **App Access Type**

设置该凭据需要先创建一个 Dropbox 应用：

1. 在 Dropbox 开发者门户中打开 [App Console](https://www.dropbox.com/developers/apps)。
2. 选择 **Create app**。
3. 在 **Choose an API** 中选择 **Scoped access**。
4. 在 **Choose the type of access you need** 中，选择最符合你对 [Dropbox](/integrations/builtin/app-nodes/n8n-nodes-base-dropbox/) 节点使用需求的选项：
   * **App Folder** 授予对专门为你的应用创建的单个文件夹的访问权限。
   * **Full Dropbox** 授予对你用户的 Dropbox 中所有文件和文件夹的访问权限。
   * 更多信息参见 [DBX Platform developer guide](https://www.dropbox.com/developers/reference/developer-guide)。
5. 在 **Name your app** 中为应用输入一个名称，例如 `n8n integration`。
6. 勾选同意 **Dropbox API Terms and Conditions** 的复选框。
7. 选择 **Create app**。应用会打开 **Settings** 页面。
8. 在 **OAuth 2** 部分的 **Generated access token** 处，选择 **Generate**。
9. 复制该 access token，作为 **Access Token** 填入你的 n8n 凭据。
10. 在 n8n 中选择与你为应用所选择的相同的 **App Access Type**。

更多信息参见 [Dropbox App Console Settings 文档](https://www.dropbox.com/developers/reference/getting-started)。

:::caution
**用户数限制**

在 **Settings** 标签页中，即使使用 access token 方式，你也可以把其他用户添加到你的应用中。一旦你的应用关联了 50 个 Dropbox 用户，你有两周时间申请并获得生产状态（production status）审批，否则 Dropbox 将冻结你的应用，禁止其继续关联更多用户。
:::

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户注意事项**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

Cloud 用户需要选择 **App Access Type**：

* **App Folder** 授予对专门为你的应用创建的单个文件夹的访问权限。
* **Full Dropbox** 授予对你用户的 Dropbox 中所有文件和文件夹的访问权限。
* 更多信息参见 [DBX Platform developer guide](https://www.dropbox.com/developers/reference/developer-guide)。

如果你是[自托管](/deploy/host-n8n/) n8n，则需要手动配置 OAuth2：

1. 在 Dropbox 开发者门户中打开 [App Console](https://www.dropbox.com/developers/apps)。
2. 选择 **Create app**。
3. 在 **Choose an API** 中选择 **Scoped access**。
4. 在 **Choose the type of access you need** 中，选择最符合你对 [Dropbox](/integrations/builtin/app-nodes/n8n-nodes-base-dropbox/) 节点使用需求的选项：
   * **App Folder** 授予对专门为你的应用创建的单个文件夹的访问权限。
   * **Full Dropbox** 授予对你用户的 Dropbox 中所有文件和文件夹的访问权限。
   * 更多信息参见 [DBX Platform developer guide](https://www.dropbox.com/developers/reference/developer-guide)。
5. 在 **Name your app** 中为应用输入一个名称，例如 `n8n integration`。
6. 勾选同意 **Dropbox API Terms and Conditions** 的复选框。
7. 选择 **Create app**。应用会打开 **Settings** 页面。
8. 复制 **App key**，作为 **Client ID** 填入你的 n8n 凭据。
9. 复制 **Secret**，作为 **Client Secret** 填入你的 n8n 凭据。
10. 在 n8n 中复制 **OAuth Redirect URL**，填入 Dropbox 的 **Redirect URIs** 中。
11. 在 n8n 中选择与你为应用所选择的相同的 **App Access Type**。

更多信息参见 [Dropbox Implementing OAuth 文档](https://developers.dropbox.com/oauth-guide#implementing-oauth)中的说明。

对于内部工具和有限的使用场景，你可以把应用保持为私有。但如果你希望应用被 50 人以上使用，或想对外分发，就需要完成 Dropbox 的生产状态审批流程。更多信息参见 [DBX Platform developer guide](https://www.dropbox.com/developers/reference/developer-guide) 中的 **Production Approval**。

:::caution
**用户数限制**

在 **Settings** 标签页中，你可以把其他用户添加到你的应用中。一旦你的应用关联了 50 个 Dropbox 用户，你有两周时间申请并获得生产状态审批，否则 Dropbox 将冻结你的应用，禁止其继续关联更多用户。
:::

