---
title: "Extract From File"
---


本文档介绍 n8n（一个工作流自动化平台）中的 Extract From File 节点，包含使用指引与示例链接。

n8n 工作流中的一个常见模式是接收文件，文件可能来自 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)（从网站获取的文件）、[Webhook 节点](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/)（从别处发送到你工作流的文件），或来自本地来源。以这种方式获得的数据通常是二进制格式，例如电子表格或 PDF。

Extract From File 节点从二进制格式文件中提取数据，并转换为 JSON，之后工作流的其余部分就能轻松处理这些数据。要把 JSON 转回二进制文件类型，请参见 [Convert to File](/integrations/builtin/core-nodes/n8n-nodes-base-converttofile/) 节点。

## 操作 <a id="operations"></a>

用 **Operations** 下拉框选择要从中提取数据的源文件格式。

* **Extract From CSV**："逗号分隔值"（Comma Separated Values）文件类型，常用于表格数据。
* **Extract From HTML**：从标准网页 HTML 格式文件中提取字段。
* **Extract From JSON**：从二进制文件中提取 JSON 数据。
* **Extract From ICS**：从 iCalendar 格式文件中提取字段。
* **Extract From ODS**：从 ODS 电子表格文件中提取字段。
* **Extract From PDF**：从便携文档格式（PDF）文件中提取字段。
* **Extract From RTF**：从富文本格式（Rich Text Format）文件中提取字段。
* **Extract From Text File**：从标准文本文件格式中提取字段。
* **Extract From XLS**：从 Microsoft Excel 文件（旧格式）中提取字段。
* **Extract From XLSX**：从 Microsoft Excel 文件中提取字段。
* **Move File to Base64 String**：把二进制数据转换为对文本友好的 [base64](https://datatracker.ietf.org/doc/html/rfc4648#section-4) 格式。

## 示例工作流 <a id="example-workflow"></a>

在此示例中，工作流由 Webhook 节点触发。当 CSV 文件发送到 webhook 地址时，文件数据被输出，并由 Extract From File 节点接收。

**可导入的工作流模板**：[在 n8n 模板库查看](https://raw.githubusercontent.com/n8n-io/n8n-docs/refs/heads/main/docs/_workflows/integrations/builtin/core-nodes/n8n-nodes-base.extractfromfile/webhook-example.json)，或复制下方 JSON 后在 n8n 画布粘贴导入：

```json
{
  "name": "Extract from file example",
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "06696ea7-9dc7-464a-873b-3feb095b0874",
        "options": {
          "rawBody": true
        }
      },
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 2,
      "position": [
        -380,
        -80
      ],
      "id": "dfbd51af-6050-47c5-a26c-74cba77f65f7",
      "name": "Webhook",
      "webhookId": "06696ea7-9dc7-464a-873b-3feb095b0874"
    },
    {
      "parameters": {
        "options": {
          "headerRow": false
        }
      },
      "type": "n8n-nodes-base.extractFromFile",
      "typeVersion": 1,
      "position": [
        -160,
        -80
      ],
      "id": "1b1e4643-8269-402b-83af-dfd90fd6a0b5",
      "name": "Extract from File"
    }
  ],
  "pinData": {},
  "connections": {
    "Webhook": {
      "main": [
        [
          {
            "node": "Extract from File",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  },
  "active": true,
  "settings": {
    "executionOrder": "v1"
  },
  "versionId": "dd2bf7f1-692a-41a8-9c2e-7931de57fa13",
  "meta": {
    "instanceId": "1060f46e51fc7902c377ab29d7cbfb87696ddf6b3c5c27cbbb65c3cb36e21baf"
  },
  "id": "9i3iDZf5MpjlJ2sh",
  "tags": []
}
```


把节点设为 'Extract from CSV' 操作后，节点会把数据输出为一系列 JSON 的 'row' 对象：

```
{
  "row": {
  "0": "apple",
  "1": "1",
  "2": "2",
  "3": "3"
  }
  ...
```

:::note
**通过 webhook 接收文件**

选择 Webhook 节点的 **Add Options** 按钮，选择 **Raw body** 并启用该设置，让节点输出后续节点期望的二进制文件。
:::

## 节点参数 <a id="node-parameters"></a>

### Input Binary Field <a id="input-binary-field"></a>

输入节点输入数据中包含二进制文件的字段名称。默认值为 'data'。

### Destination Output Field <a id="destination-output-field"></a>

输入节点输出中包含提取数据的字段名称。

此参数仅对以下操作可用：

* Extract From JSON
* Extract From ICS
* Extract From Text File
* Move File to Base64 String

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Extract From File 集成模板](https://n8n.io/integrations/extract-from-file)或[搜索全部模板](https://n8n.io/workflows/)

## 排查 CSV 导入问题

CSV 解析器很严格。它会先读取第一行，得知文件有多少列，然后要求之后的每一行都恰好有这么多字段。最常见的两类失败是静默发生的，所以要检查输出，而不是只看工作流状态。

### "Invalid Record Length: expect 7, got 8 on line 12"

消息中的那一行比第一行拥有更多（或更少）字段。实际上，多余的字段几乎总是文本值中未被加引号的分隔符：公司列中未加引号的 `Acme, Inc.` 会拆成两个字段。它周围的行仍能正常解析，所以报错只会指出恰好含有该问题的第一行。

在导出环节修复它：给任何可能包含分隔符的字段加上引号，并把值内部的引号字符双写：

```
company,email
"Acme, Inc.",buyer@example.com
```

包含换行符的值也需要同样处理。如果源系统无法正确加引号，请在节点运行前清理文件。在 [Code 节点](/integrations/builtin/core-nodes/n8n-nodes-base-code/)中规范化行，比放宽解析更可靠：某行悄悄偏移一列，就会把错误的值写进错误的字段。

### 行被合并为单列，且没有报错

这是分隔符不匹配：以分号或制表符分隔的导出文件被当作逗号分隔来解析。没有任何失败。每一行都变成一个字段，因此输出只有一个键，下一个节点的表达式不再匹配。在改动工作流之前，先用文本编辑器打开文件，确认实际分隔值的是哪个字符。

### 多行合并在一起，或数据中途停止

引号不配对：`"` 字符数量为奇数时，解析器会把它之后的所有内容当成一个超长的带引号值。结果是多行数据合并成一条条目，而后面的行看起来凭空消失。这种情况通常源于手动编辑或手写的导出逻辑。逐个检查有没有缺少配对闭合引号的引号字符。跨行也要检查：合法跨越多行的字段，会在某一行打开引号，到另一行才闭合。
