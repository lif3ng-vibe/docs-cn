---
title: "Binaryfile"
---


## `binaryFile`.**`directory`** <a id="binaryfiledirectory"></a>

**说明**：文件所在目录的路径。可用于区分不同目录下的同名文件。如果 n8n 配置为把文件存入自身数据库，则不会设置该属性。

**语法**：`binaryFile`.**`directory`**

**返回**：String

**来源**：n8n 自定义功能

## `binaryFile`.**`fileExtension`** <a id="binaryfilefileextension"></a>

**说明**：文件名后附带的后缀（例如 `txt`）

**语法**：`binaryFile`.**`fileExtension`**

**返回**：String

**来源**：n8n 自定义功能

## `binaryFile`.**`fileName`** <a id="binaryfilefilename"></a>

**说明**：文件名，含扩展名

**语法**：`binaryFile`.**`fileName`**

**返回**：String

**来源**：n8n 自定义功能

## `binaryFile`.**`fileSize`** <a id="binaryfilefilesize"></a>

**说明**：表示文件大小的字符串

**语法**：`binaryFile`.**`fileSize`**

**返回**：String

**来源**：n8n 自定义功能

## `binaryFile`.**`fileType`** <a id="binaryfilefiletype"></a>

**说明**：表示文件类型的字符串，例如 `image`。对应 MIME 类型的第一部分。

**语法**：`binaryFile`.**`fileType`**

**返回**：String

**来源**：n8n 自定义功能

## `binaryFile`.**`id`** <a id="binaryfileid"></a>

**说明**：文件的唯一 ID。当文件存储在磁盘或 S3 等存储服务中时，用它来标识文件。

**语法**：`binaryFile`.**`id`**

**返回**：String

**来源**：n8n 自定义功能

## `binaryFile`.**`mimeType`** <a id="binaryfilemimetype"></a>

**说明**：表示文件内容格式的字符串，例如 `image/jpeg`

**语法**：`binaryFile`.**`mimeType`**

**返回**：String

**来源**：n8n 自定义功能

## 相关资源

* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
