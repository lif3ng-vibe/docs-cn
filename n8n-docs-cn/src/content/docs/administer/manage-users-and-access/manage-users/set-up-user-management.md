---
title: "设置用户管理"
description: "在 n8n Cloud 或自托管 n8n 实例上设置用户管理。"
---


在 n8n Cloud 或自托管 n8n 实例上设置用户管理。

设置用户管理，为在你的 n8n 实例中工作的人创建账户。具体步骤取决于你使用 n8n Cloud 还是自托管 n8n。

:::note
**功能可用性**

用户管理（包括添加和移除用户）在以下套餐可用：

* **n8n Cloud**：Starter、Pro、企业版
* **自托管**：社区版、注册社区版、Business、企业版
  :::

## 在 n8n Cloud 上设置用户管理 <a id="set-up-user-management-on-n8n-cloud"></a>

:::caution
**不可逆的升级**

一旦你把 n8n Cloud 实例升级到带用户管理的 n8n 版本，就无法再降级版本。
:::

### 第一步：应用内设置 <a id="step-one-in-app-setup"></a>

首次设置用户管理时，你会创建一个所有者（owner）账户。

1. 打开 n8n。应用会显示注册界面。
2. 输入你的信息。密码至少 8 个字符，并且至少包含一个数字和一个大写字母。
3. 点击**下一步**。n8n 会用你的新所有者账户为你登录。

现在你可以邀请其他人加入你的 n8n 实例了。

### 第二步：邀请用户 <a id="step-two-invite-users"></a>

1. 使用拥有 **Owner** 或 **Admin** 实例角色、或拥有**成员** > **管理**权限的自定义实例角色的账户登录你的 n8n 实例。在 n8n Cloud 上，如果你正在 n8n Cloud 控制台里，请在**概览**页面选择**打开实例**。
2. 在左侧菜单底部选择**实例设置**。
3. 选择**用户**，进入**用户**页面。
4. 选择**邀请**。
5. 输入新用户的电子邮件地址。
6. 选择**邀请用户**。n8n 会发送一封带有加入链接的邮件给新用户。

## 在自托管的 n8n 上设置用户管理 <a id="set-up-user-management-on-self-hosted-n8n"></a>

自托管实例需要额外配置才能邀请用户。请按照[为用户管理配置自托管 n8n](/deploy/host-n8n/configure-n8n/user-management/)配置你的实例并开始邀请用户。

## 相关资源

* [管理用户](/administer/manage-users-and-access/manage-users/)
* [添加和移除用户](/administer/manage-users-and-access/manage-users/add-and-remove-users/)
