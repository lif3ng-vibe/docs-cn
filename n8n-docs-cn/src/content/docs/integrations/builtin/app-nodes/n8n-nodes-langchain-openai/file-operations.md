---
title: "File operations"
---


自动化工作流平台 n8n 中 OpenAI 节点 File 操作的文档。包含操作与配置的详细信息，以及示例和凭据信息的链接。

使用这个操作可以在 OpenAI 中创建、删除、列出、更新文件或向文件发送消息。关于 OpenAI 节点本身的更多信息，参见 [OpenAI](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/)。

## Delete a File <a id="delete-a-file"></a>

使用这个操作可以从服务器删除文件。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **File**。
* **Operation**：选择 **Delete a File**。
* **File**：输入用于此操作的文件 ID，或从下拉列表中选择文件名。

更多信息参见 [Delete file | OpenAI](https://platform.openai.com/docs/api-reference/files/delete) 文档。

## List Files <a id="list-files"></a>

使用这个操作可以列出属于用户组织的文件。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **File**。
* **Operation**：选择 **List Files**。

### 选项 <a id="options"></a>

* **Purpose**：用于只返回具有给定用途的文件。用 **Assistants** 只返回与 Assistants 和 Message 操作相关的文件。用 **Fine-Tune** 返回与[微调](https://platform.openai.com/docs/api-reference/fine-tuning)相关的文件。

更多信息参见 [List files | OpenAI](https://platform.openai.com/docs/api-reference/files/list) 文档。

## Upload a File <a id="upload-a-file"></a>

使用这个操作可以上传文件。可用于多种操作。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **File**。
* **Operation**：选择 **Upload a File**。
* **Input Data Field Name**：默认为 `data`。输入包含文件的二进制属性的名称。单个文件最大可为 512 MB，Assistants 用途下最大为 200 万 token。

### 选项 <a id="options"></a>

* **Purpose**：输入上传文件的预期用途。与 Assistants 和 Message 操作相关的文件用 **Assistants**。[微调](https://platform.openai.com/docs/api-reference/fine-tuning)用 **Fine-Tune**。

更多信息参见 [Upload file | OpenAI](https://platform.openai.com/docs/api-reference/files/create) 文档。

## 常见问题 <a id="common-issues"></a>

常见错误或问题及建议的解决步骤，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/common-issues/)。
