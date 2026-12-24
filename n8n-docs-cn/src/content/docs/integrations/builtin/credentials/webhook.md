---
title: "Webhook credentials"
---


Documentation for Webhook credentials. Use these credentials to authenticate Webhook in n8n, a workflow automation platform.

You can use these credentials to authenticate the following nodes:

* [Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/)

## Prerequisites <a id="prerequisites"></a>

You must use the authentication method required by the app or service you want to query.

## Supported authentication methods <a id="supported-authentication-methods"></a>

* Basic auth
* Header auth
* JWT auth
* n8n User Auth (OAuth2)
* None

### Using basic auth <a id="using-basic-auth"></a>

Use this generic authentication if your app or service supports basic authentication.

To configure this credential, enter:

* The **Username** you use to access the app or service your HTTP Request is targeting
* The **Password** that goes with that username

### Using header auth <a id="using-header-auth"></a>

Use this generic authentication if your app or service supports header authentication.

To configure this credential, enter:

* The header **Name** you need to pass to the app or service your HTTP request is targeting
* The **Value** for the header

Read more about [HTTP headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers#authentication)

## Using n8n User Auth (OAuth2)

This method doesn't use a credential. By default, only users of this n8n instance can call the webhook. Each call needs an OAuth2 bearer token that the instance issues, and the workflow runs as the calling user. Refer to [Using n8n User Auth (OAuth2)](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/#using-n8n-user-auth-oauth2) to set it up, and to [Calling a webhook that uses n8n User Auth (OAuth2)](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/#calling-a-webhook-that-uses-n8n-user-auth-oauth2) to call the webhook from your own application.

## Using JWT auth <a id="using-jwt-auth"></a>

[**JWT Auth**](https://jwt.io/introduction/) is a method of authentication that uses JSON Web Tokens (JWT) to digitally sign data. This authentication method uses the **JWT credential** and can use either a **Passphrase** or **PEM Key** as key type. Refer to [JWT credential](/integrations/builtin/credentials/jwt/) for more information.

