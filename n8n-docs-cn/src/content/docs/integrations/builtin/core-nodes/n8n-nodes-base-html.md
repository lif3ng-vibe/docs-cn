---
title: "HTML"
---


本文档介绍 n8n（一个工作流自动化平台）中的 HTML 节点，包含使用指引与示例链接。

HTML 节点提供一组操作，帮助你在 n8n 中处理 HTML。

:::note
**功能可用性**

HTML 节点从 n8n 0.213.0 起可用，取代了 HTML Extract 节点。如果你用的是更旧版本的 n8n，仍可查看 [HTML Extract 节点文档](https://github.com/n8n-io/n8n-docs/blob/86fe33b681621e618e3adcab9a27e8605dbc23ad/docs/integrations/builtin/core-nodes/n8n-nodes-base.htmlextract.md)。
:::

:::caution
**跨站脚本**

用 HTML 节点生成 HTML 模板时，可能引入 [XSS（跨站脚本）](https://community.owasp.org/attacks/xss/)。这是一种安全风险，处理不受信任的输入时要格外小心。
:::

## 操作 <a id="operations"></a>

* [**Generate HTML template**](#generate-html-template)：用此操作创建 HTML 模板。它可以把工作流中的数据输出为 HTML。
* [**Extract HTML content**](#extract-html-content)：从 HTML 格式的源中提取内容。源可以是 JSON，也可以是二进制文件（`.html`）。
* [**Convert to HTML Table**](#convert-to-html-table)：把内容转换为 HTML 表格。

节点参数与选项取决于你选择的操作。每个操作的配置详情参见下方章节。

## Generate HTML template <a id="generate-html-template"></a>

创建 HTML 模板。它可以把工作流中的数据输出为 HTML。

模板中可以包含：

* 标准 HTML
* `<style>` 标签中的 CSS。
* `<script>` 标签中的 JavaScript。n8n 不会执行这些 JavaScript。
* 表达式，用 `{{}}` 包裹。

你可以在模板中使用[表达式](/build/work-with-data/expressions-versus-data-nodes/)，包括 n8n 的[内置方法与变量](/build/code-in-n8n/use-built-in-shortcuts/)。

## Extract HTML Content <a id="extract-html-content"></a>

从 HTML 格式的源中提取内容。源可以是 JSON，也可以是二进制文件（`.html`）。

使用以下参数：

### Source Data <a id="source-data"></a>

选择 HTML 内容的源类型。可选：

* **JSON**：选择此源数据后，输入 **JSON Property**：即包含要提取的 HTML 的输入字段名称。该属性可以包含字符串或字符串数组。
* **Binary**：选择此源数据后，输入 **Input Binary Field**：即包含要提取的 HTML 的输入字段名称。该属性可以包含字符串或字符串数组。

### Extraction Values <a id="extraction-values"></a>

* **Key**：输入用于保存提取值的键。
* **CSS Selector**：输入要搜索的 CSS 选择器。
* **Return Value**：选择要返回的数据类型。可选：
  * **Attribute**：返回元素的某个属性值，如 `class`。
    * 选择此选项后，需要输入要返回其值的 **Attribute** 名称。
  * **HTML**：返回元素包含的 HTML。
  * **Text**：返回元素的文本内容。
    * 选择此选项后，还可以在 **Skip Selectors** 中输入用逗号分隔、要跳过的选择器列表。
  * **Value**：返回 input、select 或 text area 的值。
* **Return Array**：选择把多个提取值以数组形式返回（开启），还是以单个字符串返回（关闭）。

### Extract HTML Content 选项 <a id="extract-html-content-options"></a>

还可以用以下选项配置此操作：

* **Trim Values**：控制是否移除值开头和结尾的所有空格与换行符（开启），还是原样保留（关闭）。
* **Clean Up Text**：控制是否移除行首空白、行尾空白和换行符，并把连续多个空白压缩为单个空格（开启），还是原样保留（关闭）。

## Convert to HTML Table <a id="convert-to-html-table"></a>

此操作接收来自其他节点的数据。它没有参数，包含以下选项：

* **Capitalize Headers**：控制是否把表头首字母大写（开启），还是不大写（关闭）。
* **Custom Styling**：控制是否使用自定义样式（开启），还是不使用（关闭）。
* **Caption**：输入要添加到表格的标题（caption）。
* **Table Attributes**：输入要应用到 `<table>` 的任意属性，例如样式属性。
* **Header Attributes**：输入要应用到表头 `<th>` 的任意属性。
* **Row Attributes**：输入要应用到表格行 `<tr>` 的任意属性。
* **Cell Attributes**：输入要应用到单元格 `<td>` 的任意属性。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 HTML 集成模板](https://n8n.io/integrations/html)或[搜索全部模板](https://n8n.io/workflows/)
