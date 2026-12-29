---
title: "保存与发布工作流"
description: "保存、发布、取消发布并为工作流版本命名。"
---


保存、发布、取消发布并为工作流版本命名。

编辑时 n8n 会自动保存你的工作流。当你准备把工作流投入生产时，就发布它。这种方式可以防止意外的生产变更，同时支持安全的迭代和评审。

## 保存如何运作 <a id="how-saving-works"></a>

改动会随你的编辑自动保存，通常在 1 到 5 秒内完成。无需手动点保存按钮。所有编辑都保持草稿状态，直到你发布。

## 发布如何运作 <a id="how-publishing-works"></a>

发布让工作流上线并锁定到特定版本。生产执行会使用这个已发布版本，而不是你最新的编辑。发布时，你的工作流会启用以下内容：

* Webhook 和表单触发器将使用它们的生产 URL
* 定时任务将按你定义的时间运行
* 来自已连接应用的事件会触发这个工作流

发布是异步的。发布时，n8n 会计算出上次已发布版本与新版本之间哪些触发器发生了变化，然后只在后台应用这些变化。没有变化的触发器继续不间断运行。新版本会作为这一过程的一部分上线。在 n8n 确认结果之前，**Publish** 按钮会显示 **Publishing**。n8n 把这个状态存在服务器上，所以即使你在发布过程中刷新页面，按钮仍会显示 **Publishing**，并在结果到达时更新。

**初始状态** 当你打开一个没有可发布改动的工作流时，Publish 按钮处于禁用状态。

![Publish 按钮因没有未发布改动而禁用置灰](/img/RpYWwucG5n-publish-initial.png)

**可以发布** 当工作流尚未发布但已有改动时，按钮变为可用。

![有未发布改动的工作流的可用 Publish 按钮](/img/YWR5LnBuZw-publish-ready.png)

**已发布，最新** 工作流当前已发布，且自上次发布以来没有新改动。

![Publish 按钮显示工作流已发布且为最新、没有待发布的改动](/img/NoZWQucG5n-published.png)

**已发布，有改动** 工作流已发布，但你在上次发布之后做了尚未上线的改动。

![Publish 按钮显示工作流已发布但有尚未上线的改动](/img/mdlcy5wbmc-published-changes.png)

**已发布，改动无效** 工作流已发布，但当前状态无法再次发布（没有需要发布的触发器）。

![Publish 按钮显示无法再次发布，因为没有触发器需要发布](/img/WxpZC5wbmc-published-invalid.png)

**已发布，出错** 工作流已发布，但你最近的改动有错误，必须先修复才能再次发布。

![Publish 按钮显示错误状态，因为最近的改动有待修复的错误](/img/Jyb3IucG5n-published-error.png)

**发布中** 发布之后，n8n 会在后台注册你的触发器。在 n8n 确认结果之前，按钮一直显示这个状态。

**已发布，部分成功** n8n 已发布新版本，但至少有一个触发器未能激活，例如因为已连接的应用不可用。工作流继续运行已激活的触发器，n8n 不会取消发布。把鼠标悬停在按钮上可以看到哪些触发器失败了，然后再次发布即可重试。

**发布失败** 工作流的触发器一个都没有激活，所以工作流没有运行。已发布版本保持不变，你可以再次发布重试。

## 协作如何运作 <a id="how-collaboration-works"></a>

同一时间只能有一个人编辑工作流。如果其他人正在编辑：

* 你会以只读模式看到工作流
* 对方停止编辑或转为不活跃时，编辑锁会释放
* 然后你可以在最新改动的基础上接管编辑

## 查看发布状态 <a id="checking-publishing-status"></a>

在 **Workflows** 页面上，工作流已发布时卡片上会显示一个标识。

![Workflows 列表工作流卡片上的已发布标识](/img/xpc3QucG5n-published-indicator-wf-list.png)

## 发布工作流 <a id="publishing-a-workflow"></a>

只要存在未发布的改动，画布头部的 **Publish** 按钮就可用。

每次你对工作流做出改动，n8n 都会把这些改动自动保存为工作流的一个新版本。这些已保存的版本只有在你改动之后发布工作流时才会进入生产。

1. 点击 **Publish** 按钮（或用快捷键 `Shift` + `p`）打开发布弹窗
2. 版本名称默认是一个 UUID。你可以自定义名称，并为版本添加描述。
3. 点击 **Publish** 让你的改动进入生产。生产执行始终指向当前已发布的版本。

   如果你只更新了工作流设置，n8n 会重新发布该版本，无需你执行任何操作。

![发布弹窗，包含可编辑的版本名称（默认为 UUID）和描述字段](/img/ZGFsLnBuZw-publish-modal.png)

:::note
**工作流评审**

如果你的实例启用了工作流评审，你可以提交一个版本供评审，而不是立即发布。评审进行期间，n8n 会阻止发布该工作流。套餐可用性和评审的工作方式参见[工作流评审](/build/manage-workflows/workflow-reviews/)。
:::

## 命名版本 <a id="naming-versions"></a>

:::note
**功能可用性**

已命名版本在以下环境可用：

* **n8n Cloud**：Pro、Enterprise
* **自托管**：Business、Enterprise
  :::

命名版本让你可以为任何工作流版本起一个有意义的名称并添加描述。这有助于你识别工作流演进中的重要节点。已命名版本还能免于自动的[版本历史清理](/build/manage-workflows/view-change-history/)，因此会永久保留。

从画布头部命名版本：

1. 选择 **Publish** 按钮旁的下拉箭头（或用快捷键 `Cmd/Ctrl` + `s`）。
2. 选择 **Name version**。
3. 输入名称和可选的描述。
4. 选择 **Save**。

![Publish 按钮的下拉菜单，包含 Name version 选项](/img/b3duLnBuZw-publish-dropdown.png)

从版本历史页面命名版本：

1. 选择头部的历史图标打开版本历史。
2. 在你想命名的版本上，选择 **Options** <img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="Options 图标" data-size="line">。
3. 选择 **Name version**。
4. 输入名称和可选的描述。
5. 选择 **Save**。

## 管理版本历史 <a id="managing-version-history"></a>

点击头部的历史图标即可查看和管理版本历史。在版本历史视图中，你可以执行这些操作：

* 取消发布工作流，把它移出生产
* 恢复某个过往版本。恢复让你可以在不影响生产执行的情况下处理某个版本。
* 发布工作流的另一个版本
* 命名版本以防被清理

## 如何取消发布工作流 <a id="how-to-unpublish-a-workflow"></a>

取消发布工作流的入口：

* 画布头部 **Publish** 按钮旁的下拉箭头（或用快捷键 `Cmd/Ctrl` + `u`）。
* 工作流列表
* 版本历史页面（对已发布版本执行取消发布操作）

## 相关资源

* [理解工作流](/build/understand-workflows/)
* [创建并运行工作流](/build/understand-workflows/create-and-run-workflows/)
* [创建与编辑凭据](/build/understand-workflows/create-and-edit-credentials/)
* [使用网关额度](/build/understand-workflows/use-gateway-credits/)
* [工作流组件](/build/understand-workflows/workflow-components/)
* [理解执行](/build/understand-workflows/understand-executions/)

