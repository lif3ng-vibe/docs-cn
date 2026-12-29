---
title: "SSH"
---


本文介绍 n8n（一个工作流自动化平台）中的 SSH 节点，包含使用指引和示例链接。

SSH 节点用于通过 Secure Shell 协议执行命令。

:::note
**凭据**

此节点的身份验证信息参见 [SSH 凭据文档](/integrations/builtin/credentials/ssh/)。
:::

## 操作 <a id="operations"></a>

* [**Execute** 命令](#execute-command)
* [**Download** 文件](#download-file)
* [**Upload** 文件](#upload-file)

:::note
**上传文件**

要附加待上传的文件，需要借助额外的节点（例如 [Read/Write Files from Disk](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/) 节点或 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点），把文件作为数据属性传入。
:::

### Execute Command <a id="execute-command"></a>

使用以下参数配置此操作：

* **Credential to connect with**：选择现有的 [SSH 凭据](/integrations/builtin/credentials/ssh/)，或新建一个用于连接。
* **Command**：输入要在远程设备上执行的命令。
* **Working Directory**：输入 n8n 执行命令时所在的目录。

### Download File <a id="download-file"></a>

* **Credential to connect with**：选择现有的 [SSH 凭据](/integrations/builtin/credentials/ssh/)，或新建一个用于连接。
* **Path**：输入要下载的文件路径。路径必须包含文件名，下载的文件也会使用这个文件名。要改用其他名称，请使用 **File Name** 选项。更多信息参见 [Download File 选项](#download-file-options)。
* **File Property**：输入保存待下载二进制数据的对象属性名。

#### Download File 选项 <a id="download-file-options"></a>

可以用 **File Name** 选项进一步配置此操作：把二进制数据的文件名覆盖为你指定的名称。

### Upload File <a id="upload-file"></a>

* **Credential to connect with**：选择现有的 [SSH 凭据](/integrations/builtin/credentials/ssh/)，或新建一个用于连接。
* **Input Binary Field**：输入包含待上传文件的二进制输入字段名。
* **Target Directory**：文件要上传到的目录。文件名取自二进制数据的文件名。要改用其他名称，请使用 **File Name** 选项。更多信息参见 [Upload File 选项](#upload-file-options)。

#### Upload File 选项 <a id="upload-file-options"></a>

可以用 **File Name** 选项进一步配置此操作：把二进制数据的文件名覆盖为你指定的名称。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 SSH 节点的集成模板](https://n8n.io/integrations/ssh)或[搜索全部模板](https://n8n.io/workflows/)
