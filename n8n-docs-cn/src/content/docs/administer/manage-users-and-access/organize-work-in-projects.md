---
title: "在项目中组织工作"
description: "了解 n8n 如何用项目来分组工作流和凭据，并控制对它们的访问。"
---


了解 n8n 如何用项目来分组工作流和凭据，并控制对它们的访问。

项目（project）对工作流和凭据[^1]进行分组，并控制哪些用户可以访问它们。

团队项目是可以由多个用户共同工作的项目。

:::note
**功能可用性**

团队项目在以下套餐可用：

* **n8n Cloud**：Starter（1 个项目）、Pro（3 个项目）、企业版（不限数量）
* **自托管**：Business（6 个项目）、企业版（不限数量）

社区版和注册社区版不提供团队项目。

你可以分配哪些项目角色还取决于你的套餐或版本。参考[基于角色的访问控制（RBAC）](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)。
:::

n8n 为每个项目中的用户分配[角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/)。同一个用户在不同项目中可以拥有不同角色，从而获得不同的访问级别。

### 项目隔离什么、不隔离什么

项目控制谁能查看和修改其中的工作流、凭据和数据表。它们不隔离基础设施。一个实例上的所有项目都运行在同一个 n8n 部署和数据库上。

#### 项目中的执行

当你的项目角色、工作流上的共享，或你的实例角色授予你读取执行的权限时，你就能看到工作流的执行。一个项目的成员身份本身不会让你看到另一个项目的执行。

[实例所有者和实例管理员](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)可以查看所有项目中的已保存执行。项目管理员角色本身不会带来其项目之外的任何访问权限。

团队项目的工作流在编辑器中使用项目角色。在支持工作流共享的场景下，对个人空间中某个工作流的直接共享可以让你访问该工作流的执行，但不会让你访问项目的其他内容。

如果子工作流的调用方策略（caller policy）允许，一个工作流可以调用另一个项目中的子工作流。开启**等待子工作流完成**（Wait for Sub-Workflow Completion）时（默认开启），调用成功会返回子工作流的输出，但这不会让调用方获得子工作流的执行历史。

#### 项目中的数据表

每张[数据表](/build/work-with-data/data-tables/)只属于一个项目。与工作流和凭据不同，数据表不能单独共享。你可以在拥有相应权限的每个项目中列出数据表并读取其行。实例所有者和实例管理员能看到每个项目中的数据表。

**Data Table 节点**只使用拥有该工作流的项目中的数据表。它会拒绝来自其他项目的表 ID，即使运行工作流的人有权访问那个项目。数据表的更多工作方式参考[数据表](/build/work-with-data/data-tables/)。

#### 项目中的变量

全局变量对所有工作流可见。项目变量只对该项目拥有的工作流可见。如果全局变量和项目变量使用相同的键，`$vars` 会采用项目值。`$vars` 绝不会读取其他项目的变量。

## 个人项目与团队项目 <a id="personal-and-team-projects"></a>

在所有套餐上，每个用户都有一个 n8n 自动创建的个人项目。在社区版和注册社区版上，个人项目是用户唯一拥有的项目，因为那里无法创建团队项目。

在包含团队项目的套餐上，实例所有者和实例管理员可以创建团队项目并向其中添加用户。参考[创建与管理项目](/administer/manage-users-and-access/organize-work-in-projects/create-and-manage-projects/)。

## 为多个团队或客户规划项目结构

当一个实例服务多个团队、业务单元或客户时，给每个单位单独的团队项目。这样每个项目持有自己的工作流、凭据和成员列表，一个项目的成员看不到另一个项目的资源，除非你把它们共享出去。

一种常见布局是每个团队或客户一个项目，再加上用于共享工作和运维工作的项目：

```
Instance (visible to instance owners and instance admins)
├── Project: Customer A
│	├── Workflows (Customer A automations)
│	└── Credentials (Customer A API keys)
├── Project: Customer B
│	├── Workflows
│	└── Credentials
├── Project: Shared services
│	├── Workflows (reusable sub-workflows)
│	└── Credentials (shared infrastructure credentials)
└── Project: Platform operations
	├── Workflows (monitoring, alerting, and health checks)
	└── Credentials (internal tooling)
```

搭建这种结构时：

* 给每个成员分配他们所需的权限最小的[项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/)。大多数成员需要 Editor 或 Viewer，而不是 Admin。
* 把每个团队或客户的凭据保存在各自的项目里。只在其他项目确实需要时才把凭据共享出去。参考[安全地共享凭据](/administer/manage-credentials/share-credentials-securely/)。
* 把可复用的子工作流放在一个共享项目中，并用每个子工作流的调用方策略控制哪些工作流可以调用它。
* 在 n8n 企业版 2.11.0 及更高版本上，对每个团队或客户取值不同的密钥，使用[项目保险库](/administer/manage-credentials/use-external-secret-stores/#project-vaults)。

项目隔离的是访问，而不是基础设施。一个实例上的所有项目共用同一个 n8n 部署和数据库，见[项目隔离什么、不隔离什么](#项目隔离什么不隔离什么)。

## 在团队项目中使用个人凭据 <a id="use-personal-credentials-in-team-projects"></a>

项目成员可以在自己所属团队项目的任何工作流中选择自己的个人凭据，无需把凭据共享给项目。凭据选择器把凭据分成**可供你使用**（你的个人凭据）和**在 *项目名称* 中可用**两组。

只有凭据的所有者和被其直接共享的人能用它运行或发布工作流。要让每个项目成员都能使用，请把它共享给项目。参考[在项目中使用个人凭据](/administer/manage-credentials/use-personal-credentials-in-projects/)。

## 本节内容

* [创建与管理项目](/administer/manage-users-and-access/organize-work-in-projects/create-and-manage-projects/)：创建项目、添加和移除项目成员、删除项目，以及收藏项目。
* [移动工作流与凭据](/administer/manage-users-and-access/organize-work-in-projects/move-workflows-and-credentials/)：在项目之间或用户之间移动工作流和凭据。

## 相关资源

* [管理用户与访问](/administer/manage-users-and-access/)
* [设置权限与角色（RBAC）](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)
* [了解项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/)
* [创建自定义项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/)

[^1]: 在 n8n 中，凭据存储用于连接特定应用和服务的认证信息。在用你的认证信息（用户名和密码、API 密钥、OAuth 密钥等）创建凭据之后，就可以使用相应的应用节点与服务交互。
