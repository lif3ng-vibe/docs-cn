---
title: "vars"
description: "Access your environment's custom variables."
---


Access your environment's custom variables.

:::note
**Feature availability**

`vars` is available on:

* **n8n Cloud:** Pro, Enterprise
* **Self-hosted:** Business, Enterprise

You need access to the n8n instance owner account to create variables.
:::

`vars` contains all [Variables](/build/code-in-n8n/define-custom-variables/) for the active environment. It's read-only: you can access variables using `vars`, but must set them using the UI.

**JavaScript**


```js
// Access a variable
$vars.<variable-name>
```


**Python**


```python
# Access a variable
_vars.<variable-name>
```


:::note
**`vars` and `env`**

`vars` gives access to user-created variables. It's part of the [Environments](/administer/use-source-control-and-environments/) feature. `env` gives access to the [configuration environment variables](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/) for your n8n instance.
:::

## Related resources

* [Built-in methods and variables examples](/build/code-in-n8n/cookbook/built-in-methods-and-variables-examples/)

