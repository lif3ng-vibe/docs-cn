---
title: "在 n8n 中写代码"
description: "访问关于在 n8n 中使用代码和表达式的文档与指南，以及其他开发者资源。"
---


访问关于在 n8n 中使用代码和表达式的文档与指南，以及其他开发者资源。

n8n 是一个低代码工具。这意味着你可以在不写代码的情况下完成大量工作，然后在需要时再添加代码。

## 本节内容

* [使用 Code 节点](/build/code-in-n8n/using-the-code-node/)：向你的工作流添加 JavaScript 或 Python 代码。
* [从 AI 获取编码帮助](/build/code-in-n8n/get-coding-help-from-ai/)：用 GPT 在 Code 节点中生成代码。
* [使用内置快捷方式](/build/code-in-n8n/use-built-in-shortcuts/)：n8n 内置方法和变量的参考，可在表达式和代码中使用。
* [定义自定义变量](/build/code-in-n8n/define-custom-variables/)：在工作流之间存储和复用值。
* [编码配方集](/build/code-in-n8n/cookbook/)：常见编码任务的示例与配方。

## 工作流中的代码 <a id="code-in-your-workflows"></a>

在你的工作流中，有两个地方可以使用代码：

* **表达式**（Expressions）

  使用表达式[^1]来转换节点中的[数据](/build/work-with-data/)。你可以在表达式中使用 JavaScript，也可以使用 n8n 的[内置方法和变量](/build/code-in-n8n/use-built-in-shortcuts/)。

  [→ 表达式](/build/work-with-data/expressions-versus-data-nodes/)
* **Code 节点**（Code node）

  使用 Code 节点向你的工作流添加 JavaScript 或 Python。

  [→ Code 节点](/build/code-in-n8n/using-the-code-node/)

## 其他技术资源 <a id="other-technical-resources"></a>

以下是与技术型用户相关的功能。

### 技术节点 <a id="technical-nodes"></a>

n8n 提供核心节点，它们简化了添加关键功能的过程，例如 API 请求、Webhook、定时任务和文件处理。

* **编写后端**

  [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)、[Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/) 和 [Code](/build/code-in-n8n/using-the-code-node/) 节点帮助你发起 API 调用、响应 webhook，并在工作流中编写任意 JavaScript。

  用它们可以做诸如[创建一个 API 端点](https://n8n.io/workflows/1750-creating-an-api-endpoint/)这样的事。

  [→ 核心节点](/integrations/builtin/core-nodes/)
* **表达复杂逻辑**

  你可以使用 [If](/integrations/builtin/core-nodes/n8n-nodes-base-if/)、[Switch](/integrations/builtin/core-nodes/n8n-nodes-base-switch/) 和 [Merge](/integrations/builtin/core-nodes/n8n-nodes-base-merge/) 等节点构建复杂的流程。

  [→ 流程逻辑](/build/flow-logic/)

### 其他开发者资源 <a id="other-developer-resources"></a>

* **n8n API**

  n8n 提供 API，让你可以用编程方式完成许多与 GUI 中相同的任务。有一个 [n8n API 节点](/integrations/builtin/core-nodes/n8n-nodes-base-n8n/)可以在工作流中访问该 API。

  [→ API](/connect/n8n-api/)
* **自托管**

  你可以自托管 n8n。这能让你的数据保留在自己的基础设施上。

  [→ 托管](/deploy/host-n8n/)
* **构建自己的节点**

  你可以构建自定义节点，把它们安装到你的 n8n 实例上，并发布到 [npm](https://www.npmjs.com/)。

  [→ 创建节点](/connect/create-nodes/overview/)

## 相关资源

* [构建](/build/readme/)
* [理解工作流](/build/understand-workflows/)
* [构建并管理智能体](/build/build-and-manage-agents/)
* [构建工作流的方式](/build/ways-of-building-workflows/)
* [管理工作流](/build/manage-workflows/)
* [流程逻辑](/build/flow-logic/)
* [处理数据](/build/work-with-data/)
* [集成 AI](/build/integrate-ai/)
* [键盘快捷键](/build/keyboard-shortcuts/)

[^1]: 在 n8n 中，表达式让你可以通过执行 JavaScript 代码来动态填充节点参数。你不必提供静态值，而可以使用 n8n 表达式语法，基于来自先前节点、其他工作流或 n8n 环境的数据来定义取值。

