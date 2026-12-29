---
title: "了解项目角色"
description: "了解 n8n 提供的项目角色及其拥有的访问权限。"
---


了解 n8n 提供的项目角色及其拥有的访问权限。

项目角色控制用户在单个[项目](/administer/manage-users-and-access/organize-work-in-projects/)内能做什么。用户在其所属的每个项目中拥有一个角色，且角色可以在不同项目之间不同。例如，一个用户可以在某个项目里是 Project Admin，在另一个项目里是 Project Viewer。

n8n 有三个内置项目角色：Admin、Editor 和 Viewer。在企业版中，你还可以创建权限更细的[自定义项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/)。项目角色与[实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)相互独立，后者控制用户在整个实例范围内能做什么。

:::note
**功能可用性**

**Project Admin** 角色在以下可用：

* **n8n Cloud**：Starter、Pro、企业版
* **自托管**：Business、企业版

**Project Editor** 角色在以下可用：

* **n8n Cloud**：Pro、企业版
* **自托管**：Business、企业版

**Project Viewer** 角色在以下可用：

* **n8n Cloud**：企业版
* **自托管**：Business、企业版

社区版和注册社区版不提供任何项目角色。
:::

## Project Admin <a id="project-admin"></a>

Project Admin 角色拥有最高级别的权限。项目管理员可以：

* 管理项目设置：更改名称、删除项目。
* 管理项目成员：邀请成员和移除成员、更改成员的角色。
* 查看、创建、更新和删除项目内的任何工作流、凭据或执行。
* 创建[终端用户凭据](/administer/manage-credentials/end-user-credentials/)。默认情况下，只有项目管理员可以创建这种凭据类型，但你也可以通过自定义角色把这一权限授予其他用户。

## Project Editor <a id="project-editor"></a>

Project Editor 可以查看、创建、更新和删除项目内的任何工作流、凭据或执行。

## Project Viewer <a id="project-viewer"></a>

Project Viewer 实际上是一个对项目内所有工作流、凭据和执行拥有访问权限的 `read-only` 角色。

查看者无法手动执行项目中的任何工作流。

## 分配项目角色 <a id="assign-a-project-role"></a>

项目管理员可以给每个项目成员分配角色。你只能分配你的套餐或版本所包含的角色。

给每个成员分配其所需的权限最小的角色。大多数成员需要 Project Editor 来构建工作流，或需要 Project Viewer 来查看工作流和执行。Project Admin 留给管理项目成员和设置的人。

分配项目角色的步骤：

1. 选择该项目。
2. 选择**项目设置**。
3. 在**项目成员**下浏览用户，或按用户名或电子邮件地址搜索。
4. 选择该用户，并从下拉框中选择角色。
5. 选择**保存**。

在把用户加入项目时分配角色，参考[创建与管理项目](/administer/manage-users-and-access/organize-work-in-projects/create-and-manage-projects/#add-and-remove-users-in-a-project)。分配自定义角色，参考[创建自定义项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/#assign-a-custom-role-to-users)。

## 各角色的权限 <a id="permissions-by-role"></a>

| 权限                          | Admin | Editor | Viewer |
| ----------------------------------- | ----- | ------ | ------ |
| 查看项目中的工作流       | ✅     | ✅      | ✅      |
| 查看项目中的凭据     | ✅     | ✅      | ✅      |
| 查看执行                     | ✅     | ✅      | ✅      |
| 编辑凭据和工作流      | ✅     | ✅      | ❌      |
| 添加工作流和凭据       | ✅     | ✅      | ❌      |
| 执行工作流                   | ✅     | ✅      | ❌      |
| 管理成员                      | ✅     | ❌      | ❌      |
| 修改项目                  | ✅     | ❌      | ❌      |
| 在凭据中使用外部密钥 | ✅\*   | ✅\*    | ❌      |
| 管理项目密钥保险库        | ✅\*   | ❌      | ❌      |

\* 需要实例所有者或管理员开启**为项目角色启用外部密钥**。参考[项目角色的访问权限](/administer/manage-credentials/use-external-secret-stores/#access-for-project-roles)。**为项目角色启用外部密钥**设置自 n8n 2.13.0 起可用。

项目角色作用于项目持有的凭据。项目角色不允许你在项目工作流中使用其他成员的个人凭据。只有凭据的所有者或被其共享的人能用它运行或发布。参考[在项目中使用个人凭据](/administer/manage-credentials/use-personal-credentials-in-projects/)。

[变量](/build/code-in-n8n/define-custom-variables/)和[标签](/build/manage-workflows/tag-workflows/)不受 RBAC 影响：它们在整个 n8n 实例范围内全局有效。

## 相关资源

* [设置权限与角色（RBAC）](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)
* [在项目中组织工作](/administer/manage-users-and-access/organize-work-in-projects/)
* [自定义角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/#custom-roles)
