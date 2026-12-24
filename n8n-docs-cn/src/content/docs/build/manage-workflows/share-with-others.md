---
title: "与他人共享"
description: "在用户之间共享工作流。"
---


在用户之间共享工作流。

工作流共享以最小权限原则把工作流的编辑者（editor）访问权授予实例的其他用户：编辑者无法共享或删除它，也无法编辑使用未共享凭据的节点。

:::note
**功能可用性**

工作流共享在以下环境可用：

* **n8n Cloud**：所有套餐
* **自托管**：Business、Enterprise
  :::

工作流共享让你能在同一个 n8n 实例的用户之间共享工作流。

用户可以共享自己创建的工作流。实例所有者（owner）和拥有 admin 角色的用户可以查看并共享实例中的所有工作流。owner 和 admin 的更多信息参见[实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)。

## 共享工作流 <a id="share-a-workflow"></a>

1. 打开你想共享的工作流。
2. 选择 **Share**。
3. 在 **Add users** 中找到并选择你要共享的用户。
4. 选择 **Save**。

**注意**：只有当工作流位于 **Personal** 工作区中时才能使用这个选项。对**项目内的**工作流尝试使用 "Add users" 时，你会看到这样的弹窗：

![说明工作流由项目共享给其中所有人的弹窗](/img/WN0cy5wbmc-sharing-within-projects.png)

这是预期行为，意味着该工作流已经共享给了那个项目里的所有人。你不需要把用户直接加到工作流上，而是要把用户加到工作流所在的项目中。

## 查看共享的工作流 <a id="view-shared-workflows"></a>

你可以在 **Workflows** 列表中浏览和搜索工作流。列表里有哪些工作流取决于项目：

* **Overview** 列出你能访问的所有工作流，包括：
  * 你自己的工作流。
  * 共享给你的工作流。
  * 你所在项目中的工作流。
  * 如果你是以实例 owner 或 admin 身份登录：实例中的所有工作流。
* 其他项目：该项目中的所有工作流。

## 工作流角色与权限 <a id="workflow-roles-and-permissions"></a>

工作流角色有两种：创建者（creator）和编辑者（editor）。创建者是创建该工作流的用户。编辑者是其他有权访问该工作流的用户。

除删除该用户的情况外，你无法更改工作流的所有者。

:::note
**凭据**

工作流共享会让编辑者能够使用工作流中用到的所有凭据[^1]，包括没有通过[凭据共享](/administer/manage-credentials/share-credentials-securely/)明确共享给他们的凭据。
:::

### 权限 <a id="permissions"></a>

| 权限               | 创建者 | 编辑者 |
| ------------------------- | ------- | ------ |
| 查看工作流（只读） | ✅       | ✅      |
| 查看执行           | ✅       | ✅      |
| 更新（包括标签）   | ✅       | ✅      |
| 运行                       | ✅       | ✅      |
| 共享                       | ✅       | ❌      |
| 导出                       | ✅       | ✅      |
| 删除                       | ✅       | ❌      |

## 使用未共享凭据时的节点编辑限制 <a id="node-editing-restrictions-with-unshared-credentials"></a>

n8n 的共享遵循最小权限原则。这意味着如果某用户与你共享了一个工作流，却没有共享他的凭据，你就无法编辑该工作流中使用这些凭据的节点。你可以查看和运行该工作流，并编辑不使用未共享凭据的节点。

共享凭据的操作指引参见[凭据共享](/administer/manage-credentials/share-credentials-securely/)。

## 相关资源

* [管理工作流](/build/manage-workflows/)
* [配置工作流设置](/build/manage-workflows/configure-workflow-settings/)
* [为工作流打标签](/build/manage-workflows/tag-workflows/)
* [收藏条目](/build/manage-workflows/favorite-items/)
* [查看变更历史](/build/manage-workflows/view-change-history/)
* [评审工作流](/build/manage-workflows/workflow-reviews/)
* [导出与导入](/build/manage-workflows/export-and-import/)
* [n8n 包](/build/manage-workflows/n8n-packages/)

[^1]: 在 n8n 中，凭据保存用于连接特定应用和服务的身份验证信息。用你的身份验证信息（用户名和密码、API key、OAuth 密钥等）创建凭据后，就可以通过关联的应用节点与服务交互。

