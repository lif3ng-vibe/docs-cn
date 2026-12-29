---
title: "文件结构"
description: "详细说明节点基础文件基本结构的参考文档。"
---


详细说明节点基础文件基本结构的参考文档。

节点基础文件遵循以下基本结构：

1. 添加导入语句。
2. 为节点创建一个类。
3. 在节点类中，创建一个 `description` 对象，用于定义该节点。

程序化风格（programmatic-style）节点还有一个 `execute()` 方法，它读取传入的数据和参数，然后构建请求。声明式风格（declarative-style）则通过 `descriptions` 中 `properties` 对象内的 `routing` 键来处理这一步。

## 声明式风格节点的概要结构 <a id="outline-structure-for-a-declarative-style-node"></a>

这段代码片段给出了节点结构的概貌。

```js
import { INodeType, INodeTypeDescription } from 'n8n-workflow';

export class ExampleNode implements INodeType {
	description: INodeTypeDescription = {
		// Basic node details here
		properties: [
			// Resources and operations here
		]
	};
}
```

关于所有节点类型都可用的参数，请参阅[标准参数](/connect/create-nodes/build-your-node/reference/base-files/standard-parameters/)。关于声明式风格节点可用的参数，请参阅[声明式风格参数](/connect/create-nodes/build-your-node/reference/base-files/declarative-style-parameters/)。

## 程序化风格节点的概要结构 <a id="outline-structure-for-a-programmatic-style-node"></a>

这段代码片段给出了节点结构的概貌。

```js
import { IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';

export class ExampleNode implements INodeType {
	description: INodeTypeDescription = {
    // Basic node details here
    properties: [
      // Resources and operations here
    ]
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    // Process data and return
  }
};
```

关于所有节点类型都可用的参数，请参阅[标准参数](/connect/create-nodes/build-your-node/reference/base-files/standard-parameters/)。关于程序化风格节点的更多信息，请参阅[程序化风格参数](/connect/create-nodes/build-your-node/reference/base-files/programmatic-style-parameters/)和[程序化风格 execute 方法](/connect/create-nodes/build-your-node/reference/base-files/programmatic-style-execute-method/)。

## 相关资源

* [基础文件](/connect/create-nodes/build-your-node/reference/base-files/)
* [标准参数](/connect/create-nodes/build-your-node/reference/base-files/standard-parameters/)
* [声明式风格参数](/connect/create-nodes/build-your-node/reference/base-files/declarative-style-parameters/)
* [程序化风格参数](/connect/create-nodes/build-your-node/reference/base-files/programmatic-style-parameters/)
* [程序化风格 execute 方法](/connect/create-nodes/build-your-node/reference/base-files/programmatic-style-execute-method/)
