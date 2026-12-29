---
title: "压缩（Compression）"
---


本文介绍 n8n（一个工作流自动化平台）中的 Compression 节点，包含使用指引和示例链接。

用 Compression 节点压缩和解压文件，支持 Zip、Gzip、Tar 和 Tar.gz 格式。

## 节点参数 <a id="node-parameters"></a>

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

节点参数取决于所选的 **Operation**，可以选择：

* **Compress**：用输入数据创建一个压缩文件。
* **Decompress**：解压现有的压缩文件。

每个 **Operation** 各自的参数见下文对应小节。

### Compress <a id="compress"></a>

* **Input Binary Field(s)**：填写输入数据中包含待压缩二进制文件的字段名。要压缩多个文件，使用逗号分隔的列表。
* **Output Format**：选择压缩输出的格式：**Zip**、**Gzip**、**Tar** 或 **Tar (Gzip)**。
* **File Name**：输入节点创建的压缩文件名。
* **Put Output File in Field**：输入输出数据中存放该文件的字段名。

### Decompress <a id="decompress"></a>

Decompress 操作会根据文件扩展名判断归档格式，支持以下格式：

* `.zip`
* `.gz` 和 `.gzip`
* `.tar`
* `.tar.gz` 和 `.tgz`

解压 `.tar.gz` 或 `.tgz` 归档时，节点会一步提取所有成员文件，无需单独解压 gzip 层。

* **Input Binary Field(s)**：填写输入数据中包含待解压二进制文件的字段名。要解压多个文件，使用逗号分隔的列表。
* **Output Prefix**：输入要加在输出文件名前面的前缀。节点用这个前缀加上递增的序号来命名每个提取出的文件。

:::caution

#### 不支持的格式

如果传入扩展名不支持的文件，节点会抛出错误，而不是静默生成空输出。支持的格式有 `zip`、`gzip`、`tar`、`tar.gz` 和 `tgz`。
:::

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-base.compression 的集成模板](https://n8n.io/integrations/compression)或[搜索全部模板](https://n8n.io/workflows/)
