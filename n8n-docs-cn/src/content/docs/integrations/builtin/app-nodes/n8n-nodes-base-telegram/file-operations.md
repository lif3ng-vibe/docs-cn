---
title: "文件操作"
---


n8n（自动化工作流平台）中 Telegram 节点文件操作（File operations）的文档。包含配置所有文件操作的详细说明。

此操作用于从 Telegram 获取文件。Telegram 节点本身的更多信息参见 [Telegram](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/)。

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## Get File <a id="get-file"></a>

此操作使用 Bot API 的 [getFile](https://core.telegram.org/bots/api#getfile) 方法从 Telegram 获取文件。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Telegram 凭据](/integrations/builtin/credentials/telegram/)。
* **Resource**：选择 **File**。
* **Operation**：选择 **Get**。
* **File ID**：输入你要获取的文件的 ID。
* **Download**：选择是否让节点下载该文件（开启为下载，关闭为不下载）。

更多信息参见 Telegram Bot API 的 [getFile](https://core.telegram.org/bots/api#getfile) 文档。
