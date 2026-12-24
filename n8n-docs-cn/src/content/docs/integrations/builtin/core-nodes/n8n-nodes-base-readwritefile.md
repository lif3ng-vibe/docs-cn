---
title: "Read/Write Files from Disk"
---


这里是 n8n（工作流自动化平台）Read/Write Files from Disk 节点的文档，包含使用指引和示例链接。

使用 Read/Write Files from Disk 节点在运行 n8n 的机器上读取和写入文件。

此节点可访问的路径取决于你的 n8n 部署方式。详情参见[文件位置](#file-locations)。

## 操作 <a id="operations"></a>

* [**Read File(s) From Disk**](#read-files-from-disk)：使用此操作从运行 n8n 的计算机上获取一个或多个文件。
* [**Write File to Disk**](#write-file-to-disk)：使用此操作在运行 n8n 的计算机上创建二进制文件。

每个操作的节点配置详情参见下文各节。

## Read File(s) From Disk <a id="read-files-from-disk"></a>

使用以下参数配置此操作：

* **File(s) Selector**：输入要读取的文件路径。
  * 要输入多个文件，请输入路径模式（path pattern）。可以使用以下字符来定义路径模式：
    * `*`：匹配任意字符零次或多次，不含路径分隔符。
    * `**`：匹配任意字符零次或多次，包含路径分隔符。
    * `?`：匹配除路径分隔符外的任意字符一次。
    * `[]`：匹配方括号内的任意字符。例如，`[abc]` 只匹配字符 `a`、`b` 或 `c`。

这些字符及其预期行为的更多信息，参见 [Picomatch 的 Basic globbing 文档](https://github.com/micromatch/picomatch#basic-globbing)。

### Read File(s) From Disk 选项 <a id="read-files-from-disk-options"></a>

还可以使用这些 **Options** 配置此操作：

* **File Extension**：输入节点输出中文件的扩展名。
* **File Name**：输入节点输出中文件的名称。
* **MIME Type**：输入节点输出中文件的 MIME 类型。文件扩展名及其 MIME 类型列表参见 [Common MIME types](https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/MIME_types/Common_types)。
* **Put Output File in Field**：输入输出数据中包含该文件的字段名称。

## Write File to Disk <a id="write-file-to-disk"></a>

使用以下参数配置此操作：

* **File Path and Name**：输入文件的目标位置、文件名和文件扩展名。
* **Input Binary Field**：输入节点输入数据中将包含二进制文件的字段名称。

### Write File to Disk 选项 <a id="write-file-to-disk-options"></a>

还可以使用这些 **Options** 配置此操作。

此操作只有一个选项：是将数据 **Append**（追加）到现有文件而不是创建新文件（开启），还是创建新文件而不是追加到现有文件（关闭）。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Read/Write Files from Disk 的集成模板](https://n8n.io/integrations/readwrite-files-from-disk)或[搜索全部模板](https://n8n.io/workflows/)

## 文件位置 <a id="file-locations"></a>

此节点可读写的路径取决于你的 n8n 部署方式。

### n8n Cloud <a id="n8n-cloud"></a>

在 n8n Cloud 上，此节点只能访问 `/home/node/` 下的路径。此目录之外的路径（例如 `/tmp/` 或 `/data/`）会报访问错误。

:::note
**Cloud 上的字段占位符**

节点 **File(s) Selector** 和 **File Path and Name** 字段中的默认占位符（例如 `/home/user/Pictures/**/*.png` 和 `/data/example.jpg`）只是示例。在 Cloud 上，请把它们替换为 `/home/node/` 下的路径。
:::

:::caution
**Cloud 文件系统是临时的**

无法保证此节点在 Cloud 上写入的文件能在多次工作流执行、worker 重启或实例重新部署之间持久保存。不要用此节点存储需要保留的文件。

n8n 将 `/home/node/.n8n/` 目录保留用于其内部状态。不要把自己的文件写到这里。

要在 Cloud 上持久化处理文件，请使用云存储节点，例如 [AWS S3](/integrations/builtin/app-nodes/n8n-nodes-base-awss3/)、[Google Drive](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/) 或 [FTP](/integrations/builtin/core-nodes/n8n-nodes-base-ftp/)。
:::

### 自托管的 n8n <a id="self-hosted-n8n"></a>

在自托管的 n8n 上，默认情况下此节点可以访问 n8n 进程能触及的任何路径。要限制访问，请将 [`N8N_RESTRICT_FILE_ACCESS_TO`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/security/) 环境变量设置为一个或多个允许的目录（以分号分隔）。

:::note
**功能可用性**

从 n8n 2.0 起，`N8N_RESTRICT_FILE_ACCESS_TO` 默认为 `~/.n8n-files`。要在其他位置进行文件操作，请显式设置该变量。详情参见 [n8n 2.0 破坏性变更](/changelog/v20-breaking-changes/#set-default-value-for-n8n_restrict_file_access_to)。
:::

如果你在 Docker 中运行 n8n，路径指向的是 n8n 容器的文件系统，而不是 Docker 主机。要让此节点使用主机目录，请把它们作为卷挂载到容器中。

n8n 建议使用绝对文件路径以避免出错。
