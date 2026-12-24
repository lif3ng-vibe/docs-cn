---
title: "Todoist credentials"
---


Documentation for Todoist credentials. Use these credentials to authenticate Todoist in n8n, a workflow automation platform.

You can use these credentials to authenticate the following nodes:

* [Todoist](/integrations/builtin/app-nodes/n8n-nodes-base-todoist/)

## Supported authentication methods <a id="supported-authentication-methods"></a>

* API key
* OAuth2

## Related resources <a id="related-resources"></a>

Refer to [Todoist's REST API documentation](https://developer.todoist.com/rest/v2/#overview) for more information about the service.

## Using API key <a id="using-api-key"></a>

To configure this credential, you'll need a [Todoist](https://todoist.com/) account and:

* An **API Key**

To get your **API Key**:

1. In Todoist, open your [**Settings > Integrations**](https://app.todoist.com/app/settings/integrations).
2. Select the **Developer** tab.
3. Copy your **API token** and enter it as the **API Key** in your n8n credential.

Refer to [Find your API token](https://todoist.com/help/articles/find-your-api-token-Jpzx9IIlB) for more information.

## Using OAuth2 <a id="using-oauth2"></a>

:::note
**Note for n8n Cloud users**

n8n Cloud users don't need to provide connection details. Select **Connect my account** to connect through your browser.
:::

If you're [self-hosting](/deploy/host-n8n/) n8n, you can connect without a Todoist app of your own. Select **Automatic (recommended)**, then **Connect my account**, and n8n registers itself with Todoist. The **Automatic (recommended)** option is available from n8n 2.49.0 and n8n 3.2.2. New credentials start on this option. Existing credentials stay on **Custom OAuth2** until you switch them. Refer to [Automatic OAuth client registration](/administer/manage-credentials/automatic-oauth-client-registration/).

To use your own Todoist app instead, select **Custom OAuth2**. You'll need a [Todoist](https://todoist.com/) account and:

* A **Client ID**
* A **Client Secret**

Get both by creating an application:

1. Open the Todoist [App Management Console](https://developer.todoist.com/appconsole.html).
2. Select **Create a new app**.
3. Enter an **App name** for your app, like `n8n integration`.
4. Select **Create app**.
5. Copy the n8n **OAuth Redirect URL** and enter it as the **OAuth redirect URL** in Todoist.
6. Copy the **Client ID** from Todoist and enter it in your n8n credential.
7. Copy the **Client Secret** from Todoist and enter it in your n8n credential.
8. Configure the rest of your Todoist app as it makes sense for your use case.

Refer to the Todoist [Authorization Guide](https://developer.todoist.com/guides/#authorization) for more information.

