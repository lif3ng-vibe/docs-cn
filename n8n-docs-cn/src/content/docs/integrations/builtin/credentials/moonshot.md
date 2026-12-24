---
title: "Moonshot credentials"
---


Documentation for Moonshot credentials. Use these credentials to authenticate Moonshot in n8n, a workflow automation platform.

:::note
On n8n Cloud, you can skip setting up Moonshot credentials by selecting **Use Gateway credits** in the credential field of nodes that support it. Refer to [Gateway credits](/deploy/use-n8n-cloud/gateway-credits/) for details.
:::

You can use these credentials to authenticate the following nodes:

* [Moonshot Kimi](/integrations/builtin/app-nodes/n8n-nodes-langchain-moonshot/)
* [Moonshot Kimi Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatmoonshot/)

## Prerequisites <a id="prerequisites"></a>

Create a [Kimi API Platform account](https://platform.kimi.ai/).

## Supported authentication methods <a id="supported-authentication-methods"></a>

* API key

## Related resources <a id="related-resources"></a>

Refer to [Moonshot's documentation](https://platform.kimi.ai/docs/) for more information about the service.

View n8n's [Advanced AI](/build/integrate-ai/) documentation.

## Using API key <a id="using-api-key"></a>

To configure this credential, you'll need a [Kimi API Platform](https://platform.kimi.ai/) account and an API key:

1. In the [Kimi API Platform console](https://platform.kimi.ai/console/api-keys), select **API Keys**.
2. Select **Create API Key**.
3. Enter a **name** and **project** for the API key.
4. Copy the API key and enter it in your n8n credential.

