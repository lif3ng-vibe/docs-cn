---
title: "Understand instance roles"
description: "n8n instance roles"
---


n8n instance roles

Every user has one instance role. The instance role determines the user's permissions and access across the n8n instance.

There are four built-in instance roles: Owner, Admin, Member, and Chat user. If these don't meet your needs, you can create [custom instance roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles/) with granular permissions.

:::note
**Feature availability**

The **Owner** and **Member** instance roles are available on:

* **n8n Cloud:** All plans
* **Self-hosted:** All editions

The **Admin** and **Chat user** instance roles are available on:

* **n8n Cloud:** Pro, Enterprise
* **Self-hosted:** Business, Enterprise

The Chat user role requires the Chat feature to be enabled.
:::

:::note
**Create a Member role account for the owner**

n8n recommends that owners create a second account with the **Member** role for themselves. Owners can see and edit all workflows, credentials, and projects. However, there is no way to see who created a particular workflow, so there is a risk of overriding other people's work if you build and edit workflows as an owner.
:::

| Permission                                                                                             | Owner | Admin | Member | Chat user |
| ------------------------------------------------------------------------------------------------------ | ----- | ----- | ------ | --------- |
| Manage own email and password                                                                          | ✅     | ✅     | ✅      | ✅         |
| Manage own workflows                                                                                   | ✅     | ✅     | ✅      | ❌         |
| View, create, and use tags                                                                             | ✅     | ✅     | ✅      | ❌         |
| Delete tags                                                                                            | ✅     | ✅     | ❌      | ❌         |
| View and share all workflows                                                                           | ✅     | ✅     | ❌      | ❌         |
| View, edit, and share all credentials                                                                  | ✅     | ✅     | ❌      | ❌         |
| Set up and use [Source control](/administer/use-source-control-and-environments/) | ✅     | ✅     | ❌      | ❌         |
| Create [projects](/administer/manage-users-and-access/organize-work-in-projects/) | ✅     | ✅     | ❌      | ❌         |
| View all projects                                                                                      | ✅     | ✅     | ❌      | ❌         |
| Add and remove users                                                                                   | ✅     | ✅     | ❌      | ❌         |
| Access the n8n Cloud console                                                                           | ✅     | ❌     | ❌      | ❌         |

## Assign an instance role <a id="assign-an-instance-role"></a>

Instance owners and instance admins can change a user's instance role.

To assign an instance role:

1. Go to **Instance settings** > **Users**.
2. Find the user you want to update.
3. Select the user's current role to open the role dropdown.
4. Select the new role.

You can't change your own role or the owner's role. While SAML or OIDC assigns instance roles, n8n blocks role changes in **Instance settings** > **Users**. Refer to [Verify user identity](/administer/manage-users-and-access/verify-user-identity/).

To assign a custom instance role, refer to [Assign a custom instance role to users](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles/#assign-a-custom-instance-role-to-users).

## Chat user role

The Chat user role is for people who only need to use n8n through Chat. Chat users can't build workflows or access other n8n features.

**Chat users can:**

* Send messages in Chat.
* Create, edit, and delete their own Chat agents.
* Run the workflows and agents that are shared with them in Chat.

**Chat users can't:**

* Create, view, or edit workflows or credentials.
* Create projects or view projects they don't belong to.
* Create API keys.
* Use some Chat tool types. Refer to the Chat documentation for details.

When the Chat feature is enabled, n8n opens Chat for Chat users after they sign in.

**Change a user's role to or from Chat user**

Changing the role of a user to Chat user has these effects:

* n8n removes the user from all projects they share with others. If the user is the only admin of a project, n8n blocks the change. Assign another admin to the project first.
* The user's personal project becomes read-only.
* n8n deletes all API keys of the user.
* Changing a Chat user to another role gives the user ownership of their personal project again. n8n doesn't restore the projects or API keys the user lost when they became a Chat user.

## Custom instance roles <a id="custom-instance-roles"></a>

If the built-in roles don't match your access needs, you can create custom instance roles with granular permissions. Custom instance roles let you grant specific instance-level capabilities (such as managing users, tags, or API keys) without giving full Admin access.

Refer to [Create custom instance roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles/) for instructions on creating and managing them.

## Related resources

* [Manage users and access](/administer/manage-users-and-access/)
* [Set up user management](/administer/manage-users-and-access/manage-users/set-up-user-management/)
* [Add and remove users](/administer/manage-users-and-access/manage-users/add-and-remove-users/)
* [Set permissions and roles (RBAC)](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)
* [Verify user identity](/administer/manage-users-and-access/verify-user-identity/)
* [Follow best practices](/administer/manage-users-and-access/follow-best-practices/)

