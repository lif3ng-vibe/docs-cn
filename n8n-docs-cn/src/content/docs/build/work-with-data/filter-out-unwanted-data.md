---
title: "过滤不需要的数据"
---


n8n 中的"过滤"可以指不同的事情，取决于你想达成什么。本指南同时涵盖 UI 中的可视化过滤和工作流执行期间的数据过滤。

## 在 UI 中可视化过滤数据 <a id="filter-data-visually-in-the-ui"></a>

:::note
**功能可用性**

在节点 **INPUT** 和 **OUTPUT** 面板中过滤数据在以下版本可用：

* **n8n Cloud**：Pro、企业版（Enterprise）
* **自托管**：所有版本
  :::

在节点的 **INPUT** 和 **OUTPUT** 面板中搜索和过滤数据。可以用它检查节点的数据、找到特定条目。

要搜索：

1. 在节点中，选择 **INPUT** 或 **OUTPUT** 面板中的**搜索**（Search）<img src="/img/FyY2gucG5n-search.png" alt="搜索图标" data-size="line">。
2. 输入你的搜索词。

n8n 会在你输入时即时过滤，显示包含该搜索词的对象或行。

过滤只是视觉上的：n8n 不会修改或删除数据。关闭并重新打开节点时，过滤会重置。

## 在工作流执行期间过滤数据 <a id="filter-data-during-workflow-execution"></a>

要在工作流中真正移除或过滤数据，请使用以下方式：

### 过滤掉条目 <a id="filter-out-items"></a>

要根据条件从工作流中移除整个条目，请使用 [Filter 节点](/integrations/builtin/core-nodes/n8n-nodes-base-filter/)。该节点会评估条件，只放行符合你标准的条目。

### 过滤掉字段 <a id="filter-out-fields"></a>

要从条目或对象中移除特定字段、同时保留条目本身，请使用 [Edit Fields (Set) 节点](/integrations/builtin/core-nodes/n8n-nodes-base-set/)。把它配置为删除你不需要的字段即可。

### 过滤数组元素 <a id="filter-array-elements"></a>

要过滤条目内数组中的元素，请在表达式或 Code 节点中使用 `.filter()` 方法。例如：

```javascript
{{ $json.myArray.filter(item => item.value > 10) }}
```

这样会在保留条目结构的同时，移除不符合条件的数组元素。

### 过滤掉此前执行中出现过的重复条目 <a id="filter-out-duplicate-items-from-previous-executions"></a>

要移除工作流此前执行中已经出现过的条目，请使用 [Remove Duplicates](/integrations/builtin/core-nodes/n8n-nodes-base-removeduplicates/) 节点。当某个事件被多次触发、而你只想处理第一次出现时，就可以用它。

## 相关资源

* [处理数据](/build/work-with-data/)
* [理解 n8n 的数据结构](/build/work-with-data/understand-n8ns-data-structure/)
* [表达式与数据节点](/build/work-with-data/expressions-versus-data-nodes/)
* [引用数据](/build/work-with-data/reference-data/)
* [变换数据](/build/work-with-data/transform-data/)
* [固定与模拟数据](/build/work-with-data/pin-and-mock-data/)
* [处理特殊数据类型](/build/work-with-data/handle-special-data-types/)
* [数据表](/build/work-with-data/data-tables/)
