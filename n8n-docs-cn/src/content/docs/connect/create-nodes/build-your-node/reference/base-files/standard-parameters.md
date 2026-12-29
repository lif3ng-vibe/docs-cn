---
title: "标准参数"
description: "列出节点基础文件标准参数的参考文档。"
---


列出节点基础文件标准参数的参考文档。

这些是[节点基础文件](/connect/create-nodes/build-your-node/reference/base-files/)的标准参数。对所有节点类型而言，它们都是相同的。

## `displayName` <a id="displayname"></a>

*字符串* | *必填*

这是用户在 n8n GUI 中看到的名称。

## `name` <a id="name"></a>

*字符串* | *必填*

对象的内部名称。用于从节点的其他位置引用该对象。

## `icon` <a id="icon"></a>

*字符串* 或 *对象* | *必填*

为特定节点指定图标。n8n 建议上传你自己的图片文件。

你可以把图标文件名作为字符串提供，也可以作为对象提供，以便为浅色和深色模式分别处理不同的图标。如果图标在浅色和深色模式下都适用，请使用以 `file:` 开头的字符串，表示图标文件的路径。例如：

```
icon: 'file:exampleNodeIcon.svg'
```

要为浅色和深色模式提供不同的图标，请使用带有 `light` 和 `dark` 属性的对象。例如：

```
icon: { 
  light: 'file:exampleNodeIcon.svg', 
  dark: 'file:exampleNodeIcon.dark.svg' 
}
```

n8n 建议节点图标使用 SVG，但也可以使用 PNG。如果使用 PNG，图标分辨率应为 60x60px。节点图标应呈正方形或接近正方形的宽高比。

:::note
**不要引用 Font Awesome**

如果你想在节点中使用 Font Awesome 图标，请下载并内嵌该图片。不要设置 `defaults.color`：它只会给 Font Awesome 图标着色，而且 n8n 3.0 已将其移除。
:::

## `group` <a id="group"></a>

*字符串数组* | *必填*

告诉 n8n 该节点在工作流运行时的行为方式。可选值有：

* `trigger`：节点等待触发器。
* `schedule`：节点等待计时器到期。
* `input`、`output`、`transform`：这些目前没有任何效果。
* 空数组 `[]`。如果你不需要 `trigger` 或 `schedule`，请将其作为默认选项。

## `description` <a id="description"></a>

*字符串* | *必填*

节点的简短描述。n8n 会在 GUI 中使用它。

## `defaults` <a id="defaults"></a>

*对象* | *必填*

包含关键的品牌和名称设置。

该对象可以包括：

* `name`：字符串。当 `displayName` 过长时，用作画布上的节点名称。
* `color`：字符串。自 n8n 1.52.0 起已弃用，并在 n8n 3.0 中被移除。它只用于给 Font Awesome 图标着色。请改用文件形式的[图标](#icon)。

## `forceInputNodeExecution` <a id="forceinputnodeexecution"></a>

*布尔值* | *可选*

在构建多输入节点时，你可以选择强制所有分支上的全部前序节点在该节点运行之前先执行。默认值为 `false`（只要求一个输入分支运行）。

## `inputs` <a id="inputs"></a>

*字符串数组* | *必填*

为输入连接器命名。控制节点在输入侧拥有的连接器数量。如果只需要一个连接器，请使用 `inputs: [NodeConnectionTypes.Main]`。

## `outputs` <a id="outputs"></a>

*字符串数组* | *必填*

为输出连接器命名。控制节点在输出侧拥有的连接器数量。如果只需要一个连接器，请使用 `outputs: [NodeConnectionTypes.Main]`。

## `requiredInputs` <a id="requiredinputs"></a>

*整数* 或 *数组* | *可选*

用于多输入节点。按编号指定哪些输入必须已有数据（其分支必须已运行），节点才能执行。

## `credentials` <a id="credentials"></a>

*对象数组* | *必填*

该参数告诉 n8n 可用的凭据选项。每个对象定义一种认证类型。

该对象必须包括：

* `name`：凭据名称。必须与凭据文件中的 `name` 属性一致。例如，[`Asana.node.ts`](https://github.com/n8n-io/n8n/blob/master/packages/nodes-base/nodes/Asana/Asana.node.ts) 中的 `name: 'asanaApi'` 链接到 [`AsanaApi.credential.ts`](https://github.com/n8n-io/n8n/blob/master/packages/nodes-base/credentials/AsanaApi.credentials.ts) 中的 `name = 'asanaApi'`。
* `required`：布尔值。指定使用该节点是否必须进行认证。

## `requestDefaults` <a id="requestdefaults"></a>

*对象* | *必填*

为节点发起的 API 调用设置基础信息。

该对象必须包括：

* `baseURL`：API 的基础 URL。

你还可以添加：

* `headers`：描述 API 调用请求头的对象，例如内容类型。
* `url`：字符串。会追加到 `baseURL` 之后。通常可以省略。更常见的做法是在 `operations` 中提供它。

## `properties` <a id="properties"></a>

*对象数组* | *必填*

这里包含定义节点行为的资源（resource）和操作（operations）对象，以及用于设置可接收用户输入的必填和可选字段的对象。

### 资源对象 <a id="resource-objects"></a>

资源对象包含以下参数：

* `displayName`：字符串。应始终为 `Resource`。
* `name`：字符串。应始终为 `resource`。
* `type`：字符串。告诉 n8n 使用哪种 UI 元素，以及期望什么输入类型。例如，`options` 会让 n8n 添加一个下拉框，允许用户选择一个选项。更多信息请参阅[节点 UI 元素](/connect/create-nodes/build-your-node/reference/node-ui-elements/)。
* `noDataExpression`：布尔值。禁止对该参数使用表达式。对于 `resource` 必须始终为 `true`。

### 操作对象 <a id="operations-objects"></a>

操作对象定义某个资源上可用的操作。

* `displayName`：字符串。应始终为 `Options`。
* `name`：字符串。应始终为 `option`。
* `type`：字符串。告诉 n8n 使用哪种 UI 元素，以及期望什么输入类型。例如，`dateTime` 会让 n8n 添加一个日期选择器。更多信息请参阅[节点 UI 元素](/connect/create-nodes/build-your-node/reference/node-ui-elements/)。
* `noDataExpression`：布尔值。禁止对该参数使用表达式。对于 `operation` 必须始终为 `true`。
* `options`：对象数组。每个对象描述一个操作的行为，例如其路由、使用的 REST 动词等。`options` 对象包括：
  * `name`。字符串。
  * `value`。字符串。
  * `action`：字符串。该参数把资源和操作组合在一起。你应当始终包含它，因为 n8n 的后续版本会使用它。例如，给定一个名为 `"Card"` 的资源和一个操作 `"Get all"`，你的 action 就是 `"Get all cards"`。
  * `description`：字符串。
  * `routing`：包含请求细节的对象。

### 附加字段对象 <a id="additional-fields-objects"></a>

这些对象定义可选参数。n8n 会在 GUI 中把它们显示在 **Additional Fields** 之下。用户可以选择要设置哪些参数。

这些对象必须包括：

```js
displayName: 'Additional Fields',
name: 'additionalFields',
// The UI element type
type: ''
placeholder: 'Add Field',
default: {},
displayOptions: {
  // Set which resources and operations this field is available for
  show: {
    resource: [
      // Resource names
    ],
    operation: [
      // Operation names
    ]
  },
}
```

关于 UI 元素类型的更多信息，请参阅 [UI 元素](/connect/create-nodes/build-your-node/reference/node-ui-elements/)。

## 相关资源

* [基础文件](/connect/create-nodes/build-your-node/reference/base-files/)
* [文件结构](/connect/create-nodes/build-your-node/reference/base-files/structure/)
* [声明式风格参数](/connect/create-nodes/build-your-node/reference/base-files/declarative-style-parameters/)
* [程序化风格参数](/connect/create-nodes/build-your-node/reference/base-files/programmatic-style-parameters/)
* [程序化风格 execute 方法](/connect/create-nodes/build-your-node/reference/base-files/programmatic-style-execute-method/)
