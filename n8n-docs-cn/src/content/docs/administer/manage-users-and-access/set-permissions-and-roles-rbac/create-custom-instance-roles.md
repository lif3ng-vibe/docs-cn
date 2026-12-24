---
title: "Create custom instance roles"
description: "Create and manage custom instance roles with granular permissions in n8n."
---


Create and manage custom instance roles with granular permissions in n8n.

A custom instance role is a role that you define yourself, with the exact instance-level permissions you choose.

:::note
**Feature availability**

Custom instance roles are available on:

* **n8n Cloud:** Enterprise
* **Self-hosted:** Enterprise

Custom instance roles are available from n8n 2.30.0 (released July 7, 2026).
:::

Custom instance roles let you grant users specific instance-level capabilities without giving them full Admin access. Unlike [built-in roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/) (Owner, Admin, Member, Chat user), custom instance roles let you define granular permissions for instance settings, user management, and other instance-wide management.

## Create a custom instance role <a id="create-a-custom-instance-role"></a>

Instance owners and instance admins can create custom instance roles.

To create a custom instance role:

1. Go to **Instance settings** > **Roles** > **Instance roles**.
2. Select **Create role**.
3. Enter a role name and optional description.
4. Optionally, select a **Preset** (**Admin**, **Member**) to pre-fill permissions based on a built-in role, then adjust as needed.
5. Select the permissions for this role:
   * **Instance settings** > **Manage**: View and change instance-wide settings
   * **Members** > **Manage**: Invite, remove, and update users across the instance
   * **Roles** > **Manage project roles**: Create, edit, and delete custom project roles only
   * **Roles** > **Manage all roles**: Create, edit, and delete all custom roles (instance and project). Selecting this automatically includes **Manage project roles**.
   * **API keys** > **Manage own**: Create and delete the user's own API keys
   * **API keys** > **Manage others**: View and delete other users' API keys. Automatically includes **Manage own**.
   * **Tags** > **View**: View all tags
   * **Tags** > **Manage**: Create, edit, and delete tags
   * **Projects** > **Create**: Create new projects
   * **Insights** > **View**: View instance-level insights
6. Select **Save**.

## Assign a custom instance role to users <a id="assign-a-custom-instance-role-to-users"></a>

Users with the **Roles: Manage all roles** permission can assign custom instance roles.

To assign a custom instance role:

1. Go to **Instance settings** > **Users**.
2. Find the user you want to update.
3. Select the user's current role to open the role dropdown.
4. Under **Custom roles**, select the role you want to assign.

## Edit a custom instance role <a id="edit-a-custom-instance-role"></a>

To update an existing custom instance role:

1. Go to **Instance settings** > **Roles** > **Instance roles**.
2. Find the custom role you want to edit.
3. Select the **three-dot menu** > **Edit**.
4. Update the role name, description, or permissions.
5. Select **Save changes**.

:::caution
**Editing affects all assigned users**

Changes to a custom instance role take effect for all users with that role across the entire instance.
:::

## Duplicate a custom instance role <a id="duplicate-a-custom-instance-role"></a>

To create a new role based on an existing one:

1. Go to **Instance settings** > **Roles** > **Instance roles**.
2. Find the role you want to duplicate.
3. Select the **three-dot menu** > **Duplicate**.
4. Update the role name and permissions as needed.
5. Select **Create role**.

## Delete a custom instance role <a id="delete-a-custom-instance-role"></a>

To delete a custom instance role:

1. Go to **Instance settings** > **Roles** > **Instance roles**.
2. Find the role you want to delete.
3. Select the **three-dot menu** > **Delete**.
4. Confirm the deletion.

:::note
**Reassign users before deletion**

If users have this role, reassign them to a different role before deleting it.
:::

## Permissions reference <a id="permissions-reference"></a>

The table below describes each permission group and its checkboxes as they appear in the **Instance roles** editor.

| Group             | Checkbox             | What it allows                                                                                                                        |
| ----------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Instance settings | Manage               | View and change instance-wide settings                                                                                                |
| Members           | Manage               | Invite, remove, and update users across the instance                                                                                  |
| Roles             | Manage project roles | Create, edit, duplicate, delete, and assign custom project roles only                                                                 |
| Roles             | Manage all roles     | Create, edit, duplicate, delete, and assign all custom roles (instance and project). Automatically includes **Manage project roles**. |
| API keys          | Manage own           | Create and delete the user's own API keys                                                                                             |
| API keys          | Manage others        | View and delete other users' API keys. Automatically includes **Manage own**.                                                         |
| Tags              | View                 | View all tags                                                                                                                         |
| Tags              | Manage               | Create, edit, and delete tags                                                                                                         |
| Projects          | Create               | Create new projects                                                                                                                   |
| Insights          | View                 | View instance-level insights and usage data                                                                                           |

:::caution
**Privilege escalation risk**

Certain permission combinations create a privilege escalation risk:

* A user with **Roles: Manage all roles** can edit their own custom role to add permissions they weren't originally granted.
* A user with **Members: Manage** can invite a user they control, then grant that user Admin-level access.
* A user with **Roles: Manage project roles** can edit a custom project role they hold themselves to grant themselves permissions they weren't originally granted in that project.

Only assign these permissions to fully trusted users, and avoid combining them unless necessary.
:::

## Related resources

* [Custom roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/#custom-roles)
* [Create custom project roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/)

