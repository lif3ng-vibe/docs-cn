---
title: "快速开始"
description: "将 n8n 工作流编写为 TypeScript 代码，用 n8n MCP 服务器检查它，并在你的实例上创建它。"
---


将 n8n 工作流编写为 TypeScript 代码，用 n8n MCP 服务器检查它，并在你的实例上创建它。

在本教程中，你会用 [Workflow SDK](/connect/workflow-sdk/) 编写一个工作流文件，用 `validate_workflow` 检查它，并用 `create_workflow_from_code` 将它保存到你的实例。

:::note
**给编程智能体的提示词**

连接 n8n MCP 服务器，调用 `get_workflow_sdk_reference`，然后为下文描述的工作流编写一个 Workflow SDK 文件。用完整代码调用 `validate_workflow`，修复 `hint` 指出的每一个错误，然后调用 `create_workflow_from_code` 并返回工作流 URL。
:::

## 你需要准备什么

* 一个已[启用 MCP 访问](/connect/connect-to-n8n-mcp-server/#enabling-mcp-access)的 n8n 实例，以及一个已连接的 MCP 客户端。[客户端连接示例](/connect/connect-to-n8n-mcp-server/mcp-client-examples/)涵盖 Claude Code、Claude Desktop 和 Cursor。
* 无需本地安装。代码由实例解析。

## 你将学到什么

* Workflow SDK 文件的结构。
* 在创建工作流之前如何检查代码。
* 如何添加分支。

**第 1 步**


## 编写工作流文件

创建内容如下的 `github-stars.ts`。它包含一个手动触发器、一个 HTTP Request 节点和一个 Edit Fields (Set) 节点：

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

请记住三条规则：

* 先声明每个节点，最后再组装工作流。
* 使用编辑器所用的节点类型 id 和 `version`。MCP 服务器上的 `search_nodes` 和 `get_node_types` 会返回它们。
* 用 `expr()` 包裹表达式。里面的文本与编辑器中的写法相同。

**第 2 步**


## 检查代码

让 MCP 客户端以完整文件作为 `code` 参数调用 `validate_workflow`。有效的文件会返回：

```json
{ "valid": true, "nodeCount": 3 }
```

如果 `valid` 为 `false`，响应中会有 `errors` 列表，通常还有一条 `hint`。按提示修复后重新运行该工具。常见原因包括缺少 `export default`、节点 `version` 错误，或节点不存在某个参数。

**第 3 步**


## 创建工作流

用同样的 `code` 调用 `create_workflow_from_code`。响应中包含 `workflowId` 和一个 `url`。打开该 URL，在编辑器中运行一次工作流，并确认 Keep stars 节点输出了 `stars` 字段。

该工具会把它在实例上找到的凭据分配给需要凭据的节点。它会跳过 HTTP Request 节点，因此如果你调用的 API 需要凭据，请在该节点上手动设置。

**第 4 步**


## 添加分支

将 Keep stars 节点替换为一个 If 节点，把热门仓库和其余仓库分别路由到两个方向，并在每个分支上各加一个 Edit Fields 节点。每个 If 条件都需要 `options`、`conditions` 和 `combinator`。完整文件如下：

```typescript
import { workflow, node, trigger, ifElse, expr } from '@n8n/workflow-sdk';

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

const isPopular = ifElse({
  version: 2.2,
  config: {
    name: 'Is popular?',
    parameters: {
      conditions: {
        options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' },
        conditions: [
          { leftValue: expr('{{ $json.stargazers_count }}'), operator: { type: 'number', operation: 'gt' }, rightValue: 100000 }
        ],
        combinator: 'and'
      }
    }
  }
});

const markPopular = node({
  type: 'n8n-nodes-base.set',
  version: 3.4,
  config: {
    name: 'Mark popular',
    parameters: {
      mode: 'manual',
      includeOtherFields: false,
      assignments: {
        assignments: [
          { id: 'popular', name: 'popular', value: true, type: 'boolean' },
          { id: 'stars', name: 'stars', value: expr('{{ $json.stargazers_count }}'), type: 'number' }
        ]
      }
    }
  }
});

const markNotPopular = node({
  type: 'n8n-nodes-base.set',
  version: 3.4,
  config: {
    name: 'Mark not popular',
    parameters: {
      mode: 'manual',
      includeOtherFields: false,
      assignments: {
        assignments: [
          { id: 'popular', name: 'popular', value: false, type: 'boolean' },
          { id: 'stars', name: 'stars', value: expr('{{ $json.stargazers_count }}'), type: 'number' }
        ]
      }
    }
  }
});

export default workflow('github-stars', 'GitHub stars')
  .add(start)
  .to(fetchRepo)
  .to(isPopular
    .onTrue(markPopular)
    .onFalse(markNotPopular));
```

每个分支都是一条完整路径：可以在 `.onTrue()` 或 `.onFalse()` 内用 `.to()` 继续串联更多节点。

要修改你创建的工作流，不要另建一个。用工作流 ID 和由部分变更组成的 `operations` 数组（例如 `addNode` 或 `updateNodeParameters`）调用 `update_workflow`。[工具参考](/connect/connect-to-n8n-mcp-server/mcp-server-tools-reference/#workflow-builder)列出了所有操作。

## 后续步骤

* 阅读你的实例提供的完整参考：在 [n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/mcp-server-tools-reference/#workflow-builder)上调用 `get_workflow_sdk_reference`。`patterns` 部分包含循环、并行分支、多个触发器和智能体的完整示例。
* 用 `technique: "list"` 调用 `get_workflow_best_practices`，查看附有指南的用例，例如聊天机器人、定时任务和数据提取。
* 要在不使用 MCP 服务器的情况下把代码转换为工作流 JSON，参阅 [SDK README](https://github.com/n8n-io/n8n/blob/master/packages/@n8n/workflow-sdk/README.md#convert-code-to-workflow-json)。
* 按照[用 AI 构建](/connect/workflow-sdk/build-with-ai/)配置你的编程智能体。

## 相关资源

* [Workflow SDK](/connect/workflow-sdk/)
* [用 AI 构建](/connect/workflow-sdk/build-with-ai/)
