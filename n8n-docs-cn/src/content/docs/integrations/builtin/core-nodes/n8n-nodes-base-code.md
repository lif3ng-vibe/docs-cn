---
title: "代码（Code）"
---


本文介绍 n8n（一个工作流自动化平台）中的 Code 节点，包含使用指引和示例链接。

Code 节点让你能在工作流中运行自己的 JavaScript 或 Python 代码，从而转换数据，或补充内置节点没有覆盖的逻辑。

## 节点版本

本页描述的是**节点版本 2**，即新建 **Code** 节点的默认版本。

| 节点版本             | 状态      | 起始版本    | 变更类型 | 概要                                                              |
| -------------------- | --------- | -------------- | ----------- | ----------------------------------------------------------------- |
| [2](#节点版本-2) | Default   | n8n 0.228.0    | Added       | 新增 **Language**，让你可以用 Python 编写，也可以用 JavaScript。 |
| [1](#节点版本-1) | Supported | n8n 0.198.0    | Initial     | 仅支持 JavaScript。                                                  |

各状态的含义以及如何升级到更新的节点版本，参见 [Node versions](/integrations/builtin/node-versions/)。

### 选择节点版本

* **新建工作流**：使用节点版本 2。
* **使用节点版本 1 的现有工作流**：JavaScript 代码在节点版本 2 中行为完全相同。要使用 Python，请添加一个新的 **Code** 节点（它使用节点版本 2）。节点版本 2 没有 **Security** 或 **Breaking** 级别的变更。
* **带 Python 代码的现有工作流**：Python 选项在没有发布新节点版本的情况下随 n8n 更新发生了变化。升级 n8n 前，请先查看[未发布新节点版本的变更](#未发布新节点版本的变更)。

## 节点参数

这些参数适用于节点版本 2。

### Mode

* **Run Once for All Items**：默认模式。无论输入条目有多少，代码只运行一次。
* **Run Once for Each Item**：代码对每个输入条目各运行一次。

### Language

从节点版本 2 开始，可选择 **JavaScript** 或 **Python**。节点版本 1 始终运行 JavaScript。

Python 运行在原生 Python 任务运行器上。它需要 Python 任务运行器处于运行状态；如果实例把 `N8N_PYTHON_ENABLED` 设为 `false`，则不会运行。

### JavaScript or Python

输入要运行的代码。编辑器会与你选择的 **Language** 匹配。

用 Code 节点编写自定义 JavaScript 或 Python 代码，并作为工作流中的一个步骤运行。

:::note
**在 n8n 中写代码**

本页提供 Code 节点的使用说明。关于在 n8n 中写代码的更多指引，参见 [Code](/build/code-in-n8n/) 章节，其中包含：

* [内置方法与变量](/build/code-in-n8n/use-built-in-shortcuts/)的参考文档
* 关于[处理日期](/build/work-with-data/handle-special-data-types/work-with-dates-and-times/)和[查询 JSON](/build/work-with-data/handle-special-data-types/query-json-data/)的指引
* [Cookbook](/build/code-in-n8n/cookbook/code-node/) 中持续扩充的示例集
  :::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Code integrations](https://n8n.io/integrations/code/) 页面。
:::

:::note
**Function 与 Function Item 节点**

自 n8n 0.198.0 起，Code 节点取代了 Function 和 Function Item 节点。如果你用的是更旧的 n8n 版本，仍可查看 [Function 节点文档](https://github.com/n8n-io/n8n-docs/blob/67935ad2528e2e30d7984ea917e4af2910a096ec/docs/integrations/builtin/core-nodes/n8n-nodes-base.function.md)和 [Function Item 节点文档](https://github.com/n8n-io/n8n-docs/blob/67935ad2528e2e30d7984ea917e4af2910a096ec/docs/integrations/builtin/core-nodes/n8n-nodes-base.functionItem.md)。
:::

### 用法 <a id="usage"></a>

如何使用 Code 节点。

#### 选择模式 <a id="choose-a-mode"></a>

有两种模式：

* **Run Once for All Items**：默认模式。工作流运行时，Code 节点中的代码只执行一次，无论输入条目有多少。
* **Run Once for Each Item**：希望代码对每个输入条目都运行一次时选这个。

### JavaScript <a id="javascript"></a>

Code 节点支持 Node.js。

#### 支持的 JavaScript 特性 <a id="supported-javascript-features"></a>

Code 节点支持：

* Promise。你可以不直接返回条目，而是返回一个按预期结果 resolve 的 promise。
* 用 `console.log` 写入浏览器控制台。这对调试和排查工作流问题很有用。

#### 外部库 <a id="external-libraries"></a>

如果你自托管 n8n，可以在 Code 节点中导入并使用内置和外部 npm 模块。如何启用外部模块，参见[在 Code 节点中启用模块](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/enable-modules-in-code-node/)指南。

如果使用 n8n Cloud，则无法导入外部 npm 模块。n8n 提供了两个可用模块：

* [crypto Node.js 模块](https://nodejs.org/docs/latest-v18.x/api/crypto.html)
* [moment npm 包](https://www.npmjs.com/package/moment)

#### 内置方法与变量 <a id="built-in-methods-and-variables"></a>

n8n 提供了处理数据和访问 n8n 数据的内置方法与变量。更多信息参见[内置方法与变量](/build/code-in-n8n/use-built-in-shortcuts/)。

内置方法与变量的语法是 `$variableName` 或 `$methodName()`。在 Code 节点或表达式编辑器中输入 `$`，即可看到建议的方法和变量列表。

#### 键盘快捷键 <a id="keyboard-shortcuts"></a>

Code 节点的编辑环境提供一系列实用快捷键，涵盖从自动补全、代码折叠到多光标等操作。完整列表见[键盘快捷键](/integrations/builtin/core-nodes/n8n-nodes-base-code/keyboard-shortcuts/)。

### Python (Pyodide - legacy) <a id="python-pyodide-legacy"></a>

:::caution
**功能可用性**

Pyodide 已在 n8n 2.0 中移除，n8n 不再支持该功能。
:::

n8n 在 1.0 中加入了对 Python 的支持，但其中并不包含 Python 可执行程序，而是通过 [Pyodide](https://pyodide.org/en/stable/)（CPython 向 WebAssembly 的移植）提供 Python 支持。这把可用的 Python 包限制在 [Pyodide 自带的包](https://pyodide.org/en/stable/usage/packages-in-pyodide.html#packages-in-pyodide)之内。首次使用某个包时，n8n 会自动下载它。

:::note
**比 JavaScript 慢**

Code 节点处理 Python 比处理 JavaScript 更耗时，原因是额外的编译步骤。
:::

#### 内置方法与变量 <a id="built-in-methods-and-variables"></a>

n8n 提供了处理数据和访问 n8n 数据的内置方法与变量。更多信息参见[内置方法与变量](/build/code-in-n8n/use-built-in-shortcuts/)。

内置方法与变量的语法是 `_variableName` 或 `_methodName()`。在 Code 节点中输入 `_`，即可看到建议的方法和变量列表。

#### 键盘快捷键 <a id="keyboard-shortcuts"></a>

Code 节点的编辑环境提供一系列实用快捷键，涵盖从自动补全、代码折叠到多光标等操作。完整列表见[键盘快捷键](/integrations/builtin/core-nodes/n8n-nodes-base-code/keyboard-shortcuts/)。

### 文件系统与 HTTP 请求 <a id="file-system-and-http-requests"></a>

无法访问文件系统或发起 HTTP 请求。请改用以下节点：

* [Read/Write File From Disk](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/)
* [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)

### Python (Native) <a id="python-native"></a>

:::note
**功能可用性**

基于任务运行器的原生 Python 支持自 n8n 1.111.0 起可用，自 n8n 2 起为稳定特性。
:::

与 Pyodide 的主要区别：

* 原生 Python 在全条目模式下只支持 `_items`，在逐条目模式下只支持 `_item`，不支持其他 n8n 内置方法与变量。
* 在自托管环境下，如果 `n8nio/runners` 镜像包含某些标准库或第三方 Python 模块并明确将它们加入白名单，原生 Python 就可以导入这些模块。更多细节参见[为任务运行器添加额外依赖](/deploy/host-n8n/configure-n8n/set-up-task-runners/#adding-extra-dependencies)。
* 原生 Python 默认禁用不安全的内置能力。更多细节参见[任务运行器环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/task-runners/)。
* Pyodide 支持点号取值写法（如 `item.json.myNewField`），原生 Python 则只接受方括号取值写法（如 `item["json"]["my_new_field"]`）。此外可能还有其他细微语法差异：Pyodide 接受的某些写法在原生 Python 中并不合法。
* 在 n8n Cloud 上，Code 节点的 Python 选项不允许导入任何 Python 库——无论是标准库还是第三方包。自托管时如何引入外部库，参见[为任务运行器添加额外依赖](https://docs.n8n.io/hosting/configuration/task-runners/#adding-extra-dependencies)。长期来看，n8n 团队致力于让用户可以通过任务运行器安全地执行任意 Python 代码，并使用任意官方和第三方库。

升级到原生 Python 属于破坏性变更，你可能需要调整 Python 脚本才能使用原生 Python 运行器。

### 在 n8n 中写代码 <a id="coding-in-n8n"></a>

在 n8n 中有两处可以写代码：Code 节点和表达式编辑器。无论用哪一处，都需要了解一些关键概念，也有一些内置方法与变量可以帮你完成常见任务。

#### 关键概念 <a id="key-concepts"></a>

使用 Code 节点时，需要理解以下概念：

* [数据结构](/build/work-with-data/understand-n8ns-data-structure/)：理解 Code 节点收到的数据，以及从节点输出数据的要求。
* [条目链接](/build/work-with-data/reference-data/link-data-items/)（item linking）：了解数据条目的工作方式，以及如何链接到前序节点的条目。当输入与输出条目数量不一致时，你需要在代码中自行处理条目链接。

#### 内置方法与变量 <a id="built-in-methods-and-variables"></a>

n8n 内置了方法和变量，可用于：

* 访问特定条目数据
* 访问关于工作流、执行和 n8n 环境的数据
* 处理数据和时间的便捷变量

更多信息参见[内置方法与变量](/build/code-in-n8n/use-built-in-shortcuts/)。

### 在 Code 节点中使用 AI <a id="use-ai-in-the-code-node"></a>

## 模板与示例

[浏览 Code 节点的集成模板](https://n8n.io/integrations/code/)或[搜索全部模板](https://n8n.io/workflows/)。

## 常见问题 <a id="common-issues"></a>

常见疑问、问题及建议的解决方法参见[常见问题](/integrations/builtin/core-nodes/n8n-nodes-base-code/common-issues/)。

## 版本历史

按节点版本从新到旧排列。每个条目只列出相对上一版本的变化。每条 **Upgrade from** 说明指出[升级到更新的节点版本](/integrations/builtin/node-versions/#move-to-a-newer-node-version)时应在新节点中检查的内容。

### 节点版本 2

自 n8n 0.228.0 起可用。自 n8n 1.0.0 起成为新节点的默认版本。

* **Added**：新增 **Language**，可选 **JavaScript** 和 **Python**。节点版本 1 没有语言选项，始终运行 JavaScript。

**Upgrade from node version 1**：在新节点中，把 **Mode** 设为旧节点的值，再粘贴你的 JavaScript 代码。**Language** 默认为 **JavaScript**。

### 节点版本 1

自 n8n 0.198.0 起可用。

* **Initial**：首个节点版本，取代了 Function 和 Function Item 节点。

### 未发布新节点版本的变更

以下变更适用于节点版本 2，因为它们不需要发布新的节点版本：

* **Added**（自 n8n 0.228.0 起）：**Python (Beta)**，在基于浏览器的 Pyodide 运行时中运行 Python。
* **Added**（自 n8n 1.111.0 起）：**Python (Native) (Beta)**，在原生 Python 任务运行器上运行 Python。
* **Behavior changed**（自 n8n 2.0.0 起）：Pyodide 不再运行。原生选项名为 **Python (Native)**，且原生 Python 运行器默认开启，因此设为 **Python (Beta)** 的节点会在原生运行器上运行。使用 Pyodide 独有名称（如 `_input`）的代码会报错 `name '_input' is not defined`。
* **Removed**（自 n8n 2.3.0 起）：移除 **Python (Beta)** 选项。列表中只有一个 **Python** 选项，在原生运行器上运行。在 n8n 2.3.0 和 2.4.x 中，以 **Python (Beta)** 保存的节点会报错 `Could not get parameter`。
* **Behavior changed**（自 n8n 2.5.0 起）：以 **Python (Beta)** 保存的节点会在原生 Python 运行器上运行。原生 Python 并不支持 Pyodide 的所有特性，请检查这些节点的代码。差异参见 [Python (Native)](#python-native)。
