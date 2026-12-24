---
title: "Trellix ePO credentials"
---


Documentation for the Trellix ePO credentials. Use these credentials to authenticate Trellix ePO in n8n, a workflow automation platform.

You can use these credentials to authenticate when using the [HTTP Request node](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) to make a [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/).

## Prerequisites <a id="prerequisites"></a>

Create a [Trellix ePolicy Orchestrator](https://www.trellix.com/products/epo/) account.

## Supported authentication methods <a id="supported-authentication-methods"></a>

* Basic auth

## Related resources <a id="related-resources"></a>

Refer to [Trellix ePO's documentation](https://docs.trellix.com/docs/trellix-epolicy-orchestrator-on-prem-web-api-scripting-reference-guide) for more information about the service.

This is a credential-only node. Refer to [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/) to learn more. View [example workflows and related content](https://n8n.io/integrations/trellix-epo/) on n8n's website.

## Using basic auth <a id="using-basic-auth"></a>

To configure this credential, you'll need:

* A **Username** to connect as.
* A **Password** for that user account.

n8n uses these fields to build the `-u` parameter in the format of `-u username:pw`. Refer to [Web API basics](https://docs.trellix.com/docs/web-api-basics) for more information.

