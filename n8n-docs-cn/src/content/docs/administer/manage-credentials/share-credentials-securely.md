---
title: "安全地共享凭据"
description: "在组织内共享凭据。"
---


在组织内共享凭据。

:::note
**功能可用性**

凭据共享在以下套餐可用：

* **n8n Cloud：**所有套餐
* **自托管：**Business、企业版
  :::

你可以把凭据直接共享给其他用户，供他们在自己的工作流中使用；也可以把凭据共享到一个项目[^1]里，供该项目的所有成员使用。使用共享凭据的用户无法查看或编辑凭据详情。

你自己作为成员加入的团队项目无需共享即可使用自己的凭据。只有当其他人需要用它运行或发布工作流时才需要共享。个人凭据在团队项目中如何运作、一次工作流运行以谁的身份执行，参考[在项目中使用个人凭据](/administer/manage-credentials/use-personal-credentials-in-projects/)。

用户可以共享自己创建并拥有的凭据。只有项目管理员可以共享项目创建并拥有的凭据。实例所有者和实例管理员可以查看并共享实例上的所有凭据。在**共享**标签页上，只有凭据的所有者或有共享凭据权限的用户能更改凭据的共享对象。

关于所有者和管理员的更多信息，参考[实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)。

在[项目](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)中，用户的角色决定了他能以什么方式与所属项目的工作流和凭据交互。

:::note
**共享终端用户凭据**

共享[终端用户凭据](/administer/manage-credentials/end-user-credentials/)共享的是凭据本身，而不是某条连接。被共享的用户会连接自己的账户，不会使用你的。
:::

## 保持凭据在项目之间隔离

团队项目中创建的凭据在被共享之前，只有该项目的成员可以使用。当项目用于隔离团队或客户时，只在其他项目确实需要时才把凭据跨项目共享。请查看**共享**标签页确认谁能使用它。

对于各团队或客户取值不同的内容（例如每个客户一个单独的 API 密钥），请把它们存入外部密钥保险库，而不要在项目之间复制凭据。外部密钥需要企业版（Enterprise）套餐。参考[使用外部密钥存储](/administer/manage-credentials/use-external-secret-stores/#using-external-secrets-in-projects)。

要更改凭据所属的项目，请移动它。移动凭据会移除它已有的所有共享。参考[移动工作流与凭据](/administer/manage-users-and-access/organize-work-in-projects/move-workflows-and-credentials/)。

## 共享凭据 <a id="share-a-credential"></a>

共享凭据的步骤：

1. 在左侧菜单中选择**概览**或某个项目。
2. 选择**凭据**，查看你的凭据列表。
3. 选择你想共享的凭据。
4. 选择**共享**。
5. 在**共享给项目或用户**下拉框中，浏览或搜索你想共享给的用户或项目。
6. 选择一个用户或项目。
7. 选择**保存**以应用更改。

被共享的人会获得**可使用**角色：他们可以运行和发布使用该凭据的工作流，但无法查看或编辑凭据详情。

## 了解共享（Sharing）标签页

**共享**标签页列出所有有权访问该凭据的人，以及所有使用它的项目：

* **已共享的项目**：成员可以按其[项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/)使用该凭据。
* **未通过共享而使用它的项目**：某个成员把自己的个人凭据加进了该项目的一个工作流。该项目带有**可查看**标签，因此其成员能在工作流上看到这个凭据，但无法使用或编辑它。被你直接共享过的成员仍然可以使用它。要让整个项目都能访问，选择**共享**。

在团队项目中，所有者（Owners）和管理员（Admins）与其他人遵守相同的共享规则：只有你共享之后他们才能使用你的凭据。他们的实例角色只延伸到自己的个人空间。

## 移除对凭据的访问 <a id="remove-access-to-a-credential"></a>

取消共享凭据的步骤：

1. 在左侧菜单中选择**概览**或某个项目。
2. 选择**凭据**，查看你的凭据列表。
3. 选择你想取消共享的凭据。
4. 选择**共享**。
5. 在共享用户和项目列表中，对想移除的用户或项目选择**垃圾桶图标**<img src="/img/m9kZS5wbmc-delete-node.png" alt="垃圾桶图标" data-size="line">。
6. 选择**保存**以应用更改。

## 相关资源

* [管理凭据](/administer/manage-credentials/)
* [在项目中使用个人凭据](/administer/manage-credentials/use-personal-credentials-in-projects/)
* [终端用户凭据](/administer/manage-credentials/end-user-credentials/)
* [凭据覆盖](/administer/manage-credentials/credential-overwrites/)
* [使用外部密钥存储](/administer/manage-credentials/use-external-secret-stores/)
* [自动 OAuth 客户端注册](/administer/manage-credentials/automatic-oauth-client-registration/)

[^1]: n8n 项目让你可以把工作流、变量和凭据分入不同的组，便于管理。项目通过共享和隔离相关资源，让团队协作更轻松。
