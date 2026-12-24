---
title: "处理文件与图片"
description: "理解并使用 n8n 中的二进制数据。"
---


理解并使用 n8n 中的二进制数据。

二进制数据（binary data）是任何文件类型的数据，例如图片文件或文档。

本页汇总了与 n8n 二进制数据相关的资源。

## 在工作流中处理二进制数据 <a id="working-with-binary-data-in-your-workflows"></a>

你可以在 n8n 工作流中处理二进制数据。n8n 提供了帮助你处理二进制数据的节点，你也可以使用代码。

### 节点 <a id="nodes"></a>

有三个专门处理二进制数据文件的关键节点：

* [Convert to File](/integrations/builtin/core-nodes/n8n-nodes-base-converttofile/)：把输入数据输出为文件。
* [Extract From File](/integrations/builtin/core-nodes/n8n-nodes-base-extractfromfile/)：从二进制格式中取出数据并转换为 JSON。
* [Read/Write Files from Disk](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/)：在运行 n8n 的机器上读写文件。

还有专门处理 XML 和 HTML 数据的节点：

* [HTML](/integrations/builtin/core-nodes/n8n-nodes-base-html/)
* [XML](/integrations/builtin/core-nodes/n8n-nodes-base-xml/)

以及执行常见任务的节点：

* [Compression](/integrations/builtin/core-nodes/n8n-nodes-base-compression/)
* [Edit Image](/integrations/builtin/core-nodes/n8n-nodes-base-editimage/)
* [FTP](/integrations/builtin/core-nodes/n8n-nodes-base-ftp/)

你可以使用 [Local File trigger](/integrations/builtin/core-nodes/n8n-nodes-base-localfiletrigger/) 基于本地文件的变更触发工作流。

要拆分或拼接二进制数据条目，请使用[数据变换节点](/build/work-with-data/expressions-versus-data-nodes/#other-data-transformation-nodes)。

### 代码 <a id="code"></a>

你可以使用 [Code 节点](/build/code-in-n8n/using-the-code-node/)在工作流中处理二进制数据。例如，[获取二进制数据缓冲区](/build/code-in-n8n/cookbook/code-node/get-the-binary-data-buffer/)：获取工作流中可用的二进制数据。

## 自托管时配置二进制数据模式 <a id="configure-binary-data-mode-when-self-hosting"></a>

你可以使用[二进制数据环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/binary-data/)配置自托管 n8n 实例处理二进制数据的方式，包括设置存储路径、选择二进制数据的存储方式等任务。

你的配置会影响 n8n 的扩展能力：[扩展 | 二进制数据文件系统模式](/deploy/host-n8n/configure-n8n/scaling/handle-binary-data/)。

读写二进制文件可能带来安全隐患。如果你想禁用二进制数据的读取和写入，请使用 `NODES_EXCLUDE` 环境变量。更多信息请参考[环境变量 | Nodes](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes/)。

## 相关资源

* [处理特殊数据类型](/build/work-with-data/handle-special-data-types/)
* [处理日期与时间](/build/work-with-data/handle-special-data-types/work-with-dates-and-times/)
* [查询 JSON 数据](/build/work-with-data/handle-special-data-types/query-json-data/)
