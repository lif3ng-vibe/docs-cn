---
title: "Pipedrive 凭据"
---


Pipedrive 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Pipedrive 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Pipedrive](/integrations/builtin/app-nodes/n8n-nodes-base-pipedrive/)
* [Pipedrive Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-pipedrivetrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Pipedrive 的开发者文档](https://pipedrive.readme.io/docs/getting-started)。

## 使用 API token <a id="using-api-token"></a>

配置此凭据需要一个 [Pipedrive](https://pipedrive.com/) 账户，以及：

* 一个 **API Token**

获取你的 API token：

1. 打开你的 [**API Personal Preferences**](https://app.pipedrive.com/settings/api)。
2. 复制 **Your personal API token**，填入你的 n8n 凭据。

如果你有多个公司，需要先选择正确的公司：

1. 选择你的账户名，并确认你正在查看的是正确的公司。
2. 然后选择 **Company Settings**。
3. 选择 **Personal Preferences**。
4. 选择 **API** 标签页。
5. 复制 **Your personal API token**，填入你的 n8n 凭据。

更多信息参见 [How to find the API token](https://pipedrive.readme.io/docs/how-to-find-the-api-token)。

## 使用 OAuth2 <a id="using-oauth2"></a>

要在没有自己的应用的情况下连接，选择 **Automatic (recommended)**，再选择 **Connect my account**。**Automatic (recommended)** 选项自 n8n 2.49.0 和 n8n 3.2.2 起可用。新建凭据默认使用该选项；已有凭据会保持 **Custom OAuth2**，直到你手动切换。由于 Pipedrive 不支持 Client ID Metadata Documents，n8n 会通过 Dynamic Client Registration 向 Pipedrive 注册自己。它会请求 Pipedrive 提供的所有 scopes，包括 `admin`——[Pipedrive Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-pipedrivetrigger/) 节点的 webhook 需要这个 scope。参见 [Automatic OAuth client registration](/administer/manage-credentials/automatic-oauth-client-registration/)。

如果要使用自己的应用，选择 **Custom OAuth2**。你需要一个 [Pipedrive developer sandbox 账户](https://developers.pipedrive.com/)，以及：

* 一个 **Client ID**
* 一个 **Client Secret**

要获得两者，你需要注册一个新应用：

1. 在右上角选择你的个人资料名称。
2. 找到你的 sandbox 账户的公司名称，并选择 **Developer Hub**。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>没有 Developer Hub</strong></p><p>如果你的账户下拉菜单中没有 <strong>Developer Hub</strong>，请注册一个 <a href="https://developers.pipedrive.com/">developer sandbox 账户</a>。</p></div>
3. 选择 **Create an app**。
4. 选择 **Create public app**。此时会打开应用的 **Basic info** 标签页。
5. 为你的应用输入一个 **App name**，例如 `n8n integration`。
6. 复制 n8n 的 **OAuth Redirect URL**，添加为应用的 **Callback URL**。
7. 选择 **Save**。此时会打开应用的 **OAuth & access scopes** 标签页。
8. 为你的应用开启合适的 **Scopes**。更多指引参见下方的 [Pipedrive 节点的 scopes](#pipedrive-node-scopes)和 [Pipedrive Trigger 节点的 scopes](#pipedrive-trigger-node-scopes)。
9. 复制 **Client ID**，填入你的 n8n 凭据。
10. 复制 **Client Secret**，填入你的 n8n 凭据。

更多信息参见 [Registering a public app](https://pipedrive.readme.io/docs/marketplace-registering-the-app)。

### Pipedrive 节点的 scopes <a id="pipedrive-node-scopes"></a>

你要为应用添加的 scopes，取决于你想在 n8n 中把它用于哪些节点，以及你想通过这些节点完成哪些操作。

[Pipedrive](/integrations/builtin/app-nodes/n8n-nodes-base-pipedrive/) 节点可能需要的 scopes：

| **对象**      | **节点操作**                                                                  | **UI scope**                                                                                 | **实际 scope**                                                         |
| ------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Activity      | <p>Get data of an activity<br>Get data of all activities</p>                  | <p><strong>Activities: Read only</strong> or<br><strong>Activities: Full Access</strong></p> | <p><code>activities:read</code> or<br><code>activities:full</code></p> |
| Activity      | <p>Create<br>Delete<br>Update</p>                                             | **Activities: Full Access**                                                                  | `activities:full`                                                      |
| Deal          | <p>Get data of a deal<br>Get data of all deals<br>Search a deal</p>           | <p><strong>Deals: Read only</strong> or<br><strong>Deals: Full Access</strong></p>           | <p><code>deals:read</code> or<br><code>deals:full</code></p>           |
| Deal          | <p>Create<br>Delete<br>Duplicate<br>Update</p>                                | **Deals: Full Access**                                                                       | `deals:full`                                                           |
| Deal Activity | Get all activities of a deal                                                  | <p><strong>Activities: Read only</strong> or<br><strong>Activities: Full Access</strong></p> | <p><code>activities:read</code> or<br><code>activities:full</code></p> |
| Deal Product  | Get all products in a deal                                                    | <p><strong>Products: Read Only</strong> or<br><strong>Products: Full Access</strong></p>     | <p><code>products:read</code> or<br><code>products:full</code></p>     |
| File          | <p>Download<br>Get data of a file</p>                                         | 参见下方注释                                                                                  | 参见下方注释                                                            |
| File          | <p>Create<br>Delete</p>                                                       | 参见下方注释                                                                                  | 参见下方注释                                                            |
| Lead          | <p>Get data of a lead<br>Get data of all leads</p>                            | <p><strong>Leads: Read only</strong> or<br><strong>Leads: Full access</strong></p>           | <p><code>leads:read</code> or<br><code>leads:full</code></p>           |
| Lead          | <p>Create<br>Delete<br>Update</p>                                             | **Leads: Full access**                                                                       | `leads:full`                                                           |
| Note          | <p>Get data of a note<br>Get data of all notes</p>                            | 参见下方注释                                                                                  | 参见下方注释                                                            |
| Note          | <p>Create<br>Delete<br>Update</p>                                             | 参见下方注释                                                                                  | 参见下方注释                                                            |
| Organization  | <p>Get data of an organization<br>Get data of all organizations<br>Search</p> | <p><strong>Contacts: Read Only</strong> or<br><strong>Contacts: Full Access</strong></p>     | <p><code>contacts:read</code> or<br><code>contacts:full</code></p>     |
| Organization  | <p>Create<br>Delete<br>Update</p>                                             | **Contacts: Full Access**                                                                    | `contacts:full`                                                        |
| Person        | <p>Get data of a person<br>Get data of all persons<br>Search</p>              | <p><strong>Contacts: Read Only</strong> or<br><strong>Contacts: Full Access</strong></p>     | <p><code>contacts:read</code> or<br><code>contacts:full</code></p>     |
| Person        | <p>Create<br>Delete<br>Update</p>                                             | **Contacts: Full Access**                                                                    | `contacts:full`                                                        |
| Product       | Get data of all products                                                      | **Products: Read Only**                                                                      | `products:read`                                                        |

:::note
**Files 和 Notes**

Files 和 Notes 的 scopes 取决于它们关联的对象：

* Files 关联 Deals、Activities 或 Contacts。
* Notes 关联 Deals 或 Contacts。

请参考这些对象对应的 scopes。
:::

Pipedrive 节点还支持 Custom API calls。请为你要发起的 custom API call 添加相应的 scopes。

更多信息参见 [Scopes and permissions explanations](https://pipedrive.readme.io/docs/marketplace-scopes-and-permissions-explanations)。

### Pipedrive Trigger 节点的 scopes <a id="pipedrive-trigger-node-scopes"></a>

[Pipedrive Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-pipedrivetrigger/) 节点需要 **Webhooks: Full access**（`webhooks:full`）scope。
