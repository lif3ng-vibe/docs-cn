---
title: "设置权限与角色（RBAC）"
description: "在 n8n 中设置和使用基于角色的访问控制（RBAC）。"
---


在 n8n 中设置和使用基于角色的访问控制（RBAC）。

n8n 的 RBAC 在两个层级控制每个用户能做什么：作用于整个实例的实例角色，以及在每个项目内部（你分组工作流和凭据的地方）生效的项目角色。

:::note
**功能可用性**

你能使用哪些 RBAC 功能取决于你的套餐或版本：

* **实例角色**：Owner 和 Member 角色在所有套餐和版本上都可用。Admin 和 Chat user 角色需要更高的套餐。参考[了解实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)。
* **项目与项目角色**：社区版和注册社区版不提供团队项目和项目角色。在其他套餐上，项目数量和可分配的项目角色取决于套餐。参考[在项目中组织工作](/administer/manage-users-and-access/organize-work-in-projects/)和[了解项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/)。
* **自定义角色**：仅企业版可用。参考[创建自定义实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles/)和[创建自定义项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/)。
  :::

这两个层级是：

* **实例角色**：决定用户在整个实例范围内能做什么。内置实例角色为 Owner、Admin、Member 和 Chat user。参考[了解实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)。
* **项目角色**：决定用户在特定项目内能做什么。你把工作流和凭据分组进项目，同一用户在不同项目中可以拥有不同的项目角色。内置项目角色为 Admin、Editor 和 Viewer。参考[了解项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/)。

## 自定义角色 <a id="custom-roles"></a>

自定义角色让你可以定义超出内置角色的细粒度权限。不必给用户完整的 Admin 权限，你可以创建一个只包含其所需能力的角色。

n8n 有两类自定义角色：

* **自定义实例角色**作用于整个 n8n 实例。用于管理用户、标签、API 密钥或自定义角色本身等能力。参考[创建自定义实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles/)。
* **自定义项目角色**作用于特定项目内部。用于控制对工作流、凭据、文件夹和其他项目资源的访问。参考[创建自定义项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/)。

## 本节内容

* [了解实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)：内置的 Owner、Admin、Member 和 Chat user 角色。
* [了解项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/)：n8n 提供的内置项目角色及其访问权限。
* [创建自定义实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles/)：定义作用于整个 n8n 实例的权限。
* [创建自定义项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/)：定义特定项目内的权限。

## 相关资源

* [管理用户与访问](/administer/manage-users-and-access/)
* [在项目中组织工作](/administer/manage-users-and-access/organize-work-in-projects/)
* [管理用户](/administer/manage-users-and-access/manage-users/)
* [验证用户身份](/administer/manage-users-and-access/verify-user-identity/)
* [遵循最佳实践](/administer/manage-users-and-access/follow-best-practices/)
