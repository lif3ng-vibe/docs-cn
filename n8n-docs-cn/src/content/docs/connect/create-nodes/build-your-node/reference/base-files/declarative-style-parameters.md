---
title: "声明式风格参数"
description: "列出节点基础文件声明式风格参数的参考文档。"
---


列出节点基础文件声明式风格参数的参考文档。

这些是声明式风格节点的[节点基础文件](/connect/create-nodes/build-your-node/reference/base-files/)中可用的参数。

本文档提供简短的代码片段，帮助理解代码结构和概念。要获得构建节点的完整分步讲解（包括真实代码示例），请参阅[构建声明式风格节点](/connect/create-nodes/build-your-node/tutorial-build-a-declarative-style-node/)。

所有节点都可用的参数请参阅[标准参数](/connect/create-nodes/build-your-node/reference/base-files/standard-parameters/)。

## `methods` 与 `loadOptions` <a id="methods-and-loadoptions"></a>

*对象* | *可选*

`methods` 包含 `loadOptions` 对象。你可以用 `loadOptions` 查询服务以获取用户专属的设置，然后将其返回并渲染到 GUI 中，让用户能在后续查询里使用它们。该对象必须包含查询服务的路由（routing）信息，以及定义如何处理返回选项的输出设置。例如：

```js
methods : {
	loadOptions: {
		routing: {
			request: {
				url: '/webhook/example-option-parameters',
				method: 'GET',
			},
			output: {
				postReceive: [
					{
						// When the returned data is nested under another property
						// Specify that property key
						type: 'rootProperty',
						properties: {
							property: 'responseData',
						},
					},
					{
						type: 'setKeyValue',
						properties: {
							name: '={{$responseItem.key}} ({{$responseItem.value}})',
							value: '={{$responseItem.value}}',
						},
					},
					{
						// If incoming data is an array of objects, sort alphabetically by key
						type: 'sort',
						properties: {
							key: 'name',
						},
					},
				],
			},
		},
	}
},
```

## `routing` <a id="routing"></a>

*对象* | *必填*

`routing` 是一个对象，用于操作和输入字段对象内的 `options` 数组中。它包含一次 API 调用的细节。

下面的代码示例来自[声明式风格教程](/connect/create-nodes/build-your-node/tutorial-build-a-declarative-style-node/)。它配置了与 NASA API 的集成，展示了如何用 `requestDefaults` 设置基本的 API 调用细节，并用 `routing` 为每个操作添加信息。

```js
description: INodeTypeDescription = {
  // Other node info here
  requestDefaults: {
			baseURL: 'https://api.nasa.gov',
			url: '',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
    properties: [
      // Resources here
      {
        displayName: 'Operation'
        // Other operation details
        options: [
          {
            name: 'Get'
            value: 'get',
            description: '',
            routing: {
              request: {
                method: 'GET',
                url: '/planetary/apod'
              }
            }
          }
        ]
      }
    ]
}
```

## `version` <a id="version"></a>

*数字* 或 *数组* | *可选*

如果你的节点只有一个版本，这里可以是数字。若要支持多个版本，把它变成数组，其中包含每个节点版本的数字。

n8n 支持两种节点版本管理方式，但声明式风格节点必须使用轻量版本管理（light versioning）。更多信息请参阅[节点版本管理](/connect/create-nodes/build-your-node/reference/versioning/)。

## `features` <a id="features"></a>

*对象* | *可选*

定义针对节点版本求值的具名功能标志。用 features 配合 `displayOptions` 中的 `@feature` 来控制参数的可见性。

更多信息请参阅[基于功能的版本管理](/connect/create-nodes/build-your-node/reference/versioning/#feature-based-versioning)。

## 相关资源

* [基础文件](/connect/create-nodes/build-your-node/reference/base-files/)
* [结构](/connect/create-nodes/build-your-node/reference/base-files/structure/)
* [标准参数](/connect/create-nodes/build-your-node/reference/base-files/standard-parameters/)
* [编程式风格参数](/connect/create-nodes/build-your-node/reference/base-files/programmatic-style-parameters/)
* [编程式风格 execute 方法](/connect/create-nodes/build-your-node/reference/base-files/programmatic-style-execute-method/)

