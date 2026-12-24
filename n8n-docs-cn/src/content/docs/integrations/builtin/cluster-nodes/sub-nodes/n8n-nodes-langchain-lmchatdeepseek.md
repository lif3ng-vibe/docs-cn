---
title: "DeepSeek Chat Model"
---


Learn how to use the DeepSeek Chat Model node in n8n. Follow technical documentation to integrate DeepSeek Chat Model node into your workflows.

Use the DeepSeek Chat Model node to use DeepSeek's chat models with conversational agents[^1].

On this page, you'll find the node parameters for the DeepSeek Chat Model node and links to more resources.

:::note
**Credentials**

Refer to the [DeepSeek credentials documentation](/integrations/builtin/credentials/deepseek/) for authentication information for this node.
:::

:::note
**Parameter resolution in sub-nodes**

Sub-nodes behave differently to other nodes when processing multiple items using an expression.

Most nodes, including root nodes, take any number of items as input, process these items, and output the results. You can use expressions to refer to input items, and the node resolves the expression for each item in turn. For example, given an input of five `name` values, the expression `{{ $json.name }}` resolves to each name in turn.

In sub-nodes, the expression always resolves to the first item. For example, given an input of five `name` values, the expression `{{ $json.name }}` always resolves to the first name.
:::

## Node parameters <a id="node-parameters"></a>

### Model <a id="model"></a>

Select the model to use to generate the completion.

n8n dynamically loads models from DeepSeek and you'll only see the models available to your account.

## Node options <a id="node-options"></a>

Use these options to further refine the node's behavior.

### Base URL <a id="base-url"></a>

Enter a URL here to override the default URL for the API.

### Frequency Penalty <a id="frequency-penalty"></a>

Use this option to control the chances of the model repeating itself. Higher values reduce the chance of the model repeating itself.

### Maximum Number of Tokens <a id="maximum-number-of-tokens"></a>

Enter the maximum number of tokens used, which sets the completion length.

### Response Format <a id="response-format"></a>

Choose **Text** or **JSON**. **JSON** ensures the model returns valid JSON.

### Presence Penalty <a id="presence-penalty"></a>

Use this option to control the chances of the model talking about new topics. Higher values increase the chance of the model talking about new topics.

### Sampling Temperature <a id="sampling-temperature"></a>

Use this option to control the randomness of the sampling process. A higher temperature creates more diverse sampling, but increases the risk of hallucinations.

### Timeout <a id="timeout"></a>

Enter the maximum request time in milliseconds.

### Max Retries <a id="max-retries"></a>

Enter the maximum number of times to retry a request.

### Top P <a id="top-p"></a>

Use this option to set the probability the completion should use. Use a lower value to ignore less probable options.

## Templates and examples <a id="templates-and-examples"></a>

[Browse DeepSeek Chat Model node documentation integration templates](https://n8n.io/integrations/deepseek-chat-model) or [search all templates](https://n8n.io/workflows/)

## Related resources <a id="related-resources"></a>

As DeepSeek is API-compatible with OpenAI, you can refer to [LangChain's OpenAI documentation](https://docs.langchain.com/oss/javascript/integrations/chat/openai) for more information about the service.

View n8n's [Advanced AI](/build/integrate-ai/) documentation.

[^1]: AI agents are artificial intelligence systems capable of responding to requests, making decisions, and performing real-world tasks for users. They use large language models (LLMs) to interpret user input and make decisions about how to best process requests using the information and resources they have available.

