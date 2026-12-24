---
title: "Connect"
description: "Use the API, CLI, and MCP server to connect to n8n programmatically."
---


Use the API, CLI, and MCP server to connect to n8n programmatically.

Connect to n8n from code, scripts, and AI tools.

Use this documentation when you want to work with n8n outside the editor. You can call the public API, script against it with the CLI, or connect MCP-compatible clients.

This section includes the n8n API guides and reference material, the n8n CLI reference, and the docs for the built-in n8n MCP server. It also covers authentication, connection setup, and client-specific instructions for connecting tools and agents to n8n.

:::note
Choose the interface that matches your workflow. Each option uses a different access model and fits a different job.
:::

**n8n API**

Manage n8n programmatically over HTTP.

Best for:

* Building platforms and tooling on top of n8n
* Triggering and monitoring executions from external systems
* Automating workflow and credential management

Start with [n8n API](/connect/n8n-api/).


**n8n CLI**

Control n8n directly from your terminal.

Best for:

* Importing and exporting workflows
* Running executions in scripts and CI pipelines
* Local development and debugging

Start with [n8n CLI](/connect/n8n-cli/).


**MCP server**

Connect AI agents and MCP clients directly to your n8n instance.

Best for:

* Claude Code, Claude Desktop, Lovable, and similar tools
* Discovering and executing workflows from an AI agent
* Managing workflows through an MCP client

Start with [Connect to n8n MCP server](/connect/connect-to-n8n-mcp-server/).


You can also describe workflows as code with the [Workflow SDK](/connect/workflow-sdk/). To let AI tools search the docs, connect an MCP client to [the n8n docs MCP server](/connect/connect-to-n8n-docs-mcp-server/). To add a custom integration to n8n, [create your own node](/connect/create-nodes/).

## In this section

* [n8n API](/connect/n8n-api/): use the public REST API to manage workflows, executions, and credentials programmatically.
* [n8n CLI](/connect/n8n-cli/): interact with n8n from your terminal through the public API.
* [Workflow SDK](/connect/workflow-sdk/): describe n8n workflows as TypeScript code.
* [Connect to n8n MCP server](/connect/connect-to-n8n-mcp-server/): connect MCP clients to build and execute n8n workflows.
* [Connect to the n8n docs MCP server](/connect/connect-to-n8n-docs-mcp-server/): let AI tools search and answer questions from the n8n documentation.
* [Create nodes](/connect/create-nodes/): plan, build, test, and deploy a custom n8n node.

