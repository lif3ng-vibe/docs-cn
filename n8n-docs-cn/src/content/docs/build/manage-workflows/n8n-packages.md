---
title: "n8n 包"
description: "把工作流、智能体以及它们所需的结构打包成一个可移植的 .n8np 文件，在 n8n 实例之间迁移。"
---


把工作流、智能体以及它们所需的结构打包成一个可移植的 .n8np 文件，在 n8n 实例之间迁移。

:::note
**功能可用性**

n8n 包自 n8n 2.27.0 起可用，此后 n8n 在大多数版本中都新增了相关选项。如果本文的某个选项你用不了，请先检查你的版本。
:::

:::note
**Preview 状态**

n8n 包目前处于 Preview 阶段。包格式和 API 在未来版本中可能变动，因此在不准备更新方案的情况下，不要把它用于关键自动化。
:::

n8n 包是一个单独的文件，装载着你 n8n 实例的一个切片：若干工作流或智能体，以及它们运行所需的结构和引用。从一个实例导出包，移动文件，再导入另一个实例。可以把它理解为面向你 n8n 实例一部分的 `npm` 包。

包是一个带 `.n8np` 扩展名的 gzip 压缩 tar 归档。包内每个实体都是一个小 JSON 文件，并由一个 `manifest.json` 列出包里有什么、目标实例必须提供什么。完整布局参见[包格式](/build/manage-workflows/n8n-packages/package-format/)。

包是一项 API 功能。你通过 [n8n API](/connect/n8n-api/) 或 [n8n CLI](/connect/n8n-cli/)（封装了同一批端点）来导出和导入包。无法在 n8n 编辑器里导出或导入包。

## 三种包形态

你导出的内容决定了包的形态，包的形态又决定了内容在导入时的落点：

* **工作流包**：一个或多个工作流。导入时，它们进入你选择的项目和文件夹。
* **文件夹包**：一个或多个文件夹，始终包含其内部嵌套的所有内容。导入时，文件夹树进入你选择的项目。
* **项目包**：一个或多个完整项目。包自带项目，因此内容由包自己决定落点，并忽略你传入的任何目标项目。

你可以在一次导出中组合工作流、智能体和文件夹，项目包也会包含其项目中的智能体。但工作流、智能体或文件夹不能与项目组合在一起。

## 包里会迁移什么

| 会迁移                                                                   | 不会迁移                                                |
| ------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 工作流：节点、连线、设置、发布状态、归档状态  | 凭据密钥以及大多数直接输入的值                              |
| 文件夹及其嵌套结构                                            | 数据表的数据行                                  |
| 项目：名称、描述、图标                             | 执行和执行历史                              |
| 凭据引用：ID、名称、类型以及由表达式设置的字段    | 用户、项目成员、角色和共享                    |
| 数据表模式：列 ID、名称和类型                          | 固定数据和工作流静态数据                          |
| 变量：名称和类型，以及值（除非你排除它）            | 工作流版本历史                                  |
| 标签                                                      | 工作流是否被标记为收藏                    |
| 智能体：定义、自定义工具、定时、技能和渠道设置 | 智能体渠道连接、会话和知识库文件 |

**凭据密钥永不随包迁移**。包内的凭据文件只保存凭据的 ID、名称和类型。默认情况下，它还会保存由 n8n 表达式设置的字段（例如 `={{ $secrets.apiKey }}`）以及这些字段所依赖的设置。它绝不会保存密钥或任何其他直接输入的值，例如主机地址或区域。参见 [Credential values](/build/manage-workflows/n8n-packages/export-a-package/#凭据值-)。导入时，n8n 会把每个引用匹配到目标实例上已有的凭据，或创建一个凭据留给你填写。

**数据表的数据行永不随包迁移**。只有模式会迁移。导入的数据表一开始是空的。

## 何时使用包

当你需要在实例之间以可重复、可自动化的方式迁移工作时，请使用包：

* **在环境之间晋升**。把工作流从开发环境推送到预发布环境再到生产环境，作为流水线的一部分。重复导入会就地更新而不是产生重复项，因此同一条命令第一次和之后每次都能正常工作。
* **迁移到新实例**。把一个项目、它的文件夹和它的工作流装进一个文件带走。
* **共享工作而不共享密钥**。把工作流交给另一个团队时，可以确信文件里没有任何凭据密钥。
* **备份结构**。保留一份重建所需的工作流和结构副本，不过包并不是完整备份：执行数据不会随包迁移。

## 快速开始

先把 CLI 指向源实例，然后导出一个工作流：

```bash
n8n-cli config set-url https://source.example.com
n8n-cli config set-api-key <your-api-key>

n8n-cli package export --workflow-id=<workflow-id> --output=triage.n8np
```

再指向目标实例并导入文件：

```bash
n8n-cli config set-url https://target.example.com
n8n-cli config set-api-key <your-api-key>

n8n-cli package import --file=triage.n8np --project-id=<target-project-id>
```

n8n 会在写入任何内容之前先检查整个包。如果有任何会阻碍导入的问题，比如工作流使用了目标实例不存在的节点类型，命令会以非零状态退出，并一次性列出发现的全部问题。

## 本节内容

* [包格式](/build/manage-workflows/n8n-packages/package-format/)：`.n8np` 文件内部有什么、三种包形态以及 manifest。
* [导出包](/build/manage-workflows/n8n-packages/export-a-package/)：把工作流、文件夹或整个项目导出成包。
* [导入包](/build/manage-workflows/n8n-packages/import-a-package/)：导入包并控制其内容的落点。
* [导入的工作方式](/build/manage-workflows/n8n-packages/how-import-works/)：n8n 在写入之前如何检查包并解析其依赖。
* [限制与权限](/build/manage-workflows/n8n-packages/limits-and-permissions/)：大小限制、许可证功能和 API key 作用域。

关于迁移工作流的其他方式，包括复制粘贴以及编辑器的下载与导入选项，参见[导出与导入](/build/manage-workflows/export-and-import/)。

## 相关资源

* [管理工作流](/build/manage-workflows/)
* [配置工作流设置](/build/manage-workflows/configure-workflow-settings/)
* [为工作流打标签](/build/manage-workflows/tag-workflows/)
* [收藏条目](/build/manage-workflows/favorite-items/)
* [查看变更历史](/build/manage-workflows/view-change-history/)
* [评审工作流](/build/manage-workflows/workflow-reviews/)
* [导出与导入](/build/manage-workflows/export-and-import/)
* [与他人共享](/build/manage-workflows/share-with-others/)

