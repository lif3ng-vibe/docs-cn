---
title: "Mailchimp credentials"
---


Documentation for Mailchimp credentials. Use these credentials to authenticate Mailchimp in n8n, a workflow automation platform.

You can use these credentials to authenticate the following nodes:

* [Mailchimp](/integrations/builtin/app-nodes/n8n-nodes-base-mailchimp/)
* [Mailchimp Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-mailchimptrigger/)

## Prerequisites <a id="prerequisites"></a>

Create a [Mailchimp](https://www.mailchimp.com/) account.

## Supported authentication methods <a id="supported-authentication-methods"></a>

* API key
* OAuth2

Refer to [Selecting an authentication method](#selecting-an-authentication-method) for guidance on which method to use.

## Related resources <a id="related-resources"></a>

Refer to [Mailchimp's API documentation](https://mailchimp.com/developer/marketing/api/) for more information about the service.

## Using API key <a id="using-api-key"></a>

To configure this credential, you'll need:

* An **API Key**: Generate an API key in the [API keys section](https://us1.admin.mailchimp.com/account/api/) of your Mailchimp account. Refer to [Mailchimp's Generate your API key documentation](https://mailchimp.com/developer/marketing/build/get-started/generate-your-api-key) for more detailed instructions.

## Using OAuth2 <a id="using-oauth2"></a>

:::note
**Note for n8n Cloud users**

n8n Cloud users don't need to provide connection details. Select **Connect my account** to connect through your browser.
:::

If you need to configure OAuth2 from scratch, [register an application](https://mailchimp.com/developer/marketing/build/start-developing/set-up-an-oauth-app). Refer to the [Mailchimp OAuth2 documentation](https://mailchimp.com/developer/marketing/api-concepts/authentication/oauth-2) for more information.

## Selecting an authentication method <a id="selecting-an-authentication-method"></a>

Mailchimp suggests using an API key if you're only accessing your own Mailchimp account's data:

> Use an API key if you're writing code that tightly couples *your* application's data to *your* Mailchimp account's data. If you ever need to access *someone else's* Mailchimp account's data, you should be using OAuth 2 ([source](https://mailchimp.com/developer/marketing/api-concepts/authentication))

