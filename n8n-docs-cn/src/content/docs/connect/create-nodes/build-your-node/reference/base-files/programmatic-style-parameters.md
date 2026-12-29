---
title: "编程式风格参数"
description: "列出节点基础文件编程式风格参数的参考文档。"
---


列出节点基础文件编程式风格参数的参考文档。

这些是编程式风格节点的[节点基础文件](/connect/create-nodes/build-your-node/reference/base-files/)中可用的参数。

本文档提供简短的代码片段，帮助理解代码结构和概念。要获得构建节点的完整分步讲解（包括真实代码示例），请参阅[构建编程式风格节点](/connect/create-nodes/build-your-node/tutorial-build-a-programmatic-style-node/)。

编程式风格节点还会用到 `execute()` 方法。更多信息请参阅[编程式风格 execute 方法](/connect/create-nodes/build-your-node/reference/base-files/programmatic-style-execute-method/)。

所有节点都可用的参数请参阅[标准参数](/connect/create-nodes/build-your-node/reference/base-files/standard-parameters/)。

## `defaultVersion` <a id="defaultversion"></a>

*数字* | *可选*

使用完整版本管理方式时，请使用 `defaultVersion`。

n8n 支持两种节点版本管理方式。更多信息请参阅[节点版本管理](/connect/create-nodes/build-your-node/reference/versioning/)。

## `methods` 与 `loadOptions` <a id="methods-and-loadoptions"></a>

*对象* | *可选*

包含编程式风格节点的 `loadOptions` 方法。你可以用该方法查询服务以获取用户专属的设置（例如从 Gmail 获取用户的邮件标签），然后将其返回并渲染到 GUI 中，让用户能在后续查询里使用它们。

例如，n8n 的 [Gmail 节点](https://github.com/n8n-io/n8n/blob/master/packages/nodes-base/nodes/Google/Gmail/Gmail.node.ts)使用 `loadOptions` 获取所有邮件标签：

```js
	methods = {
		loadOptions: {
			// Get all the labels and display them
			async getLabels(
				this: ILoadOptionsFunctions,
			): Promise<INodePropertyOptions[]> {
				const returnData: INodePropertyOptions[] = [];
				const labels = await googleApiRequestAllItems.call(
					this,
					'labels',
					'GET',
					'/gmail/v1/users/me/labels',
				);
				for (const label of labels) {
					const labelName = label.name;
					const labelId = label.id;
					returnData.push({
						name: labelName,
						value: labelId,
					});
				}
				return returnData;
			},
		},
	};
```

## `version` <a id="version"></a>

*数字* 或 *数组* | *可选*

使用轻量版本管理方式时，请使用 `version`。

如果你的节点只有一个版本，这里可以是数字。若要支持多个版本，把它变成数组，其中包含每个节点版本的数字。

n8n 支持两种节点版本管理方式。编程式风格节点两者皆可使用。更多信息请参阅[节点版本管理](/connect/create-nodes/build-your-node/reference/versioning/)。

## `features` <a id="features"></a>

*对象* | *可选*

定义针对节点版本求值的具名功能标志。用 features 配合 `displayOptions` 中的 `@feature` 来控制参数的可见性，或在代码中用 `this.isNodeFeatureEnabled()` 检查它们。

更多信息请参阅[基于功能的版本管理](/connect/create-nodes/build-your-node/reference/versioning/#feature-based-versioning)。

## 相关资源

* [基础文件](/connect/create-nodes/build-your-node/reference/base-files/)
* [结构](/connect/create-nodes/build-your-node/reference/base-files/structure/)
* [标准参数](/connect/create-nodes/build-your-node/reference/base-files/standard-parameters/)
* [声明式风格参数](/connect/create-nodes/build-your-node/reference/base-files/declarative-style-parameters/)
* [编程式风格 execute 方法](/connect/create-nodes/build-your-node/reference/base-files/programmatic-style-execute-method/)

