---
title: "AI examples"
description: "Example workflows and use cases for building AI functionality using n8n."
---


Example workflows and use cases for building AI functionality using n8n.

This section provides explanations of important AI concepts, and workflow templates that highlight those concepts, with explanations and configuration guides. The examples cover common use cases and highlight different features of advanced AI in n8n.

* **Agents and chains**

  Learn about agents[^1] and chains[^2] in AI, including exploring key differences using the example workflow.

  [→ What's a chain in AI?](/build/integrate-ai/understand-ai-components/what-chains-do/)\
  [→ What's an agent in AI?](/build/integrate-ai/understand-ai-components/what-agents-do/)\
  [→ Demonstration of key differences between agents and chains](/build/integrate-ai/understand-ai-components/agents-vs-chains/)
* **Call n8n Workflow Tool**

  Learn about tools[^3] in AI, then explore examples that use n8n workflows as custom tools to give your AI workflow access to more data.

  [→ What's a tool in AI?](/build/integrate-ai/understand-ai-components/how-tools-work/)\
  [→ Chat with Google Sheets](/build/integrate-ai/ai-examples/use-google-sheets-as-a-data-source/)\
  [→ Call an API to fetch data](/build/integrate-ai/ai-examples/call-apis/)\
  [→ Set up a human fallback](/build/integrate-ai/ai-examples/set-a-human-fallback-for-ai-workflows/)\
  [→ Let AI specify tool parameters with `$fromAI()`](/build/integrate-ai/ai-examples/use-ai-for-parameters/)
* **Vector databases**

  Learn about [vector databases](#user-content-fn-4)[^4] in AI, along with related concepts including embeddings[^5] and retrievers.

  [→ What's a vector database?](/build/integrate-ai/understand-ai-components/store-and-search-data-with-vectors/)\
  [→ Populate a Pinecone vector database from a website](/build/integrate-ai/ai-examples/use-website-content/)
* **Memory**

  Learn about memory[^6] in AI.

  [→ What's memory in AI?](/build/integrate-ai/understand-ai-components/how-memory-works/)
* **AI workflow templates**

  You can browse AI templates, included community contributions, on the n8n website.

  [→ Browse all AI templates](https://n8n.io/workflows/?categories=25)

## In this section

* [Use Google Sheets as a data source](/build/integrate-ai/ai-examples/use-google-sheets-as-a-data-source/): use the n8n workflow tool to load data from Google Sheets into your AI workflow.
* [Call APIs](/build/integrate-ai/ai-examples/call-apis/): use the n8n workflow tool to load data from an API using the HTTP Request node.
* [Use website content](/build/integrate-ai/ai-examples/use-website-content/): scrape a website, load the data into Pinecone, then query it in a chat workflow.
* [Human-in-the-loop for tools](/build/integrate-ai/ai-examples/human-in-the-loop-for-tools/): require human approval before an AI Agent runs a tool.
* [Set a human fallback for AI workflows](/build/integrate-ai/ai-examples/set-a-human-fallback-for-ai-workflows/): trigger a human answer when the AI can't help.
* [Use AI for parameters](/build/integrate-ai/ai-examples/use-ai-for-parameters/): use `$fromAI()` to dynamically populate parameters for AI app tools.

## Related resources

* [Integrate AI](/build/integrate-ai/)
* [MCP servers](/build/integrate-ai/mcp-servers/)
* [Build custom MCP servers](/build/integrate-ai/build-custom-mcp-servers/)
* [Understand AI components](/build/integrate-ai/understand-ai-components/)
* [LangChain in n8n](/build/integrate-ai/langchain-in-n8n/)
* [Test and improve AI workflows](/build/integrate-ai/test-and-improve-ai-workflows/)

[^1]: AI agents are artificial intelligence systems capable of responding to requests, making decisions, and performing real-world tasks for users. They use large language models (LLMs) to interpret user input and make decisions about how to best process requests using the information and resources they have available.

[^2]: AI chains allow you to interact with large language models (LLMs) and other resources in sequences of calls to components. AI chains in n8n don't use persistent memory, so you can't use them to reference previous context (use AI agents for this).

[^3]: In an AI context, a tool is an add-on resource that the AI can refer to for specific information or functionality when responding to a request. The AI model can use a tool to interact with external systems or complete specific, focused tasks.

[^4]: A vector store, or vector database, stores mathematical representations of information. Use with embeddings and retrievers to create a database that your AI can access when answering questions.

[^5]: Embeddings are numerical representations of data using vectors. They're used by AI to interpret complex data and relationships by mapping values across many dimensions. Vector databases, or vector stores, are databases designed to store and access embeddings.

[^6]: In an AI context, memory allows AI tools to persist message context across interactions. This allows you to have a continuing conversations with AI agents, for example, without submitting ongoing context with each message. In n8n, AI agent nodes can use memory, but AI chains can't.

