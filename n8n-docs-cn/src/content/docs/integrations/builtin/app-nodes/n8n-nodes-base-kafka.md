---
title: "Kafka"
---


了解如何在 n8n 中使用 Kafka 节点。参考技术文档，把 Kafka 节点集成到你的工作流中。

用 Kafka 节点自动化 Kafka 中的工作，并把 Kafka 与其他应用集成。n8n 内置支持丰富的 Kafka 功能，包括发送消息。

本页列出 Kafka 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Kafka 凭据](/integrations/builtin/credentials/kafka/)。
:::

:::note
**Schema Registry**

要使用经过身份验证的 Confluent Schema Registry（例如 Confluent Cloud）对消息进行编码，请在节点中启用 **Use Schema Registry**，并添加 [Schema Registry 凭据](/integrations/builtin/credentials/schemaregistry/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Send message

## Kafka 节点版本 2 <a id="kafka-node-version-2"></a>

:::note
**功能可用性**

从 n8n 2.45.0 起，Kafka 节点版本 2 是默认版本：从节点面板添加的节点使用版本 2。对于选择启用的工作流，版本 2 自 n8n 2.36.0 起可用。现有工作流会保留创建时所用的版本，直到你手动切换。
:::

版本 2 运行在一个新的、持续维护的 Kafka 引擎上。节点保留了与版本 1 相同的操作、字段和凭据。有两处变化：

* **Compression** 变成了一个下拉框，选项为 **GZIP**、**LZ4**、**Snappy**、**Zstd** 和 **None**（默认值）。版本 1 只提供 GZIP 的开/关切换。版本 1 的 Kafka Trigger 无法解码 **LZ4**、**Snappy** 或 **Zstd**，因此在版本 1 触发器还在消费该 topic 时，请保持 **GZIP** 或 **None**。
* 开启 **Acks** 时，版本 2 会等待所有同步副本（in-sync replica）的确认，与该选项的描述一致。版本 1 只等待 topic leader 的确认。关闭 **Acks** 时（默认值），两个版本都不等待。

### 把工作流切换到 Kafka 节点版本 2

从节点面板添加的节点已经是版本 2。编辑器没有版本选择器，因此要迁移现有的版本 1 工作流，需要这样做：

1. 下载工作流（**Workflow menu** > **Export JSON**），并保持该文件不变：这是你的回退点。
2. 在该文件的副本中，为 Kafka 节点设置 `"typeVersion": 2`。
3. 把该副本导入一个新的空工作流（**Workflow menu** > **Import JSON**）。导入会把节点添加到画布上已有节点的旁边，所以不要导入到仍包含版本 1 节点的工作流中。
4. 如果导入清除了节点上的凭据，请重新选择 Kafka 凭据。要把生产环境切换到版本 2，先取消发布版本 1 工作流，再发布版本 2 工作流。

菜单相关详情参见[导出和导入工作流](/build/manage-workflows/export-and-import/)。

n8n 在每次构建时都会检查版本 2 的原生组件能否在官方 n8n Docker 镜像中加载（amd64 和 arm64 两种架构均会检查）。其他安装方式（例如 npm 或自定义镜像）不在检查范围内。

### 回退到 Kafka 节点版本 1

编辑器没有更改现有节点版本的控制项。如果原始的版本 1 工作流仍然存在，取消发布版本 2 工作流，然后重新发布原始工作流即可。否则，请使用以下方法之一：如果你还保留着切换步骤 1 中的导出文件，优先用第一种；对于一开始就是版本 2、没有版本 1 导出文件的工作流，用第二种。

* **恢复导出文件**：取消发布版本 2 工作流。然后把切换步骤 1 中的文件导入一个新的空工作流（**Workflow menu** > **Import JSON**），或者（如果你的套餐保留了历史记录）从[工作流历史](/build/manage-workflows/view-change-history/)恢复上一个版本。如果导入清除了凭据，请重新选择 Kafka 凭据，然后发布恢复后的工作流。
* **编辑工作流 JSON**：取消发布版本 2 工作流并导出它（**Workflow menu** > **Export JSON**）。在该文件的副本中，为 Kafka 节点设置 `"typeVersion": 1`，然后把该副本导入一个新的空工作流。如果导入清除了凭据，请重新选择 Kafka 凭据，然后发布恢复后的工作流。从节点面板添加的节点是版本 2，因此新增节点并不能让你回退。

要用版本 2 消费消息（包括如何选择 consumer group ID），参见 [Kafka Trigger version 2](/integrations/builtin/trigger-nodes/n8n-nodes-base-kafkatrigger/#kafka-trigger-version-2)。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Kafka 节点的集成模板](https://n8n.io/integrations/kafka)或[搜索全部模板](https://n8n.io/workflows/)
