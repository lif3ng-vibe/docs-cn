---
title: "教程：构建程序化风格的节点"
---


本教程将带你完整地构建一个程序化（programmatic）风格的节点。开始之前，请先确认这确实是你需要的节点风格。更多信息请参考[选择节点构建方式](/connect/create-nodes/plan-your-node/choose-a-node-building-style/)。

## 前置条件 <a id="prerequisites"></a>

你的开发机上需要安装以下内容：

* [git](https://git-scm.com/downloads)
* Node.js 与 npm。Node.js 最低版本为 24。在 Linux、Mac 和 WSL 上，可参考 [nvm 的安装说明](https://github.com/nvm-sh/nvm)，用 nvm（Node Version Manager）同时安装两者。Windows 用户可参考微软的[在 Windows 上安装 NodeJS](https://docs.microsoft.com/en-us/windows/dev-environment/javascript/nodejs-on-windows) 指南。

你还需要对以下内容有一定了解：

* JavaScript/TypeScript
* REST API
* git
* n8n 中的表达式[^1]

## 构建你的节点 <a id="build-your-node"></a>

在本节中，你将克隆 n8n 的节点起步仓库，并构建一个集成 [SendGrid](https://sendgrid.com/) 的节点。你要创建的节点只实现 SendGrid 的一项功能：创建联系人。

:::note
**已有同名节点**

n8n 内置了一个 SendGrid 节点。为了避免与现有节点冲突，你要给自己的版本起一个不同的名字。
:::

### 第 1 步：初始化项目 <a id="step-1-set-up-the-project"></a>

n8n 为节点开发提供了一个起步仓库。使用起步仓库可以确保你拥有所有必要的依赖，它还自带一个 linter。

克隆仓库并进入目录：

1. 从模板仓库[生成一个新仓库](https://github.com/n8n-io/n8n-nodes-starter/generate)。
2. 克隆你的新仓库：`shell git clone https://github.com/<your-organization>/<your-repo-name>.git n8n-nodes-friendgrid cd n8n-nodes-friendgrid`

起步仓库中包含示例节点和凭据。删除以下目录和文件：

* `nodes/Example`
* `nodes/GithubIssues`
* `credentials/GithubIssuesApi.credentials.ts`
* `credentials/GithubIssuesOAuth2Api.credentials.ts`

现在创建以下目录和文件：

`nodes/FriendGrid`\
`nodes/FriendGrid/FriendGrid.node.json`\
`nodes/FriendGrid/FriendGrid.node.ts`\
`credentials/FriendGridApi.credentials.ts`

这些是任何节点都必需的关键文件。关于必需文件和推荐的目录组织，更多信息请参考[节点文件结构](/connect/create-nodes/plan-your-node/choose-node-file-structure/)。

现在安装项目依赖：

```shell
npm i
```

### 第 2 步：添加图标 <a id="step-2-add-an-icon"></a>

把 [SendGrid SVG logo](https://github.com/n8n-io/n8n/blob/master/packages/nodes-base/nodes/SendGrid/sendGrid.svg) 保存为 `nodes/FriendGrid/` 下的 `friendGrid.svg`。

n8n 建议节点图标使用 SVG，但也可以使用 PNG。如果使用 PNG，图标分辨率应为 60x60px。节点图标应为正方形或接近正方形的宽高比。

:::note
**不要引用 Font Awesome**

如果你想在节点中使用 Font Awesome 图标，请下载并内嵌该图片。不要设置 `defaults.color`：它只会给 Font Awesome 图标着色，并且 n8n 3.0 已将其移除。
:::

### 第 3 步：在基础文件中定义节点 <a id="step-3-define-the-node-in-the-base-file"></a>

每个节点都必须有一个基础文件。关于基础文件参数的详细信息，请参考[节点基础文件](/connect/create-nodes/build-your-node/reference/base-files/)。

在本例中，该文件是 `FriendGrid.node.ts`。为了让本教程保持简短，你会把所有节点功能都放在这一个文件里。在构建更复杂的节点时，应当考虑把功能拆分到多个模块中。更多信息请参考[节点文件结构](/connect/create-nodes/plan-your-node/choose-node-file-structure/)。

#### 第 3.1 步：导入 <a id="step-31-imports"></a>

先添加 import 语句：

```typescript
import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';
```

#### 第 3.2 步：创建主类 <a id="step-32-create-the-main-class"></a>

节点必须导出一个实现 `INodeType` 的接口。这个接口必须包含一个 `description` 接口，而 `description` 又要包含 `properties` 数组。

:::note
**类名与文件名**

确保类名与文件名一致。例如，类名为 `FriendGrid` 时，文件名必须是 `FriendGrid.node.ts`。
:::

```typescript
export class FriendGrid implements INodeType {
	description: INodeTypeDescription = {
		// Basic node details will go here
		properties: [
			// Resources and operations will go here
		],
	};
	// The execute method will go here
	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
	}
}
```

#### 第 3.3 步：添加节点详情 <a id="step-33-add-node-details"></a>

所有程序化节点都需要一些基础参数，例如显示名称和图标。把以下内容添加到 `description` 中：

```typescript
displayName: 'FriendGrid',
name: 'friendGrid',
icon: 'file:friendGrid.svg',
group: ['transform'],
version: 1,
description: 'Consume SendGrid API',
defaults: {
	name: 'FriendGrid',
},
inputs: [NodeConnectionTypes.Main],
outputs: [NodeConnectionTypes.Main],
usableAsTool: true,
credentials: [
	{
		name: 'friendGridApi',
		required: true,
	},
],
```

n8n 会使用 `description` 中设置的某些属性来在编辑器 UI 中渲染节点。这些属性是 `displayName`、`icon` 和 `description`。

#### 第 3.4 步：添加 resource <a id="step-34-add-the-resource"></a>

resource 对象定义了节点使用的 API 资源。在本教程中，你要创建的节点会访问 SendGrid 的一个 API 端点：`/v3/marketing/contacts`。这意味着你需要为这个端点定义一个 resource。把 resource 对象添加到 `properties` 数组中：

```typescript
{
	displayName: 'Resource',
	name: 'resource',
	type: 'options',
	options: [
		{
			name: 'Contact',
			value: 'contact',
		},
	],
	default: 'contact',
	noDataExpression: true,
	required: true,
	description: 'Create a new contact',
},
```

`type` 控制 n8n 为该 resource 显示哪种 UI 元素，并告诉 n8n 应从用户那里获取什么类型的数据。`options` 会让 n8n 添加一个下拉框，允许用户选择其中一个选项。更多信息请参考[节点 UI 元素](/connect/create-nodes/build-your-node/reference/node-ui-elements/)。

#### 第 3.5 步：添加操作 <a id="step-35-add-operations"></a>

operations 对象定义了你能对一个 resource 做什么。它通常对应 REST API 动词（GET、POST 等）。在本教程中只有一个操作：创建联系人。它有一个必填字段，即用户所创建联系人的邮箱地址。

把以下内容添加到 `properties` 数组中、`resource` 对象之后：

```typescript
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
			action: 'Create a contact',
		},
	],
	default: 'create',
	noDataExpression: true,
},
{
	displayName: 'Email',
	name: 'email',
	type: 'string',
	required: true,
	displayOptions: {
		show: {
			operation: [
				'create',
			],
			resource: [
				'contact',
			],
		},
	},
	default:'',
	placeholder: 'name@email.com',
	description:'Primary email for the contact',
},
```

#### 第 3.6 步：添加可选字段 <a id="step-36-add-optional-fields"></a>

包括本例中使用的 SendGrid API 在内，大多数 API 都有可选字段，可用于细化查询。

为了避免让用户感到眼花缭乱，n8n 会把这些字段显示在 UI 的 **Additional Fields**（附加字段）下。

在本教程中，你会添加两个附加字段，让用户可以输入联系人的名字和姓氏。把以下内容添加到 properties 数组：

```typescript
{
	displayName: 'Additional Fields',
	name: 'additionalFields',
	type: 'collection',
	placeholder: 'Add Field',
	default: {},
	displayOptions: {
		show: {
			resource: [
				'contact',
			],
			operation: [
				'create',
			],
		},
	},
	options: [
		{
			displayName: 'First Name',
			name: 'firstName',
			type: 'string',
			default: '',
		},
		{
			displayName: 'Last Name',
			name: 'lastName',
			type: 'string',
			default: '',
		},
	],
},
```

### 第 4 步：添加 execute 方法 <a id="step-4-add-the-execute-method"></a>

节点 UI 和基本信息已经就绪。接下来要把节点 UI 映射到 API 请求，让节点真正做点事情。

`execute` 方法在节点每次运行时都会执行。在这个方法里，你可以访问输入的条目，以及用户在 UI 中设置的参数，包括凭据。

把以下内容添加到 `FriendGrid.node.ts` 的 `execute` 方法中：

```typescript
// Handle data coming from previous nodes
const items = this.getInputData();
let responseData;
const returnData: INodeExecutionData[] = [];
const resource = this.getNodeParameter('resource', 0);
const operation = this.getNodeParameter('operation', 0);

// For each item, make an API call to create a contact
for (let i = 0; i < items.length; i++) {
	try {
		if (resource === 'contact') {
			if (operation === 'create') {
				// Get email input
				const email = this.getNodeParameter('email', i);
				// Get additional fields input
				const additionalFields = this.getNodeParameter('additionalFields', i);
				const data: IDataObject = {
					email,
				};

				Object.assign(data, additionalFields);

				// Make HTTP request according to https://sendgrid.com/docs/api-reference/
				const options: IHttpRequestOptions = {
					headers: {
						'Accept': 'application/json',
					},
					method: 'PUT',
					body: {
						contacts: [
							data,
						],
					},
					url: 'https://api.sendgrid.com/v3/marketing/contacts',
					json: true,
				};
				responseData = await this.helpers.httpRequestWithAuthentication.call(this, 'friendGridApi', options);
				const executionData = this.helpers.constructExecutionMetaData(
					this.helpers.returnJsonArray(responseData as IDataObject),
					{ itemData: { item: i } },
				);

				returnData.push.apply(returnData, executionData);
			}
		}
	} catch (error) {
		if (this.continueOnFail()) {
			const executionData = this.helpers.constructExecutionMetaData(
				this.helpers.returnJsonArray({ error: error.message }),
				{ itemData: { item: i } },
			);
			returnData.push.apply(returnData, executionData);
			continue;
		}
		throw error;
	}
}
return [returnData];
```

注意这段代码中的以下几行：

```typescript
const items = this.getInputData();
... 
for (let i = 0; i < items.length; i++) {
	...
	const email = this.getNodeParameter('email', i);
	...
}
```

用户可以通过两种方式提供数据：

* 直接在节点字段中输入
* 通过映射工作流中前序节点的数据

`getInputData()` 及其后的循环，让节点能够处理数据来自前一个节点的情况，包括支持多个输入。这意味着，举例来说，如果前一个节点输出了五个人的联系人信息，你的 FriendGrid 节点就可以创建五个联系人。

### 第 5 步：设置身份验证 <a id="step-5-set-up-authentication"></a>

SendGrid API 要求用户使用 API key 进行身份验证。

把以下内容添加到 `FriendGridApi.credentials.ts`

```typescript
import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class FriendGridApi implements ICredentialType {
	name = 'friendGridApi';
	displayName = 'FriendGrid API';
	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			default: '',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.sendgrid.com/v3',
			url: '/marketing/contacts',
		},
	};
}

```

关于凭据文件和选项的更多信息，请参考[凭据文件](/connect/create-nodes/build-your-node/reference/credentials-files/)。

### 第 6 步：添加节点元数据 <a id="step-6-add-node-metadata"></a>

节点的元数据放在节点根目录下的 JSON 文件中。n8n 称之为 codex 文件。在本例中，该文件是 `FriendGrid.node.json`。

把以下代码添加到 JSON 文件：

```json
{
	"node": "n8n-nodes-friendgrid.friendGrid",
	"nodeVersion": "1.0",
	"codexVersion": "1.0",
	"categories": [
		"Miscellaneous"
	],
	"resources": {
		"credentialDocumentation": [
			{
				"url": ""
			}
		],
		"primaryDocumentation": [
			{
				"url": ""
			}
		]
	}
}
```

关于这些参数的更多信息，请参考[节点 codex 文件](/connect/create-nodes/build-your-node/reference/codex-files/)。

### 第 7 步：更新 npm 包信息 <a id="step-7-update-the-npm-package-details"></a>

你的 npm 包信息位于项目根目录的 `package.json` 中。关键是必须包含 `n8n` 对象，并在其中链接凭据文件和基础节点文件。更新该文件，加入以下信息：

```json
{
	// All node names must start with "n8n-nodes-"
	"name": "n8n-nodes-friendgrid",
	"version": "0.1.0",
	"description": "n8n node to create contacts in SendGrid",
	"keywords": [
		// This keyword is required for community nodes
		"n8n-community-node-package"
	],
	"license": "MIT",
	"homepage": "https://n8n.io",
	"author": {
		"name": "Test",
		"email": "test@example.com"
	},
	"repository": {
		"type": "git",
		// Change the git remote to your own repository
		// Add the new URL here
		"url": "git+<your-repo-url>"
	},
	"main": "index.js",
	"scripts": {
		// don't change
	},
	"files": [
		"dist"
	],
	// Link the credentials and node
	"n8n": {
		"n8nNodesApiVersion": 1,
		"credentials": [
			"dist/credentials/FriendGridApi.credentials.js"
		],
		"nodes": [
			"dist/nodes/FriendGrid/FriendGrid.node.js"
		]
	},
	"devDependencies": {
		// don't change
	},
	"peerDependencies": {
		// don't change
	}
}
```

你需要更新 `package.json`，加入你自己的信息，例如你的名字和仓库 URL。关于 npm `package.json` 文件的更多信息，请参考 [npm 的 package.json 文档](https://docs.npmjs.com/cli/v8/configuring-npm/package-json)。

## 测试你的节点 <a id="test-your-node"></a>

你可以在构建过程中随时测试节点，方法是使用 [`n8n-node` 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)在本地 n8n 实例中运行它。`n8n-node` 自带 n8n，因此你无需全局安装 n8n。

1. 在项目根目录下运行 `dev` 命令：

   ```shell
   npm run dev
   ```

   它会运行 `n8n-node dev`：构建你的节点、把它链接到 n8n 的自定义节点目录、启动一个已加载你节点的本地 n8n 实例，并在你修改文件时重新构建节点。

:::note
**自定义节点目录**

```
`n8n-node dev` uses its own n8n user folder, `.n8n-node-cli`, so it doesn't touch an existing n8n installation. The default location depends on your operating system:
- For Windows: `C:\Users\<username>\.n8n-node-cli\.n8n\custom`
- For Linux: `/home/<username>/.n8n-node-cli/.n8n/custom`
- For macOS: `/Users/<username>/.n8n-node-cli/.n8n/custom`

To test against an n8n instance you run yourself, pass `--external-n8n` and set `--custom-user-folder <path>` to that instance's user folder (the parent of its `.n8n` directory). Set `N8N_DEV_RELOAD=true` on that instance so it picks up your changes.

Note: `.n8n-node-cli` and `.n8n` are hidden folders, so your file browser may not show them.
```

:::

2. 在浏览器中打开 `http://localhost:5678`，登录你的 n8n 实例。
3. 打开一个工作流，在节点面板中搜索你的节点。

:::note
**节点名称**

```
Make sure you search using the node name, not the package name. For example, if your npm package name is `n8n-nodes-weather-nodes`, and the package contains nodes named `rain`, `sun`, `snow`, you should search for `rain`, not `weather-nodes`.
```

:::

把节点添加到你的工作流中，并在开发过程中随时测试。要停止 n8n，请按 `ctrl` + `c`。

## 后续步骤 <a id="next-steps"></a>

* [部署你的节点](/connect/create-nodes/deploy-your-node/)。
* 查看一个程序化节点示例：n8n 的 [Mattermost node](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/Mattermost)。这是一个更复杂的程序化节点结构示例。
* 了解[节点版本管理](/connect/create-nodes/build-your-node/reference/versioning/)。
* 确保你理解以下关键概念：[条目链接](/build/work-with-data/reference-data/link-data-items/how-items-link-through-workflows/)与[数据结构](/build/work-with-data/understand-n8ns-data-structure/)。

## 相关资源

* [构建你的节点](/connect/create-nodes/build-your-node/)
* [搭建开发环境](/connect/create-nodes/build-your-node/set-up-your-development-environment/)
* [使用 n8n-node 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)
* [教程：构建声明式风格的节点](/connect/create-nodes/build-your-node/tutorial-build-a-declarative-style-node/)
* [参考](/connect/create-nodes/build-your-node/reference/)

[^1]: 在 n8n 中，表达式让你可以通过执行 JavaScript 代码来动态填充节点参数。你不必提供静态值，而是可以使用 n8n 表达式语法，基于来自前序节点、其他工作流或 n8n 环境的数据来定义取值。
