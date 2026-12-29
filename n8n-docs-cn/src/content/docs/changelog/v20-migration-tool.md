---
title: "v2.0 迁移工具"
description: "帮助你迁移到 n8n 2.0 的工具"
---


帮助你迁移到 n8n 2.0 的工具

迁移工具（migration tool）会识别出需要在升级前处理的工作流和配置，帮助你为将 n8n 实例升级到 n8n 2.0 做好准备。

![迁移兼容性报告，显示兼容工作流的数量以及 Workflow issues / Instance issues 标签页](/img/G9vbC5wbmc-migration-tool.png)

你可以在[本页](/changelog/v20-breaking-changes/)查看 n8n 2.0 的所有破坏性变更。

## 访问工具 <a id="accessing-the-tool"></a>

导航到 **Settings > Migration Report**（设置 > 迁移报告）即可查看你的兼容状态。

:::note
**用户角色权限**

迁移工具仅对全局管理员开放。
:::

## 了解你的迁移状态 <a id="understanding-your-migration-status"></a>

页面顶部会显示：

"Y 个工作流中有 X 个与 n8n 2.0 兼容"

它告诉你有多少工作流在升级后无需修改即可继续正常运行。你的目标是解决阻碍其余工作流兼容的问题，以及全局的实例问题。

## 查看问题 <a id="viewing-issues"></a>

该工具将潜在问题分为两类：

### Workflow Issues 标签页 <a id="workflow-issues-tab"></a>

显示影响你实例中特定工作流的破坏性变更。每个问题会显示：

* **问题标题**：对问题的清晰命名
* **严重度徽章**（Critical/Medium/Low）：修复的紧迫程度
  * **Critical**：升级前必须修复，否则工作流会失败
  * **Medium**：可能导致意外行为，或需要尽快处理
  * **Low**：不会破坏功能的次要变更或弃用
* **描述**：说明变更内容及其重要性
* **文档链接**：点击查看详细的迁移说明
* **受影响工作流数量**：你的工作流中有多少存在此问题

#### 工作流问题详情页 <a id="workflow-issue-detail-page"></a>

点击 **X workflows affected**（受影响的 X 个工作流）查看所有受影响的工作流。每个工作流会显示：

* **名称**：工作流名称。点击名称可打开工作流编辑器。
* **状态**：工作流是否已发布
* **受影响节点**：受此问题影响的全部工作流节点列表。点击其中任意节点，可在打开工作流编辑器的同时定位到该节点的视图。
* **执行次数**：该工作流的执行总次数
* **最近执行**：工作流最近一次执行的日期
* **最近更新**：工作流最近一次更新的日期

### Instance Issues 标签页 <a id="instance-issues-tab"></a>

显示影响整个 n8n 实例（而非特定工作流）的配置变更。每个问题会显示：

* 与工作流问题相同的信息（标题、严重度、描述、文档）
* **无工作流数量**：这些是应用于整个实例的全局设置

n8n 2.0 迁移工具会扫描你的 n8n 实例，识别升级到 n8n 2.0 需要处理的潜在兼容性问题和配置变更。本参考文档详细说明工具执行的每项检查，解释检测到的问题会产生什么影响，并为让实例做好迁移准备提供建议。

## 了解空状态 <a id="understanding-empty-states"></a>

### 未发现工作流问题 <a id="no-workflow-issues-found"></a>

你的所有工作流都与 n8n 2.0 兼容。请检查 **Instance Issues** 标签页，确认服务器配置也已就绪。

### 未发现实例问题 <a id="no-instance-issues-found"></a>

你的实例配置与 n8n 2.0 兼容。请检查 **Workflow Issues** 标签页，确认所有工作流也已就绪。

### 两个标签页均为空 <a id="both-tabs-empty"></a>

你的 n8n 实例已完全准备好升级到 n8n 2.0。

## 推荐流程 <a id="recommended-workflow"></a>

### 初步评估 <a id="initial-assessment"></a>

* 查看兼容性摘要
* 浏览两个标签页中的所有问题，了解整体范围

### 按严重度排序 <a id="sort-by-severity"></a>

* 先处理 Critical 级问题（它们会破坏工作流）
* 再处理 Medium 级问题（可能引发故障）
* 最后处理 Low 级问题（弃用警告）

### 修复工作流问题 <a id="fix-workflow-issues"></a>

* 点进每个问题，查看受影响的工作流
* 阅读文档中的修复说明
* 按需更新每个工作流
* 在开发环境中测试工作流

### 处理实例问题 <a id="address-instance-issues"></a>

* 更新环境变量或服务器配置
* 按文档逐项处理实例级变更

### 验证你的工作 <a id="verify-your-work"></a>

* 点击 **Refresh** 重新扫描。如果没有看到 **Refresh** 按钮，直接重新加载页面即可重新扫描。
* 确认没有遗留未解决的问题
* 确认兼容数量与工作流总数一致

### 开始升级 <a id="proceed-with-upgrade"></a>

处理完所有问题后，你就可以升级到 n8n 2.0 了
