---
title: "Markdown"
---


这里是 n8n（工作流自动化平台）Markdown 节点的文档，包含使用指引和示例链接。

Markdown 节点在 Markdown 与 HTML 格式之间转换。

## 操作 <a id="operations"></a>

此节点的操作即 **Modes**：

* **Markdown to HTML**：使用此模式把 Markdown 转换为 HTML。
* **HTML to Markdown**：使用此模式把 HTML 转换为 Markdown。

## 节点参数 <a id="node-parameters"></a>

* **HTML** 或 **Markdown**：输入要转换的数据。字段名称随你选择的 **Mode** 而变化。
* **Destination Key**：输入存放输出的字段。嵌套字段用点号表示，例如 `level1.level2.newKey`。

## 节点选项 <a id="node-options"></a>

节点的 **Options** 取决于所选的 **Mode**。

:::note
**试用这些选项**

部分选项相互依赖或会互相影响。建议实际测试各选项，确认效果符合预期。
:::

### Markdown to HTML 选项 <a id="markdown-to-html-options"></a>

| 选项                                       | 说明                                                                                                                                                                                                                                             | 默认值    |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- |
| **Add Blank To Links**                     | 是否在新窗口中打开链接（开启）或不打开（关闭）。                                                                                                                                                                                                 | Disabled  |
| **Automatic Linking To URLs**              | 是否自动把 URL 转为链接（开启）或不转换（关闭）。开启后，n8n 会把它识别为 URL 的任意字符串转换为链接。                                                                                                                                            | Disabled  |
| **Backslash Escapes HTML Tags**            | 是否允许用反斜杠转义 HTML 标签（开启）或不允许（关闭）。开启后，n8n 会转义任何以 `\` 开头的 `<` 或 `>`。例如，`\<div\>` 会渲染为 `&lt;div&gt;`。                                                                                                  | Disabled  |
| **Complete HTML Document**                 | 是输出完整的 HTML 文档（开启）还是 HTML 片段（关闭）。完整的 HTML 文档包含 `<DOCTYPE HTML>` 声明、`<html>` 和 `<body>` 标签，以及 `<head>` 元素。                                                                                                 | Disabled  |
| **Customized Header ID**                   | 是否支持自定义标题 ID（开启）或不支持（关闭）。开启后，你可以在标题文本后用 `{header ID here}` 添加自定义标题 ID。                                                                                                                                | Disabled  |
| **Emoji Support**                          | 是否支持表情符号（开启）或不支持（关闭）。                                                                                                                                                                                                       | Disabled. |
| **Encode Emails**                          | 是否把 ASCII 字符的邮箱地址转换为等效的十进制实体（开启）或不转换（关闭）。                                                                                                                                                                       | Enabled   |
| **Exclude Trailing Punctuation From URLs** | 是否从自动链接的 URL 中排除末尾标点（开启）或不排除（关闭）。与 **Automatic Linking To URLs** 配合使用。                                                                                                                                          | Disabled  |
| **GitHub Code Blocks**                     | 是否启用 GitHub Flavored Markdown 代码块（开启）或不启用（关闭）。                                                                                                                                                                               | Enabled   |
| **GitHub Compatible Header IDs**           | 是否生成 GitHub Flavored Markdown 标题 ID（开启）或不生成（关闭）。GitHub Flavored Markdown 生成的标题 ID 会把空格替换为 `-`，并移除非字母数字字符。                                                                                              | Disabled  |
| **GitHub Mention Link**                    | 更改 **GitHub Mentions** 使用的链接。                                                                                                                                                                                                            | Disabled  |
| **GitHub Mentions**                        | 是否支持用 `@` 标注 GitHub 用户（开启）或不支持（关闭）。开启后，n8n 会把 `@name` 替换为 `https://github.com/name`。                                                                                                                              | Disabled  |
| **GitHub Task Lists**                      | 是否支持 GitHub Flavored Markdown 任务列表（开启）或不支持（关闭）。                                                                                                                                                                             | Disabled  |
| **Header Level Start**                     | 数字。设置标题的起始级别。例如，把此字段改为 `2` 后，n8n 会把 `#` 视为 `<h2>`，把 `##` 视为 `<h3>`，依此类推。                                                                                                                                    | 1         |
| **Mandatory Space Before Header**          | 是否要求 `#` 与标题文本之间必须有空格（开启）或不要求（关闭）。开启后，n8n 会把写作 `##Some header text` 的内容按字面渲染（不会把它变成标题元素）                                                                                                 | Disabled  |
| **Middle Word Asterisks**                  | n8n 是把词中星号当作 Markdown 语法（关闭），还是把它们渲染为字面星号（开启）。                                                                                                                                                                    | Disabled  |
| **Middle Word Underscores**                | n8n 是把词中下划线当作 Markdown 语法（关闭），还是把它们渲染为字面下划线（开启）。                                                                                                                                                                | Disabled  |
| **No Header ID**                           | 禁用标题 ID 的自动生成（开启）。                                                                                                                                                                                                                 | Disabled  |
| **Parse Image Dimensions**                 | 支持在 Markdown 语法中设置图片最大尺寸（开启）。                                                                                                                                                                                                 | Disabled  |
| **Prefix Header ID**                       | 定义一个要加到标题 ID 前面的前缀。                                                                                                                                                                                                               | None      |
| **Raw Header ID**                          | 是否移除标题 ID（包括前缀）中的空格、`'` 和 `"` 并替换为 `-`（开启）或不移除（关闭）。                                                                                                                                                            | Disabled  |
| **Raw Prefix Header ID**                   | 是否阻止 n8n 修改标题前缀（开启）或不阻止（关闭）                                                                                                                                                                                                 | Disabled  |
| **Simple Line Breaks**                     | 是否允许在行尾不加两个空格就创建换行（开启）或否（关闭）。                                                                                                                                                                                       | Disabled  |
| **Smart Indentation Fix**                  | 是否尝试智能修复缩进代码块中与 ES6 模板字符串相关的缩进问题（开启）或不修复（关闭）。                                                                                                                                                             | Disabled  |
| **Spaces Indented Sublists**               | 是否取消子列表必须缩进四个空格的要求（开启）或不取消（关闭）。                                                                                                                                                                                   | Disabled  |
| **Split Adjacent Blockquotes**             | 是否拆分相邻的引用块（开启）或不拆分（关闭）。不开启时，n8n 会把不同行上的引用（行首以 `>` 表示）视为单个引用块，即使它们之间隔着空行。                                                                                                           | Disabled  |
| **Strikethrough**                          | 是否支持删除线语法（开启）或不支持（关闭）。开启后，你可以在词或短语两侧用 `~~` 添加~~删除线~~效果。                                                                                                                                               | Disabled  |
| **Tables Header ID**                       | 是否为表头标签添加 ID（开启）或否（关闭）。                                                                                                                                                                                                      | Disabled  |
| **Tables Support**                         | 是否支持表格（开启）或否（关闭）。                                                                                                                                                                                                               | Disabled  |

### HTML to Markdown 选项 <a id="html-to-markdown-options"></a>

| 选项                          | 说明                                                                                                                     | 默认值   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------- |
| **Bullet Marker**             | 指定无序列表使用的字符。                                                                                                 | \*       |
| **Code Block Fence**          | 指定代码块使用的字符。                                                                                                   | \`\`\`   |
| **Emphasis Delimiter**        | 指定 `<em>` 使用的字符。                                                                                                 | \_       |
| **Global Escape Pattern**     | 覆盖默认的字符转义设置。你可能想改用 Text Replacement Pattern。                                                          | None     |
| **Ignored Elements**          | 忽略指定的 HTML 元素及其子元素。                                                                                         | None     |
| **Keep Images With Data**     | 是否保留带数据的图片（开启）或否（关闭）。支持最大 1MB 的文件。                                                          | Disabled |
| **Line Start Escape Pattern** | 覆盖默认的字符转义设置。你可能想改用 Text Replacement Pattern。                                                          | None     |
| **Max Consecutive New Lines** | 数字。指定允许的最大连续换行数。                                                                                         | 3        |
| **Place URLs At The Bottom**  | 是否把 URL 放在页面底部并按链接引用定义格式化（开启）或否（关闭）。                                                      | Disabled |
| **Strong Delimiter**          | 指定 `<strong>` 使用的字符。                                                                                             | \*\*     |
| **Style For Code Block**      | 指定代码块的样式。选项有 **Fence** 和 **Indented**。                                                                     | Fence    |
| **Text Replacement Pattern**  | 使用正则表达式定义文本替换模式。                                                                                         | None     |
| **Treat As Blocks**           | 指定要视为块（用空行包围）的 HTML 元素                                                                                   | None     |

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Markdown 的集成模板](https://n8n.io/integrations/markdown)或[搜索全部模板](https://n8n.io/workflows/)

## 解析器 <a id="parsers"></a>

n8n 使用以下解析器：

* 从 HTML 转换为 Markdown：[node-html-markdown](https://www.npmjs.com/package/node-html-markdown)。
* 从 Markdown 转换为 HTML：[Showdown](https://www.npmjs.com/package/showdown)。部分选项允许你用 [GitHub Flavored Markdown](https://github.github.com/gfm/) 扩展 Markdown。
