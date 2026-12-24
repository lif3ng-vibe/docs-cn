---
title: "Google Business Profile"
---


Learn how to use the Google Business Profile node in n8n. Follow technical documentation to integrate Google Business Profile node into your workflows.

Use the Google Business Profile node to automate work in Google Business Profile and integrate Google Business Profile with other applications. n8n has built-in support for a wide range of Google Business Profile features, which includes creating, updating, and deleting posts and reviews.

On this page, you'll find a list of operations the Google Business Profile node supports, and links to more resources.

:::note
**Credentials**

Refer to the [Google credentials documentation](/integrations/builtin/credentials/google/) for authentication information for this node.
:::

## Operations <a id="operations"></a>

* Post
  * Create
  * Delete
  * Get
  * Get Many
  * Update
* Review
  * Delete Reply
  * Get
  * Get Many
  * Reply

## Templates and examples <a id="templates-and-examples"></a>

[Browse Google Business Profile node documentation integration templates](https://n8n.io/integrations/google-business-profile) or [search all templates](https://n8n.io/workflows/)

## Related resources <a id="related-resources"></a>

n8n provides a trigger node for Google Business Profile. Refer to the [Google Business Profile Trigger node documentation](/integrations/builtin/trigger-nodes/n8n-nodes-base-googlebusinessprofiletrigger/) for more information.

Refer to [Google Business Profile's documentation](https://developers.google.com/my-business/reference/rest) for more information about the service.

### What to do if your operation isn't supported <a id="what-to-do-if-your-operation-isnt-supported"></a>

If this node doesn't support the operation you want to do, you can use the [HTTP Request node](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) to call the service's API.

You can use the credential you created for this service in the HTTP Request node:

1. In the HTTP Request node, select **Authentication** > **Predefined Credential Type**.
2. Select the service you want to connect to.
3. Select your credential.

Refer to [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/) for more information.

