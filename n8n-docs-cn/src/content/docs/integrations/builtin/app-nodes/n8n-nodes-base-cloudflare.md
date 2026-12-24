---
title: "Cloudflare"
---


Learn how to use the Cloudflare node in n8n. Follow technical documentation to integrate Cloudflare node into your workflows.

Use the Cloudflare node to automate work in Cloudflare, and integrate Cloudflare with other applications. n8n has built-in support for a wide range of Cloudflare features, including deleting, getting, and uploading zone certificates.

On this page, you'll find a list of operations the Cloudflare node supports and links to more resources.

:::note
**Credentials**

Refer to [Cloudflare credentials](/integrations/builtin/credentials/cloudflare/) for guidance on setting up authentication.
:::

## Operations <a id="operations"></a>

* Zone Certificate
  * Delete
  * Get
  * Get Many
  * Upload

## Templates and examples <a id="templates-and-examples"></a>

[Browse Cloudflare node documentation integration templates](https://n8n.io/integrations/cloudflare) or [search all templates](https://n8n.io/workflows/)

## Related resources <a id="related-resources"></a>

Refer to [Cloudflare's API documentation on zone-level authentication](https://api.cloudflare.com/#zone-level-authenticated-origin-pulls-properties) for more information on this service.

### What to do if your operation isn't supported <a id="what-to-do-if-your-operation-isnt-supported"></a>

If this node doesn't support the operation you want to do, you can use the [HTTP Request node](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) to call the service's API.

You can use the credential you created for this service in the HTTP Request node:

1. In the HTTP Request node, select **Authentication** > **Predefined Credential Type**.
2. Select the service you want to connect to.
3. Select your credential.

Refer to [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/) for more information.

