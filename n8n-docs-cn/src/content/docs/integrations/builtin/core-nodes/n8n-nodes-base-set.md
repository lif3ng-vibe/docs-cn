---
title: "Edit Fields (Set)"
---


这里是 n8n（工作流自动化平台）Edit Fields 节点的文档，包含使用指引和示例链接。

使用 Edit Fields 节点设置工作流数据。此节点既可以设置新数据，也可以覆盖已有数据。对于期望从前序节点接收数据的工作流（例如向 Google Sheets 或数据库插入值时），此节点至关重要。

## 节点版本

本页描述的是**节点版本 3.5**，它是新建 **Edit Fields** 节点的默认版本。

| 节点版本                 | 状态      | 可用版本起 | 变更类型                                   | 摘要                                                                                           |
| ------------------------ | --------- | ---------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| [3.5](#node-version-3.5) | Default   | n8n 2.32.0 | Output changed                             | 节点把日期写为文本，而不是日期对象。                                                           |
| [3.4](#node-version-3.4) | Supported | n8n 1.47.0 | Behavior changed, Renamed                  | 包含其他输入字段时，节点默认保留二进制数据。                                                   |
| [3.3](#node-version-3.3) | Supported | n8n 1.28.0 | Breaking, Default changed, Renamed         | 支持拖放 **Fields to Set**。节点默认不包含其他输入字段。                                       |
| [3.2](#node-version-3.2) | Supported | n8n 1.12.0 | Behavior changed                           | 节点把空值设为 null 而不报错。                                                                 |
| [3.1](#node-version-3.1) | Supported | n8n 1.10.0 | Behavior changed                           | 空文本字段会让节点报错停止。节点版本 3 会写入 "undefined" 或 "null"。                          |
| [3](#node-version-3)     | Supported | n8n 1.8.0  | Breaking, Added, Removed, Behavior changed | 全新的 **Edit Fields** 节点，支持类型化字段和 JSON 模式。                                       |
| [2](#node-version-2)     | Supported | n8n 0.223.0 | Behavior changed                          | 节点把以文本形式给出的数字值写成数字。                                                         |
| [1](#node-version-1)     | Supported | n8n 0.2.0  | Initial                                    | 首个节点版本。                                                                                 |

各状态的含义以及如何升级到更新的节点版本，参见[节点版本](/integrations/builtin/node-versions/)。

### 选择节点版本

* **新工作流**：使用节点版本 3.5。
* **使用节点版本 3.3 或 3.4 的现有工作流**：要使用节点版本 3.5，请添加一个新的 **Edit Fields (Set)** 节点并重新设置字段。途中没有 **Security** 或 **Breaking** 条目。如果后续节点使用日期值，请查看 **Output changed** 条目。
* **使用节点版本 3 到 3.2 的现有工作流**：节点版本 3.3 有一处 **Breaking** 变更。请添加一个新的 **Edit Fields (Set)** 节点并重新设置字段。如果粘贴带新节点版本的节点 JSON，节点只会保留 **Options** 并静默丢弃 **Fields to Set**。除非开启 **Include Other Input Fields**，否则新节点不会包含其他输入字段。参见 [节点版本 3.3 中的参数变更](#parameter-changes-in-node-version-3.3)。
* **使用节点版本 1 或 2 的现有工作流**：节点版本 3 有一处 **Breaking** 变更。请添加一个新的 **Edit Fields (Set)** 节点并重新设置你的值。如果粘贴带节点版本 3 或更高版本的节点 JSON，节点会静默丢弃 **Values to Set** 和 **Keep Only Set**。参见 [节点版本 3 中的参数变更](#parameter-changes-in-node-version-3)。

## 节点参数 <a id="node-parameters"></a>

以下是 **Edit Fields** 节点（节点版本 3.5）中可用的设置和选项。如果某个参数或行为只在某个节点版本之后存在，其说明中会注明。

### Mode <a id="mode"></a>

你可以使用 **Manual Mapping** 通过 GUI 编辑字段，或使用 **JSON** 编写由 n8n 添加到输入数据中的 JSON。

### Fields to Set <a id="fields-to-set"></a>

选择 **Mode** > **Manual Mapping** 后，你可以通过从 **INPUT** 拖放值来配置字段。自节点版本 3.3 起。

拖动值时的默认行为是：

* n8n 把值的名称设为字段名称。
* 字段值包含一个访问该值的表达式。

如果不想使用表达式：

1. 把鼠标悬停在字段上。n8n 会显示 **Fixed | Expressions** 切换开关。
2. 选择 **Fixed**。

字段的名称和值都可以这样操作。

![把一个字段从 INPUT 拖入 Fields to Set，然后将其 Value 从 Expression 切换为 Fixed](/img/Z2xlLmdpZg-drag-drop-fixed-toggle.gif)

如果值为空（`null` 或 undefined），节点会把该字段设为 `null`。自节点版本 3.5 起，节点把日期和时间值写为 ISO 8601 格式的文本，包括对象和数组内的值。

### Include Other Input Fields <a id="include-in-output"></a>

开启后会保留你没有在 **Fields to Set** 中设置的输入字段。默认关闭，因此输出只包含你设置的字段。自节点版本 3.3 起。

开启后，在 **Input Fields to Include** 中选择要保留的输入字段：

* **All**：保留所有输入字段。
* **Selected**：只保留你在 **Fields to Include** 中列出的字段。
* **All Except**：保留除你在 **Fields to Exclude** 中列出的字段之外的所有字段。

## 节点选项 <a id="node-options"></a>

使用这些选项自定义节点行为。

### Strip Binary Data <a id="include-binary-data"></a>

仅在 **Include Other Input Fields** 开启时可用。

如果输入数据包含二进制数据，节点会把它保留在输出中。添加此选项并保持开启，即可从输出中移除二进制数据。自节点版本 3.4 起。

### Ignore Type Conversion Errors <a id="ignore-type-conversion-errors"></a>

仅限 Manual Mapping。

启用后，n8n 在映射字段时可以忽略部分数据类型错误。

### Support Dot Notation <a id="support-dot-notation"></a>

默认情况下，n8n 支持点号表示法。

例如，使用手动映射时，节点会对 **Name** 字段应用点号表示法。也就是说，如果你把 **Name** 字段中的名称设为 `number.one`，把 **Value** 字段中的值设为 `20`，得到的 JSON 是：

```json
{ "number": { "one": 20} }
```

你可以选择 **Add Option** > **Support Dot Notation**，并把 **Dot Notion** 字段设为关闭来阻止这一行为。此时得到的 JSON 是：

```json
{ "number.one": 20 }
```

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Edit Fields (Set) 的集成模板](https://n8n.io/integrations/set)或[搜索全部模板](https://n8n.io/workflows/)。

## JSON 输出模式中的数组和表达式 <a id="arrays-and-expressions-in-json-output-mode"></a>

创建 JSON Output 时可以使用数组和表达式。

例如，给定以下由 Customer Datastore 节点生成的输入数据：

```json
[
  {
    "id": "23423532",
    "name": "Jay Gatsby",
    "email": "gatsby@west-egg.com",
    "notes": "Keeps asking about a green light??",
    "country": "US",
    "created": "1925-04-10"
  },
  {
    "id": "23423533",
    "name": "José Arcadio Buendía",
    "email": "jab@macondo.co",
    "notes": "Lots of people named after him. Very confusing",
    "country": "CO",
    "created": "1967-05-05"
  },
  {
    "id": "23423534",
    "name": "Max Sendak",
    "email": "info@in-and-out-of-weeks.org",
    "notes": "Keeps rolling his terrible eyes",
    "country": "US",
    "created": "1963-04-09"
  },
  {
    "id": "23423535",
    "name": "Zaphod Beeblebrox",
    "email": "captain@heartofgold.com",
    "notes": "Felt like I was talking to more than one person",
    "country": null,
    "created": "1979-10-12"
  },
  {
    "id": "23423536",
    "name": "Edmund Pevensie",
    "email": "edmund@narnia.gov",
    "notes": "Passionate sailor",
    "country": "UK",
    "created": "1950-10-16"
  }
]
```

在 **JSON** 字段中添加以下 JSON，同时开启 **Include Other Input Fields** 并把 **Input Fields to Include** 设为 **All**：

```json
{
  "newKey": "new value",
  "array": [{{ $json.id }},"{{ $json.name }}"],
  "object": {
    "innerKey1": "new value",
    "innerKey2": "{{ $json.id }}",
    "innerKey3": "{{ $json.name }}",
 }
}
```

你会得到如下输出：

```json
[
  {
    "id": "23423532",
    "name": "Jay Gatsby",
    "email": "gatsby@west-egg.com",
    "notes": "Keeps asking about a green light??",
    "country": "US",
    "created": "1925-04-10",
    "newKey": "new value",
    "array": [
      23423532,
      "Jay Gatsby"
    ],
    "object": {
      "innerKey1": "new value",
      "innerKey2": "23423532",
      "innerKey3": "Jay Gatsby"
    }
  },
  {
    "id": "23423533",
    "name": "José Arcadio Buendía",
    "email": "jab@macondo.co",
    "notes": "Lots of people named after him. Very confusing",
    "country": "CO",
    "created": "1967-05-05",
    "newKey": "new value",
    "array": [
      23423533,
      "José Arcadio Buendía"
    ],
    "object": {
      "innerKey1": "new value",
      "innerKey2": "23423533",
      "innerKey3": "José Arcadio Buendía"
    }
  },
  {
    "id": "23423534",
    "name": "Max Sendak",
    "email": "info@in-and-out-of-weeks.org",
    "notes": "Keeps rolling his terrible eyes",
    "country": "US",
    "created": "1963-04-09",
    "newKey": "new value",
    "array": [
      23423534,
      "Max Sendak"
    ],
    "object": {
      "innerKey1": "new value",
      "innerKey2": "23423534",
      "innerKey3": "Max Sendak"
    }
  },
  {
    "id": "23423535",
    "name": "Zaphod Beeblebrox",
    "email": "captain@heartofgold.com",
    "notes": "Felt like I was talking to more than one person",
    "country": null,
    "created": "1979-10-12",
    "newKey": "new value",
    "array": [
      23423535,
      "Zaphod Beeblebrox"
    ],
    "object": {
      "innerKey1": "new value",
      "innerKey2": "23423535",
      "innerKey3": "Zaphod Beeblebrox"
    }
  },
  {
    "id": "23423536",
    "name": "Edmund Pevensie",
    "email": "edmund@narnia.gov",
    "notes": "Passionate sailor",
    "country": "UK",
    "created": "1950-10-16",
    "newKey": "new value",
    "array": [
      23423536,
      "Edmund Pevensie"
    ],
    "object": {
      "innerKey1": "new value",
      "innerKey2": "23423536",
      "innerKey3": "Edmund Pevensie"
    }
  }
]
```

## 版本历史

最新的节点版本在前。每个条目只列出与上一个节点版本相比的变更。每条 **Upgrade from** 说明列出了[升级到更新的节点版本](/integrations/builtin/node-versions/#move-to-a-newer-node-version)时需要在新节点中检查的内容。

### 节点版本 3.5 <a id="node-version-3.5"></a>

自 n8n 2.32.0 起可用。为新建节点的默认版本。

* **Output changed**：节点把日期和时间值写为 ISO 8601 格式的文本，即使它们位于对象或数组内。更早的节点版本会把日期对象传给下一个节点，只有当 n8n 保存或发送数据时才转为文本。

**Upgrade from node version 3.4**：如果后续节点对这些字段使用日期方法（例如在 **Code** 节点中），请先把文本转换回日期。

### 节点版本 3.4 <a id="node-version-3.4"></a>

自 n8n 1.47.0 起可用。

* **Behavior changed**：开启 **Include Other Input Fields** 时，节点默认保留输入中的二进制数据。在更早的节点版本中，只有添加 **Include Binary File** 才会保留二进制数据。
* **Renamed**：**Include Binary File** 被 **Strip Binary Data** 取代，后者的逻辑正好相反。

**Upgrade from node version 3.3**：如果不想在输出中包含二进制数据，请添加 **Strip Binary Data**。

### 节点版本 3.3 <a id="node-version-3.3"></a>

自 n8n 1.28.0 起可用。

* **Breaking**：**Fields to Set** 改用新的拖放列表。更早节点版本的字段无法迁移。
* **Default changed**：输出只包含你设置的字段，除非开启 **Include Other Input Fields**。在更早的节点版本中，**Include in Output** 默认保留所有输入字段。
* **Renamed**：**Include in Output** 被 **Include Other Input Fields** 和 **Input Fields to Include** 取代。

#### 节点版本 3.3 中的参数变更 <a id="parameter-changes-in-node-version-3.3"></a>

| 节点版本 3.2                                                             | 节点版本 3.3 及之后                                                                     |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| **Fields to Set**, with **Name**, **Type**, and **Value** for each field | **Fields to Set**, a drag-and-drop list with a name, a type, and a value for each field |
| **Include in Output**: **All Input Fields**                              | **Include Other Input Fields** on, **Input Fields to Include**: **All**                 |
| **Include in Output**: **No Input Fields**                               | **Include Other Input Fields** off                                                      |
| **Include in Output**: **Selected Input Fields**                         | **Include Other Input Fields** on, **Input Fields to Include**: **Selected**            |
| **Include in Output**: **All Input Fields Except**                       | **Include Other Input Fields** on, **Input Fields to Include**: **All Except**          |

### 节点版本 3.2 <a id="node-version-3.2"></a>

自 n8n 1.12.0 起可用。

* **Behavior changed**：节点会把值为空（`null` 或 undefined）的字段设为 `null`，无论其类型如何。节点版本 3.1 遇到空文本字段会报错停止。

### 节点版本 3.1 <a id="node-version-3.1"></a>

自 n8n 1.10.0 起可用。

* **Behavior changed**：值为空的文本字段会让节点报错停止。如果开启 **Ignore Type Conversion Errors**，节点会把它设为 `null`。节点版本 3 会写入文本 "undefined" 或 "null"。

### 节点版本 3 <a id="node-version-3"></a>

自 n8n 1.8.0 起可用。

* **Breaking**：n8n 重新设计了节点，把它从 **Set** 更名为 **Edit Fields (Set)**。节点版本 2 的值无法迁移。
* **Added**：新增 **Mode**，包含 **Manual Mapping** 和 **JSON**。
* **Added**：为每个字段新增类型：string、number、boolean、array 和 object，并提供 **Ignore Type Conversion Errors**。
* **Added**：新增 **Include in Output**（选择要保留哪些输入字段）和 **Include Binary File** 选项。
* **Removed**：**Keep Only Set**。请改用 **Include in Output** 并设为 **No Input Fields**。
* **Behavior changed**：除非添加 **Include Binary File**，否则节点会丢弃输入中的二进制数据。节点版本 2 会保留它。

#### 节点版本 3 中的参数变更 <a id="parameter-changes-in-node-version-3"></a>

| 节点版本 2                                                                              | 节点版本 3                                                |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| **Values to Set** > **Boolean**, **Number**, or **String**, with **Name** and **Value** | **Fields to Set**, with **Name**, **Type**, and **Value** |
| **Keep Only Set** on                                                                    | **Include in Output**: **No Input Fields**                |
| **Keep Only Set** off                                                                   | **Include in Output**: **All Input Fields**               |
| **Options** > **Dot Notation**                                                          | **Options** > **Support Dot Notation**                    |

### 节点版本 2 <a id="node-version-2"></a>

自 n8n 0.223.0 起可用。

* **Behavior changed**：以文本形式到来的 **Number** 值（例如表达式给出的 `"42"`）会变成数字 42。节点版本 1 会写入文本。

### 节点版本 1 <a id="node-version-1"></a>

自 n8n 0.2.0 起可用。

* **Initial**：首个节点版本。
