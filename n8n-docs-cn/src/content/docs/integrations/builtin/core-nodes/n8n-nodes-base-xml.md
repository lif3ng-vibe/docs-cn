---
title: "XML"
---


本文介绍 n8n（一个工作流自动化平台）中的 XML 节点，包含使用指引和示例链接。

用 XML 节点在 XML 与其他格式之间转换数据。

:::note
**二进制文件**

如果 XML 位于二进制文件中，先用 [Extract from File](/integrations/builtin/core-nodes/n8n-nodes-base-extractfromfile/) 节点把它转换为文本。
:::

## 节点参数 <a id="node-parameters"></a>

* **Mode**：数据要转换的来源/目标格式。
  * **JSON to XML**：把数据从 JSON 转换为 XML。
  * **XML to JSON**：把数据从 XML 转换为 JSON。
* **Property Name**：输入包含待转换数据的属性名。

## 节点选项 <a id="node-options"></a>

无论选择哪种 **Mode**，以下选项都可用：

* **Attribute Key**：输入用于访问属性的键前缀。默认为 `$`。
* **Character Key**：输入用于访问字符内容的键前缀。默认为 `_`。

其余选项取决于所选的 **Mode**。

### JSON to XML 选项 <a id="json-to-xml-options"></a>

只有在 **Mode** 中选择 **JSON to XML** 时才会出现以下选项：

* **Allow Surrogate Chars**：设置是否允许使用 Unicode 代理区块中的字符（开关打开则允许，关闭则不允许）。
* **Cdata**：设置在需要时是否用 `<![CDATA[ ... ]]>` 包裹文本节点而不是转义（开关打开则包裹，关闭则不包裹）。
  * 开启此选项后，如果并不需要，也不会添加 `<![CDATA[ ... ]]>`。
* **Headless**：设置是否省略 XML 头（开关打开则省略，关闭则保留）。
* **Root Name**：输入要使用的根元素名称。

### XML to JSON 选项 <a id="xml-to-json-options"></a>

只有在 **Mode** 中选择 **XML to JSON** 时才会出现以下选项：

* **Explicit Array**：设置是否把子节点放入数组（开关打开则总是放入，关闭则仅在有多个子节点时才创建数组）。
* **Explicit Root**：设置是否在结果对象中包含根节点（开关打开则包含，关闭则不包含）。
* **Ignore Attributes**：设置是否忽略所有 XML 属性、只创建文本节点（开关打开则忽略，关闭则不忽略）。
* **Merge Attributes**：设置是把属性和子元素合并为父对象的属性（开关打开），还是把属性放入单独的子属性对象（开关关闭）。如果开启了 **Ignore Attributes**，此选项会被忽略。
* **Normalize**：设置是否去除文本节点内的空白（开关打开则去除，关闭则不去除）。
* **Normalize Tags**：设置是否把所有标签名统一转为小写（开关打开则转换，关闭则保持原样）。
* **Trim**：设置是否去除文本节点开头和结尾的空白（开关打开则去除，关闭则保留原样）。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 XML 节点的集成模板](https://n8n.io/integrations/xml)或[搜索全部模板](https://n8n.io/workflows/)
