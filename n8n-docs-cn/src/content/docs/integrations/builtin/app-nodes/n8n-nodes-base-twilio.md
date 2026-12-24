---
title: "Twilio"
---


Learn how to use the Twilio node in n8n. Follow technical documentation to integrate Twilio node into your workflows.

Use the Twilio node to automate work in Twilio, and integrate Twilio with other applications. n8n supports sending MMS/SMS and WhatsApp messages with Twilio.

On this page, you'll find a list of operations the Twilio node supports and links to more resources.

:::note
**Credentials**

Refer to [Twilio credentials](/integrations/builtin/credentials/twilio/) for guidance on setting up authentication.
:::

:::note
**This node can be used as an AI tool**

This node can be used to enhance the capabilities of an AI agent. When used in this way, many parameters can be set automatically, or with information directed by AI - find out more in the [AI tool parameters documentation](/build/integrate-ai/ai-examples/use-ai-for-parameters/).
:::

## Operations <a id="operations"></a>

* SMS
  * Send SMS/MMS/WhatsApp message
* Call
  * Make a phone call using text-to-speech to say a message

## Templates and examples <a id="templates-and-examples"></a>

[Browse Twilio node documentation integration templates](https://n8n.io/integrations/twilio) or [search all templates](https://n8n.io/workflows/)

## Related resources <a id="related-resources"></a>

Refer to [Twilio's documentation](https://www.twilio.com/docs/usage/api) for more information about the service.

### What to do if your operation isn't supported <a id="what-to-do-if-your-operation-isnt-supported"></a>

If this node doesn't support the operation you want to do, you can use the [HTTP Request node](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) to call the service's API.

You can use the credential you created for this service in the HTTP Request node:

1. In the HTTP Request node, select **Authentication** > **Predefined Credential Type**.
2. Select the service you want to connect to.
3. Select your credential.

Refer to [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/) for more information.

