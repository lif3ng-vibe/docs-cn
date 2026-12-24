---
title: "Add and remove users"
---


Invite users to your n8n instance, resend pending invitations, and delete users you no longer need.

:::note
**Feature availability**

User management, including adding and removing users, is available on:

* **n8n Cloud:** Starter, Pro, Enterprise
* **Self-hosted:** Community, Registered Community, Business, Enterprise
  :::

You must be an instance owner or instance admin to add and remove users. On Enterprise, custom instance roles with the **Members** > **Manage** permission can too.

The **Instance settings** > **Users** page shows all users, including ones with pending invitations.

If you use SAML or OIDC single sign-on on an Enterprise plan with SCIM enabled, your identity provider can create, update, and deactivate n8n users for you. See [Provision users with SCIM](/administer/manage-users-and-access/verify-user-identity/provision-users-with-scim/).

## Invite a user <a id="invite-a-user"></a>

1. Sign in to your n8n instance with an account that has the **Owner** or **Admin** instance role, or a custom instance role with the **Members** > **Manage** permission. On n8n Cloud, if you're in the n8n Cloud console, select **Open instance** on the **Overview** page.
2. Select **Instance settings** at the bottom of the left menu.
3. Select **Users** to go to the **Users** page.
4. Select **Invite**.
5. Enter the new user's email address.
6. Select **Invite user**. n8n sends an email with a link for the new user to join.

## Resend an invitation to a pending user <a id="resend-an-invitation-to-a-pending-user"></a>

Select the **Options menu** <img src="https://1614847662-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FwMJrGrimpx3PxCJpUswm%2Fuploads%2Fgit-blob-f19a4d097d364587b73864eaed77b12bfd8f516b%2Fthree-dot-options-menu.png?alt=media" alt="Options menu icon" data-size="line"> by the user, then select **Resend invite**.

## Delete a user <a id="delete-a-user"></a>

1. Select the **Options menu** <img src="https://1614847662-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FwMJrGrimpx3PxCJpUswm%2Fuploads%2Fgit-blob-f19a4d097d364587b73864eaed77b12bfd8f516b%2Fthree-dot-options-menu.png?alt=media" alt="Options menu icon" data-size="line"> for the user you want to delete, then select **Delete user**.
2. Confirm you want to delete them.
3. If they're an active user, n8n asks what should happen to their data. Choose one of the following:
   * **Transfer their workflows, credentials, and data tables to another user or project**: n8n prompts you to choose the user or project to move the data to.
   * **Delete their workflows, credentials, and data tables**: n8n permanently deletes the data.

:::caution
**Deleting a user with the API**

When you delete a user with the API (`DELETE /users/{userId}`), n8n permanently deletes their data unless you pass the `transferId` query parameter. Set `transferId` to the ID of the project to transfer data to. Refer to the [API reference](https://docs.n8n.io/connect/n8n-api/access-and-organization/users) for full, up-to-date information.
:::

## Related resources

* [Manage users](/administer/manage-users-and-access/manage-users/)
* [Set up user management](/administer/manage-users-and-access/manage-users/set-up-user-management/)
* [Understand instance roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)

