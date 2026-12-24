---
title: "Set permissions and roles (RBAC)"
description: "Set up and use role-based access control (RBAC) in n8n."
---


Set up and use role-based access control (RBAC) in n8n.

RBAC in n8n controls what each user can do at two levels: instance roles across the instance, and project roles inside each project, where you group workflows and credentials.

:::note
**Feature availability**

Which RBAC features you can use depends on your plan or edition:

* **Instance roles:** the Owner and Member roles are available on every plan and edition. The Admin and Chat user roles need a higher plan. Refer to [Understand instance roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/).
* **Projects and project roles:** team projects and project roles aren't available on the Community and Registered Community editions. On other plans, the number of projects and the project roles you can assign depend on the plan. Refer to [Organize work in projects](/administer/manage-users-and-access/organize-work-in-projects/) and [Understand project roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/).
* **Custom roles:** available on Enterprise only. Refer to [Create custom instance roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles/) and [Create custom project roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/).
  :::

The two levels are:

* **Instance roles**: determine what a user can do across the entire instance. Built-in instance roles are Owner, Admin, Member, and Chat user. Refer to [Understand instance roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/).
* **Project roles**: determine what a user can do within a specific project. You group workflows and credentials into projects, and a user can have different project roles in different projects. Built-in project roles are Admin, Editor, and Viewer. Refer to [Understand project roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/).

## Custom roles <a id="custom-roles"></a>

Custom roles let you define granular permissions beyond the built-in roles. Instead of giving users full Admin access, you can create a role with only the capabilities they need.

n8n has two types of custom roles:

* **Custom instance roles** apply across your whole n8n instance. Use them for capabilities such as managing users, tags, API keys, or custom roles themselves. Refer to [Create custom instance roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles/).
* **Custom project roles** apply within a specific project. Use them to control access to workflows, credentials, folders, and other project resources. Refer to [Create custom project roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/).

## In this section

* [Understand instance roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/): the built-in Owner, Admin, Member, and Chat user roles.
* [Understand project roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/): the built-in project roles available in n8n, and the access they have.
* [Create custom instance roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles/): define permissions that apply across the entire n8n instance.
* [Create custom project roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/): define permissions within a specific project.

## Related resources

* [Manage users and access](/administer/manage-users-and-access/)
* [Organize work in projects](/administer/manage-users-and-access/organize-work-in-projects/)
* [Manage users](/administer/manage-users-and-access/manage-users/)
* [Verify user identity](/administer/manage-users-and-access/verify-user-identity/)
* [Follow best practices](/administer/manage-users-and-access/follow-best-practices/)

