---
title: "Track Time Saved"
---


了解如何使用 n8n 中的 Track Time Saved 节点记录工作流每次执行节省的时间。

用 Track Time Saved 节点根据执行实际走过的路径，记录工作流节省了多少分钟。n8n 会累加一次执行中所有运行到的 Track Time Saved 节点，并在 [Insights](/administer/observe-and-log/track-usage-with-insights/) 中报告总和。

当工作流中不同路径节省的时间不同时使用此节点。如果每次执行节省的时间都一样，直接在工作流上设置固定值即可，无需此节点。

:::note
**先把工作流设置为 Dynamic**

只有当工作流的 **Estimated time saved** 设置为 **Dynamic** 时，此节点才会生效。参见[设置工作流节省的时间](/administer/observe-and-log/track-usage-with-insights/#setting-the-time-saved-by-a-workflow)。
:::

## 节点参数

* **Calculation Mode**：选择 n8n 如何统计分钟数：
  * **Once For All Items**：无论到达节点的条目有多少，只统计一次 **Minutes Saved**。
  * **Per Item**：用 **Minutes Saved** 乘以输入条目数。
* **Minutes Saved**：这一步节省的分钟数。取整数分钟，为 0 或更大。默认为 `0`。

节点会原样传递每个输入条目，并把节省的时间记录为执行元数据。

## n8n 如何计算总时长

n8n 会累加一次执行中所有运行到的 Track Time Saved 节点。未运行分支上的节点不计入，这让总数能够反映实际走过的路径。

同一个工作流里可以放置多个 Track Time Saved 节点。n8n 会把它们的值相加，作为该次执行的结果。

## n8n 何时统计执行

n8n 只为**成功的生产执行**记录节省时间。无论节点里填了什么值，以下运行都不会计入：

* **手动执行**：从编辑器里运行工作流不计入，只有生产运行才算。
* **失败的执行**：如果运行以错误结束，n8n 不会为它记录节省时间，即使已经运行过的 Track Time Saved 节点也一样。
* **子工作流执行**：Insights 会跳过它们，因此子工作流内部的 Track Time Saved 节点不会为子工作流或调用它的父工作流增加任何数值。n8n 会把分钟数记在子工作流自己的执行上，父工作流的总量永远不会取到这些数值。要统计子工作流节省的时间，请把 Track Time Saved 节点放在父工作流中、Execute Sub-workflow 节点之后。
* **错误工作流执行**：n8n 把这类工作视为运维性质，而非生产性工作。
* **聊天执行**：通过 n8n Chat Hub 发送的消息不计入，即使运行成功也一样。
* **智能体执行**：由 n8n Agent 启动的执行不计入，即使成功也一样。

如果工作流的 **Estimated time saved** 用的是 **Fixed** 而不是 **Dynamic**，n8n 会完全忽略这些节点，改用固定值。

## 相关资源

* [用 Insights 跟踪使用情况](/administer/observe-and-log/track-usage-with-insights/)：Insights 仪表盘与工作流层面的时间节省设置。
* [工作流设置](/build/manage-workflows/configure-workflow-settings/)：设置 **Estimated time saved** 的地方。
