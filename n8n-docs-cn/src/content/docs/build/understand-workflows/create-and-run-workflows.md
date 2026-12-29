---
title: "创建并运行工作流"
description: "创建、运行和发布工作流。"
---


创建、运行和发布工作流。

工作流（workflow）[^1]是一组相互连接的节点，用来自动化一个流程。你在[工作流画布](#user-content-fn-2)[^2]上构建工作流。

## 创建工作流 <a id="create-a-workflow"></a>

1. 选择侧边菜单左上角的 <img src="/img/dG9uLnBuZw-universal-resource-button.png" alt="通用创建资源图标" data-size="line"> **按钮**。然后选择工作流。
2. 如果你的 n8n 实例支持项目，你还需要选择在**个人空间**还是你有权访问的某个**项目**中创建工作流。如果你用的是社区版，工作流始终会创建在你的个人空间里。
3. 从添加触发器节点开始：选择 **Add first step...**

另一种方式：

1. 在 **Overview** 页面或某个**项目**中，选择右上角的 <img src="/img/dG9uLnBuZw-universal-resource-button.png" alt="通用创建资源图标" data-size="line"> **create** 按钮。然后选择工作流。
2. 如果你是在 **Overview** 页面操作，工作流会创建在你的个人空间里。如果你是在某个项目内操作，工作流会创建在那个项目里。
3. 从添加触发器节点开始：选择 **Add first step...**

如果你是第一次构建工作流，可以用[快速入门指南](/build-your-first-workflow/)快速体验 n8n 的功能。

## 手动运行工作流 <a id="run-workflows-manually"></a>

在构建和测试时，或者当你的工作流没有触发器节点时，可能需要手动运行工作流。

手动运行的方法是选择 **Execute Workflow**。

## 自动运行工作流 <a id="run-workflows-automatically"></a>

所有新工作流默认都是未发布状态。参见[发布与保存工作流](/build/understand-workflows/save-and-publish-workflows/)。

以触发器节点或 Webhook 节点开头的工作流需要发布后才能自动运行。工作流未发布时，你必须手动运行它。

发布工作流的方法：打开工作流并点击 **Publish**。取消发布的选项在工作流设置菜单里。

已发布的工作流会在其触发条件满足时运行。

## 相关资源

* [理解工作流](/build/understand-workflows/)
* [保存与发布工作流](/build/understand-workflows/save-and-publish-workflows/)
* [创建与编辑凭据](/build/understand-workflows/create-and-edit-credentials/)
* [使用网关额度](/build/understand-workflows/use-gateway-credits/)
* [工作流组件](/build/understand-workflows/workflow-components/)
* [理解执行](/build/understand-workflows/understand-executions/)

[^1]: n8n 工作流是一组用来自动化流程的节点。当触发条件出现时工作流开始执行，并按顺序运行以完成复杂任务。

[^2]: 画布是 n8n 编辑器 UI 中构建工作流的主界面。你在画布上添加并连接节点来组成工作流。

