---
title: "AWS SNS"
---


Learn how to use the AWS SNS node in n8n. Follow technical documentation to integrate AWS SNS node into your workflows.

Use the AWS SNS node to automate work in AWS SNS, and integrate AWS SNS with other applications. n8n has built-in support for a wide range of AWS SNS features, including publishing messages.

On this page, you'll find a list of operations the AWS SNS node supports and links to more resources.

:::note
**Credentials**

Refer to [AWS SNS credentials](/integrations/builtin/credentials/aws/) for guidance on setting up authentication.
:::

## Operations <a id="operations"></a>

* Publish a message to a topic

## Templates and examples <a id="templates-and-examples"></a>

[Browse AWS SNS node documentation integration templates](https://n8n.io/integrations/aws-sns) or [search all templates](https://n8n.io/workflows/)

### What to do if your operation isn't supported <a id="what-to-do-if-your-operation-isnt-supported"></a>

If this node doesn't support the operation you want to do, you can use the [HTTP Request node](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) to call the service's API.

You can use the credential you created for this service in the HTTP Request node:

1. In the HTTP Request node, select **Authentication** > **Predefined Credential Type**.
2. Select the service you want to connect to.
3. Select your credential.

Refer to [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/) for more information.

