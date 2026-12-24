---
title: "Google Chat"
---


Learn how to use the Google Chat node in n8n. Follow technical documentation to integrate Google Chat node into your workflows.

Use the Google Chat node to automate work in Google Chat, and integrate Google Chat with other applications. n8n has built-in support for a wide range of Google Chat features, including getting membership and spaces, as well as creating and deleting messages.

On this page, you'll find a list of operations the Google Chat node supports and links to more resources.

:::note
**Credentials**

Refer to [Google credentials](/integrations/builtin/credentials/google/) for guidance on setting up authentication.
:::

:::note
**This node can be used as an AI tool**

This node can be used to enhance the capabilities of an AI agent. When used in this way, many parameters can be set automatically, or with information directed by AI - find out more in the [AI tool parameters documentation](/build/integrate-ai/ai-examples/use-ai-for-parameters/).
:::

:::note
**Human-in-the-loop for AI tool calls**

This node can be used as a human review step for AI Agent tool calls. When configured this way, the AI Agent will pause and request human approval through this service before executing tools that require oversight. Learn more in [Human-in-the-loop for AI tool calls](/build/integrate-ai/ai-examples/human-in-the-loop-for-tools/).
:::

## Node versions

This page describes **node version 1.1**, the default for new **Google Chat** nodes.

| Node version             | Status    | Available from | Change type                                       | Summary                                                                                    |
| ------------------------ | --------- | -------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [1.1](#node-version-1.1) | Default   | n8n 3.7.0      | Breaking, Output changed, Added, Removed, Renamed | Custom forms add **Custom Field Name** and remove the **Multiple Choice** dropdown option. |
| 1                        | Supported | n8n 0.164.0    | Not documented yet                                | Not documented yet                                                                         |

For what each status means and how to move to a newer node version, refer to [Node versions](/integrations/builtin/node-versions/).

### Choose a node version

* **New workflows**: use node version 1.1.
* **Existing workflows on node version 1**: node version 1.1 has a **Breaking** change. Add a new **Google Chat** node and set it up again. In the custom form of the **Send and Wait for Response** operation, the **Multiple Choice** option of **Dropdown** elements no longer exists, so use a **Checkboxes** element instead. A **Custom Field Name** changes where the answer appears in the output.

## Operations <a id="operations"></a>

* Member
  * Get a membership
  * Get all memberships in a space
* Message
  * Create a message
  * Delete a message
  * Get a message
  * Send and Wait for Response
  * Update a message
* Space
  * Get a space
  * Get all spaces the caller is a member of

### Waiting for a response <a id="waiting-for-a-response"></a>

By choosing the **Send and Wait for a Response** operation, you can send a message and pause the workflow execution until a person confirms the action or provides more information.

#### Response Type <a id="response-type"></a>

You can choose between the following types of waiting and approval actions:

* **Approval**: Users can approve or disapprove from within the message.
* **Free Text**: Users can submit a response with a form.
* **Custom Form**: Users can submit a response with a custom form.

You can customize the waiting and response behavior depending on which response type you choose. You can configure these options in any of the above response types:

* **Limit Wait Time**: Whether the workflow will automatically resume execution after a specified time limit. This can be an interval or a specific wall time.
* **Append n8n Attribution**: Whether to mention in the message that it was sent automatically with n8n (turned on) or not (turned off).

#### Approval response customization <a id="approval-response-customization"></a>

When using the Approval response type, you can choose whether to present only an approval button or both approval *and* disapproval buttons.

You can also customize the button labels for the buttons you include.

#### Free Text response customization <a id="free-text-response-customization"></a>

When using the Free Text response type, you can customize the message button label, the form title and description, and the response button label.

#### Custom Form response customization <a id="custom-form-response-customization"></a>

When using the Custom Form response type, you build a form using the fields and options you want.

You can customize each form element with the settings outlined in the [n8n Form trigger's form elements](/integrations/builtin/core-nodes/n8n-nodes-base-formtrigger/#form-elements). To add more fields, select the **Add Form Element** button.

You'll also be able to customize the message button label, the form title and description, and the response button label.

## Templates and examples <a id="templates-and-examples"></a>

[Browse Google Chat node documentation integration templates](https://n8n.io/integrations/google-chat) or [search all templates](https://n8n.io/workflows/)

## Version history

Newest node version first. Each entry lists only what changed from the previous node version. Each **Upgrade from** note says what to check in the new node when you [move to a newer node version](/integrations/builtin/node-versions/#move-to-a-newer-node-version).

Earlier node versions aren't documented yet.

### Node version 1.1

Available from n8n 3.7.0. Default for new nodes.

These changes apply to the **Send and Wait for Response** operation with **Response Type** set to **Custom Form**.

* **Breaking**: a **Dropdown** element with **Multiple Choice** turned on doesn't carry over. Rebuild it as a **Checkboxes** element.
* **Output changed**: when a form element has a **Custom Field Name**, the node returns its answer in `data` under that name instead of under the **Label**.
* **Added**: **Custom Field Name** for every form element type except **Custom HTML**. It sets the name of the field, used in input attributes and referenced by the workflow.
* **Removed**: the **Multiple Choice** option of **Dropdown** elements. To let users select several options, use a **Checkboxes** element.
* **Renamed**: **Field Name** becomes **Label**. For a **Hidden Field** element, **Field Name** becomes **Custom Field Name**.
* **Renamed**: optional form element settings move behind **Add Attributes**. Each form element shows only its required settings and the settings you set.

**Upgrade from node version 1**: set up each custom form element again in the new node. Replace a **Dropdown** element that has **Multiple Choice** turned on with a **Checkboxes** element. If you set a **Custom Field Name**, update the expressions in later nodes that read that answer.

