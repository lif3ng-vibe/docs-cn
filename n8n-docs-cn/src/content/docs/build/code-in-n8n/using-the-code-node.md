---
title: "使用 Code 节点"
---


使用 Code 节点编写自定义 JavaScript 或 Python，并把它作为工作流中的一个步骤来运行。

:::note
**在 n8n 中写代码**

本页介绍 Code 节点的用法。关于在 n8n 中写代码的更多指引，请参阅 [Code](/build/code-in-n8n/) 板块，其中包含：

* [内置方法与变量](/build/code-in-n8n/use-built-in-shortcuts/)的参考文档
* [处理日期](/build/work-with-data/handle-special-data-types/work-with-dates-and-times/)与[查询 JSON](/build/work-with-data/handle-special-data-types/query-json-data/) 的指引
* [Cookbook](/build/code-in-n8n/cookbook/code-node/) 中不断丰富的示例合集
  :::

:::note
**示例与模板**

关于帮助你上手的使用示例和模板，请参阅 n8n 的 [Code 集成](https://n8n.io/integrations/code/)页面。
:::

:::note
**Function 与 Function Item 节点**

Code 节点自 n8n 0.198.0 起取代了 Function 和 Function Item 节点。如果你使用的是更早版本的 n8n，仍可以查看 [Function 节点文档](https://github.com/n8n-io/n8n-docs/blob/67935ad2528e2e30d7984ea917e4af2910a096ec/docs/integrations/builtin/core-nodes/n8n-nodes-base.function.md)和 [Function Item 节点文档](https://github.com/n8n-io/n8n-docs/blob/67935ad2528e2e30d7984ea917e4af2910a096ec/docs/integrations/builtin/core-nodes/n8n-nodes-base.functionItem.md)。
:::

### 用法 <a id="usage"></a>

如何使用 Code 节点。

#### 选择模式 <a id="choose-a-mode"></a>

有两种模式：

* **Run Once for All Items**（为所有条目运行一次）：这是默认模式。工作流运行时，无论输入有多少条目，Code 节点中的代码只执行一次。
* **Run Once for Each Item**（为每条条目运行一次）：如果你希望代码对每个输入条目都执行一次，请选择这个。

### JavaScript <a id="javascript"></a>

Code 节点支持 Node.js。

#### 支持的 JavaScript 特性 <a id="supported-javascript-features"></a>

Code 节点支持：

* Promise。你可以不直接返回条目，而是返回一个会相应 resolve 的 Promise。
* 使用 `console.log` 写入浏览器控制台。这对调试和排查工作流问题很有用。

#### 外部库 <a id="external-libraries"></a>

如果你自托管 n8n，可以在 Code 节点中导入并使用内置的以及外部的 npm 模块。关于如何启用外部模块，请参阅[在 Code 节点中启用模块](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/enable-modules-in-code-node/)指南。

如果你使用 n8n Cloud，则无法导入外部 npm 模块。n8n 为你提供了两个模块：

* [crypto Node.js 模块](https://nodejs.org/docs/latest-v18.x/api/crypto.html)
* [moment npm 包](https://www.npmjs.com/package/moment)

#### 内置方法与变量 <a id="built-in-methods-and-variables"></a>

n8n 提供了内置方法与变量，用于处理数据以及访问 n8n 数据。更多信息请参阅[内置方法与变量](/build/code-in-n8n/use-built-in-shortcuts/)。

使用内置方法与变量的语法是 `$variableName` 或 `$methodName()`。在 Code 节点或表达式编辑器中输入 `$`，即可看到推荐的方法与变量列表。

#### 键盘快捷键 <a id="keyboard-shortcuts"></a>

Code 节点的编辑环境支持一系列省时又好用的键盘快捷键，覆盖从自动补全到代码折叠、多光标等操作。完整列表请参阅[键盘快捷键](/integrations/builtin/core-nodes/n8n-nodes-base-code/keyboard-shortcuts/)。

### Python（Pyodide —— 旧版） <a id="python-pyodide-legacy"></a>

:::caution
**功能可用性**

Pyodide 已在 n8n 2.0 中移除，n8n 不再支持该功能。
:::

n8n 在 n8n 1.0 中加入了对 Python 的支持。它并不包含 Python 可执行程序，而是通过 [Pyodide](https://pyodide.org/en/stable/) 提供 Python 支持——Pyodide 是 CPython 向 WebAssembly 的移植。这把可用的 Python 包限制在 [Pyodide 自带的包](https://pyodide.org/en/stable/usage/packages-in-pyodide.html#packages-in-pyodide)范围内。n8n 会在你第一次使用某个包时自动下载它。

:::note
**比 JavaScript 慢**

Code 节点处理 Python 比 JavaScript 更耗时，这是由额外的编译步骤造成的。
:::

#### 内置方法与变量 <a id="built-in-methods-and-variables"></a>

n8n 提供了内置方法与变量，用于处理数据以及访问 n8n 数据。更多信息请参阅[内置方法与变量](/build/code-in-n8n/use-built-in-shortcuts/)。

使用内置方法与变量的语法是 `_variableName` 或 `_methodName()`。在 Code 节点中输入 `_`，即可看到推荐的方法与变量列表。

#### 键盘快捷键 <a id="keyboard-shortcuts"></a>

Code 节点的编辑环境支持一系列省时又好用的键盘快捷键，覆盖从自动补全到代码折叠、多光标等操作。完整列表请参阅[键盘快捷键](/integrations/builtin/core-nodes/n8n-nodes-base-code/keyboard-shortcuts/)。

### 文件系统与 HTTP 请求 <a id="file-system-and-http-requests"></a>

你不能访问文件系统，也不能发起 HTTP 请求。请改用以下节点：

* [Read/Write File From Disk](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/)
* [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)

### Python（原生） <a id="python-native"></a>

:::note
**功能可用性**

基于任务运行器（task runner）的原生 Python 支持自 n8n 1.111.0 起可用，并已在 n8n 2 中进入稳定状态。
:::

与 Pyodide 的主要区别：

* 原生 Python 在 all-items 模式下只支持 `_items`，在 per-item 模式下只支持 `_item`，不支持其他 n8n 内置方法与变量。
* 在自托管环境下，如果 `n8nio/runners` 镜像包含某些原生 Python 模块并明确将它们加入白名单，原生 Python 就可以导入标准库和第三方的原生 Python 模块。更多细节请参阅[为任务运行器添加额外依赖](/deploy/host-n8n/configure-n8n/set-up-task-runners/#adding-extra-dependencies)。
* 原生 Python 默认禁用不安全的内置函数。更多细节请参阅[任务运行器环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/task-runners/)。
* 与接受点号访问写法的 Pyodide 不同（例如 `item.json.myNewField`），原生 Python 只接受方括号访问写法，例如 `item["json"]["my_new_field"]`。此外可能还有其他细微的语法差异——Pyodide 接受的某些写法在原生 Python 中并不合法。
* 在 n8n Cloud 上，Code 节点的 Python 选项不允许用户导入任何 Python 库——无论是标准库还是第三方包。自托管时引入外部库的操作说明请参阅[为任务运行器添加额外依赖](https://docs.n8n.io/hosting/configuration/task-runners/#adding-extra-dependencies)。长期来看，n8n 团队致力于让用户能够通过任务运行器安全地执行任意 Python 代码，并使用任意第一方和第三方库。

升级到原生 Python 是一项破坏性变更，你可能需要调整 Python 脚本才能使用原生 Python 运行器。

### 在 n8n 中写代码 <a id="coding-in-n8n"></a>

在 n8n 中有两个可以使用代码的地方：Code 节点和表达式编辑器。使用其中任何一处时，你都需要了解一些关键概念，同时也有一些内置方法与变量可以帮助你完成常见任务。

#### 关键概念 <a id="key-concepts"></a>

使用 Code 节点时，你需要理解以下概念：

* [数据结构](/build/work-with-data/understand-n8ns-data-structure/)：理解你在 Code 节点中收到的数据，以及从节点输出数据的要求。
* [条目关联（item linking）](/build/work-with-data/reference-data/link-data-items/)：了解数据条目的工作方式，以及如何关联上一个节点的条目。当输入和输出的条目数量不一致时，你需要在代码中处理条目关联。

#### 内置方法与变量 <a id="built-in-methods-and-variables"></a>

n8n 内置了方法与变量，它们提供以下支持：

* 访问特定的条目数据
* 访问关于工作流、执行以及你的 n8n 环境的数据
* 处理日期与时间的便捷变量

更多信息请参阅[内置方法与变量](/build/code-in-n8n/use-built-in-shortcuts/)。

### 在 Code 节点中使用 AI <a id="use-ai-in-the-code-node"></a>

## 相关资源

* [n8n 中的代码](/build/code-in-n8n/)
* [从 AI 获取编码帮助](/build/code-in-n8n/get-coding-help-from-ai/)
* [使用内置捷径](/build/code-in-n8n/use-built-in-shortcuts/)
* [定义自定义变量](/build/code-in-n8n/define-custom-variables/)
* [Cookbook（代码手册）](/build/code-in-n8n/cookbook/)
