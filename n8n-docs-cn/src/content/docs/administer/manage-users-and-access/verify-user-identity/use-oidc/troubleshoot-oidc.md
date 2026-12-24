---
title: "Troubleshoot OIDC"
description: "Things to be aware of and troubleshooting OIDC within n8n"
---


Things to be aware of and troubleshooting OIDC within n8n

Troubleshooting OIDC SSO helps you find and fix problems when single sign-on (SSO) with OpenID Connect (OIDC) doesn't work in n8n.

:::note
**Feature availability**

OIDC is available on:

* **n8n Cloud:** Enterprise
* **Self-hosted:** Enterprise

You need to be an instance owner or admin to enable and configure OIDC.
:::

## Known issues <a id="known-issues"></a>

### PKCE not supported <a id="pkce-not-supported"></a>

OIDC providers that require PKCE (Proof Key for Code Exchange) may fail authentication or reject n8n's authorization requests. n8n's current OIDC implementation doesn't support PKCE.

The only work around is to configure your OIDC provider to not require PKCE for the n8n client if this option is available in your providers settings.

n8n plans on adding PKCE support in a future release

## Related resources

* [Use OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/)
* [Set up OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/set-up-oidc/)

