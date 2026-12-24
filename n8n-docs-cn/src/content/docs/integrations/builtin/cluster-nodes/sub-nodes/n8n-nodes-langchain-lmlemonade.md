---
title: "Lemonade Model"
---


Learn how to use the Lemonade Model node in n8n. Follow technical documentation to integrate Lemonade Model node into your workflows.

Use the Lemonade Model node to generate text completions using language models hosted and managed by a Lemonade server. This node is a simple LangChain-compatible language model root node suitable for text completion tasks within n8n workflows.

On this page, you'll find a list of operations the Lemonade Model node supports, and links to more resources.

:::note
**Credentials**

Refer to the [Lemonade credentials documentation](/integrations/builtin/credentials/lemonade/) for authentication information for this node.
:::

:::note
**Parameter resolution in sub-nodes**

Sub-nodes behave differently to other nodes when processing multiple items using an expression.

Most nodes, including root nodes, take any number of items as input, process these items, and output the results. You can use expressions to refer to input items, and the node resolves the expression for each item in turn. For example, given an input of five `name` values, the expression `{{ $json.name }}` resolves to each name in turn.

In sub-nodes, the expression always resolves to the first item. For example, given an input of five `name` values, the expression `{{ $json.name }}` always resolves to the first name.
:::

## Node parameters <a id="node-parameters"></a>

Configure the node with the following parameters.

### Model <a id="model"></a>

The model which will generate the completion. Models are loaded and managed through the Lemonade server; select the model you want to use from the list provided by the node.

## Node options <a id="node-options"></a>

Use these options to further refine the node's behavior.

### Sampling Temperature <a id="sampling-temperature"></a>

Controls the randomness of the generated text. Lower values make the output more focused and deterministic, while higher values make it more diverse and random.

| Property | Value  |
| -------- | ------ |
| Type     | number |
| Required | no     |
| Default  | 0.7    |

### Top P <a id="top-p"></a>

Controls which words the model can choose from when generating text. Lower values progressively remove the least likely options, so the model can only pick from a smaller, higher-confidence pool.

| Property | Value  |
| -------- | ------ |
| Type     | number |
| Required | no     |
| Default  | 1      |

### Frequency Penalty <a id="frequency-penalty"></a>

Adjusts the penalty for tokens that have already appeared in the generated text. Positive values discourage repetition, negative values encourage it.

| Property | Value  |
| -------- | ------ |
| Type     | number |
| Required | no     |
| Default  | 0      |

### Presence Penalty <a id="presence-penalty"></a>

Adjusts the penalty for tokens based on their presence in the generated text so far. Positive values penalize tokens that have already appeared, encouraging diversity.

| Property | Value  |
| -------- | ------ |
| Type     | number |
| Required | no     |
| Default  | 0      |

### Max Tokens to Generate <a id="max-tokens-to-generate"></a>

The maximum number of tokens to generate. Set to -1 for no limit. Be cautious when setting this to a large value, as it can lead to very long outputs.

| Property | Value  |
| -------- | ------ |
| Type     | number |
| Required | no     |
| Default  | -1     |

### Stop Sequences <a id="stop-sequences"></a>

Comma-separated list of sequences where the model will stop generating text.

| Property | Value  |
| -------- | ------ |
| Type     | string |
| Required | no     |
| Default  | ""     |

## Templates and examples <a id="templates-and-examples"></a>

[Browse Lemonade Model node documentation integration templates](https://n8n.io/integrations/lemonade-model) or [search all templates](https://n8n.io/workflows/)

## Related resources <a id="related-resources"></a>

Refer to [Lemonade Server's documentation](https://lemonade-server.ai/docs/) for more information about the service.

View n8n's [Advanced AI](/build/integrate-ai/) documentation.

