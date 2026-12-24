---
title: "Embeddings Cohere"
---


Learn how to use the Embeddings Cohere node in n8n. Follow technical documentation to integrate Embeddings Cohere node into your workflows.

Use the Embeddings Cohere node to generate embeddings[^1] for a given text.

On this page, you'll find the node parameters for the Embeddings Cohere node, and links to more resources.

:::note
**Credentials**

Refer to the [Cohere credentials documentation](/integrations/builtin/credentials/cohere/) for authentication information for this node.
:::

:::note
**Parameter resolution in sub-nodes**

Sub-nodes behave differently to other nodes when processing multiple items using an expression.

Most nodes, including root nodes, take any number of items as input, process these items, and output the results. You can use expressions to refer to input items, and the node resolves the expression for each item in turn. For example, given an input of five `name` values, the expression `{{ $json.name }}` resolves to each name in turn.

In sub-nodes, the expression always resolves to the first item. For example, given an input of five `name` values, the expression `{{ $json.name }}` always resolves to the first name.
:::

## Node parameters <a id="node-parameters"></a>

* **Model**: Select the model to use to generate the embedding. Choose from:
  * **Embed-English-v2.0(4096 Dimensions)**
  * **Embed-English-Light-v2.0(1024 Dimensions)**
  * **Embed-Multilingual-v2.0(768 Dimensions)**

Learn more about available models in [Cohere's models documentation](https://docs.cohere.com/docs/models).

## Templates and examples <a id="templates-and-examples"></a>

[Browse Embeddings Cohere node documentation integration templates](https://n8n.io/integrations/embeddings-cohere) or [search all templates](https://n8n.io/workflows/)

## Related resources <a id="related-resources"></a>

Refer to [LangChain's Cohere embeddings documentation](https://docs.langchain.com/oss/javascript/integrations/embeddings/cohere) for more information about the service.

View n8n's [Advanced AI](/build/integrate-ai/) documentation.

[^1]: Embeddings are numerical representations of data using vectors. They're used by AI to interpret complex data and relationships by mapping values across many dimensions. Vector databases, or vector stores, are databases designed to store and access embeddings.

