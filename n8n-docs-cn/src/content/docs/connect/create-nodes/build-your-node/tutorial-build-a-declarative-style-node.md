---
title: "教程：构建声明式风格的节点"
---


本教程将带你完整地构建一个声明式（declarative）风格的节点。开始之前，请先确认这确实是你需要的节点风格。更多信息请参考[选择节点构建方式](/connect/create-nodes/plan-your-node/choose-a-node-building-style/)。

## 前置条件 <a id="prerequisites"></a>

你的开发机上需要安装以下内容：

* [git](https://git-scm.com/downloads)
* Node.js 与 npm。Node.js 最低版本为 24。在 Linux、Mac 和 WSL 上，可参考 [nvm 的安装说明](https://github.com/nvm-sh/nvm)，用 nvm（Node Version Manager）同时安装两者。Windows 用户可参考微软的[在 Windows 上安装 NodeJS](https://docs.microsoft.com/en-us/windows/dev-environment/javascript/nodejs-on-windows) 指南。

你还需要对以下内容有一定了解：

* JavaScript/TypeScript
* REST API
* git

## 构建你的节点 <a id="build-your-node"></a>

在本节中，你将克隆 n8n 的节点起步仓库，并构建一个集成 [NASA API](https://api.nasa.gov/) 的节点。你要创建的节点会用到 NASA 的两项服务：APOD（Astronomy Picture of the Day，每日天文图）和 Mars Rover Photos。为了让代码示例保持简短，该节点不会实现 Mars Rover Photos 端点的所有可用选项。

:::note
**已有同名节点**

n8n 内置了一个 NASA 节点。为了避免与现有节点冲突，你要给自己的版本起一个不同的名字。
:::

### 第 1 步：初始化项目 <a id="step-1-set-up-the-project"></a>

n8n 为节点开发提供了一个起步仓库。使用起步仓库可以确保你拥有所有必要的依赖，它还自带一个 linter。

克隆仓库并进入目录：

1. 从模板仓库[生成一个新仓库](https://github.com/n8n-io/n8n-nodes-starter/generate)。
2. 克隆你的新仓库：`shell git clone https://github.com/<your-organization>/<your-repo-name>.git n8n-nodes-nasa-pics cd n8n-nodes-nasa-pics`

起步仓库中包含示例节点和凭据。删除以下目录和文件：

* `nodes/Example`
* `nodes/GithubIssues`
* `credentials/GithubIssuesApi.credentials.ts`
* `credentials/GithubIssuesOAuth2Api.credentials.ts`

现在创建以下目录和文件：

`nodes/NasaPics`\
`nodes/NasaPics/NasaPics.node.json`\
`nodes/NasaPics/NasaPics.node.ts`\
`credentials/NasaPicsApi.credentials.ts`

这些是任何节点都必需的关键文件。关于必需文件和推荐的目录组织，更多信息请参考[节点文件结构](/connect/create-nodes/plan-your-node/choose-node-file-structure/)。

现在安装项目依赖：

```shell
npm i
```

### 第 2 步：添加图标 <a id="step-2-add-an-icon"></a>

把 [NASA SVG logo](https://upload.wikimedia.org/wikipedia/commons/e/e5/NASA_logo.svg) 保存为 `nodes/NasaPics/` 下的 `nasapics.svg`。

n8n 建议节点图标使用 SVG，但也可以使用 PNG。如果使用 PNG，图标分辨率应为 60x60px。节点图标应为正方形或接近正方形的宽高比。

:::note
**不要引用 Font Awesome**

如果你想在节点中使用 Font Awesome 图标，请下载并内嵌该图片。不要设置 `defaults.color`：它只会给 Font Awesome 图标着色，并且 n8n 3.0 已将其移除。
:::

### 第 3 步：创建节点 <a id="step-3-create-the-node"></a>

每个节点都必须有一个基础文件。关于基础文件参数的详细信息，请参考[节点基础文件](/connect/create-nodes/build-your-node/reference/base-files/)。

在本例中，该文件是 `NasaPics.node.ts`。为了让本教程保持简短，你会把所有节点功能都放在这一个文件里。在构建更复杂的节点时，应当考虑把功能拆分到多个模块中。更多信息请参考[节点文件结构](/connect/create-nodes/plan-your-node/choose-node-file-structure/)。

#### 第 3.1 步：导入 <a id="step-31-imports"></a>

先添加 import 语句：

```typescript
import { NodeConnectionTypes } from 'n8n-workflow';
import type { INodeType, INodeTypeDescription } from 'n8n-workflow';
```

#### 第 3.2 步：创建主类 <a id="step-32-create-the-main-class"></a>

节点必须导出一个实现 INodeType 的接口。这个接口必须包含一个 `description` 接口，而 `description` 又要包含 `properties` 数组。

:::note
**类名与文件名**

确保类名与文件名一致。例如，类名为 `NasaPics` 时，文件名必须是 `NasaPics.node.ts`。
:::

```typescript
export class NasaPics implements INodeType {
	description: INodeTypeDescription = {
		// Basic node details will go here
		properties: [
		// Resources and operations will go here
		]
	};
}
```

#### 第 3.3 步：添加节点详情 <a id="step-33-add-node-details"></a>

所有节点都需要一些基础参数，例如显示名称、图标，以及使用该节点发起请求所需的基本信息。把以下内容添加到 `description` 中：

```typescript
displayName: 'NASA Pics',
name: 'nasaPics',
icon: 'file:nasapics.svg',
group: ['transform'],
version: 1,
subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
description: 'Get data from NASAs API',
defaults: {
	name: 'NASA Pics',
},
usableAsTool: true,
inputs: [ NodeConnectionTypes.Main ],
outputs: [ NodeConnectionTypes.Main ],
credentials: [
	{
		name: 'NasaPicsApi',
		required: true,
	},
],
requestDefaults: {
	baseURL: 'https://api.nasa.gov',
	headers: {
		Accept: 'application/json',
		'Content-Type': 'application/json',
	},
},
```

n8n 会使用 `description` 中设置的某些属性来在编辑器 UI 中渲染节点。这些属性是 `displayName`、`icon`、`description` 和 `subtitle`。

#### 第 3.4 步：添加 resource <a id="step-34-add-resources"></a>

resource 对象定义了节点使用的 API 资源。在本教程中，你要创建的节点会访问 NASA API 的两个端点：`planetary/apod` 和 `mars-photos`。这意味着你需要在 `NasaPics.node.ts` 中定义两个 resource 选项。把 resource 对象添加到 `properties` 数组中：

```typescript
properties: [
	{
		displayName: 'Resource',
		name: 'resource',
		type: 'options',
		noDataExpression: true,
		options: [
			{
				name: 'Astronomy Picture of the Day',
				value: 'astronomyPictureOfTheDay',
			},
			{
				name: 'Mars Rover Photos',
				value: 'marsRoverPhotos',
			},
		],
		default: 'astronomyPictureOfTheDay',
	},
	// Operations will go here

]
```

`type` 控制 n8n 为该 resource 显示哪种 UI 元素，并告诉 n8n 应从用户那里获取什么类型的数据。`options` 会让 n8n 添加一个下拉框，允许用户选择其中一个选项。更多信息请参考[节点 UI 元素](/connect/create-nodes/build-your-node/reference/node-ui-elements/)。

#### 第 3.5 步：添加操作 <a id="step-35-add-operations"></a>

operations 对象定义了某个 resource 上可用的操作。

在声明式风格的节点中，operations 对象包含 `routing`（位于 `options` 数组内），用于设置 API 调用的细节。

把以下内容添加到 `properties` 数组中、`resource` 对象之后：

```typescript
{
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: {
		show: {
			resource: [
				'astronomyPictureOfTheDay',
			],
		},
	},
	options: [
		{
			name: 'Get',
			value: 'get',
			action: 'Get the APOD',
			description: 'Get the Astronomy Picture of the day',
			routing: {
				request: {
					method: 'GET',
					url: '/planetary/apod',
				},
			},
		},
	],
	default: 'get',
},
{
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: {
		show: {
			resource: [
				'marsRoverPhotos',
			],
		},
	},
	options: [
		{
			name: 'Get',
			value: 'get',
			action: 'Get Mars Rover photos',
			description: 'Get photos from the Mars Rover',
			routing: {
				request: {
					method: 'GET',
				},
			},
		},
	],
	default: 'get',
},
{
	displayName: 'Rover name',
	description: 'Choose which Mars Rover to get a photo from',
	required: true,
	name: 'roverName',
	type: 'options',
	options: [
		{name: 'Curiosity', value: 'curiosity'},
		{name: 'Opportunity', value: 'opportunity'},
		{name: 'Perseverance', value: 'perseverance'},
		{name: 'Spirit', value: 'spirit'},
	],
	routing: {
		request: {
			url: '=/mars-photos/api/v1/rovers/{{$value}}/photos',
		},
	},
	default: 'curiosity',
	displayOptions: {
		show: {
			resource: [
				'marsRoverPhotos',
			],
		},
	},
},
{
	displayName: 'Date',
	description: 'Earth date',
	required: true,
	name: 'marsRoverDate',
	type: 'dateTime',
	default:'',
	displayOptions: {
		show: {
			resource: [
				'marsRoverPhotos',
			],
		},
	},
	routing: {
		request: {
			// You've already set up the URL. qs appends the value of the field as a query string
			qs: {
				earth_date: '={{ new Date($value).toISOString().substr(0,10) }}',
			},
		},
	},
},
// Optional/additional fields will go here
```

这段代码创建了两个操作：一个用于获取今天的 APOD 图片，另一个用于向某辆火星车发送获取照片的 get 请求。名为 `roverName` 的对象要求用户选择想要获取哪辆火星车的照片。Mars Rover 操作中的 `routing` 对象会引用它来生成 API 调用的 URL。

#### 第 3.6 步：可选字段 <a id="step-36-optional-fields"></a>

包括本例中使用的 NASA API 在内，大多数 API 都有可选字段，可用于细化查询。

为了避免让用户感到眼花缭乱，n8n 会把这些字段显示在 UI 的 **Additional Fields**（附加字段）下。

在本教程中，你会添加一个附加字段，让用户可以为 APOD 端点选择一个日期。把以下内容添加到 properties 数组：

```typescript
{
	displayName: 'Additional Fields',
	name: 'additionalFields',
	type: 'collection',
	default: {},
	placeholder: 'Add Field',
	displayOptions: {
		show: {
			resource: [
				'astronomyPictureOfTheDay',
			],
			operation: [
				'get',
			],
		},
	},
	options: [
		{
			displayName: 'Date',
			name: 'apodDate',
			type: 'dateTime',
			default: '',
			routing: {
				request: {
					// You've already set up the URL. qs appends the value of the field as a query string
					qs: {
						date: '={{ new Date($value).toISOString().substr(0,10) }}',
					},
				},
			},
		},
	],									
}
```

### 第 4 步：设置身份验证和凭据测试 <a id="step-4-set-up-authentication-and-a-credential-test"></a>

NASA API 要求用户使用 API key 进行身份验证。你还可以发送一个请求来检查 API key 是否有效。

把以下内容添加到 `nasaPicsApi.credentials.ts`：

```typescript
import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class NasaPicsApi implements ICredentialType {
	name = 'NasaPicsApi';
	displayName = 'NASA Pics API';
	// Uses the link to this tutorial as an example
	// Replace with your own docs links when building your own nodes
	documentationUrl = 'https://docs.n8n.io/integrations/creating-nodes/build/declarative-style-node/';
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
			qs: {
				'api_key': '={{$credentials.apiKey}}'
			}
		},
	};
	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.nasa.gov',
			url: '/apod',
		},
	};
}
```

关于凭据文件和选项的更多信息，请参考[凭据文件](/connect/create-nodes/build-your-node/reference/credentials-files/)。

### 第 5 步：添加节点元数据 <a id="step-5-add-node-metadata"></a>

节点的元数据放在节点根目录下的 JSON 文件中。n8n 称之为 codex 文件。在本例中，该文件是 `NasaPics.node.json`。

把以下代码添加到 JSON 文件：

```json
{
	"node": "n8n-nodes-nasapics.nasaPics",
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

### 第 6 步：更新 npm 包信息 <a id="step-6-update-the-npm-package-details"></a>

你的 npm 包信息位于项目根目录的 `package.json` 中。关键是必须包含 `n8n` 对象，并在其中链接凭据文件和基础节点文件。更新该文件，加入以下信息：

```json
{
	// All node names must start with "n8n-nodes-"
	"name": "n8n-nodes-nasapics",
	"version": "0.1.0",
	"description": "n8n node to call NASA's APOD and Mars Rover Photo services.",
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
			"dist/credentials/NasaPicsApi.credentials.js"
		],
		"nodes": [
			"dist/nodes/NasaPics/NasaPics.node.js"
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
* 查看一个声明式节点示例：n8n 的 [Brevo node](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/Brevo)。注意主节点是声明式的，而触发器节点是程序化风格的。
* 了解[节点版本管理](/connect/create-nodes/build-your-node/reference/versioning/)。

## 相关资源

* [构建你的节点](/connect/create-nodes/build-your-node/)
* [搭建开发环境](/connect/create-nodes/build-your-node/set-up-your-development-environment/)
* [使用 n8n-node 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)
* [教程：构建程序化风格的节点](/connect/create-nodes/build-your-node/tutorial-build-a-programmatic-style-node/)
* [参考](/connect/create-nodes/build-your-node/reference/)
