---
title: "用户管理与 2FA"
description: "用于设置用户管理和电子邮件的环境变量。"
---


用于设置用户管理和电子邮件的环境变量。

:::note
**基于文件的配置**

你可以为单个变量添加 `_FILE` 后缀，将其配置放在单独的文件中提供。详情请参阅[将敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

设置用户管理和电子邮件的更多信息请参阅[用户管理](/deploy/host-n8n/configure-n8n/user-management/)。

| 变量                                            | 类型    | 默认值  | 说明                                                                                                                                                                                                                                                               |
| ----------------------------------------------- | ------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_EMAIL_MODE`                                | String  | `smtp`  | 启用电子邮件。                                                                                                                                                                                                                                                       |
| `N8N_SMTP_HOST`                                 | String  | -       | *你的 SMTP 服务器名称*                                                                                                                                                                                                                                               |
| `N8N_SMTP_PORT`                                 | Number  | -       | *你的 SMTP 服务器端口*                                                                                                                                                                                                                                               |
| `N8N_SMTP_USER`                                 | String  | -       | *你的 SMTP 用户名*                                                                                                                                                                                                                                                   |
| `N8N_SMTP_PASS`                                 | String  | -       | *你的 SMTP 密码*                                                                                                                                                                                                                                                     |
| `N8N_SMTP_OAUTH_SERVICE_CLIENT`                 | String  | -       | 如果使用带有服务账号的 2LO，此处填你的客户端 ID                                                                                                                                                                                                                      |
| `N8N_SMTP_OAUTH_PRIVATE_KEY`                    | String  | -       | 如果使用带有服务账号的 2LO，此处填你的私钥                                                                                                                                                                                                                           |
| `N8N_SMTP_SENDER`                               | String  | -       | 发件人电子邮件地址。可以选择附带发件人名称。带名称的示例：*n8n `<contact@n8n.com>`*                                                                                                                                                                                  |
| `N8N_SMTP_SSL`                                  | Boolean | `true`  | SMTP 是否使用 SSL（true）或不使用（false）。                                                                                                                                                                                                                         |
| `N8N_SMTP_STARTTLS`                             | Boolean | `true`  | SMTP 是否使用 STARTTLS（true）或不使用（false）。                                                                                                                                                                                                                    |
| `N8N_UM_EMAIL_TEMPLATES_INVITE`                 | String  | -       | HTML 邮件模板的完整路径。覆盖邀请邮件的默认模板。                                                                                                                                                                                                                    |
| `N8N_UM_EMAIL_TEMPLATES_PWRESET`                | String  | -       | HTML 邮件模板的完整路径。覆盖密码重置邮件的默认模板。                                                                                                                                                                                                                |
| `N8N_UM_EMAIL_TEMPLATES_WORKFLOW_SHARED`        | String  | -       | 覆盖通知用户工作流已被共享的默认 HTML 模板。请提供模板的完整路径。                                                                                                                                                                                                   |
| `N8N_UM_EMAIL_TEMPLATES_CREDENTIALS_SHARED`     | String  | -       | 覆盖通知用户凭据已被共享的默认 HTML 模板。请提供模板的完整路径。                                                                                                                                                                                                     |
| `N8N_UM_EMAIL_TEMPLATES_PROJECT_SHARED`         | String  | -       | 覆盖通知用户项目已被共享的默认 HTML 模板。请提供模板的完整路径。                                                                                                                                                                                                     |
| `N8N_USER_MANAGEMENT_JWT_SECRET`                | String  | -       | 设置特定的 JWT 密钥。默认情况下，n8n 会在启动时生成一个。                                                                                                                                                                                                            |
| `N8N_USER_MANAGEMENT_JWT_DURATION_HOURS`        | Number  | 168     | 以小时为单位设置 JWT 的过期时间。                                                                                                                                                                                                                                    |
| `N8N_USER_MANAGEMENT_JWT_REFRESH_TIMEOUT_HOURS` | Number  | 0       | 在 JWT 过期前多少小时自动刷新。0 表示 `N8N_USER_MANAGEMENT_JWT_DURATION_HOURS` 的 25%；-1 表示从不刷新，这会强制用户在 `N8N_USER_MANAGEMENT_JWT_DURATION_HOURS` 定义的时间之后重新登录。                                                                             |
| `N8N_MFA_ENABLED`                               | Boolean | `true`  | 是否启用双因素认证（true）或禁用（false）。如果已有用户启用了 2FA，n8n 会忽略此设置。                                                                                                                                                                                |
| `N8N_INVITE_LINKS_EMAIL_ONLY`                   | Boolean | `false` | 设为 true 时，n8n 只通过电子邮件发送邀请链接，不会通过 API 暴露它们。此选项可防止邀请 URL 被程序化访问或被高权限用户获取，从而增强安全性。                                                                                                                           |

## 使用环境变量设置实例所有者 <a id="instance-owner-using-environment-variables"></a>

将 `N8N_INSTANCE_OWNER_MANAGED_BY_ENV` 设为 `true`，即可通过环境变量预先配置实例所有者。激活机制的运作方式请参阅[使用环境变量管理实例设置](/deploy/host-n8n/configure-n8n/manage-settings-using-environment-variables/)。

| 变量                                 | 类型    | 默认值  | 说明                                                                                                                                                                                                             |
| ----------------------------------- | ------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_INSTANCE_OWNER_MANAGED_BY_ENV` | Boolean | `false` | 设为 `true` 即可通过环境变量管理实例所有者。为 `true` 时，n8n 会在每次启动时覆盖下方的实例所有者信息，锁定该用户的 UI 控件，并拒绝 API 写入。                                                                     |
| `N8N_INSTANCE_OWNER_EMAIL`          | String  | -       | 实例所有者的电子邮件地址。                                                                                                                                                                                       |
| `N8N_INSTANCE_OWNER_FIRST_NAME`     | String  | -       | 实例所有者的名（first name）。                                                                                                                                                                                   |
| `N8N_INSTANCE_OWNER_LAST_NAME`      | String  | -       | 实例所有者的姓（last name）。                                                                                                                                                                                    |
| `N8N_INSTANCE_OWNER_PASSWORD_HASH`  | String  | -       | 实例所有者密码的 Bcrypt 哈希。设置明文密码会导致无法登录。                                                                                                                                                       |

:::caution
**所有者邮箱必须唯一**

`N8N_INSTANCE_OWNER_EMAIL` 不能已经是实例上其他用户的邮箱。此设置更新现有的实例所有者账户，不会把所有权转移给另一个现有用户，也不会合并用户账户。要使用已被其他用户占用的邮箱，请先更改或删除该用户，让该邮箱腾出来。
:::

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)

