---
title: "Require two-factor auth"
description: "How to enable 2FA for your n8n account"
---


How to enable 2FA for your n8n account

Two-factor authentication (2FA) adds a second authentication method on top of username and password. This increases account security. n8n supports 2FA using an authenticator app.

## Enable 2FA <a id="enable-2fa"></a>

You need an authenticator app on your phone.

To enable 2FA in n8n:

1. Select your name or avatar at the bottom of the left menu, then select **Personal settings**.
2. Select **Enable 2FA**. n8n opens a modal with a QR code.
3. Scan the QR code in your authenticator app.
4. Enter the code from your app in **Code from authenticator app**.
5. Select **Continue**. n8n displays recovery codes.
6. Save the recovery codes. You need these to regain access to your account if you lose your authenticator.

## Disable 2FA for your instance <a id="disable-2fa-for-your-instance"></a>

Self-hosted users can configure their n8n instance to disable 2FA for all users by setting `N8N_MFA_ENABLED` to false. Note that n8n ignores this if existing users have 2FA enabled. Refer to [Configuration methods](/deploy/host-n8n/configure-n8n/basic-configuration/) for more information on configuring your n8n instance with environment variables.

## Related resources

* [Verify user identity](/administer/manage-users-and-access/verify-user-identity/)
* [Connect LDAP](/administer/manage-users-and-access/verify-user-identity/connect-ldap/)
* [Use SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/)
* [Use OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/)
* [Provision users with SCIM](/administer/manage-users-and-access/verify-user-identity/provision-users-with-scim/)

