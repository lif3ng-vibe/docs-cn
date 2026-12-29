---
title: "Sort"
---


这里是 n8n（工作流自动化平台）Sort 节点的文档，包含使用指引和示例链接。

使用 Sort 节点按想要的顺序排列条目列表，或生成随机选择。

:::note
**数组排序行为**

Sort 操作使用 JavaScript 的默认行为：先把要排序的元素转换为字符串，再比较它们的值。更多信息参见 [Mozilla 的 Array sort 指南](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)。
:::

## 节点参数 <a id="node-parameters"></a>

使用 **Type** 参数配置此节点。

通过下拉列表从以下选项中选择排序的输入方式。

### Simple <a id="simple"></a>

使用所选字段执行升序或降序排序。

选择此 **Type** 后：

* 使用 **Add Field To Sort By** 按钮输入 **Field Name**。
* 选择使用 **Ascending** 还是 **Descending** 顺序。

#### Simple 选项 <a id="simple-options"></a>

将 **Type** 选择为 **Simple** 时，可以选择 **Disable Dot Notation**。默认情况下，n8n 启用点号表示法（dot notation），以 `parent.child` 格式引用子字段。使用此选项可禁用点号表示法（开启）或继续使用点号（关闭）。

### Random <a id="random"></a>

在列表中创建随机顺序。

### Code <a id="code"></a>

输入自定义 JavaScript 代码来执行排序操作。如果简单排序无法满足需求，这是一个不错的选择。

在 **Code** 输入框中输入你的自定义 JavaScript 代码。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Sort 的集成模板](https://n8n.io/integrations/sort)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

进一步了解 n8n 工作流中的[数据结构与数据流](/build/work-with-data/)。
