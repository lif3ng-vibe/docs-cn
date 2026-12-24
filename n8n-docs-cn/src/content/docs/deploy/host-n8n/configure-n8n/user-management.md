---
title: "用户管理"
description: "为用户管理配置自托管的 n8n"
---


为用户管理配置自托管的 n8n

n8n 的用户管理让你可以邀请他人加入你的 n8n 实例协作。

本文介绍如何配置 n8n 实例以支持用户管理，以及开始邀请用户的步骤。

有关使用方法的更多信息，请参阅主文档[用户管理](/administer/manage-users-and-access/)指南，包括：

* [管理用户](/administer/manage-users-and-access/manage-users/add-and-remove-users/)
* [实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)
* [最佳实践](/administer/manage-users-and-access/follow-best-practices/)

LDAP 的配置信息请参阅 [LDAP](/administer/manage-users-and-access/verify-user-identity/connect-ldap/)。

SAML 的配置信息请参阅 [SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/)。

:::caution
**功能可用性**

对 basic auth 和 JWT 认证的支持已从 n8n 1.0 中移除。

`N8N_USER_MANAGEMENT_DISABLED` 环境变量也已从 n8n 1.0 中移除。在近期版本的 n8n 中，不存在任何受支持的关闭登录界面的方法，本地或开发用途也不例外。如果你需要简化本地开发的登录，可以考虑使用密码管理器、设置一个简单的本地密码，或用脚本自动化标准登录流程。
:::

## 设置 <a id="setup"></a>

在 n8n 中设置用户管理有三个阶段：

1. 配置你的 n8n 实例使用你的 SMTP 服务器。
2. 启动 n8n 并按照应用内的设置步骤操作。
3. 邀请用户。

### 第一步：SMTP <a id="step-one-smtp"></a>

n8n 建议配置 SMTP 服务器，用于用户邀请和密码重置。

:::note
**功能可用性**

从 n8n 0.210.1 起，配置 SMTP 是可选的。你可以选择手动复制并发送邀请链接来代替配置 SMTP。注意：如果跳过这一步，用户将无法重置密码。
:::

从你的 SMTP 服务商处获取以下信息：

* 服务器名称
* SMTP 用户名
* SMTP 密码
* SMTP 发件人名称

要在 n8n 中配置 SMTP，请为你的 n8n 实例设置 SMTP 环境变量。有关如何设置环境变量，请参阅[配置](/deploy/host-n8n/configure-n8n/basic-configuration/)

| 变量                                         | 类型    | 说明                                                                                                                         | 是否必需  |
| ------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------- | --------- |
| `N8N_EMAIL_MODE`                            | string  | `smtp`                                                                                                                       | 必需      |
| `N8N_SMTP_HOST`                             | string  | *你的\_SMTP\_服务器\_名称*                                                                                                   | 必需      |
| `N8N_SMTP_PORT`                             | number  | *你的\_SMTP\_服务器\_端口*，默认为 `465`。                                                                                   | 可选      |
| `N8N_SMTP_USER`                             | string  | *你的\_SMTP\_用户名*                                                                                                         | 可选      |
| `N8N_SMTP_PASS`                             | string  | *你的\_SMTP\_密码*                                                                                                           | 可选      |
| `N8N_SMTP_OAUTH_SERVICE_CLIENT`             | string  | *你的\_OAuth\_服务\_客户端*                                                                                                  | 可选      |
| `N8N_SMTP_OAUTH_PRIVATE_KEY`                | string  | *你的\_OAuth\_私钥*                                                                                                          | 可选      |
| `N8N_SMTP_SENDER`                           | string  | 发件人邮箱地址。可选包含发件人名称。带名称的示例：*n8n `<contact@n8n.com>`*                                                  | 必需      |
| `N8N_SMTP_SSL`                              | boolean | SMTP 是否使用 SSL，是（true）或否（false）。默认为 `true`。                                                                  | 可选      |
| `N8N_UM_EMAIL_TEMPLATES_INVITE`             | string  | HTML 邮件模板的完整路径。会覆盖邀请邮件的默认模板。                                                                          | 可选      |
| `N8N_UM_EMAIL_TEMPLATES_PWRESET`            | string  | HTML 邮件模板的完整路径。会覆盖密码重置邮件的默认模板。                                                                      | 可选      |
| `N8N_UM_EMAIL_TEMPLATES_WORKFLOW_SHARED`    | String  | 覆盖默认的 HTML 模板，用于通知用户工作流已被共享。提供模板的完整路径。                                                       | 可选      |
| `N8N_UM_EMAIL_TEMPLATES_CREDENTIALS_SHARED` | String  | 覆盖默认的 HTML 模板，用于通知用户凭据已被共享。提供模板的完整路径。                                                         | 可选      |
| `N8N_UM_EMAIL_TEMPLATES_PROJECT_SHARED`     | String  | 覆盖默认的 HTML 模板，用于通知用户项目已被共享。提供模板的完整路径。                                                         | 可选      |

如果你的 n8n 实例已经在运行，需要重启它才能启用新的 SMTP 设置。

:::note
**更多配置选项**

还有更多以环境变量形式提供的配置选项。完整列表请参阅[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)。其中包括禁用标签、工作流模板和个性化问卷的选项，如果你不想让用户看到这些内容，可以使用它们。
:::

:::note
**初次接触 SMTP？**

如果你不熟悉 SMTP，SendGrid 的这篇[博客文章](https://sendgrid.com/blog/what-is-an-smtp-server/)提供了简短的介绍，[Wikipedia 的 Simple Mail Transfer Protocol 条目](https://en.wikipedia.org/wiki/Simple_Mail_Transfer_Protocol)则提供了更详细的技术背景。
:::

### 第二步：应用内设置 <a id="step-two-in-app-setup"></a>

首次设置用户管理时，你需要创建一个所有者账户。

1. 打开 n8n。应用会显示注册界面。
2. 填写你的信息。密码至少 8 个字符，且至少包含一个数字和一个大写字母。
3. 点击 **Next**。n8n 会用你新建的所有者账户登录。

#### 通过环境变量预置实例所有者 <a id="pre-provision-the-instance-owner-from-environment-variables"></a>

:::note
**功能可用性**

通过环境变量预置实例所有者的功能自 n8n 2.17.0 起可用。
:::

你可以通过环境变量预置（pre-provision）实例所有者，而不必走应用内设置流程。将 `N8N_INSTANCE_OWNER_MANAGED_BY_ENV` 设为 `true` 并提供所有者信息。激活模式的工作原理参见[使用环境变量管理实例设置](/deploy/host-n8n/configure-n8n/manage-settings-using-environment-variables/)。

设置完成后要更改所有者邮箱，参见[更改自托管 n8n 的实例所有者邮箱](/deploy/host-n8n/configure-n8n/change-instance-owner-email/)。

:::caution
**`N8N_INSTANCE_OWNER_PASSWORD_HASH` 必须是 bcrypt 哈希**

该变量要求传入已预先哈希的 bcrypt 值。设置明文密码会导致无法登录。
:::

| 变量                                | 类型    | 默认值  | 说明                                                                                                                                                                                                            |
| ----------------------------------- | ------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_INSTANCE_OWNER_MANAGED_BY_ENV` | Boolean | `false` | 设为 `true` 即可通过环境变量管理实例所有者。为 `true` 时，n8n 会在每次启动时覆盖下方的实例所有者信息，锁定该用户的 UI 控件，并拒绝 API 写入。                                                                   |
| `N8N_INSTANCE_OWNER_EMAIL`          | String  | -       | 实例所有者的邮箱地址。                                                                                                                                                                                            |
| `N8N_INSTANCE_OWNER_FIRST_NAME`     | String  | -       | 实例所有者的名字。                                                                                                                                                                                                |
| `N8N_INSTANCE_OWNER_LAST_NAME`      | String  | -       | 实例所有者的姓氏。                                                                                                                                                                                                |
| `N8N_INSTANCE_OWNER_PASSWORD_HASH`  | String  | -       | 实例所有者密码的 bcrypt 哈希。设置明文密码会导致无法登录。                                                                                                                                                        |

:::caution
**所有者邮箱必须唯一**

`N8N_INSTANCE_OWNER_EMAIL` 不得已经是实例上其他用户的邮箱。此设置更新的是现有的实例所有者账户；它不会把所有权转移给另一个现有用户，也不会合并用户账户。如果你想使用一个已属于其他用户的邮箱地址，请先修改或删除该用户，让这个邮箱空闲出来。
:::

### 第三步：邀请用户 <a id="step-three-invite-users"></a>

1. 使用拥有 **Owner** 或 **Admin** 实例角色的账户，或拥有 **Members** > **Manage** 权限的自定义实例角色，登录你的 n8n 实例。在 n8n Cloud 上，如果你正位于 n8n Cloud 控制台，请在 **Overview** 页面选择 **Open instance**。
2. 在左侧菜单底部选择 **Instance settings**。
3. 选择 **Users**，进入 **Users** 页面。
4. 选择 **Invite**。
5. 输入新用户的邮箱地址。
6. 选择 **Invite user**。n8n 会发送一封含有加入链接的邮件给新用户。

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)
