---
title: "比较数据集（Compare Datasets）"
---


本文介绍 n8n（一个工作流自动化平台）中的 Compare Datasets 节点，包含使用指引和示例链接。

Compare Datasets 节点帮助你比较来自两个输入流的数据。

## 节点参数 <a id="node-parameters"></a>

1. 确定要比较哪些字段。在 **Input A Field** 中输入要用输入流 A 的哪个字段，在 **Input B Field** 中输入要用输入流 B 的哪个字段。
2. **可选**：可以按多个字段比较。选择 **Add Fields to Match** 配置更多比较条件。
3. 选择如何处理数据集之间的差异。在 **When There Are Differences** 中选择以下选项之一：
   * **Use Input A Version**：把输入流 A 当作唯一权威来源。
   * **Use Input B Version**：把输入流 B 当作唯一权威来源。
   * **Use a Mix of Versions**：不同字段取用不同的输入。
     * 用 **Prefer** 选择以 **Input A Version** 还是 **Input B Version** 作为主要权威来源。
     * 在 **For Everything Except** 中输入例外的输入字段，这些字段将从另一个输入来源取值。要添加多个输入字段，输入逗号分隔的列表。
   * **Include Both Versions**：把两个输入流都放进输出，这会让数据结构更复杂。
4. 决定是否使用 **Fuzzy Compare**。开启后，比较字段时会容忍微小的类型差异。例如开启 **Fuzzy Compare** 时，数字 3 和字符串 `3` 会被视为相同；关闭时则不会。

## 理解条目比较 <a id="understand-item-comparison"></a>

条目比较分两个阶段：

1. n8n 检查所选比较字段在两个输入中的值是否一致。
2. 如果比较字段匹配，n8n 再比较条目内的所有字段，判断条目是相同还是不同。

## 节点选项 <a id="node-options"></a>

用节点 **Options** 细化比较或调整比较行为。

### Fields to Skip Comparing <a id="fields-to-skip-comparing"></a>

输入要在比较中忽略的字段名。

例如，用 `person.language` 作为 **Fields to Match** 比较下面的两个数据集，n8n 会判定它们不同；如果把 `person.name` 加入 **Fields to Skip Comparing**，n8n 会判定它们相同。

```json
	// Input 1
	[
		{
			"person":
			{
				"name":	"Stefan",
				"language":	"de"
			}
		},
		{
			"person":
			{
				"name":	"Jim",
				"language":	"en"
			}
		},
		{
			"person":
			{
				"name":	"Hans",
				"language":	"de"
			}
		}
	]
	// Input 2
		[
		{
			"person":
			{
				"name":	"Sara",
				"language":	"de"
			}
		},
		{
			"person":
			{
				"name":	"Jane",
				"language":	"en"
			}
		},
		{
			"person":
			{
				"name":	"Harriet",
				"language":	"de"
			}
		}
	]
```

### Disable Dot Notation <a id="disable-dot-notation"></a>

是否禁止在字段名中用 `parent.child` 引用子字段（开启为禁止，默认关闭即允许）。

### Multiple Matches <a id="multiple-matches"></a>

选择如何处理重复数据。默认为 **Include All Matches**，也可以选择 **Include First Match Only**。

例如，给定这两个数据集：

```json
	// Input 1
	[
		{
			"fruit": {
				"type": "apple",
				"color": "red"
			}
		},
				{
			"fruit": {
				"type": "apple",
				"color": "red"
			}
		},
				{
			"fruit": {
				"type": "banana",
				"color": "yellow"
			}
		}
	]
	// Input 2
	[
		{
			"fruit": {
				"type": "apple",
				"color": "red"
			}
		},
				{
			"fruit": {
				"type": "apple",
				"color": "red"
			}
		},
				{
			"fruit": {
				"type": "banana",
				"color": "yellow"
			}
		}
	]
```

n8n 会在 **Same Branch** 标签页返回三个条目。两个分支中的数据相同。

如果选择 **Include First Match Only**，n8n 在 **Same Branch** 标签页返回两个条目。两个分支的数据依然相同，只是 n8n 只返回匹配到的 "apple" 条目中的第一个。

## 理解输出 <a id="understand-the-output"></a>

有四种输出：

* **In A only Branch**：包含只出现在第一个输入中的数据。
* **Same Branch**：包含在两个输入中相同的数据。
* **Different Branch**：包含两个输入之间不同的数据。
* **In B only Branch**：包含只出现在第二个输入中的数据。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Compare Datasets 节点的集成模板](https://n8n.io/integrations/compare-datasets)或[搜索全部模板](https://n8n.io/workflows/)
