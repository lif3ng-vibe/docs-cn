---
title: "Agentic context management"
description: "Give n8n Assistant, agents, and connected MCP clients reusable context about how you and your team build in n8n."
---


Give n8n Assistant, agents, and connected MCP clients reusable context about how you and your team build in n8n.

Agentic context management lets you give AI tools in n8n reusable context, such as your naming rules and preferred nodes, so you don't repeat it in every prompt.

:::note
**Preview status**

Agentic context management is in Preview and may change in future releases. Avoid relying on it in production.
:::

## How context reaches AI tools

You manage context in **Instance settings** > **Context**. n8n stores it once and passes it to every AI surface that reads it:

* **n8n Assistant** reads context on every message you send, so an edit applies from your next message.
* **MCP clients** connected to the [n8n MCP server](/connect/connect-to-n8n-mcp-server/) read context through MCP tools, each time they call them.
* **Agents** search the collections that you add to them, so a change to a collection applies from the agent's next run.

Context follows n8n's permissions. Each person only receives the context they're allowed to see, and only people with the right role can change context that applies to others.

## Types of context

n8n supports three kinds of context:

* [Preferences](/build/agentic-context-management/preferences/): short instructions, such as "Always connect an error workflow", that AI tools apply every time they build workflows and agents for you. You can save a preference for yourself, for a project, or for everyone on the instance.
* [Skills](/build/agentic-context-management/skills/): instructions, with optional reference files, that agents and n8n Assistant follow for a specific task. You can share a skill across multiple agents. You can create skills in n8n or import them from GitHub.
* [Collections](/build/agentic-context-management/collections/): sets of files that the agents in a project can search and read. You upload the files once and add the collection to each agent that needs them.

## In this section

* [Preferences](/build/agentic-context-management/preferences/): save rules that AI tools apply every time they build for you.
* [Skills](/build/agentic-context-management/skills/): create skills for agents and n8n Assistant, and import skills from GitHub.
* [Collections](/build/agentic-context-management/collections/): create collections of files and add them to agents.

## Related resources

* [Build](/build/readme/)
* [Ways of building workflows](/build/ways-of-building-workflows/)
* [Build and manage agents](/build/build-and-manage-agents/)
* [Integrate AI](/build/integrate-ai/)
* [Manage workflows](/build/manage-workflows/)
* [Flow logic](/build/flow-logic/)
* [Work with data](/build/work-with-data/)
* [Code in n8n](/build/code-in-n8n/)
* [Keyboard shortcuts](/build/keyboard-shortcuts/)

