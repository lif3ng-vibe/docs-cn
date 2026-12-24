---
title: "Manage users"
description: "Set up user management, invite users, and delete users in n8n."
---


Set up user management, invite users, and delete users in n8n.

You manage who can access your n8n instance from the **Instance settings** > **Users** page, which lists all users, including ones with pending invitations.

:::note
**Feature availability**

User management, including adding and removing users, is available on:

* **n8n Cloud:** Starter, Pro, Enterprise
* **Self-hosted:** Community, Registered Community, Business, Enterprise
  :::

## Who can manage users <a id="who-can-manage-users"></a>

Your [instance role](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/) decides whether you can add and remove users, and set up user management:

* **Owner and Admin:** can invite users, resend invitations, and delete users. On plans without the Admin role, only the owner can do these things.
* **Member and Chat user:** can't add or remove users.
* **Custom instance roles:** on Enterprise, you can give a role the **Members** > **Manage** permission to let its users invite, remove, and update users without making them Admins. Refer to [Create custom instance roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles/).

The owner sets up user management for the first time. n8n doesn't let you delete the owner.

If SSO is your authentication method, your identity provider manages your users and n8n blocks invitations. Some SAML and OIDC setups that use SCIM are an exception. Refer to [Verify user identity](/administer/manage-users-and-access/verify-user-identity/).

## In this section

* [Set up user management](/administer/manage-users-and-access/manage-users/set-up-user-management/): set up user management on n8n Cloud or on a self-hosted instance.
* [Add and remove users](/administer/manage-users-and-access/manage-users/add-and-remove-users/): invite users, resend pending invitations, and delete users.

## Related resources

* [Manage users and access](/administer/manage-users-and-access/)
* [Organize work in projects](/administer/manage-users-and-access/organize-work-in-projects/)
* [Set permissions and roles (RBAC)](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)
* [Verify user identity](/administer/manage-users-and-access/verify-user-identity/)
* [Node and credential policies](/administer/policies-and-limits/control-node-availability/)
* [Follow best practices](/administer/manage-users-and-access/follow-best-practices/)

