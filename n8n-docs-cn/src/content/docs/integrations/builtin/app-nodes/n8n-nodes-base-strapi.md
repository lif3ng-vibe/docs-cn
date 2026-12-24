---
title: "Strapi"
---


Learn how to use the Strapi node in n8n. Follow technical documentation to integrate Strapi node into your workflows.

Use the Strapi node to automate work in Strapi, and integrate Strapi with other applications. n8n has built-in support for a wide range of Strapi features, including creating and deleting entries.

On this page, you'll find a list of operations the Strapi node supports and links to more resources.

:::note
**Credentials**

Refer to [Strapi credentials](/integrations/builtin/credentials/strapi/) for guidance on setting up authentication.
:::

## Operations <a id="operations"></a>

* Entry
  * Create
  * Delete
  * Get
  * Get Many
  * Update

## Templates and examples <a id="templates-and-examples"></a>

[Browse Strapi node documentation integration templates](https://n8n.io/integrations/strapi) or [search all templates](https://n8n.io/workflows/)

## Related resources <a id="related-resources"></a>

Refer to [Strapi's documentation](https://docs.strapi.io/dev-docs/api/rest) for more information about the service.

### What to do if your operation isn't supported <a id="what-to-do-if-your-operation-isnt-supported"></a>

If this node doesn't support the operation you want to do, you can use the [HTTP Request node](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) to call the service's API.

You can use the credential you created for this service in the HTTP Request node:

1. In the HTTP Request node, select **Authentication** > **Predefined Credential Type**.
2. Select the service you want to connect to.
3. Select your credential.

Refer to [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/) for more information.

