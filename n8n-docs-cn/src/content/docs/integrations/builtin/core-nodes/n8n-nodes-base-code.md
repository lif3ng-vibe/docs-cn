---
title: "Code"
---


Documentation for the Code node in n8n, a workflow automation platform. Includes guidance on usage, and links to examples.

The Code node lets you run your own JavaScript or Python inside a workflow, so you can transform data or add logic the built-in nodes don't cover.

## Node versions

This page describes **node version 2**, the default for new **Code** nodes.

| Node version         | Status    | Available from | Change type | Summary                                                           |
| -------------------- | --------- | -------------- | ----------- | ----------------------------------------------------------------- |
| [2](#node-version-2) | Default   | n8n 0.228.0    | Added       | Adds **Language**, so you can write Python as well as JavaScript. |
| [1](#node-version-1) | Supported | n8n 0.198.0    | Initial     | JavaScript only.                                                  |

For what each status means and how to move to a newer node version, refer to [Node versions](/integrations/builtin/node-versions/).

### Choose a node version

* **New workflows**: use node version 2.
* **Existing workflows on node version 1**: your JavaScript code works the same in node version 2. To use Python, add a new **Code** node, which uses node version 2. Node version 2 has no **Security** or **Breaking** changes.
* **Existing workflows with Python code**: the Python options changed in n8n releases without a new node version. Check [Changes without a new node version](#changes-without-a-new-node-version) before you update n8n.

## Node parameters

These parameters apply to node version 2.

### Mode

* **Run Once for All Items**: the default. The code runs once, no matter how many input items there are.
* **Run Once for Each Item**: the code runs once for every input item.

### Language

From node version 2, choose **JavaScript** or **Python**. Node version 1 always runs JavaScript.

Python runs on the native Python task runner. It needs a running Python task runner, and it doesn't run if your instance sets `N8N_PYTHON_ENABLED` to `false`.

### JavaScript or Python

Enter the code to run. The editor matches the **Language** you chose.

Use the Code node to write custom JavaScript or Python and run it as a step in your workflow.

:::note
**Coding in n8n**

This page gives usage information about the Code node. For more guidance on coding in n8n, refer to the [Code](/build/code-in-n8n/) section. It includes:

* Reference documentation on [Built-in methods and variables](/build/code-in-n8n/use-built-in-shortcuts/)
* Guidance on [Handling dates](/build/work-with-data/handle-special-data-types/work-with-dates-and-times/) and [Querying JSON](/build/work-with-data/handle-special-data-types/query-json-data/)
* A growing collection of examples in the [Cookbook](/build/code-in-n8n/cookbook/code-node/)
  :::

:::note
**Examples and templates**

For usage examples and templates to help you get started, refer to n8n's [Code integrations](https://n8n.io/integrations/code/) page.
:::

:::note
**Function and Function Item nodes**

The Code node replaces the Function and Function Item nodes from n8n 0.198.0. If you're using an older version of n8n, you can still view the [Function node documentation](https://github.com/n8n-io/n8n-docs/blob/67935ad2528e2e30d7984ea917e4af2910a096ec/docs/integrations/builtin/core-nodes/n8n-nodes-base.function.md) and [Function Item node documentation](https://github.com/n8n-io/n8n-docs/blob/67935ad2528e2e30d7984ea917e4af2910a096ec/docs/integrations/builtin/core-nodes/n8n-nodes-base.functionItem.md).
:::

### Usage <a id="usage"></a>

How to use the Code node.

#### Choose a mode <a id="choose-a-mode"></a>

There are two modes:

* **Run Once for All Items**: this is the default. When your workflow runs, the code in the code node executes once, regardless of how many input items there are.
* **Run Once for Each Item**: choose this if you want your code to run for every input item.

### JavaScript <a id="javascript"></a>

The Code node supports Node.js.

#### Supported JavaScript features <a id="supported-javascript-features"></a>

The Code node supports:

* Promises. Instead of returning the items directly, you can return a promise which resolves accordingly.
* Writing to your browser console using `console.log`. This is useful for debugging and troubleshooting your workflows.

#### External libraries <a id="external-libraries"></a>

If you self-host n8n, you can import and use built-in and external npm modules in the Code node. To learn how to enable external modules, refer to the [Enable modules in Code node](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/enable-modules-in-code-node/) guide.

If you use n8n Cloud, you can't import external npm modules. n8n makes two modules available for you:

* [crypto Node.js module](https://nodejs.org/docs/latest-v18.x/api/crypto.html)
* [moment npm package](https://www.npmjs.com/package/moment)

#### Built-in methods and variables <a id="built-in-methods-and-variables"></a>

n8n provides built-in methods and variables for working with data and accessing n8n data. Refer to [Built-in methods and variables](/build/code-in-n8n/use-built-in-shortcuts/) for more information.

The syntax to use the built-in methods and variables is `$variableName` or `$methodName()`. Type `$` in the Code node or expressions editor to see a list of suggested methods and variables.

#### Keyboard shortcuts <a id="keyboard-shortcuts"></a>

The Code node editing environment supports time-saving and useful keyboard shortcuts for a range of operations from autocompletion to code-folding and using multiple-cursors. See the full list of [keyboard shortcuts](/integrations/builtin/core-nodes/n8n-nodes-base-code/keyboard-shortcuts/).

### Python (Pyodide - legacy) <a id="python-pyodide-legacy"></a>

:::caution
**Feature availability**

Pyodide is removed from n8n 2.0. n8n no longer supports this feature.
:::

n8n added Python support in n8n 1.0. It doesn't include a Python executable. Instead, n8n provides Python support using [Pyodide](https://pyodide.org/en/stable/), which is a port of CPython to WebAssembly. This limits the available Python packages to the [Packages included with Pyodide](https://pyodide.org/en/stable/usage/packages-in-pyodide.html#packages-in-pyodide). n8n downloads the package automatically the first time you use it.

:::note
**Slower than JavaScript**

The Code node takes longer to process Python than JavaScript. This is due to the extra compilation steps.
:::

#### Built-in methods and variables <a id="built-in-methods-and-variables"></a>

n8n provides built-in methods and variables for working with data and accessing n8n data. Refer to [Built-in methods and variables](/build/code-in-n8n/use-built-in-shortcuts/) for more information.

The syntax to use the built-in methods and variables is `_variableName` or `_methodName()`. Type `_` in the Code node to see a list of suggested methods and variables.

#### Keyboard shortcuts <a id="keyboard-shortcuts"></a>

The Code node editing environment supports time-saving and useful keyboard shortcuts for a range of operations from autocompletion to code-folding and using multiple-cursors. See the full list of [keyboard shortcuts](/integrations/builtin/core-nodes/n8n-nodes-base-code/keyboard-shortcuts/).

### File system and HTTP requests <a id="file-system-and-http-requests"></a>

You can't access the file system or make HTTP requests. Use the following nodes instead:

* [Read/Write File From Disk](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/)
* [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)

### Python (Native) <a id="python-native"></a>

:::note
**Feature availability**

Native Python support using task runners is available from n8n 1.111.0. This feature is stable as of n8n 2.
:::

Main differences from Pyodide:

* Native Python supports only `_items` in all-items mode and `_item` in per-item mode. It doesn't support other n8n built-in methods and variables.
* On self-hosted, native Python supports importing native Python modules from the standard library and from third-parties, if the `n8nio/runners` image includes them and explicitly allowlists them. See [adding extra dependencies for task runners](/deploy/host-n8n/configure-n8n/set-up-task-runners/#adding-extra-dependencies) for more details.
* Native Python denies insecure built-ins by default. See [task runners environment variables](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/task-runners/) for more details.
* Unlike Pyodide, which accepts dot access notation, for example, `item.json.myNewField`, native Python only accepts bracket access notation, for example, `item["json"]["my_new_field"]`. There may be other minor syntax differences where Pyodide accepts constructs that aren't legal in native Python.
* On n8n cloud, the Python option for the Code node doesn't allow users to import any Python libraries — whether from the standard library or third-party packages. See [adding extra dependencies for task runners](https://docs.n8n.io/hosting/configuration/task-runners/#adding-extra-dependencies) for instructions to include external libraries when self-hosting. In the long term, the n8n team is committed to allowing users to securely execute arbitrary Python code with any first- and third-party libraries using task runners.

Upgrading to native Python is a breaking change, so you may need to adjust your Python scripts to use the native Python runner.

### Coding in n8n <a id="coding-in-n8n"></a>

There are two places where you can use code in n8n: the Code node and the expressions editor. When using either area, there are some key concepts you need to know, as well as some built-in methods and variables to help with common tasks.

#### Key concepts <a id="key-concepts"></a>

When working with the Code node, you need to understand the following concepts:

* [Data structure](/build/work-with-data/understand-n8ns-data-structure/): understand the data you receive in the Code node, and requirements for outputting data from the node.
* [Item linking](/build/work-with-data/reference-data/link-data-items/): learn how data items work, and how to link to items from previous nodes. You need to handle item linking in your code when the number of input and output items doesn't match.

#### Built-in methods and variables <a id="built-in-methods-and-variables"></a>

n8n includes built-in methods and variables. These provide support for:

* Accessing specific item data
* Accessing data about workflows, executions, and your n8n environment
* Convenience variables to help with data and time

Refer to [Built-in methods and variables](/build/code-in-n8n/use-built-in-shortcuts/) for more information.

### Use AI in the Code node <a id="use-ai-in-the-code-node"></a>

## Templates and examples

[Browse Code integration templates](https://n8n.io/integrations/code/) or [search all templates](https://n8n.io/workflows/).

## Common issues <a id="common-issues"></a>

For common questions or issues and suggested solutions, refer to [Common Issues](/integrations/builtin/core-nodes/n8n-nodes-base-code/common-issues/).

## Version history

Newest node version first. Each entry lists only what changed from the previous node version. Each **Upgrade from** note says what to check in the new node when you [move to a newer node version](/integrations/builtin/node-versions/#move-to-a-newer-node-version).

### Node version 2

Available from n8n 0.228.0. Default for new nodes from n8n 1.0.0.

* **Added**: **Language**, with **JavaScript** and **Python**. Node version 1 has no language choice and always runs JavaScript.

**Upgrade from node version 1**: in the new node, set **Mode** to the value of the old node and paste your JavaScript code. **Language** is **JavaScript** by default.

### Node version 1

Available from n8n 0.198.0.

* **Initial**: the first node version. It replaced the Function and Function Item nodes.

### Changes without a new node version

These changes apply to node version 2, because they didn't need a new node version:

* **Added** from n8n 0.228.0: **Python (Beta)**, which ran Python in the browser-based Pyodide runtime.
* **Added** from n8n 1.111.0: **Python (Native) (Beta)**, which runs Python on a native Python task runner.
* **Behavior changed** from n8n 2.0.0: Pyodide no longer runs. The native option is called **Python (Native)**, and the native Python runner is on by default, so nodes set to **Python (Beta)** run on the native runner. Code that uses Pyodide-only names like `_input` fails with the error `name '_input' is not defined`.
* **Removed** from n8n 2.3.0: the **Python (Beta)** option. The list has one **Python** option, which runs on the native runner. In n8n 2.3.0 and 2.4.x, a node saved with **Python (Beta)** fails with the error `Could not get parameter`.
* **Behavior changed** from n8n 2.5.0: a node saved with **Python (Beta)** runs on the native Python runner. Native Python doesn't support every Pyodide feature, so check the code of these nodes. Refer to [Python (Native)](#python-native) for the differences.

