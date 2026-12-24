---
title: "Redis Chat Memory"
---


Learn how to use the Redis Chat Memory node in n8n. Follow technical documentation to integrate Redis Chat Memory node into your workflows.

Use the Redis Chat Memory node to use Redis as a memory[^1] server.

On this page, you'll find a list of operations the Redis Chat Memory node supports, and links to more resources.

:::note
**Credentials**

Refer to the [Redis credentials documentation](/integrations/builtin/credentials/redis/) for authentication information for this node.
:::

:::note
**Parameter resolution in sub-nodes**

Sub-nodes behave differently to other nodes when processing multiple items using an expression.

Most nodes, including root nodes, take any number of items as input, process these items, and output the results. You can use expressions to refer to input items, and the node resolves the expression for each item in turn. For example, given an input of five `name` values, the expression `{{ $json.name }}` resolves to each name in turn.

In sub-nodes, the expression always resolves to the first item. For example, given an input of five `name` values, the expression `{{ $json.name }}` always resolves to the first name.
:::

## Node parameters <a id="node-parameters"></a>

* **Session Key**: Enter the key to use to store the memory in the workflow data.
* **Session Time To Live**: Use this parameter to make the session expire after a given number of seconds.
* **Context Window Length**: Enter the number of previous interactions to consider for context.

## Templates and examples <a id="templates-and-examples"></a>

[Browse Redis Chat Memory node documentation integration templates](https://n8n.io/integrations/redis-chat-memory) or [search all templates](https://n8n.io/workflows/)

## Related resources <a id="related-resources"></a>

View n8n's [Advanced AI](/build/integrate-ai/) documentation.

## Single memory instance <a id="single-memory-instance"></a>

If you add more than one Redis Chat Memory node to your workflow, all nodes access the same memory instance by default. Be careful when doing destructive actions that override existing memory contents, such as the override all messages operation in the [Chat Memory Manager](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorymanager/) node. If you want more than one memory instance in your workflow, set different session IDs in different memory nodes.

[^1]: In an AI context, memory allows AI tools to persist message context across interactions. This allows you to have a continuing conversations with AI agents, for example, without submitting ongoing context with each message. In n8n, AI agent nodes can use memory, but AI chains can't.

