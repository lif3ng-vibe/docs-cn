---
title: "FTP"
---


本文档介绍 n8n（一个工作流自动化平台）中的 FTP 节点，包含使用指引与示例链接。

FTP 节点可用于访问 FTP 或 SFTP 服务器，并把文件上传上去。

:::note
**凭据**

此节点的身份验证信息参见 [FTP 凭据文档](/integrations/builtin/credentials/ftp/)。
:::

要连接 SFTP 服务器，请使用 SFTP 凭据。更多信息参见 [FTP 凭据](/integrations/builtin/credentials/ftp/)。

## 操作 <a id="operations"></a>

* [**Delete**](#delete) 文件或文件夹
* [**Download**](#download) 文件
* [**List**](#list) 文件夹内容
* [**Rename**](#rename) 或移动文件或文件夹
* [**Upload**](#upload) 文件

:::note
**上传文件**

要附加要上传的文件，需要用额外的节点（例如 [Read/Write Files from Disk](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/) 节点或 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点）把文件作为数据属性传入。
:::

## Delete <a id="delete"></a>

此操作只有一个参数：**Path**。输入你要连接的远程路径。

### Delete 选项 <a id="delete-options"></a>

Delete 操作新增一个选项：**Folder**。开启此选项后，节点可以同时删除文件夹和文件。此配置还会显示另一个选项：

* **Recursive**：开启此选项后，如果你删除某个文件夹或目录，节点会删除目标目录内的所有文件和目录。

## Download <a id="download"></a>

用以下参数配置此操作：

* **Path**：输入你要连接的远程路径。
* **Put Output File in Field**：输入用于存放文件的输出二进制字段名称。

:::note
**SFTP 并发读取**

使用 SFTP 时，你可以启用并发读取。这能提升下载速度，但并非所有 SFTP 服务器都支持。
:::

## List <a id="list"></a>

用以下参数配置此操作：

* **Path**：输入你要连接的远程路径。
* **Recursive**：选择是否递归返回 FTP/SFTP 服务器内找到的所有目录/对象（开启），还是不递归（关闭）。

## Rename <a id="rename"></a>

用以下参数配置此操作：

* **Old Path**：在此字段中输入要重命名文件的现有路径。
* **New Path**：在此字段中输入重命名后的新路径。

### Rename 选项 <a id="rename-options"></a>

此操作新增一个选项：**Create Directories**。开启此选项后，重命名已有文件或文件夹时，节点会递归创建目标目录。

## Upload <a id="upload"></a>

用以下参数配置此操作：

* **Path**：输入你要连接的远程路径。
* **Binary File**：选择是上传二进制文件（开启），还是输入要上传的文本内容（关闭）。其余参数取决于你在此字段中的选择。
  * **Input Binary Field**：开启 **Binary File** 时显示。在此字段中输入包含待上传文件的输入二进制字段名称。
  * **File Content**：关闭 **Binary File** 时显示。在此字段中输入待上传文件的文本内容。

:::note
**上传文件**

要附加要上传的文件，需要用额外的节点（例如 [Read/Write Files from Disk](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/) 节点或 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点）把文件作为数据属性传入。
:::

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 FTP 集成模板](https://n8n.io/integrations/ftp)或[搜索全部模板](https://n8n.io/workflows/)
