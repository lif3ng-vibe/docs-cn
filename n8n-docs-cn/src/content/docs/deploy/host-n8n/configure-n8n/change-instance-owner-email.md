---
title: "更改实例所有者邮箱"
description: "使用 UI 或环境变量更改自托管 n8n 实例的所有者邮箱地址。"
---


使用 UI 或环境变量更改自托管 n8n 实例的所有者邮箱地址。

你可以在 UI 中更改实例所有者邮箱；如果你就是用环境变量管理实例所有者的，也可以通过环境变量更改。

:::note
**所有者邮箱必须唯一**

所有者邮箱不能已经是实例上其他用户的邮箱。如果你想用的邮箱已被其他用户占用，请先更改或删除该用户，让该邮箱腾出来。
:::

更改所有者邮箱会更新现有的实例所有者账户，不会把所有权转移给另一个现有用户，也不会合并用户账户。

## 在 UI 中更改所有者邮箱 <a id="change-the-owner-email-in-the-ui"></a>

1. 以实例所有者身份登录。
2. 在左侧菜单底部选择你的名字或头像，然后选择**个人设置**。
3. 更新**邮箱**字段。
4. 选择**保存**。

## 使用环境变量更改所有者邮箱 <a id="change-the-owner-email-using-environment-variables"></a>

如果你使用环境变量管理实例所有者：

1. 将 `N8N_INSTANCE_OWNER_MANAGED_BY_ENV` 设为 `true`。
2. 将 `N8N_INSTANCE_OWNER_EMAIL` 设为新的所有者邮箱。
3. 保持 `N8N_INSTANCE_OWNER_FIRST_NAME`、`N8N_INSTANCE_OWNER_LAST_NAME` 和 `N8N_INSTANCE_OWNER_PASSWORD_HASH` 的设置不变。
4. 重启 n8n。

当 `N8N_INSTANCE_OWNER_MANAGED_BY_ENV` 为 `true` 时，n8n 会在每次启动时重新应用所有者信息。对应的 UI 控件会变为只读。

:::caution
**`N8N_INSTANCE_OWNER_PASSWORD_HASH` 必须是 bcrypt 哈希**

此变量要求预先哈希好的 bcrypt 值。设置明文密码会导致无法登录。
:::

更多信息请参阅[使用环境变量管理实例设置](/deploy/host-n8n/configure-n8n/manage-settings-using-environment-variables/#instance-owner)。

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)

