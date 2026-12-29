---
title: "选择节点构建风格"
---


n8n 有两种节点构建风格：声明式（declarative）和程序化（programmatic）。请用声明式风格构建节点，它是新节点的默认选择。

声明式风格：

* 使用基于 JSON 的语法，写起来更简单，引入 bug 的风险更低。
* 更面向未来。
* 支持与 REST API 集成。
* 无需 `execute()` 方法，需要编写和维护的代码更少。

如果你不确定你的节点需要哪种风格，就从声明式开始。[`n8n-node` 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)会为你搭好声明式节点的脚手架，[构建声明式风格的节点](/connect/create-nodes/build-your-node/tutorial-build-a-declarative-style-node/)则给出了完整的示例。

## 何时需要程序化风格

程序化风格更为繁琐，它把节点的行为放到你必须自行维护的代码里。应把它视为例外。当你的节点属于以下情况时，使用程序化风格：

* 触发器节点。
* 非 REST 的节点。这包括需要调用 GraphQL API 的节点，以及使用外部依赖的节点。
* 需要做超出 routing 能力范围的数据变换的节点。声明式风格可以用 `routing.request.preSend` 修改请求，用 `routing.output.postReceive` 修改 API 响应。当你的节点需要在单一 API 调用之外独立处理传入条目时，请使用程序化风格。
* 需要基于特性的版本管理（feature-based versioning）、通过 `this.isNodeFeatureEnabled()` 在代码中分支行为的节点。声明式节点仍然可以使用轻量版本管理，也可以在 `displayOptions` 中用 `@feature` 读取特性标志。关于版本管理类型的更多信息，请参考[节点版本管理](/connect/create-nodes/build-your-node/reference/versioning/)。

如果你的节点不在此列表中，就用声明式风格构建。

:::note
**触发器节点必须使用程序化风格**

声明式风格不支持触发器节点。每个触发器节点都要用程序化风格构建，即使同一服务的操作节点是声明式的也不例外。

你可以在同一个节点包中混用两种风格。例如，一个提交[验证](/connect/create-nodes/build-your-node/reference/verification-guidelines/)的包可以同时包含同一服务的声明式风格操作节点和程序化风格触发器节点。
:::

## 数据处理差异 <a id="data-handling-differences"></a>

声明式与程序化风格的主要区别在于它们如何处理传入数据并构建 API 请求。程序化风格需要一个 `execute()` 方法，它会读取传入的数据和参数，然后构建请求。声明式风格则用 `operations` 对象中的 `routing` 键来处理这些。关于节点参数和 `execute()` 方法的更多信息，请参考[节点基础文件](/connect/create-nodes/build-your-node/reference/base-files/)。

## 语法差异 <a id="syntax-differences"></a>

要理解声明式与程序化风格的区别，可以对比下面两段代码。这个例子创建了一个简化版的 SendGrid 集成，名为 "FriendGrid"。以下代码片段并不完整：它们着重展示两种节点构建风格的差异。

FriendGrid 调用 REST API 且不变换输入，因此声明式风格对它是正确选择。在声明式风格下：

```js
import { INodeType, INodeTypeDescription } from 'n8n-workflow';

// Create the FriendGrid class
export class FriendGrid implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'FriendGrid',
    name: 'friendGrid',
    . . .
    // Set up the basic request configuration
    requestDefaults: {
      baseURL: 'https://api.sendgrid.com/v3/marketing'
    },
    properties: [
      {
        displayName: 'Resource',
        . . .
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        displayOptions: {
          show: {
            resource: [
              'contact',
            ],
          },
        },
        options: [
          {
            name: 'Create',
            value: 'create',
            description: 'Create a contact',
            // Add the routing object
            routing: {
              request: {
                method: 'POST',
                url: '=/contacts',
                send: {
                  type: 'body',
                  properties: {
                    email: '={{$parameter["email"]}}'
                  }
                }
              },
              // Handle the response to contact creation
              output: {
                postReceive: [
                  {
                    type: 'set',
                    properties: {
                      value: '={{ { "success": $response } }}'
                    }
                  }
                ]
              }
            }
          },
        ],
        default: 'create',
        description: 'The operation to perform.',
      },
      {
        displayName: 'Email',
        . . .
      },
      {
        displayName: 'Additional Fields',
        // Sets up optional fields
      },
    ],
  }
  // No execute method needed
}
```

同一个节点在程序化风格下需要一个 `execute()` 方法来读取参数并手动构建请求：

```js
import {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	IRequestOptions,
} from 'n8n-workflow';

// Create the FriendGrid class
export class FriendGrid implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'FriendGrid',
    name: 'friendGrid',
    . . .
    properties: [
      {
        displayName: 'Resource',
        . . .
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        displayOptions: {
          show: {
              resource: [
              'contact',
              ],
          },
        },
        options: [
          {
            name: 'Create',
            value: 'create',
            description: 'Create a contact',
          },
        ],
        default: 'create',
        description: 'The operation to perform.',
      },
      {
        displayName: 'Email',
        name: 'email',
        . . .
      },
      {
        displayName: 'Additional Fields',
        // Sets up optional fields
      },
    ],
};

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    let responseData;
    const resource = this.getNodeParameter('resource', 0) as string;
    const operation = this.getNodeParameter('operation', 0) as string;
    //Get credentials the user provided for this node
    const credentials = await this.getCredentials('friendGridApi') as IDataObject;

    if (resource === 'contact') {
      if (operation === 'create') {
      // Get email input
      const email = this.getNodeParameter('email', 0) as string;
      // Get additional fields input
      const additionalFields = this.getNodeParameter('additionalFields', 0) as IDataObject;
      const data: IDataObject = {
          email,
      };

      Object.assign(data, additionalFields);

      // Make HTTP request as defined in https://sendgrid.com/docs/api-reference/
      const options: IRequestOptions = {
        headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${credentials.apiKey}`,
        },
        method: 'PUT',
        body: {
            contacts: [
            data,
            ],
        },
        url: `https://api.sendgrid.com/v3/marketing/contacts`,
        json: true,
      };
      responseData = await this.helpers.httpRequest(options);
      }
    }
    // Map data to n8n data
    return [this.helpers.returnJsonArray(responseData)];
  }
}
```

## 相关资源

* [规划你的节点](/connect/create-nodes/plan-your-node/)
* [选择节点类型](/connect/create-nodes/plan-your-node/choose-a-node-type/)
* [节点 UI 设计](/connect/create-nodes/plan-your-node/node-ui-design/)
* [选择节点文件结构](/connect/create-nodes/plan-your-node/choose-node-file-structure/)
