---
title: "Understand project roles"
description: "Understand the project roles available in n8n, and the access they have."
---


Understand the project roles available in n8n, and the access they have.

Project roles control what a user can do inside a single [project](/administer/manage-users-and-access/organize-work-in-projects/). A user has one role in each project they belong to, and that role can differ between projects. For example, a user can be a Project Admin in one project and a Project Viewer in another.

n8n has three built-in project roles: Admin, Editor, and Viewer. On Enterprise, you can also create [custom project roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/) with more granular permissions. Project roles are separate from [instance roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/), which control what a user can do across the whole instance.

:::note
**Feature availability**

The **Project Admin** role is available on:

* **n8n Cloud:** Starter, Pro, Enterprise
* **Self-hosted:** Business, Enterprise

The **Project Editor** role is available on:

* **n8n Cloud:** Pro, Enterprise
* **Self-hosted:** Business, Enterprise

The **Project Viewer** role is available on:

* **n8n Cloud:** Enterprise
* **Self-hosted:** Business, Enterprise

No project roles are available on the Community and Registered Community editions.
:::

## Project Admin <a id="project-admin"></a>

A Project Admin role has the highest level of permissions. Project admins can:

* Manage project settings: Change name, delete project.
* Manage project members: Invite members and remove members, change members' roles.
* View, create, update, and delete any workflows, credentials, or executions within a project.
* Create [end-user credentials](/administer/manage-credentials/end-user-credentials/). By default, only project admins can create this credential type, but you can grant it to other users through custom roles.

## Project Editor <a id="project-editor"></a>

A Project Editor can view, create, update, and delete any workflows, credentials, or executions within a project.

## Project Viewer <a id="project-viewer"></a>

A Project Viewer is effectively a `read-only` role with access to all workflows, credentials, and executions within a project.

Viewers aren't able to manually execute any workflows that exist in a project.

## Assign a project role <a id="assign-a-project-role"></a>

Project admins can assign a role to each project member. You can assign only the roles that your plan or edition includes.

Assign the least-privileged role each member needs. Most members need Project Editor to build workflows or Project Viewer to check workflows and executions. Keep Project Admin for people who manage the project's members and settings.

To assign a project role:

1. Select the project.
2. Select **Project settings**.
3. Under **Project members**, browse for users or search by username or email address.
4. Select the user and choose a role from the dropdown.
5. Select **Save**.

To assign a role when you add a user to a project, refer to [Create and manage projects](/administer/manage-users-and-access/organize-work-in-projects/create-and-manage-projects/#add-and-remove-users-in-a-project). To assign a custom role, refer to [Create custom project roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/#assign-a-custom-role-to-users).

## Permissions by role <a id="permissions-by-role"></a>

| Permission                          | Admin | Editor | Viewer |
| ----------------------------------- | ----- | ------ | ------ |
| View workflows in the project       | ✅     | ✅      | ✅      |
| View credentials in the project     | ✅     | ✅      | ✅      |
| View executions                     | ✅     | ✅      | ✅      |
| Edit credentials and workflows      | ✅     | ✅      | ❌      |
| Add workflows and credentials       | ✅     | ✅      | ❌      |
| Execute workflows                   | ✅     | ✅      | ❌      |
| Manage members                      | ✅     | ❌      | ❌      |
| Modify the project                  | ✅     | ❌      | ❌      |
| Use external secrets in credentials | ✅\*   | ✅\*    | ❌      |
| Manage project secret vaults        | ✅\*   | ❌      | ❌      |

\* Requires **Enable external secrets for project roles** to be enabled by an instance owner or admin. Refer to [Access for project roles](/administer/manage-credentials/use-external-secret-stores/#access-for-project-roles). The **Enable external secrets for project roles** setting is available from n8n 2.13.0.

Project roles apply to the credentials the project holds. A project role doesn't let you use another member's personal credential in a project workflow. Only the credential's owner, or people they share it with, can run or publish with it. Refer to [Use personal credentials in projects](/administer/manage-credentials/use-personal-credentials-in-projects/).

[Variables](/build/code-in-n8n/define-custom-variables/) and [tags](/build/manage-workflows/tag-workflows/) aren't affected by RBAC: they're global across the n8n instance.

## Related resources

* [Set permissions and roles (RBAC)](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)
* [Organize work in projects](/administer/manage-users-and-access/organize-work-in-projects/)
* [Custom roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/#custom-roles)

