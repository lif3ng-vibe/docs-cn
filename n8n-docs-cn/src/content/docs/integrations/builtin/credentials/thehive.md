---
title: "TheHive credentials"
---


Documentation for TheHive credentials. Use these credentials to authenticate TheHive in n8n, a workflow automation platform.

You can use these credentials to authenticate the following nodes:

* [TheHive](/integrations/builtin/app-nodes/n8n-nodes-base-thehive/)

:::note
**TheHive and TheHive 5**

n8n provides two nodes for TheHive. Use these credentials with TheHive node for TheHive 3 or TheHive 4. If you're using TheHive5 node, use [TheHive 5 credentials](/integrations/builtin/credentials/thehive5/).
:::

## Prerequisites <a id="prerequisites"></a>

Install [TheHive](https://docs.strangebee.com/thehive/installation/installation-methods/) on your server.

## Supported authentication methods <a id="supported-authentication-methods"></a>

* API key

## Related resources <a id="related-resources"></a>

Refer to the [TheHive 5 API documentation](https://docs.strangebee.com/thehive/api-docs/) and [TheHive's documentation](https://docs.strangebee.com/) for more information about the services. The API docs for TheHive 3 and 4 are no longer online.

## Using API key <a id="using-api-key"></a>

To configure this credential, you'll need:

* An **API Key**: Create an API key from **Organization > Create API Key**. Refer to the [TheHive 5 API documentation](https://docs.strangebee.com/thehive/api-docs/) for more information.
* Your **URL**: The URL of your TheHive server.
* An **API Version**: Choose between:
  * **TheHive 3 (api v0)**
  * **TheHive 4 (api v1)**
  * For TheHive 5, use [TheHive 5 credentials](/integrations/builtin/credentials/thehive5/) instead.
* **Ignore SSL Issues**: When turned on, n8n will connect even if SSL certificate validation fails.

