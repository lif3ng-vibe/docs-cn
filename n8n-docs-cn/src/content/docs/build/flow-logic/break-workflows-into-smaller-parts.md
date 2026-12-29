---
title: "把工作流拆分成更小的部分"
description: "从其他工作流调用工作流，并把大工作流拆分成更小的组件。"
---


从其他工作流调用工作流，并把大工作流拆分成更小的组件。

你可以在多个 n8n 工作流之间复用逻辑：把一个工作流当作子工作流（sub-workflow），用 **Execute Workflow** 和 **Execute Sub-workflow Trigger** 节点从另一个工作流中调用它。

你可以从一个工作流调用另一个工作流。这能帮你构建模块化、类似微服务的工作流，作为工作流[流程逻辑](/build/flow-logic/)的一部分。如果你的工作流大到出现[内存问题](/deploy/host-n8n/configure-n8n/scaling/fix-memory-issues/)，这样拆分也会有帮助。创建子工作流需要用到 [Execute Workflow](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/) 和 [Execute Sub-workflow Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflowtrigger/) 节点。

子工作流的执行不会计入你的套餐的每月执行次数或已激活工作流数量上限。

## 设置并使用子工作流 <a id="set-up-and-use-a-sub-workflow"></a>

本节将带你完成父工作流和子工作流两边的设置。

#### 创建子工作流 <a id="create-the-sub-workflow"></a>

1. 创建一个新工作流。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>从现有工作流创建子工作流</strong></p><p>你也可以选择直接从现有父工作流创建子工作流，方法是使用 <a href="/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/">Execute Sub-workflow</a> 节点。在该节点中选择 <strong>Database</strong> 和 <strong>From list</strong> 选项，然后在列表中选择 <strong>Create a sub-workflow</strong>。</p><p>你还可以通过上下文菜单中的<a href="/build/flow-logic/convert-to-sub-workflows/">子工作流转换</a>直接抽取选中的节点。</p></div>
2. **可选**：配置哪些工作流可以调用该子工作流：
   1. 选择 **Options** <img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="选项菜单" data-size="line"> 菜单 > **Settings**。n8n 会打开 **Workflow settings** 弹窗。
   2. 修改 **This workflow can be called by** 设置。关于工作流配置的更多信息，请参阅[工作流设置](/build/manage-workflows/configure-workflow-settings/)。
3. 添加 **Execute Sub-workflow** 触发器节点（如果你在触发器节点分类下搜索，它也叫 **When Executed by Another Workflow**）。
4. 设置 **Input data mode**，选择你打算如何定义子工作流的输入数据：
   * **Define using fields below**：选择该模式，逐一定义调用方工作流需要提供的输入名称和数据类型。调用方工作流中的 [Execute Sub-workflow 节点](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/)或 [Call n8n Workflow Tool 节点](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolworkflow/)会自动拉取这里定义的字段。
   * **Define using JSON example**：选择该模式，提供一个示例 JSON 对象，展示预期的输入条目及其类型。
   * **Accept all data**：选择该模式，无条件接受所有数据。子工作流不定义任何必需的输入条目。这个子工作流必须自行处理任何输入不一致或缺失的值。
5. 按需添加其他节点，搭建子工作流的功能。
6. 保存子工作流。

:::note
**子工作流不能包含错误**

如果子工作流里有错误，父工作流就无法触发它。
:::

:::note
**搭建前先把数据载入子工作流**

在搭建子工作流的同时往里面载入数据，需要用到[从以前的执行中载入数据](/build/understand-workflows/understand-executions/debug-executions/)功能，该功能在所有 n8n Cloud 套餐以及自托管的注册社区版、Business、企业版上都可用。

如果你想在搭建子工作流时往里面载入数据：

1. 创建子工作流并添加 **Execute Sub-workflow Trigger**。
2. 将节点的 **Input data mode** 设为 **Accept all data**，或者在输入条目已知的情况下用字段或 JSON 定义它们。
3. 在子工作流的[设置](/build/manage-workflows/configure-workflow-settings/)中，把 **Save successful production executions** 设为 **Save**。
4. 先跳过去设置父工作流，然后运行它。
5. 按照[从以前的执行中载入数据](/build/understand-workflows/understand-executions/debug-executions/)的步骤操作。
6. 如有必要，调整 **Input data mode** 以匹配父工作流发送的输入。

现在你可以在触发器节点中固定（pin）示例数据，从而在配置工作流其余部分时使用真实数据。
:::

#### 调用子工作流 <a id="call-the-sub-workflow"></a>

1. 打开你想在其中调用子工作流的工作流。
2. 添加 **Execute Sub-workflow** 节点。
3. 在 **Execute Sub-workflow** 节点中，设置你想调用的子工作流。你可以从数据库中选择工作流、按列表或按 ID 选择，也可以用 **Define Below** 粘贴工作流 JSON。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>找到你的工作流 ID</strong></p><p>子工作流的 ID 就是其 URL 末尾的字母数字字符串。</p></div>
4. 填写子工作流定义的必需输入条目。
5. 保存你的工作流。

当你的工作流执行时，它会把数据发送给子工作流并运行它。

你可以从父工作流追踪执行流程到子工作流：打开 Execute Sub-workflow 节点并选择 **View sub-execution** 链接。同样，子工作流的执行里也包含一个指回父工作流执行的链接，方便反向导航。

## 数据如何在多个工作流之间传递 <a id="how-data-passes-between-workflows"></a>

举个例子：假设你在 **工作流 A** 中有一个 Execute Sub-workflow 节点，它调用了另一个叫 **工作流 B** 的工作流：

1. Execute Sub-workflow 节点把数据传给 **工作流 B** 的 Execute Sub-workflow Trigger 节点（画布上显示为 "When executed by another node"）。
2. **工作流 B** 的最后一个节点把数据发回 **工作流 A** 中的 Execute Sub-workflow 节点。

## 子工作流转换 <a id="sub-workflow-conversion"></a>

关于如何把现有工作流拆分成子工作流，请参阅[子工作流转换](/build/flow-logic/convert-to-sub-workflows/)。

## 相关资源

* [流程逻辑](/build/flow-logic/)
* [用条件拆分](/build/flow-logic/split-with-conditionals/)
* [合并数据](/build/flow-logic/merge-data/)
* [循环](/build/flow-logic/loop/)
* [等待](/build/flow-logic/wait/)
* [理解执行顺序](/build/flow-logic/understand-execution-order/)
* [转换为子工作流](/build/flow-logic/convert-to-sub-workflows/)
* [妥善处理错误](/build/flow-logic/handle-errors-gracefully/)
