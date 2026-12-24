---
title: "OpenAI credentials"
---


Documentation for OpenAI credentials. Use these credentials to authenticate with OpenAI in n8n.

:::note
On n8n Cloud, you can skip setting up OpenAI credentials by selecting **Use Gateway credits** in the credential field of nodes that support it. Refer to [Gateway credits](/deploy/use-n8n-cloud/gateway-credits/) for details.
:::

You can use these credentials to authenticate the following nodes:

* [OpenAI](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/)
* [Chat OpenAI](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatopenai/)
* [Embeddings OpenAI](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsopenai/)
* [LM OpenAI](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatopenai/)
* [Custom Model Endpoint](/integrations/builtin/app-nodes/n8n-nodes-langchain-custommodelendpoint/)
* [Custom Endpoint Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatcustomendpoint/)

## Prerequisites <a id="prerequisites"></a>

Create an [OpenAI](https://platform.openai.com/signup/) account.

## Supported authentication methods <a id="supported-authentication-methods"></a>

* API key

## Related resources <a id="related-resources"></a>

Refer to [OpenAI's API documentation](https://platform.openai.com/docs/introduction) for more information about the service.

## Using API key <a id="using-api-key"></a>

To configure this credential, you'll need:

* An **API Key**
* An **Organization ID**: Required if you belong to multiple organizations; otherwise, leave this blank.

To generate your API Key:

1. Log in to your OpenAI account or [create](https://platform.openai.com/signup/) an account.
2. Open your [API keys](https://platform.openai.com/api-keys) page.
3. Select **Create new secret key** to create an API key, optionally naming the key.
4. Copy your key and add it as the **API Key** in n8n.

Refer to the [Developer quickstart documentation](https://platform.openai.com/docs/quickstart) for more information.

To find your Organization ID:

1. Go to your [Organization Settings](https://platform.openai.com/account/organization) page.
2. Copy your Organization ID and add it as the **Organization ID** in n8n.

Refer to [Setting up your organization](https://platform.openai.com/docs/guides/production-best-practices/setting-up-your-organization) for more information. Note that API requests made using an Organization ID will count toward the organization's subscription quota.

