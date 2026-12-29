---
title: "Execute Sub-workflow Trigger"
---


了解如何在 n8n 中使用 Execute Sub-workflow Trigger 节点。参考技术文档，把 Execute Sub-workflow Trigger 节点集成到你的工作流中。

用此节点响应另一个工作流来启动工作流。它应当是工作流中的第一个节点。

n8n 支持在一个工作流中调用其他工作流（即子工作流，sub-workflow）。这在以下情况很有用：

* 复用工作流：例如，你可以让多个工作流从不同来源拉取并处理数据，然后让这些工作流都调用同一个生成报告的工作流。
* 把大型工作流拆分成更小的组件。

## 用法 <a id="usage"></a>

此节点在收到 [Execute Sub-workflow](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/) 或 [Call n8n Workflow Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolworkflow/) 节点的调用时运行。

#### 创建子工作流 <a id="create-the-sub-workflow"></a>

1. 创建一个新工作流。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>从现有工作流创建子工作流</strong></p><p>你也可以直接从现有的父工作流创建子工作流，方法是使用 <a href="/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/">Execute Sub-workflow</a> 节点。在该节点中选择 <strong>Database</strong> 和 <strong>From list</strong> 选项，然后在列表中选择 <strong>Create a sub-workflow</strong>。</p><p>你还可以用上下文菜单中的 <a href="/build/flow-logic/convert-to-sub-workflows/">Sub-workflow conversion</a> 直接提取选中的节点。</p></div>
2. **可选**：配置哪些工作流可以调用该子工作流：
   1. 选择 **Options** <img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="Options menu" data-size="line"> 菜单 > **Settings**。n8n 会打开 **Workflow settings** 弹窗。
   2. 更改 **This workflow can be called by** 设置。配置工作流的更多信息参见 [Workflow settings](/build/manage-workflows/configure-workflow-settings/)。
3. 添加 **Execute Sub-workflow** 触发器节点（如果你在触发器节点下搜索，它也显示为 **When Executed by Another Workflow**）。
4. 设置 **Input data mode**，选择如何定义子工作流的输入数据：
   * **Define using fields below**：选择此模式可以逐个定义调用方工作流需要提供的输入名称和数据类型。调用方工作流中的 [Execute Sub-workflow 节点](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/)或 [Call n8n Workflow Tool 节点](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolworkflow/)会自动拉取这里定义的字段。
   * **Define using JSON example**：选择此模式可以提供一个示例 JSON 对象，展示预期的输入条目及其类型。
   * **Accept all data**：选择此模式将无条件接受所有数据。子工作流不定义任何必需的输入条目。子工作流必须自行处理输入不一致或值缺失的情况。
5. 按需添加其他节点，搭建子工作流的功能。
6. 保存子工作流。

:::note
**子工作流不能包含错误**

如果子工作流中有错误，父工作流将无法触发它。
:::

:::note
**构建前先把数据载入子工作流**

在构建子工作流时载入数据，需要能够[从历史执行加载数据](/build/understand-workflows/understand-executions/debug-executions/)，此功能在所有 n8n Cloud 套餐以及自托管的注册社区版、Business、企业版上可用。

如果你想在构建时把数据载入子工作流：

1. 创建子工作流并添加 **Execute Sub-workflow Trigger**。
2. 把节点的 **Input data mode** 设为 **Accept all data**；如果输入条目已经确定，也可以用字段或 JSON 定义。
3. 在子工作流的[设置](/build/manage-workflows/configure-workflow-settings/)中，把 **Save successful production executions** 设为 **Save**。
4. 先跳去设置父工作流，然后运行它。
5. 按照[从历史执行加载数据](/build/understand-workflows/understand-executions/debug-executions/)的步骤操作。
6. 如有必要，调整 **Input data mode** 以匹配父工作流发送的输入。

现在你可以在触发器节点中固定示例数据，从而在配置工作流其余部分时使用真实数据。
:::

#### 调用子工作流 <a id="call-the-sub-workflow"></a>

1. 打开你想在其中调用子工作流的工作流。
2. 添加 **Execute Sub-workflow** 节点。
3. 在 **Execute Sub-workflow** 节点中，设置要调用的子工作流。你可以从数据库中选择工作流（按列表或按 ID），也可以用 **Define Below** 粘贴工作流 JSON。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>找到你的工作流 ID</strong></p><p>子工作流的 ID 就是其 URL 末尾的字母数字字符串。</p></div>
4. 填写子工作流定义的必需输入条目。
5. 保存你的工作流。

工作流执行时，会把数据发送给子工作流并运行它。

你可以打开 Execute Sub-workflow 节点并选择 **View sub-execution** 链接，跟踪从父工作流到子工作流的执行流程。同样，子工作流的执行中也包含一个指回父工作流执行的链接，方便反向导航。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Execute Sub-workflow Trigger 节点文档集成模板](https://n8n.io/integrations/execute-workflow-trigger)或[搜索全部模板](https://n8n.io/workflows/)

## 数据如何在工作流之间传递 <a id="how-data-passes-between-workflows"></a>

举个例子，假设 **Workflow A** 中有一个 Execute Sub-workflow 节点，它调用另一个名为 **Workflow B** 的工作流：

1. Execute Sub-workflow 节点把数据传给 **Workflow B** 的 Execute Sub-workflow Trigger 节点（在画布上显示为 "When executed by another node"）。
2. **Workflow B** 的最后一个节点把数据送回 **Workflow A** 中的 Execute Sub-workflow 节点。
