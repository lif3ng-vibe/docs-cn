---
title: "Security"
---


You can secure a self-hosted n8n instance to protect credentials and workflow data: run a security audit, set up SSL and SSO, restrict nodes and the public API, and redact execution data.

Securing your n8n instance can take several forms.

## In this section

* [Security checklist for production](/deploy/host-n8n/configure-n8n/security/security-checklist/): check the network, secrets, access, and operations settings that secure a production instance.
* [Manage security policies](/deploy/host-n8n/configure-n8n/security/manage-security-policies/): manage instance-wide security policies including MFA enforcement and personal space controls.
* [Run security audits](/deploy/host-n8n/configure-n8n/security/run-security-audits/): run a security audit to identify security risks.
* [Set up SSL](/deploy/host-n8n/configure-n8n/security/set-up-ssl/): enforce secure connections.
* [Configure SSO](/deploy/host-n8n/configure-n8n/security/configure-sso/): set up SAML or OIDC Single Sign-On.
* [Rotate encryption keys](/deploy/host-n8n/configure-n8n/security/rotate-encryption-keys/): periodically replace the key that encrypts credentials and other sensitive data.
* [Decrypt OAuth 2.0 tokens with JWE](/deploy/host-n8n/configure-n8n/security/decrypt-oauth-20-tokens-with-jwe/): let your identity provider encrypt access and ID tokens that only your instance can decrypt.
* [Harden task runners](/deploy/host-n8n/configure-n8n/security/harden-task-runners/): better isolation for Code node executions.
* [Redact execution data](/deploy/host-n8n/configure-n8n/security/redact-execution-data/): hide input and output data from workflow executions.
* [Disable the public API](/deploy/host-n8n/configure-n8n/security/disable-the-public-api/): prevent others from using the n8n public REST API.
* [Control telemetry](/deploy/host-n8n/configure-n8n/security/control-telemetry/): opt out of the anonymous data n8n collects automatically.
* [Block specific nodes](/deploy/host-n8n/configure-n8n/security/block-specific-nodes/): prevent your n8n users from accessing specific nodes.
* [Enable SSRF protection](/deploy/host-n8n/configure-n8n/security/enable-ssrf-protection/): control which hosts and IP ranges workflow nodes can connect to.
* [Verify user emails](/deploy/host-n8n/configure-n8n/security/verify-user-emails/): restrict account registration to email-verified users.

## Related resources

* [Configure n8n](/deploy/host-n8n/configure-n8n/)
* [Set up token exchange](/deploy/host-n8n/deploy-as-an-oem-integration/set-up-token-exchange/): authenticate users from your own identity provider when embedding n8n.
* [Require two-factor auth](/administer/manage-users-and-access/verify-user-identity/require-two-factor-auth/): enable 2FA for your users.

