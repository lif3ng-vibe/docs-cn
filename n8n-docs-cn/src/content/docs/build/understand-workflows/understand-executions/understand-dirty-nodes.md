---
title: "理解脏节点"
description: "什么是脏节点，以及它如何影响工作流执行。"
---


什么是脏节点，以及它如何影响工作流执行。

**脏节点**（dirty node）指过去执行成功、但其输出现在被 n8n 视为过期或不可靠的节点。之所以这样标记，是为了表明：如果这个节点再次执行，输出可能不同。它也可能是[部分执行](/build/understand-workflows/understand-executions/types-of-executions/#partial-executions)的起始位置。

## 如何识别脏节点数据 <a id="how-to-recognize-dirty-node-data"></a>

在工作流编辑器的画布上，你可以通过不同的边框颜色以及一个黄色三角图标（取代原来的绿色对勾）来识别脏节点。例如：

![画布上一个带黄色边框、以黄色三角图标取代常规绿色成功对勾的节点](/img/nZhcy5wbmc-dirty-node-canvas.png)

在节点编辑视图里，输出面板同样会显示一个黄色三角。把鼠标悬停在三角上时，会出现一条提示，说明 n8n 为什么认为这些数据已过期：

![节点编辑器的输出面板显示黄色三角图标，并带有解释数据为何过期的提示](/img/XRvci5wbmc-dirty-node-editor.png)

## n8n 为什么把节点标记为脏节点 <a id="why-n8n-marks-nodes-dirty"></a>

n8n 可能因多种原因将执行数据标记为过期。例如：

* 插入或删除节点：把插入节点之后的第一个节点标记为脏节点。
* 修改节点参数：把被修改的节点标记为脏节点。
* 添加连线：把新连线的目标节点标记为脏节点。
* 禁用节点：把被禁用节点之后的第一个节点标记为脏节点。

<details>

<summary>n8n 把节点标记为脏节点的其他原因</summary>

* 取消固定节点：把被取消固定的节点标记为脏节点。
* 修改固定数据：把固定数据之后的节点标记为脏节点。
* 如果上述任一操作发生在循环内部，还会把循环的第一个节点标记为脏节点。

对于子节点（sub-node），在以下情况下还会把所有已执行的父节点（直到并包括根节点）标记为脏节点：

* 编辑一个已执行的子节点
* 添加新的子节点
* 断开或删除子节点
* 禁用子节点
* 启用子节点

</details>

* 删除工作流中一个已连接的节点时：

  ![删除已连接节点前的工作流画布，所有节点都显示绿色成功对勾](/img/ZvcmUucG5n-dirty-before.png)
* 序列中的下一个节点会变成脏节点：

  ![删除节点后的工作流画布，序列中的下一个节点已被黄色边框标记为脏节点](/img/nRlci5wbmc-dirty-after.png)

使用循环（通过[Loop over Items](/integrations/builtin/core-nodes/n8n-nodes-base-splitinbatches/) 节点）时，只要循环内的任意节点是脏节点，循环的起始节点也会被视为脏节点：

![Loop over Items 节点被标记为脏节点，因为其循环内的一个节点是脏节点](/img/b29wLnBuZw-dirty-loop.png)

## 处理脏节点 <a id="resolving-dirty-nodes"></a>

重新执行一个节点即可清除它的脏状态。你可以手动触发整个工作流来完成，也可以用**执行步骤**（Execute step）对该节点本身或其后的任意节点运行一次[部分执行](/build/understand-workflows/understand-executions/types-of-executions/#partial-executions)。

## 相关资源

* [理解执行](/build/understand-workflows/understand-executions/)
* [手动执行、部分执行与生产执行](/build/understand-workflows/understand-executions/types-of-executions/)
* [查看所有执行](/build/understand-workflows/understand-executions/view-all-executions/)
* [查看单个工作流的执行](/build/understand-workflows/understand-executions/view-executions-for-a-single-workflow/)
* [调试并重跑历史执行](/build/understand-workflows/understand-executions/debug-executions/)
* [自定义执行数据](/build/understand-workflows/understand-executions/customize-executions-data/)
* [流式传输实时响应](/build/understand-workflows/understand-executions/stream-real-time-responses/)
