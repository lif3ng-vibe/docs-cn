---
title: "Token Splitter"
---


Learn how to use the Token Splitter node in n8n. Follow technical documentation to integrate Token Splitter node into your workflows.

The Token Splitter node splits a raw text string by first converting the text into BPE tokens, then splits these tokens into chunks and converts the tokens within a single chunk back into text.

On this page, you'll find the node parameters for the Token Splitter node, and links to more resources.

:::note
**Parameter resolution in sub-nodes**

Sub-nodes behave differently to other nodes when processing multiple items using an expression.

Most nodes, including root nodes, take any number of items as input, process these items, and output the results. You can use expressions to refer to input items, and the node resolves the expression for each item in turn. For example, given an input of five `name` values, the expression `{{ $json.name }}` resolves to each name in turn.

In sub-nodes, the expression always resolves to the first item. For example, given an input of five `name` values, the expression `{{ $json.name }}` always resolves to the first name.
:::

## Node parameters <a id="node-parameters"></a>

* **Chunk Size**: Enter the number of characters in each chunk.
* **Chunk Overlap**: Enter how much overlap to have between chunks.

## Templates and examples <a id="templates-and-examples"></a>

[Browse Token Splitter node documentation integration templates](https://n8n.io/integrations/token-splitter) or [search all templates](https://n8n.io/workflows/)

## Related resources <a id="related-resources"></a>

Refer to [LangChain's split by token documentation](https://docs.langchain.com/oss/javascript/integrations/splitters/split_by_token) and [LangChain's text splitter documentation](https://docs.langchain.com/oss/javascript/integrations/splitters) for more information about the service.

View n8n's [Advanced AI](/build/integrate-ai/) documentation.

