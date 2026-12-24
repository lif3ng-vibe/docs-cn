---
title: "Workflow SDK"
description: "使用 Workflow SDK 将 n8n 工作流描述为 TypeScript 代码——n8n MCP 服务器的构建工具和 n8n AI 创建工作流时所用的格式。"
---


使用 Workflow SDK 将 n8n 工作流描述为 TypeScript 代码——这是 n8n MCP 服务器的构建工具和 n8n AI 创建工作流时所用的格式。

Workflow SDK 让你可以把 n8n 工作流描述为代码。你声明触发器和节点，用 `.add()` 和 `.to()` 连接它们，然后导出结果。SDK 会把这段代码转换为编辑器所用的同一种工作流 JSON，并对其进行校验。

SDK 代码是 TypeScript 的一个受限子集。n8n 用解释器读取它，代码本身永远不会运行。

:::note
**功能可用性**

n8n MCP 服务器上的 Workflow SDK 构建工具自 n8n 2.12.0 起可用。SDK 是 npm 上的 `@n8n/workflow-sdk` 包。使用 MCP 构建工具无需安装它。
:::

## 谁在使用 Workflow SDK

n8n 中有三个部分会读取 Workflow SDK 代码：

* [n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/)的构建工具。`validate_workflow` 检查代码，`create_workflow_from_code` 将其保存为工作流，`update_workflow` 修改现有工作流。参阅 [MCP 服务器工具参考](/connect/connect-to-n8n-mcp-server/mcp-server-tools-reference/#workflow-builder)。
* n8n AI，它在为你构建工作流时会编写 Workflow SDK 代码。
* 连接到 n8n MCP 服务器的 AI 编程智能体，例如 Claude Code 或 Cursor。

## 把代码变成工作流

有两种方式可以把 SDK 代码变成你实例上的工作流：

* **通过 n8n MCP 服务器**。把代码发送给 `validate_workflow`，再发送给 `create_workflow_from_code`。代码由实例解析，因此你无需安装任何东西。这需要 n8n 2.12.0 或更高版本，且所有者或管理员必须先[启用 MCP 访问](/connect/connect-to-n8n-mcp-server/#enabling-mcp-access)。[快速开始](/connect/workflow-sdk/quickstart/)完整走了一遍这条路径。
* **在本地使用包**。从 npm 安装 `@n8n/workflow-sdk`。用 `parseWorkflowCodeToBuilder` 将代码转换为工作流 JSON，再用 `validateWorkflowBuilder` 检查它。然后通过 [n8n API](/connect/n8n-api/) 或 [n8n CLI](/connect/n8n-cli/) 用该 JSON 创建工作流。解析器不接受 `import` 行，解析前请先移除它们。参阅 SDK README 中的[将代码转换为工作流 JSON](https://github.com/n8n-io/n8n/blob/master/packages/@n8n/workflow-sdk/README.md#convert-code-to-workflow-json)。

n8n API 和 n8n CLI 处理的是工作流 JSON。它们不读取 SDK 代码。

## 代码长什么样

工作流是一串链式调用。下面的示例运行一个手动触发器，抓取一个 GitHub 仓库，并保留其 star 数：

```typescript
import { workflow, node, trigger, expr } from '@n8n/workflow-sdk';

const start = trigger({
  type: 'n8n-nodes-base.manualTrigger',
  version: 1,
  config: { name: 'Start' }
});

const fetchRepo = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.3,
  config: {
    name: 'Fetch repository',
    parameters: { method: 'GET', url: 'https://api.github.com/repos/n8n-io/n8n' }
  }
});

const keepStars = node({
  type: 'n8n-nodes-base.set',
  version: 3.4,
  config: {
    name: 'Keep stars',
    parameters: {
      mode: 'manual',
      includeOtherFields: false,
      assignments: {
        assignments: [
          { id: 'stars', name: 'stars', value: expr('{{ $json.stargazers_count }}'), type: 'number' }
        ]
      }
    }
  }
});

export default workflow('github-stars', 'GitHub stars')
  .add(start)
  .to(fetchRepo)
  .to(keepStars);
```

每个文件都通过 `export default workflow(...)` 导出一个工作流。节点类型和参数名与工作流 JSON 中的一致。表达式使用 `expr()` 包裹你在编辑器中熟悉的 `{{ }}` 语法。

## SDK 参考

SDK 参考资料与 SDK 代码放在一起：

* [SDK README](https://github.com/n8n-io/n8n/blob/master/packages/@n8n/workflow-sdk/README.md) 介绍了如何安装该包、一个可运行的示例，以及如何将代码转换为工作流 JSON。
* 完整参考可在 [n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/mcp-server-tools-reference/#workflow-builder)上调用 `get_workflow_sdk_reference` 获取。它会返回你的实例所运行的 SDK 版本对应的构建函数、语言规则、模式和表达式。

## 本板块内容

* [快速开始](/connect/workflow-sdk/quickstart/)：编写你的第一个工作流文件，检查它，并在实例上创建它。
* [用 AI 构建](/connect/workflow-sdk/build-with-ai/)：AI 编程智能体为你的实例编写 Workflow SDK 代码所需的一切。

## 这是哪个包

`@n8n/workflow-sdk` 用于描述工作流。它不是 n8n 公共 API 客户端，不是 `@n8n/cli` 命令行工具，也不是构建[自定义节点](/connect/create-nodes/)的框架。走 MCP 路径时你无需安装它，因为 n8n 实例会解析代码。安装它是为了在本地转换代码，或在编辑器中获得 TypeScript 类型。

Workflow SDK 适用于 n8n Cloud 和自托管实例。

## 相关资源

* [连接](/connect/readme/)
* [n8n API](/connect/n8n-api/)
* [n8n CLI](/connect/n8n-cli/)
* [连接 n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/)
* [连接 n8n 文档 MCP 服务器](/connect/connect-to-n8n-docs-mcp-server/)
* [创建节点](/connect/create-nodes/)
* [MCP 服务器工具参考](/connect/connect-to-n8n-mcp-server/mcp-server-tools-reference/#workflow-builder)
