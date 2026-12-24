---
title: "Microsoft Azure Monitor credentials"
---


Documentation for the Microsoft Azure Monitor credentials. Use these credentials to authenticate Microsoft Azure Monitor in n8n, a workflow automation platform.

You can use these credentials to authenticate when using the [HTTP Request node](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) to make a [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/).

## Prerequisites <a id="prerequisites"></a>

* Create a Microsoft Azure account or subscription
* An app registered in Microsoft Entra ID

## Supported authentication methods <a id="supported-authentication-methods"></a>

* OAuth2

## Related resources <a id="related-resources"></a>

Refer to [Microsoft Azure Monitor's API documentation](https://learn.microsoft.com/en-us/azure/azure-monitor/azure-monitor-rest-api-index) for more information about the service.

## Using OAuth2 <a id="using-oauth2"></a>

To configure this credential, you'll need a Microsoft Azure account and:

* A **Client ID**
* A **Client Secret**
* A **Tenant ID**
* The **Resource** you plan to access

Refer to [Microsoft Azure Monitor's API documentation](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/api/access-api?tabs=rest#set-up-authentication) for more information about authenticating to the service.

