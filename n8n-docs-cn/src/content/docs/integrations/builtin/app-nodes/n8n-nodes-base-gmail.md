---
title: "Gmail"
---


Learn how to use the Gmail node in n8n. Follow technical documentation to integrate Gmail node into your workflows.

Use the Gmail node to automate work in Gmail, and integrate Gmail with other applications. n8n has built-in support for a wide range of Gmail features, including creating, updating, deleting, and getting drafts, messages, labels, and threads.

On this page, you'll find a list of operations the Gmail node supports and links to more resources.

:::note
**Credentials**

Refer to [Google credentials](/integrations/builtin/credentials/google/) for guidance on setting up authentication.
:::

:::note
**This node can be used as an AI tool**

This node can be used to enhance the capabilities of an AI agent. When used in this way, many parameters can be set automatically, or with information directed by AI - find out more in the [AI tool parameters documentation](/build/integrate-ai/ai-examples/use-ai-for-parameters/).
:::

## Node versions

This page describes **node version 2.3**, the default for new **Gmail** nodes.

| Node version             | Status    | Available from | Change type                                       | Summary                                                                                    |
| ------------------------ | --------- | -------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [2.3](#node-version-2.3) | Default   | n8n 3.7.0      | Breaking, Output changed, Added, Removed, Renamed | Custom forms add **Custom Field Name** and remove the **Multiple Choice** dropdown option. |
| 2.2                      | Supported | n8n 1.123.0    | Not documented yet                                | Not documented yet                                                                         |
| 2.1                      | Supported | n8n 1.10.0     | Not documented yet                                | Not documented yet                                                                         |
| 2                        | Supported | n8n 0.194.0    | Not documented yet                                | Not documented yet                                                                         |
| 1                        | Supported | n8n 0.78.0     | Not documented yet                                | Not documented yet                                                                         |

For what each status means and how to move to a newer node version, refer to [Node versions](/integrations/builtin/node-versions/).

### Choose a node version

* **New workflows**: use node version 2.3.
* **Existing workflows on node version 2.2**: node version 2.3 has a **Breaking** change. Add a new **Gmail** node and set it up again. In the custom form of the **Send and Wait for Response** operation, the **Multiple Choice** option of **Dropdown** elements no longer exists, so use a **Checkboxes** element instead. A **Custom Field Name** changes where the answer appears in the output.
* **Existing workflows on node versions 2.1, 2 and 1**: to use node version 2.3, add a new **Gmail** node and set it up again. This page doesn't list the changes up to node version 2.2, so check every parameter of the new node.

## Operations <a id="operations"></a>

* **Draft**
  * [**Create**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/draft-operations/#create-a-draft) a draft
  * [**Delete**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/draft-operations/#delete-a-draft) a draft
  * [**Get**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/draft-operations/#get-a-draft) a draft
  * [**Get Many**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/draft-operations/#get-many-drafts) drafts
* **Label**
  * [**Create**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/label-operations/#create-a-label) a label
  * [**Delete**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/label-operations/#delete-a-label) a label
  * [**Get**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/label-operations/#get-a-label) a label
  * [**Get Many**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/label-operations/#get-many-labels) labels
* **Message**
  * [**Add Label**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#add-label-to-a-message) to a message
  * [**Delete**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#delete-a-message) a message
  * [**Get**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#get-a-message) a message
  * [**Get Many**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#get-many-messages) messages
  * [**Mark as Read**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#mark-as-read)
  * [**Mark as Unread**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#mark-as-unread)
  * [**Remove Label**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#remove-label-from-a-message) from a message
  * [**Reply**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#reply-to-a-message) to a message
  * [**Send**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#send-a-message) a message
* **Thread**
  * [**Add Label**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#add-label-to-a-thread) to a thread
  * [**Delete**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#delete-a-thread) a thread
  * [**Get**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#get-a-thread) a thread
  * [**Get Many**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#get-many-threads) threads
  * [**Remove Label**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#remove-label-from-a-thread) from thread
  * [**Reply**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#reply-to-a-message) to a message
  * [**Trash**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#trash-a-thread) a thread
  * [**Untrash**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#untrash-a-thread) a thread

## Templates and examples <a id="templates-and-examples"></a>

[Browse Gmail integration templates](https://n8n.io/integrations/gmail) or [search all templates](https://n8n.io/workflows/)

## Related resources <a id="related-resources"></a>

Refer to Google's [Gmail API documentation](https://developers.google.com/gmail/api) for detailed information about the API that this node integrates with.

n8n provides a trigger node for Gmail. See the [Gmail Trigger node docs](/integrations/builtin/trigger-nodes/n8n-nodes-base-gmailtrigger/).

### What to do if your operation isn't supported <a id="what-to-do-if-your-operation-isnt-supported"></a>

If this node doesn't support the operation you want to do, you can use the [HTTP Request node](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) to call the service's API.

You can use the credential you created for this service in the HTTP Request node:

1. In the HTTP Request node, select **Authentication** > **Predefined Credential Type**.
2. Select the service you want to connect to.
3. Select your credential.

Refer to [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/) for more information.

## Common issues <a id="common-issues"></a>

For common errors or issues and suggested resolution steps, refer to [Common Issues](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/common-issues/).

## Version history

Newest node version first. Each entry lists only what changed from the previous node version. Each **Upgrade from** note says what to check in the new node when you [move to a newer node version](/integrations/builtin/node-versions/#move-to-a-newer-node-version).

Earlier node versions aren't documented yet.

### Node version 2.3

Available from n8n 3.7.0. Default for new nodes.

These changes apply to the **Send and Wait for Response** operation with **Response Type** set to **Custom Form**.

* **Breaking**: a **Dropdown** element with **Multiple Choice** turned on doesn't carry over. Rebuild it as a **Checkboxes** element.
* **Output changed**: when a form element has a **Custom Field Name**, the node returns its answer in `data` under that name instead of under the **Label**.
* **Added**: **Custom Field Name** for every form element type except **Custom HTML**. It sets the name of the field, used in input attributes and referenced by the workflow.
* **Removed**: the **Multiple Choice** option of **Dropdown** elements. To let users select several options, use a **Checkboxes** element.
* **Renamed**: **Field Name** becomes **Label**. For a **Hidden Field** element, **Field Name** becomes **Custom Field Name**.
* **Renamed**: optional form element settings move behind **Add Attributes**. Each form element shows only its required settings and the settings you set.

**Upgrade from node version 2.2**: set up each custom form element again in the new node. Replace a **Dropdown** element that has **Multiple Choice** turned on with a **Checkboxes** element. If you set a **Custom Field Name**, update the expressions in later nodes that read that answer.

