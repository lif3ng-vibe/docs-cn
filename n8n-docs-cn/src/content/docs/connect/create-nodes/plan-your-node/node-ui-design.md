---
title: "节点 UI 设计"
---


大多数节点都是某个 API 的 GUI（图形用户界面）表示。设计界面，就是要找到一种对用户友好的方式来呈现 API 端点和参数。把整个 API 原样翻译成节点里的一堆表单字段，未必能带来好的用户体验。

本文提供应当遵循的设计指引和标准。这些准则与 n8n 自己使用的相同，有助于让同时使用社区节点和内置节点的用户获得流畅、一致的体验。

## 设计指引 <a id="design-guidance"></a>

所有节点都使用 n8n 的[节点 UI 元素](/connect/create-nodes/build-your-node/reference/node-ui-elements/)，因此你无需考虑颜色、边框等样式细节。不过，走一遍基本的设计流程仍然是有用的：

* 通读你要集成的 API 的文档。问问自己：
  * 哪些内容可以省略？
  * 哪些内容可以简化？
  * API 的哪些部分令人困惑？你能怎样帮用户理解它们？
* 使用线框图工具尝试你的字段布局。如果你发现节点字段太多、开始变得混乱，可以参考 n8n 关于[显示与隐藏字段](#showing-and-hiding-fields)的指引。

## 标准 <a id="standards"></a>

### UI 文本风格 <a id="ui-text-style"></a>

| Element         | Style                                                                                                                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Drop-down value | Title case（首字母大写）                                                                                                                                                                 |
| Hint            | Sentence case（句首大写）                                                                                                                                                                              |
| Info box        | Sentence case（句首大写）。单句信息不加句号（`.`）；多于一句时必须加句号。此字段可以包含链接，链接应在新标签页中打开。 |
| Node name       | Title case（首字母大写）                                                                                                                                                                 |
| Parameter name  | Title case（首字母大写）                                                                                                                                                                 |
| Subtitle        | Title case（首字母大写）                                                                                                                                                                 |
| Tooltip         | Sentence case（句首大写）。单句提示不加句号（`.`）；多于一句时必须加句号。此字段可以包含链接，链接应在新标签页中打开。    |

### UI 文本术语 <a id="ui-text-terminology"></a>

* 使用与节点所连接的服务相同的术语。例如，Notion 节点应称 Notion block，而不是 Notion paragraph，因为 Notion 自己把这些元素称为 block。这条规则也有例外，通常是为了避免过于技术化的词汇（例如参考关于 [upsert 操作的名称和描述](#upsert-operations)的指引）。
* 有时某个服务在它的 API 和它的 GUI 中对同一事物使用不同术语。节点中应使用 GUI 的语言，因为那是大多数用户熟悉的。如果你认为部分用户可能需要查阅该服务的 API 文档，可以考虑在 hint 中补充这一信息。
* 有更简单的替代说法时，不要用技术行话。
* 命名要保持一致。例如，选定 `directory` 或 `folder` 之一后就一直用它。

### 节点命名约定 <a id="node-naming-conventions"></a>

| 约定                                                                                                          | 正确示例         | 错误示例                       |
| ------------------------------------------------------------------------------------------------------------------- | --------------- | ------------------------------- |
| <p>如果节点是触发器节点，<br>显示名称应以 'Trigger' 结尾，<br>前面加一个空格。</p> | Shopify Trigger | ShopifyTrigger, Shopify trigger |
| 名称中不要包含 'node'。                                                                                   | Asana           | Asana Node, Asana node          |

### 显示与隐藏字段 <a id="showing-and-hiding-fields"></a>

字段可以：

* 在节点打开时即显示：用于 resource、operation 和必填字段。
* 隐藏在 **Optional fields**（可选字段）区域中，直到用户点击该区域才显示：用于可选字段。

逐步披露复杂度：在字段所依赖的更早字段有值之前，先把该字段隐藏起来。例如，你有一个 **Filter by date** 开关和一个 **Date to filter by** 日期选择器，那么在用户启用 **Filter by date** 之前，不要显示 **Date to filter by**。

### 按字段类型的约定 <a id="conventions-by-field-type"></a>

#### 凭据 <a id="credentials"></a>

n8n 会自动把凭据字段显示为节点顶部的字段。

#### Resource 与 operation <a id="resources-and-operations"></a>

API 通常是对数据执行某些操作。例如“获取所有任务”。在这个例子中，“任务”是 resource，“获取所有”是 operation。

当你的节点采用这种 resource 加 operation 的模式时，第一个字段应是 **Resource**，第二个字段应是 **Operation**。

#### 必填字段 <a id="required-fields"></a>

按以下顺序排列字段：

* 从最重要到最不重要。
* 范围：从宽到窄。例如，你有 **Document**、**Page** 和 **Text to insert** 三个字段，就按这个顺序排列。

#### 可选字段 <a id="optional-fields"></a>

* 按字母顺序排列字段。为了把相似的东西归在一起，你可以重命名它们。例如，把 **Email** 和 **Secondary Email** 改名为 **Email (primary)** 和 **Email (secondary)**。
* 如果某个可选字段有默认值，且节点会在未设置时使用它，就把该值预填进字段，并在字段描述中说明。例如 **Defaults to false**。
* 关联字段：如果一个可选字段依赖另一个字段，就把它们捆绑在一起。它们应同属一个选项，选中后同时显示这两个字段。
* 如果可选字段很多，考虑按主题分组。

#### 帮助 <a id="help"></a>

GUI 内置了五种帮助形式：

* Info box（信息框）：出现在字段之间的黄色方框。更多信息请参考 [UI elements | Notice](/connect/create-nodes/build-your-node/reference/node-ui-elements/#notice)。
  * Info box 用于必要信息，不要过度使用。正因为它出现得少，才更醒目、更能抓住用户的注意力。
* 参数提示（parameter hint）：显示在用户输入字段下方的一行文字。当用户需要知道某件事、但用 info box 又显得小题大做时使用。
* 节点提示（node hint）：在输入面板、输出面板或节点详情视图中提供帮助。更多信息请参考 [UI elements | Hints](/connect/create-nodes/build-your-node/reference/node-ui-elements/#hints)。
* 工具提示（tooltip）：用户把鼠标悬停在 tooltip 图标上时出现的说明文字 ![工具提示图标：灰色圆圈中的问号](/img/x0aXAucG5n-help-tooltip.png)。工具提示用于提供用户可能需要的额外信息。
  * 不必为每个字段都提供 tooltip。只有包含有用信息时才添加。
  * 编写 tooltip 时，要从用户需求出发。不要只是复制粘贴 API 参数描述。如果描述说不通或有错误，就改进它。
* 占位文本（placeholder text）：当用户尚未输入值时，n8n 可以在字段中显示占位文本。这能帮助用户了解该字段期望填什么。

Info box、hint 和 tooltip 都可以包含指向更多信息的链接。

#### 错误 <a id="errors"></a>

要让用户清楚哪些字段是必填的。

尽量为字段添加校验规则。例如，字段期望填入邮箱时，检查邮箱格式是否有效。

显示错误时，确保红色错误标题中只显示主要错误信息。更多信息应放到 **Details** 中。

更多信息请参考[节点错误处理](/connect/create-nodes/build-your-node/reference/error-handling/)。

#### 开关 <a id="toggles"></a>

* 二值状态的 tooltip 应以类似 \*\*Whether to . . . \*\* 的措辞开头。
* 你可能需要的是下拉列表而不是开关：
  * 当 false 状态下会发生什么一目了然时，使用开关。例如 **Simplify Output?**——反面（不简化输出）很清楚。
  * 需要更明确的表达时，使用带命名选项的下拉列表。例如 **Append?**——不追加时会发生什么并不清楚（可能是什么都不做，也可能是覆盖或丢弃信息）。

#### 列表 <a id="lists"></a>

* 尽量为列表设置默认值。默认值应是最常用的选项。
* 列表选项按字母顺序排序。
* 可以包含列表选项的描述。只有描述确实有用时才添加。
* 如果存在类似 **All** 的选项，就用 **All** 一词，不要用 \*\*\*\*\* 这类简写。

#### 触发器节点输入 <a id="trigger-node-inputs"></a>

当触发器节点有一个用于指定在哪些事件上触发的参数时：

* 把该参数命名为 **Trigger on**。
* 不要添加 tooltip。

#### 副标题 <a id="subtitles"></a>

根据主要参数的取值设置副标题。例如：

```js
subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
```

#### ID <a id="ids"></a>

对某条特定记录执行操作（例如“更新任务评论”）时，你需要一种方式来指定要修改的是哪条记录。

* 尽量提供两种指定记录的方式：
  * 从预填充的列表中选择。你可以使用 `loadOptions` 参数生成该列表。更多信息请参考[基础文件](/connect/create-nodes/build-your-node/reference/base-files/)。
  * 手动输入 ID。
* 把字段命名为 `<Record name> name or ID`。例如 **Workspace Name or ID**。添加一个 tooltip：“Choose a name from the list, or specify an ID using an expression.”，并链接到 n8n 的[表达式](/build/work-with-data/expressions-versus-data-nodes/)文档。
* 构建节点时要能处理用户提供了超出所需信息的情况。例如：
  * 如果你需要相对路径，要能处理用户粘贴进来的绝对路径。
  * 如果用户需要从 URL 中获取 ID，要能处理用户粘贴整个 URL 的情况。

#### 日期与时间戳 <a id="dates-and-timestamps"></a>

n8n 使用 [ISO 时间戳字符串](https://en.wikipedia.org/wiki/ISO_8601)表示日期和时间。确保你添加的任何日期或时间戳字段都支持所有 ISO 8601 格式。

#### JSON <a id="json"></a>

对于期望 JSON 的文本输入，你应支持两种指定内容的方式：

* 直接在文本输入中键入 JSON：你需要把得到的字符串解析成 JSON 对象。
* 使用返回 JSON 的表达式。

#### 节点图标 <a id="node-icons"></a>

n8n 建议节点图标使用 SVG，但也可以使用 PNG。如果使用 PNG，图标分辨率应为 60x60px。节点图标应为正方形或接近正方形的宽高比。

:::note
**不要引用 Font Awesome**

如果你想在节点中使用 Font Awesome 图标，请下载并内嵌该图片。不要设置 `defaults.color`：它只会给 Font Awesome 图标着色，并且 n8n 3.0 已将其移除。
:::

### 常见模式与例外 <a id="common-patterns-and-exceptions"></a>

本节提供处理常见设计模式的指引，包括一些边缘情况和对主要标准的例外。

#### 简化响应 <a id="simplify-responses"></a>

API 可能返回大量无用的数据。考虑添加一个开关，让用户可以选择简化响应数据：

* Name：**Simplify Response**
* Description：**Whether to return a simplified version of the response instead of the raw data**

#### Upsert 操作 <a id="upsert-operations"></a>

它应始终是一个独立的操作，具有：

* Name：**Create or Update**
* Description：**Create a new record, or update the current one if it already exists (upsert)**

#### 布尔运算符 <a id="boolean-operators"></a>

n8n 的 GUI 对组合布尔运算符（如 AND 和 OR）的支持并不好。尽量让选项要么全用 AND、要么全用 OR。

例如，你有一个名为 **Must match** 的字段用于测试取值是否匹配。应把测试 **Any** 和 **All** 作为两个独立的选项提供。

#### Source key 或二进制属性 <a id="source-keys-or-binary-properties"></a>

二进制数据是文件数据，例如电子表格或图片。在 n8n 中，你需要一个命名键来引用这些数据。不要把这个字段称为"binary data"或"binary property"，而应使用更具描述性的名称：**Input data field name** / **Output data field name**。

## 相关资源

* [规划你的节点](/connect/create-nodes/plan-your-node/)
* [选择节点类型](/connect/create-nodes/plan-your-node/choose-a-node-type/)
* [选择节点构建风格](/connect/create-nodes/plan-your-node/choose-a-node-building-style/)
* [选择节点文件结构](/connect/create-nodes/plan-your-node/choose-node-file-structure/)
