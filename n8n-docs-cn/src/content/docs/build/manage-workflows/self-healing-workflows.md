---
title: "自愈工作流"
description: "让 n8n Assistant 排查失败的生产工作流，准备好修复方案供你审阅。"
---


让 n8n Assistant 排查失败的生产工作流，准备好修复方案供你审阅。

自愈（self-healing）让 [n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/) 排查失败的生产工作流。它会准备好修复方案，放进你的 **Inbox** 供你审阅。

Assistant 会读取失败的执行、排查原因并提出修改。发布什么由你决定。

:::note
**功能可用性**

自愈依赖 n8n Assistant。它在以下环境可用：

* **n8n Cloud**：Starter 和 Pro。
* **自托管**：Community、Registered Community 和 Business。

企业版套餐不可用。

自愈工作流自 n8n 2.49.5 起在 n8n Cloud 上逐步推出。
:::

:::note
**Preview 状态**

自愈工作流处于 [Preview](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed) 阶段，可能变动。不要依赖自愈来做生产环境恢复。
:::

在 n8n Cloud 上，每次排查会消耗 [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/)；在自托管实例上则消耗你的 AI 提供商的 token。即使 Assistant 最终拿不出修复方案，用量照算。

## 开始之前

* [发布你的工作流](/build/understand-workflows/save-and-publish-workflows/)。如果你有已保存但未发布的改动，自愈会跳过这些失败。
* 在[工作流设置](/build/manage-workflows/configure-workflow-settings/)中，确认 **Save failed production executions** 是 **Save** 或 **Default - Save**。
* 对于团队项目，你需要管理项目设置的权限。评审者需要对他们所评审工作流的编辑权限。发布还需要发布权限。

在自托管实例上，先[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)，然后设置 `N8N_INSTANCE_AI_WORKFLOW_SUGGESTIONS_ENABLED=true` 并重启 n8n。

在自托管实例上，`EXECUTIONS_DATA_SAVE_ON_ERROR` 默认为 `all`，会保存失败的生产执行。工作流的 **Save failed production executions** 设置可以覆盖这个默认值。

## 启用自愈

1. 打开你的项目。对于个人项目，选择 **Self-healing**。对于团队项目，打开 **Settings** > **Self-healing**。
2. 选择 **Add configuration**。
3. 在 **Workflows** 下，选择 **All** 或 **Select manually**。如果选 **Select manually**，至少添加一个工作流。
4. 如果修复可能同时改动同项目中被子调用的工作流，请保持 **Include sub-workflows** 开启。
5. 对于团队项目，选择 **Reviewers**。个人项目里由你自己审阅结果。
6. 选择 **Create configuration**。

配置创建后即处于激活状态。Assistant 会以启用者的权限排查新的生产失败。手动测试和重试不会触发排查。

## 审阅结果

从左侧菜单打开 **Inbox**。一个结果可能包含对同一项目内多个工作流的修改。

* 对于 **Fix ready**，阅读 **Report** 并检查 **Changes**。打开 **Review** 选择你的下一步操作。
* 对于 **Needs attention**，阅读报告了解哪里需要你出手。用 **Continue in…** 继续交给 Assistant 或编辑器处理。
* 对于 **Could not fix**，可在 **Closed** 下找到报告。它会解释 Assistant 为什么拿不出修复方案。

对于 **Fix ready**，选择 **Apply and publish** 可保存并发布所提议的修改。选择 **Discard and close** 则拒绝它们。

**Continue with Assistant** 和 **Continue with Editor** 会把所提议的修改保存为未发布改动并关闭本次审阅。先测试和编辑工作流，再自行发布。

发布前请逐个检查受影响的工作流。对共享子工作流的修改会影响调用它的其他工作流。验证过程可能使用模拟，所以 **Fix ready** 并不保证下一次生产执行一定成功。在自愈排查期间，Assistant 无法创建凭据或编辑数据表。

## 暂停自愈

关闭配置的 **Active** 开关，即可停止新的排查并取消进行中的排查。已有结果仍然可用。删除配置会同时删除它的排查历史和结果。

## 排查没有启动时

检查配置是否处于激活状态、工作流是否已完整发布，以及 n8n 是否在保存失败的执行。已有进行中的排查或未关闭的审阅，会阻止对该工作流的另一次排查。

在 **Could not fix** 之后，自愈会等待 24 小时才会再次排查同一已发布版本的失败。发布另一个版本会结束这段等待。另一次排查启动前必须先发生一次新的生产失败。

## 相关资源

* [管理工作流](/build/manage-workflows/)
* [配置工作流设置](/build/manage-workflows/configure-workflow-settings/)
* [为工作流打标签](/build/manage-workflows/tag-workflows/)
* [收藏条目](/build/manage-workflows/favorite-items/)
* [查看变更历史](/build/manage-workflows/view-change-history/)
* [评审工作流](/build/manage-workflows/workflow-reviews/)
* [导出与导入](/build/manage-workflows/export-and-import/)
* [n8n 包](/build/manage-workflows/n8n-packages/)
* [与他人共享](/build/manage-workflows/share-with-others/)
* [处理工作流错误](/build/flow-logic/handle-errors-gracefully/)

