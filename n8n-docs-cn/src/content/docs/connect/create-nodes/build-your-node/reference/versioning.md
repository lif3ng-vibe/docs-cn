---
title: "版本管理"
---


n8n 支持节点版本管理。你可以通过引入新版本，在不破坏既有行为的前提下对现有节点进行改动。

请注意 n8n 是如何决定加载哪个节点版本的：

* 如果用户使用版本 1 构建并保存了工作流，那么即使你创建并发布了节点的版本 2，该工作流仍会继续使用版本 1。
* 当用户创建新工作流并浏览节点时，n8n 总是加载节点的最新版本。

:::note
**版本管理方式受节点风格限制**

如果你使用声明式（declarative）风格构建节点，则无法使用完整版本管理。
:::

## 轻量版本管理 <a id="light-versioning"></a>

这适用于所有节点类型。

一个节点可以包含多个版本，从而在不重复代码的情况下实现小幅版本递增。要使用这个功能：

1. 把主 `version` 参数改为数组，并添加你的版本号，包括现有版本。
2. 然后你就可以在任何对象的 `displayOptions` 中用 `@version` 访问版本参数（用于控制 n8n 在哪些版本下显示该对象）。你也可以在函数中用 `const nodeVersion = this.getNode().typeVersion;` 查询版本。

举个例子，假设你想给[声明式节点教程](/connect/create-nodes/build-your-node/tutorial-build-a-declarative-style-node/)中的 NasaPics 节点加上版本管理，然后配置一个 resource，让 n8n 只在节点的版本 2 中显示它。在你的基础文件 `NasaPics.node.ts` 中：

```js
{
    displayName: 'NASA Pics',
    name: 'NasaPics',
    icon: 'file:nasapics.svg',
    // List the available versions
    version: [1,2,3],
    // More basic parameters here
    properties: [
        // Add a resource that's only displayed for version2
        {
            displayName: 'Resource name',
            // More resource parameters
            displayOptions: {
                show: {
                    '@version': 2,
                },
            },
        },
    ],
}
```

## 基于特性的版本管理 <a id="feature-based-versioning"></a>

特性标志（feature flags）让你能够基于与节点版本绑定的命名特性，来控制参数的可见性和执行逻辑。

### 定义特性 <a id="defining-features"></a>

在节点类型描述中添加一个 `features` 对象。每个特性都通过 `@version` 条件来指定哪些版本启用它：

```js
{
    version: [2, 2.1, 2.2, 2.3, 2.4],
    features: {
        useNewApi: { '@version': [{ _cnd: { gte: 2.2 } }] },
        useLegacyAuth: { '@version': [{ _cnd: { lte: 2.1 } }] },
        useSpecialMode: { '@version': [2] },
    },
    // More basic parameters here
}
```

可用条件：`gte`、`lte`、`gt`、`lt`。传入普通版本号即可匹配特定版本。

### 在 `displayOptions` 中使用 `@feature` <a id="using-feature-in-displayoptions"></a>

在 `displayOptions` 中使用 `@feature`，即可基于特性标志控制参数的可见性：

```js
{
    displayName: 'New API Field',
    name: 'newApiField',
    type: 'string',
    displayOptions: {
        show: {
            '@feature': ['useNewApi'],
        },
    },
}
```

要在特性**未**启用时显示参数，请使用条件语法：

```js
displayOptions: {
    show: {
        '@feature': [{ _cnd: { not: 'useNewApi' } }],
    },
}
```

你可以把 `@feature` 与其他显示条件组合使用：

```js
displayOptions: {
    show: {
        resource: ['myResource'],
        '@feature': [{ _cnd: { eq: 'useNewApi' } }],
    },
}
```

### 在代码中检查特性 <a id="checking-features-in-code"></a>

在执行上下文（如 `IExecuteFunctions` 或 `IWebhookFunctions`）中使用 `this.isNodeFeatureEnabled()`：

```js
if (this.isNodeFeatureEnabled('useNewApi')) {
    // Process with new API
} else {
    // Process with legacy API
}
```

## 完整版本管理 <a id="full-versioning"></a>

这不适用于声明式风格的节点。

示例可参考 [Mattermost node](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/Mattermost)。

完整版本管理要点：

* 基础节点文件应继承 `NodeVersionedType`，而不是 `INodeType`。
* 基础节点文件应包含一个描述，其中包括 `defaultVersion`（通常是最新版本）、名称等其他基础节点元数据，以及版本列表。它不应包含任何节点功能。
* n8n 建议使用 `v1`、`v2` 等作为版本文件夹名。

## 相关资源

* [节点构建参考](/connect/create-nodes/build-your-node/reference/)
