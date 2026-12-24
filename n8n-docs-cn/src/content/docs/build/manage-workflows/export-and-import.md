---
title: "导出与导入"
description: "在 n8n 中导出和导入工作流的几种方式。"
---


在 n8n 中导出和导入工作流的几种方式。

n8n 以 JSON 格式保存工作流。你可以把工作流导出为 JSON 文件，也可以把 JSON 文件导入你的 n8n 库。导出和导入工作流有多种方式。

:::caution
**共享凭据须知**

导出的工作流 JSON 文件包含[凭据](/key-concept-glossary/#credential-n8n)的名称和 ID。ID 本身并不敏感，但名称是否敏感取决于你的命名习惯。从 cURL 导入的 HTTP Request 节点可能包含身份验证请求头。共享 JSON 文件前，请先删除或匿名化这些信息，以保护你的凭据。
:::

## 复制粘贴 <a id="copy-paste"></a>

你可以复制并粘贴整个工作流或其中一部分：选中要复制的节点复制到剪贴板（`Ctrl + c` 或 `cmd +c`），再粘贴（`Ctrl + v` 或 `cmd + v`）到编辑器 UI 中。

要选中全部节点或一组节点，请按住鼠标拖动：![选择一组节点](/img/2Rlcy5naWY-selectingnodes.gif)

## 通过编辑器 UI 菜单 <a id="from-the-editor-ui-menu"></a>

在画布头部选择 Workflow menu <img src="/img/50YWwucG5n-three-dots-horizontal.png" alt="工作流菜单图标" data-size="line">，可以看到以下选项：

* **Export JSON**：把当前工作流下载为 JSON 文件保存到你的电脑。
* **Import JSON**：从你的电脑导入 JSON 格式的工作流文件。

:::note
**Import from URL** 选项已在 n8n 3.0 中移除。要导入托管在线的工作流，请先下载 JSON 文件再用 **Import JSON** 导入，或直接复制 JSON 内容粘贴到画布上。
:::

## 通过命令行 <a id="from-the-command-line"></a>

### 使用 n8n CLI

`n8n-cli package` 命令可以把工作流打包成一个可移植的 `.n8np` 文件，然后导入另一个实例。参见 [n8n 包](/build/manage-workflows/n8n-packages/)以及 [Export a package](/build/manage-workflows/n8n-packages/export-a-package/) 中的可用选项。n8n 包目前处于 Preview 阶段，未来版本可能变动。

:::note
对于从命令行在实例之间迁移工作流，n8n CLI 是 n8n 推荐的方式。它可以在任何有网络连接的机器上运行，携带工作流所需的文件夹、项目和引用，并在写入之前校验导入内容。
:::

### 使用 Server CLI

* 导出：导出工作流或凭据请参见[导出命令](/deploy/host-n8n/configure-n8n/use-the-command-line/#export-entities)。
* 导入：导入工作流或凭据请参见[导入命令](/deploy/host-n8n/configure-n8n/use-the-command-line/#import-entities)。

:::note
对于新工作，n8n 建议[使用 n8n CLI](#使用-n8n-cli) 而不是 Server CLI 的导出与导入命令。我们计划弃用 Server CLI 的导出与导入命令，但目前尚未排定时间。
:::

## 通过 n8n API

n8n API 可以导出和导入 [n8n 包](/build/manage-workflows/n8n-packages/)，其中包含工作流以及所需的文件夹、项目和引用。n8n 包目前处于 Preview 阶段，未来版本可能变动。

如果只想把单个工作流以 JSON 形式迁移，请使用 [n8n API](/connect/n8n-api/) 中的工作流端点。

## 相关资源

* [管理工作流](/build/manage-workflows/)
* [配置工作流设置](/build/manage-workflows/configure-workflow-settings/)
* [为工作流打标签](/build/manage-workflows/tag-workflows/)
* [收藏条目](/build/manage-workflows/favorite-items/)
* [查看变更历史](/build/manage-workflows/view-change-history/)
* [评审工作流](/build/manage-workflows/workflow-reviews/)
* [n8n 包](/build/manage-workflows/n8n-packages/)
* [与他人共享](/build/manage-workflows/share-with-others/)

