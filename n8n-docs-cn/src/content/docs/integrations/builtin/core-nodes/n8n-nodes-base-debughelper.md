---
title: "调试助手（Debug Helper）"
---


本文介绍 n8n（一个工作流自动化平台）中的 Debug Helper 节点，包含使用指引和示例链接。

用 Debug Helper 节点触发不同的错误类型，或生成随机数据集，帮助测试 n8n 工作流。

## 操作 <a id="operations"></a>

通过选择 **Category** 来定义操作：

* **Do Nothing**：不执行任何操作。
* [**Throw Error**](#throw-error)：抛出指定类型和消息的错误。
* [**Out Of Memory**](#out-of-memory)：生成指定的内存量，模拟内存耗尽的情形。
* [**Generate Random Data**](#generate-random-data)：以选定的格式生成一些随机数据。

## 节点参数 <a id="node-parameters"></a>

节点参数取决于所选的 **Category**。**Do Nothing** 这个 Category 没有其他参数。

### Throw Error <a id="throw-error"></a>

* **Error Type**：选择要抛出的错误类型，可选：
  * **NodeApiError**
  * **NodeOperationError**
  * **Error**
* **Error Message**：输入要抛出的错误消息。

### Out Of Memory <a id="out-of-memory"></a>

Out of Memory 这个 Category 会增加一个参数 **Memory Size to Generate**。输入要生成的内存大致数量。

### Generate Random Data <a id="generate-random-data"></a>

* **Data Type**：选择要生成的随机数据类型。选项包括：
  * **Address**
  * **Coordinates**
  * **Credit Card**
  * **Email**
  * **IPv4**
  * **IPv6**
  * **MAC**
  * **Nanoids**：如果选择此数据类型，还需要输入：
    * **Nanoid Alphabet**：生成器用于生成 nanoid 的字符集。
    * **Nanoid Length**：每个 nanoid 的长度。
  * **URL**
  * **User Data**
  * **UUID**
  * **Version**
* **Seed**：如果想用特定种子生成数据，在这里填入即可，这样能保证每次生成的数据一致。如果更想用随机生成，把此字段留空。
* **Number of Items to Generate**：输入要生成的随机条目数量。
* **Output as Single Array**：数据以单个数组（开启）还是多个条目（关闭）的形式生成。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Debug Helper 节点的集成模板](https://n8n.io/integrations/debughelper)或[搜索全部模板](https://n8n.io/workflows/)
