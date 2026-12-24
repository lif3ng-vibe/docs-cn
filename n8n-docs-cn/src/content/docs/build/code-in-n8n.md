---
title: "Code in n8n"
description: "Access documentation and guides on using code and expressions in n8n and other developer resources."
---


Access documentation and guides on using code and expressions in n8n and other developer resources.

n8n is a low-code tool. This means you can do a lot without code, then add code when needed.

## In this section

* [Using the Code node](/build/code-in-n8n/using-the-code-node/): add JavaScript or Python code to your workflow.
* [Get coding help from AI](/build/code-in-n8n/get-coding-help-from-ai/): use GPT to generate code in the Code node.
* [Use built-in shortcuts](/build/code-in-n8n/use-built-in-shortcuts/): reference for n8n's built-in methods and variables for use in expressions and code.
* [Define custom variables](/build/code-in-n8n/define-custom-variables/): store and reuse values across your workflows.
* [Cookbook](/build/code-in-n8n/cookbook/): examples and recipes for common coding tasks.

## Code in your workflows <a id="code-in-your-workflows"></a>

There are two places in your workflows where you can use code:

* **Expressions**

  Use expressions[^1] to transform [data](/build/work-with-data/) in your nodes. You can use JavaScript in expressions, as well as n8n's [Built-in methods and variables](/build/code-in-n8n/use-built-in-shortcuts/).

  [→ Expressions](/build/work-with-data/expressions-versus-data-nodes/)
* **Code node**

  Use the Code node to add JavaScript or Python to your workflow.

  [→ Code node](/build/code-in-n8n/using-the-code-node/)

## Other technical resources <a id="other-technical-resources"></a>

These are features that are relevant to technical users.

### Technical nodes <a id="technical-nodes"></a>

n8n provides core nodes, which simplify adding key functionality such as API requests, webhooks, scheduling, and file handling.

* **Write a backend**

  The [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/), [Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/), and [Code](/build/code-in-n8n/using-the-code-node/) nodes help you make API calls, respond to webhooks, and write any JavaScript in your workflow.

  Use this do things like [Create an API endpoint](https://n8n.io/workflows/1750-creating-an-api-endpoint/).

  [→ Core nodes](/integrations/builtin/core-nodes/)
* **Represent complex logic**

  You can build complex flows, using nodes like [If](/integrations/builtin/core-nodes/n8n-nodes-base-if/), [Switch](/integrations/builtin/core-nodes/n8n-nodes-base-switch/), and [Merge](/integrations/builtin/core-nodes/n8n-nodes-base-merge/) nodes.

  [→ Flow logic](/build/flow-logic/)

### Other developer resources <a id="other-developer-resources"></a>

* **The n8n API**

  n8n provides an API, where you can programmatically perform many of the same tasks as you can in the GUI. There's an [n8n API node](/integrations/builtin/core-nodes/n8n-nodes-base-n8n/) to access the API in your workflows.

  [→ API](/connect/n8n-api/)
* **Self-host**

  You can self-host n8n. This keeps your data on your own infrastructure.

  [→ Hosting](/deploy/host-n8n/)
* **Build your own nodes**

  You can build custom nodes, install them on your n8n instance, and publish them to [npm](https://www.npmjs.com/).

  [→ Creating nodes](/connect/create-nodes/overview/)

## Related resources

* [Build](/build/readme/)
* [Understand workflows](/build/understand-workflows/)
* [Build and manage agents](/build/build-and-manage-agents/)
* [Ways of building workflows](/build/ways-of-building-workflows/)
* [Manage workflows](/build/manage-workflows/)
* [Flow logic](/build/flow-logic/)
* [Work with data](/build/work-with-data/)
* [Integrate AI](/build/integrate-ai/)
* [Keyboard shortcuts](/build/keyboard-shortcuts/)

[^1]: In n8n, expressions allow you to populate node parameters dynamically by executing JavaScript code. Instead of providing a static value, you can use the n8n expression syntax to define the value using data from previous nodes, other workflows, or your n8n environment.

