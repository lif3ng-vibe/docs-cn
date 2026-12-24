---
title: "Dropbox"
---


Learn how to use the Dropbox node in n8n. Follow technical documentation to integrate Dropbox node into your workflows.

Use the Dropbox node to automate work in Dropbox, and integrate Dropbox with other applications. n8n has built-in support for a wide range of Dropbox features, including creating, downloading, moving, and copying files and folders.

On this page, you'll find a list of operations the Dropbox node supports and links to more resources.

:::note
**Credentials**

Refer to [Dropbox credentials](/integrations/builtin/credentials/dropbox/) for guidance on setting up authentication.
:::

:::note
**This node can be used as an AI tool**

This node can be used to enhance the capabilities of an AI agent. When used in this way, many parameters can be set automatically, or with information directed by AI - find out more in the [AI tool parameters documentation](/build/integrate-ai/ai-examples/use-ai-for-parameters/).
:::

## Operations <a id="operations"></a>

* File
  * Copy a file
  * Delete a file
  * Download a file
  * Move a file
  * Upload a file
* Folder
  * Copy a folder
  * Create a folder
  * Delete a folder
  * Return the files and folders in a given folder
  * Move a folder
* Search
  * Query

## Templates and examples <a id="templates-and-examples"></a>

[Browse Dropbox node documentation integration templates](https://n8n.io/integrations/dropbox) or [search all templates](https://n8n.io/workflows/)

### What to do if your operation isn't supported <a id="what-to-do-if-your-operation-isnt-supported"></a>

If this node doesn't support the operation you want to do, you can use the [HTTP Request node](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) to call the service's API.

You can use the credential you created for this service in the HTTP Request node:

1. In the HTTP Request node, select **Authentication** > **Predefined Credential Type**.
2. Select the service you want to connect to.
3. Select your credential.

Refer to [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/) for more information.

