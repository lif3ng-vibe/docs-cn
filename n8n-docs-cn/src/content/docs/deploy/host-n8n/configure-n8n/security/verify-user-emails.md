---
title: "Verify user emails"
description: "Require all new accounts to be verified by email."
---


Require all new accounts to be verified by email.

You can require all new accounts to be verified by email. This prevents malicious admins from registering accounts without email verification.

## Prerequisites <a id="prerequisites"></a>

* SMTP must be set up and n8n must be able to send emails.

## How to restrict account registration <a id="how-to-restrict-account-registration"></a>

Set the environment variable `N8N_INVITE_LINKS_EMAIL_ONLY` to `true`. This locks down your instance so that only users with verified email addresses can register.

For more details on configuring SMTP, see [Set up SMTP](/deploy/host-n8n/configure-n8n/user-management/#step-one-smtp).

## Related resources

* [Security](/deploy/host-n8n/configure-n8n/security/)

