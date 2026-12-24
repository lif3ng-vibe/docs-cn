---
title: "转换为文件（Convert to File）"
---


本文介绍 n8n（一个工作流自动化平台）中的 Convert to File 节点，包含使用指引和示例链接。

用 Convert to File 节点把输入数据输出为文件，也就是把输入的 JSON 数据转换为二进制格式。

:::note
**Extract From File**

要从文件中提取数据并转换为 JSON，使用 [Extract from File](/integrations/builtin/core-nodes/n8n-nodes-base-extractfromfile/) 节点。
:::

## 操作 <a id="operations"></a>

* [**Convert to CSV**](#convert-to-csv)
* [**Convert to HTML**](#convert-to-html)
* [**Convert to ICS**](#convert-to-ics)
* [**Convert to JSON**](#convert-to-json)
* [**Convert to ODS**](#convert-to-ods)
* [**Convert to RTF**](#convert-to-rtf)
* [**Convert to Text File**](#convert-to-text-file)
* [**Convert to XLS**](#convert-to-xls)
* [**Convert to XLSX**](#convert-to-xlsx)
* [**Move Base64 String to File**](#move-base64-string-to-file)

节点参数和选项取决于所选的操作。

### Convert to CSV <a id="convert-to-csv"></a>

用 **Put Output File in Field** 参数为此操作配置节点。输入输出数据中存放该文件的字段名。

#### Convert to CSV 选项 <a id="convert-to-csv-options"></a>

还可以用这些 **Options** 配置此操作：

* **File Name**：输入生成的输出文件名。
* 如果文件第一行是表头名称，打开 **Header Row** 选项。

### Convert to HTML <a id="convert-to-html"></a>

用 **Put Output File in Field** 参数为此操作配置节点。输入输出数据中存放该文件的字段名。

#### Convert to HTML 选项 <a id="convert-to-html-options"></a>

还可以用这些 **Options** 配置此操作：

* **File Name**：输入生成的输出文件名。
* 如果文件第一行是表头名称，打开 **Header Row** 选项。

### Convert to ICS <a id="convert-to-ics"></a>

* **Put Output File in Field**：输入输出数据中存放该文件的字段名。
* **Event Title**：输入事件标题。
* **Start**：输入事件开始的日期和时间。全天事件会忽略时间。
* **End**：输入事件结束的日期和时间。全天事件会忽略时间。未设置时，节点使用开始日期。
* **All Day**：选择该事件是否为全天事件（开启为是，关闭为否）。

#### Convert to ICS 选项 <a id="convert-to-ics-options"></a>

还可以用这些 **Options** 配置此操作：

* **File Name**：输入生成的输出文件名。
* **Attendees**：用此选项为事件添加参会人。每位参会人可添加：
  * **Name**
  * **Email**
  * **RSVP**：选择参会人是否需要确认出席（开启为需要，关闭为不需要）。
* **Busy Status**：用此选项为 Outlook 等 Microsoft 应用设置忙闲状态。可选：
  * **Busy**
  * **Tentative**
* **Calendar Name**：对于 Apple 和 Microsoft 日历，输入事件的[日历名称](https://learn.microsoft.com/en-us/openspecs/exchange_server_protocols/ms-oxcical/1da58449-b97e-46bd-b018-a1ce576f3e6d)。
* **Description**：输入事件描述。
* **Geolocation**：输入事件位置的 **Latitude** 和 **Longitude**。
* **Location**：输入事件预期的地点/位置。
* **Recurrence Rule**：输入定义事件重复模式的规则（RRULE）。可以用 [iCalendar.org RRULE 工具](https://icalendar.org/rrule-tool.html)生成规则。
* **Organizer**：输入组织者的 **Name** 和 **Email**。
* **Sequence**：如果要为同一个通用唯一 ID（UID）的事件发送更新，输入修订序号。
* **Status**：设置事件状态。可选：
  * **Confirmed**
  * **Cancelled**
  * **Tentative**
* **UID**：输入事件的通用唯一 ID（UID）。UID 应全局唯一。不填写时节点会自动生成。
* **URL**：输入与事件关联的 URL。
* **Use Workflow Timezone**：选择使用 UTC 时区（关闭）还是工作流所在时区（开启）。工作流时区在 [Workflow Settings](/build/manage-workflows/configure-workflow-settings/) 中设置。

### Convert to JSON <a id="convert-to-json"></a>

从以下选项中选择最符合需求的输出 **Mode**：

* **All Items to One File**：把所有输入条目写入同一个文件。
* **Each Item to Separate File**：为每个输入条目创建一个文件。

#### Convert to JSON 选项 <a id="convert-to-json-options"></a>

还可以用这些 **Options** 配置此操作：

* **File Name**：输入生成的输出文件名。
* **Format**：选择是否格式化 JSON 以便阅读（开启为格式化，关闭为不格式化）。
* **Encoding**：选择编码数据所用的字符集，默认为 **utf8**。

### Convert to ODS <a id="convert-to-ods"></a>

用 **Put Output File in Field** 参数为此操作配置节点。输入输出数据中存放该文件的字段名。

#### Convert to ODS 选项 <a id="convert-to-ods-options"></a>

还可以用这些 **Options** 配置此操作：

* **File Name**：输入生成的输出文件名。
* **Compression**：选择是否压缩以减小输出的文件体积。
* **Header Row**：如果文件第一行是表头名称，打开此选项。
* **Sheet Name**：输入要在电子表格中创建的 Sheet 名称。

### Convert to RTF <a id="convert-to-rtf"></a>

用 **Put Output File in Field** 参数为此操作配置节点。输入输出数据中存放该文件的字段名。

#### Convert to RTF 选项 <a id="convert-to-rft-options"></a>

还可以用这些 **Options** 配置此操作：

* **File Name**：输入生成的输出文件名。
* 如果文件第一行是表头名称，打开 **Header Row** 选项。

### Convert to Text File <a id="convert-to-text-file"></a>

输入 **Text Input Field** 的名称，该字段包含要转换为文件的字符串。深层字段用点号表示法，例如 `level1.level2.currentKey`。

#### Convert to Text File 选项 <a id="convert-to-text-file-options"></a>

还可以用这些 **Options** 配置此操作：

* **File Name**：输入生成的输出文件名。
* **Encoding**：选择编码数据所用的字符集，默认为 **utf8**。

### Convert to XLS <a id="convert-to-xls"></a>

用 **Put Output File in Field** 参数为此操作配置节点。输入输出数据中存放该文件的字段名。

#### Convert to XLS 选项 <a id="convert-to-xls-options"></a>

还可以用这些 **Options** 配置此操作：

* **File Name**：输入生成的输出文件名。
* **Header Row**：如果文件第一行是表头名称，打开此选项。
* **Sheet Name**：输入要在电子表格中创建的 Sheet 名称。

### Convert to XLSX <a id="convert-to-xlsx"></a>

用 **Put Output File in Field** 参数为此操作配置节点。输入输出数据中存放该文件的字段名。

#### Convert to XLSX 选项 <a id="convert-to-xlsx-options"></a>

还可以用这些 **Options** 配置此操作：

* **File Name**：输入生成的输出文件名。
* **Compression**：选择是否压缩以减小输出的文件体积。
* **Header Row**：如果文件第一行是表头名称，打开此选项。
* **Sheet Name**：输入要在电子表格中创建的 Sheet 名称。

### Move Base64 String to File <a id="move-base64-string-to-file"></a>

输入 **Base64 Input Field** 的名称，该字段包含要转换为文件的 Base64 字符串。深层字段用点号表示法，例如 `level1.level2.currentKey`。

#### Move Base64 String to File 选项 <a id="move-base64-string-to-file-options"></a>

还可以用这些 **Options** 配置此操作：

* **File Name**：输入生成的输出文件名。
* **MIME Type**：输入输出文件的 MIME 类型。常见 MIME 类型及其对应的文件扩展名参见 [Common MIME types](https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/MIME_types/Common_types)。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Convert to File 节点的集成模板](https://n8n.io/integrations/convert-to-file)或[搜索全部模板](https://n8n.io/workflows/)
