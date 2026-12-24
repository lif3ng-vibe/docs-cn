---
title: "使用节点"
description: "节点是获取数据的入口、处理数据的函数，或是发送数据的出口。"
---


节点是获取数据的入口、处理数据的函数，或是发送数据的出口。

节点（node）[^1]是工作流[^2]的关键构成要素。它们可以执行多种操作，包括：

* 启动工作流。
* 获取和发送数据。
* 处理和加工数据。

n8n 提供了一批内置节点，也支持你创建自己的节点。请参考：

* [内置集成](/integrations/builtin/node-types/)：浏览节点库。
* [社区节点](/integrations/community-nodes/installation-and-management/)：了解如何查找和安装社区创建的节点。
* [创建节点](/connect/create-nodes/overview/)：开始构建你自己的节点。

## 向工作流添加节点 <a id="add-a-node-to-your-workflow"></a>

### 向空工作流添加节点 <a id="add-a-node-to-an-empty-workflow"></a>

1. 选择**添加第一步**（Add first step）。n8n 会打开节点面板，你可以在其中搜索或浏览[触发器节点](#user-content-fn-3)[^3]。
2. 选择你想使用的触发器。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>选择正确的应用事件</strong></p><p>如果你选择<strong>应用事件时</strong>（On App Event），n8n 会显示所有受支持服务的列表。借助这个列表，你可以浏览 n8n 的集成，并让你选定的服务中发生某个事件时触发工作流。并非所有集成都有触发器。要查看哪些集成可以用作触发器，请选中该节点。如果存在触发器，它会显示在可用操作列表的顶部。</p><p>例如，这是 Asana 的触发器：</p><p><img src="/img/Z2VyLnBuZw-recommended-trigger.png" alt="Asana 节点操作列表截图，列表顶部显示 Recommended 分区" data-size="original"></p></div>

### 向现有工作流添加节点 <a id="add-a-node-to-an-existing-workflow"></a>

选择**添加节点**（Add node）<img src="/img/WFsbC5wbmc-add-node-small.png" alt="添加节点图标" data-size="line">连接符。n8n 会打开节点面板，你可以在其中搜索或浏览所有节点。

### 节点操作：触发器与动作 <a id="node-operations-triggers-and-actions"></a>

向工作流添加节点时，n8n 会显示可用操作的列表。操作（operation）是节点所做的一件事，例如获取或发送数据。

操作分为两类：

* 触发器（Trigger）在你的服务中出现特定事件或条件时启动工作流。选择一个触发器后，n8n 会向工作流添加一个触发器节点，并预选你选择的触发器操作。在 n8n 中搜索节点时，触发器操作会带一个闪电图标 <img src="/img/Z2VyLnBuZw-trigger.png" alt="触发器图标" data-size="line">。
* 动作（Action）表示工作流中具体任务的操作，你可以用它来加工数据、对外部系统执行操作，以及作为工作流的一部分在其他系统中触发事件。选择一个动作后，n8n 会向工作流添加一个节点，并预选你选择的动作操作。

## 节点控件 <a id="node-controls"></a>

要查看节点控件，请将鼠标悬停在画布上的节点上：

* **执行步骤**（Execute step）<img src="/img/5vZGUucG5n-play-node.png" alt="执行步骤图标" data-size="line">：运行该节点。
* **停用**（Deactivate）<img src="/img/1vZmYucG5n-power-off.png" alt="停用节点图标" data-size="line">：停用该节点。
* **删除**（Delete）<img src="/img/m9kZS5wbmc-delete-node.png" alt="删除节点图标" data-size="line">：删除该节点。
* **节点上下文菜单**（Node context menu）<img src="/img/WVudS5wbmc-node-context-menu.png" alt="节点上下文菜单图标" data-size="line">：选择节点操作。可用操作包括：
  * 打开节点（Open node）
  * 执行步骤（Execute step）
  * 重命名节点（Rename node）
  * 停用节点（Deactivate node）
  * 固定节点（Pin node）
  * 复制节点（Copy node）
  * 创建节点副本（Duplicate node）
  * 整理工作流（Tidy up workflow）
  * 将节点转换为子工作流（Convert node to sub-workflow）
  * 全选（Select all）
  * 清除选择（Clear selection）
  * 删除节点（Delete node）

## 节点设置 <a id="node-settings"></a>

**设置**（Settings）标签页下的节点设置允许你控制节点行为并添加节点备注。

启用或设置后，它们的作用如下：

* **始终输出数据**（Always Output Data）：即使节点在执行期间没有返回任何数据，也会返回一个空条目。在 IF 节点上设置此项时要小心，因为它可能导致无限循环。
* **执行一次**（Execute Once）：节点只执行一次，且只使用它收到的第一个条目的数据，不处理其余条目。
* **失败时重试**（Retry On Fail）：当执行失败时，节点会不断重跑直到成功。
* **出错时**（On Error）：
  * **停止工作流**（Stop Workflow）：发生错误时停止整个工作流，阻止后续节点执行。
  * **继续**（Continue）：忽略错误继续前往下一个节点，使用最后一份有效数据。
  * **继续（使用错误输出）**（Continue (using error output)）：继续执行工作流，把错误信息传给下一个节点以便后续处理。
* **自定义 Span 属性**（Custom Span Attributes）：为节点的 OpenTelemetry span 添加自定义键值属性。键为纯文本，值支持表达式。只有在启用 OpenTelemetry 追踪且持有自托管企业版（Enterprise）许可证时才会显示此设置。详情请参考[自定义 span 属性](/img/cmlidXRlcw-add-custom-span-attributes.png)。

你可以用节点备注来记录你的工作流：

* **备注**（Notes）：随节点一起保存的备注。
* **在流程中显示备注**（Display note in flow）：启用后，n8n 会在工作流中以副标题形式显示这条备注。

## 相关资源

* [工作流组件](/build/understand-workflows/workflow-components/)
* [连接节点](/build/understand-workflows/workflow-components/connect-nodes-together/)
* [添加注释与文档](/build/understand-workflows/workflow-components/add-notes-and-documentation/)
* [画布分组](/build/understand-workflows/workflow-components/canvas-groups/)
* [查找工作流 ID](/build/understand-workflows/workflow-components/find-your-workflow-id/)

[^1]: 在 n8n 中，节点是组成工作流的独立组件。节点定义工作流何时运行，让你能够获取、发送和处理数据，可以定义流程控制逻辑，并能与外部服务连接。

[^2]: n8n 工作流是一组自动化某个流程的节点。工作流在触发条件出现时开始执行，并按顺序执行以完成复杂任务。

[^3]: 触发器节点是一种特殊节点，负责在满足特定条件时执行工作流。所有生产工作流都至少需要一个触发器来决定工作流何时运行。
