---
title: "代码规范"
---


在构建节点时遵循既定的代码规范，能让你的代码更易读、更易维护，并有助于避免错误。本文档提供节点构建方面的良好代码实践指南，侧重于代码细节。关于 UI 标准和 UX 指南，请参阅[节点 UI 设计](/connect/create-nodes/plan-your-node/node-ui-design/)。

## 使用 linter <a id="use-the-linter"></a>

n8n 节点 linter 会对许多节点构建标准进行自动检查。在发布节点之前，你应当确保它通过 linter 的检查。更多信息请参阅 [n8n 节点 linter](/connect/create-nodes/test-your-node/node-linter/) 文档。

## 使用 n8n-node 工具 <a id="use-the-n8n-node-tool"></a>

n8n 建议使用 [`n8n-node` CLI 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)来构建和测试你的节点。如果你计划[提交节点以供验证](/connect/create-nodes/deploy-your-node/submit-community-nodes/#submit-your-node-for-verification-by-n8n)，这一点尤其重要。它能确保你的节点结构正确、符合社区节点要求，还能简化 lint 和测试。

## 使用声明式风格

请用声明式风格构建节点。它是默认风格，通过在 `routing` 键中描述请求（而不是编写 `execute()` 方法），让你的节点更短、更易维护。

只有当节点确实需要时才使用程序化风格：触发器节点、非 REST API、转换传入数据的节点，或需要按功能做版本管理的节点。声明式节点仍然可以使用轻量级版本管理。完整清单以及两种风格的逐项对比，请参阅[选择节点构建方式](/connect/create-nodes/plan-your-node/choose-a-node-building-style/)。

## 使用 TypeScript 编写 <a id="write-in-typescript"></a>

n8n 的所有代码都是 TypeScript。用 TypeScript 编写节点可以加快开发速度并减少 bug。

## 编写节点的详细指南 <a id="detailed-guidelines-for-writing-a-node"></a>

这些指南适用于你构建的任何节点。

### 资源与操作 <a id="resources-and-operations"></a>

如果你的节点可以执行多种操作，请把设置操作的参数命名为 `Operation`。如果节点能对多个资源执行这些操作，请再创建一个 `Resource` 参数。下面的代码示例展示了基本的资源与操作设置：

```js
export const ExampleNode implements INodeType {
    description: {
        displayName: 'Example Node',
        ...
        properties: [
            {
                displayName: 'Resource',
                name: 'resource',
                type: 'options',
                options: [
                    {
                        name: 'Resource One',
                        value: 'resourceOne'
                    },
                    {
                        name: 'Resource Two',
                        value: 'resourceTwo'
                    }
                ],
                default: 'resourceOne'
            },
            {
                displayName: 'Operation',
                name: 'operation',
                type: 'options',
                // Only show these operations for Resource One
                displayOptions: {
                    show: {
                        resource: [
                            'resourceOne'
                        ]
                    }
                },
                options: [
                    {
                        name: 'Create',
                        value: 'create',
                        description: 'Create an instance of Resource One'
                    }
                ]
            }
        ]
    }
}
```

### 复用内部参数名 <a id="reuse-internal-parameter-names"></a>

n8n 节点中的所有资源和操作字段都有两个设置：显示名称，通过 `name` 参数设置；以及内部名称，通过 `value` 参数设置。在字段之间复用内部名称，可以让 n8n 在用户切换操作时保留用户已输入的数据。

例如：你正在构建一个带有名为 "Order" 的资源的节点。该资源有多种操作，包括 Get、Edit 和 Delete。每种操作都使用一个订单 ID 来对指定订单执行操作。你需要向用户显示一个 ID 字段。这个字段有一个显示标签和一个内部名称。通过在每个资源的操作 ID 字段上使用相同的内部名称（在 `value` 中设置），用户可以在选中 Get 操作时输入 ID，即使切换到 Edit 也不会丢失它。

复用内部名称时，你必须确保同一时间只向用户显示一个字段。你可以用 `displayOptions` 来控制这一点。

## 编写程序化风格节点的详细指南 <a id="detailed-guidelines-for-writing-a-programmatic-style-node"></a>

这些指南适用于使用程序化节点构建风格构建的节点。使用声明式风格时不适用。关于不同节点构建风格的更多信息，请参阅[选择节点构建方式](/connect/create-nodes/plan-your-node/choose-a-node-building-style/)。

### 不要修改传入的数据 <a id="dont-change-incoming-data"></a>

绝不要修改节点接收到的传入数据（即通过 `this.getInputData()` 访问的数据），因为所有节点共享这些数据。如果需要添加、更改或删除数据，请克隆传入数据并返回新数据。不这样做的话，在当前节点之后执行的同级节点将在被改动过的数据上运行，从而处理错误的数据。

并不总是需要克隆全部数据。例如，如果节点只改动了二进制数据而没有改动 JSON 数据，你可以创建一个新条目，复用指向该 JSON 条目的引用。

### 使用内置的请求库 <a id="use-the-built-in-request-library"></a>

一些第三方服务在 npm 上有自己的库，可以更方便地创建集成。这些包的问题在于你会引入另一个依赖（外加依赖的依赖的全部依赖）。这会让代码越积越多，这些代码需要被加载，还可能引入安全漏洞、bug 等。请改用内置模块：

```typescript
// If no auth needed
const response = await this.helpers.httpRequest(options);

// If auth needed
const response = await this.helpers.httpRequestWithAuthentication.call(
	this, 
	'credentialTypeName', // For example: pipedriveApi
	options,
);
```

它使用的是 npm 包 [Axios](https://www.npmjs.com/package/axios)。

更多信息请参阅 [HTTP 助手](/connect/create-nodes/build-your-node/reference/http-request-helpers/)，其中还包含已被移除的 `this.helpers.request` 的迁移说明。

## 相关资源

* [节点构建参考](/connect/create-nodes/build-your-node/reference/)
