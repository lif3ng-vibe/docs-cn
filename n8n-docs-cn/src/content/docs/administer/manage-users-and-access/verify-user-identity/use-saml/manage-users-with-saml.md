---
title: "Manage users with SAML"
description: "How to manage users and user logins with SAML enabled."
---


How to manage users and user logins with SAML enabled.

When SAML is enabled, you can exempt individual users from SAML sign-in and remove users you've deleted from your IdP.

:::note
**Feature availability**

SAML is available on:

* **n8n Cloud:** Enterprise
* **Self-hosted:** Business, Enterprise

You need to be an instance owner or admin to enable and configure SAML.
:::

## Exempt users from SAML <a id="exempt-users-from-saml"></a>

You can allow users to log in without using SAML. To do this:

1. Go to **Instance settings** > **Users**.
2. Select the menu icon by the user you want to exempt from SAML.
3. Select **Allow Manual Login**.

## Deleting users <a id="deleting-users"></a>

If you remove a user from your IdP, they remain logged in to n8n. You need to manually remove them from n8n as well. Refer to [Manage users](/administer/manage-users-and-access/manage-users/add-and-remove-users/) for guidance on deleting users.

## Related resources

* [Use SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/)
* [Set up SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-saml/)
* [Okta Workforce Identity SAML setup](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-okta-workforce-identity-saml/)
* [Azure AD SAML setup](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-azure-ad-saml/)
* [Troubleshoot SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/troubleshoot-saml/)

