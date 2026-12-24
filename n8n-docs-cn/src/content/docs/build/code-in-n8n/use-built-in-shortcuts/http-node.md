---
title: "HTTP node"
description: "n8n provides these methods to make it easier to perform common tasks in expressions."
---


n8n provides these methods to make it easier to perform common tasks in expressions.

Variables for working with HTTP node requests and responses when using pagination.

Refer to [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) for guidance on using the HTTP node, including configuring pagination.

Refer to [HTTP Request node cookbook | Pagination](/build/code-in-n8n/cookbook/http-request-node/pagination/) for example pagination configurations.

:::note
**HTTP node only**

These variables are for use in expressions in the HTTP node. You can't use them in other nodes.
:::

| Variable     | Description                                                                                                                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `$pageCount` | The pagination count. Tracks how many pages the node has fetched.                                                                                                                            |
| `$request`   | The request object sent by the HTTP node.                                                                                                                                                    |
| `$response`  | The response object from the HTTP call. Includes `$response.body`, `$response.headers`, and `$response.statusCode`. The contents of `body` and `headers` depend on the data sent by the API. |

## Related resources

* [Use built-in shortcuts](/build/code-in-n8n/use-built-in-shortcuts/)
* [JMESPath](/build/code-in-n8n/use-built-in-shortcuts/jmespath/)
* [LangChain Code node](/build/code-in-n8n/use-built-in-shortcuts/langchain-code-node/)
* [n8n metadata](/build/code-in-n8n/use-built-in-shortcuts/n8n-metadata/)

