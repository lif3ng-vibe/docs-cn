---
title: "管理你的数据"
description: "如何管理你在 n8n Cloud 上的数据。"
---


如何管理你在 n8n Cloud 上的数据。

在 n8n Cloud 上管理数据时需要关注两点：

* 内存占用：处理大量数据的复杂工作流可能超出 n8n 的内存上限，导致实例崩溃、无法访问。
* 数据存储：取决于执行设置和数据量，n8n 数据库可能不断增大并耗尽存储空间。

为避免这些问题，n8n 建议你在构建工作流时注意内存效率，并且不保存不必要的数据。

## 各 n8n Cloud 套餐的内存上限 <a id="memory-limits-on-each-cloud-plan"></a>

当前套餐：

* Trial：640MiB RAM，10 millicore 可突发 CPU
* Starter：640MiB RAM，10 millicore 可突发 CPU
* Pro-1（1 万次执行）：640MiB RAM，20 millicore 可突发 CPU
* Pro-2（5 万次执行）：1280MiB RAM，80 millicore 可突发 CPU
* Enterprise：4096MiB RAM，80 millicore 可突发 CPU

旧版套餐：

* Start：320MiB RAM，10 millicore 可突发 CPU
* Power：1280MiB RAM，80 millicore 可突发 CPU

n8n 为每个实例提供最多 100GB 的数据存储空间。

## 如何降低工作流的内存消耗 <a id="how-to-reduce-memory-consumption-in-your-workflow"></a>

构建工作流的方式会影响执行时的数据消耗。虽然这些指南并不适用于所有情况，但它们提供了避免超出实例内存的基本最佳实践。

* 把要处理的数据拆成更小的块。例如，不要每次执行取回 10000 行，而是每次执行处理 200 行。
* 尽量避免使用 **Code** 节点。
* 在处理较大量数据时避免手动执行。
* 把工作流拆分为子工作流（sub-workflow），并确保每个子工作流只向父工作流返回有限的数据量。

拆分工作流乍看之下有悖直觉，因为它通常至少需要增加两个节点：用于把条目拆成更小批次的[循环处理条目](/integrations/builtin/core-nodes/n8n-nodes-base-splitinbatches/)（Loop Over Items）节点，以及用于启动子工作流的[执行工作流](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/)（Execute Workflow）节点。

不过，只要子工作流为每个批次完成主要处理，然后只把较小的结果集返回给主工作流，就能降低内存消耗。因为子工作流只在内存中保存当前批次的数据，之后内存就会释放。

注意 n8n 本身运行也要消耗内存，仅软件部分平均就占用约 180MiB RAM。

与 UI 的交互同样消耗内存。在工作流执行重负载任务时频繁操作工作流 UI，也可能把内存推向超限。

## 如何在 n8n Cloud 上管理执行数据 <a id="how-to-manage-execution-data-on-cloud"></a>

执行数据包括节点数据、参数、变量、执行上下文和二进制数据引用，都是文本类数据。

二进制数据是 n8n 无法用纯文本表示的非文本数据，例如图片、文档、音频和视频等文件与媒体，体积远大于文本数据。

如果某个工作流消耗大量数据且已过测试阶段，停止保存成功执行是个不错的选择。

有两种方式可以控制 n8n 在数据库中保存多少执行数据：

在 n8n Cloud 控制台中：

1. 打开 [Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)，选择 **实例设置**（Instance settings）。
2. 在 **运行时**（Runtime）部分的 **要保存的执行**（Executions to save）下，取消勾选不想记录的执行类型：**手动**（Manual）、**失败**（Failed）或 **成功**（Successful）。
3. 在页面底部的栏中选择 **保存并重启**（Save and restart）。实例会重启以应用变更。

在工作流设置中：

1. 选择 **选项**（Options）<img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="选项菜单" data-size="line"> 菜单。
2. 选择 **设置**（Settings）。n8n 会打开 **工作流设置**（Workflow settings）弹窗。
3. 把 **保存成功的生产执行**（Save successful production executions）改为 **不保存**（Do not save）。

## n8n Cloud 数据清理与内存溢出事故预防 <a id="cloud-data-pruning-and-out-of-memory-incident-prevention"></a>

### 自动数据清理 <a id="automatic-data-pruning"></a>

n8n 会在达到一定时间或最大存储上限（以先到者为准）后自动清理执行日志。清理始终从最旧的记录开始，上限取决于你的 n8n Cloud 套餐：

* Start 和 Starter 套餐：最多保存 2500 条执行，执行日志保留 7 天；
* Pro 套餐：最多保存 25000 条执行，执行日志保留 30 天；
* Enterprise 套餐：最多保存 50000 条执行，执行日志保留时间不限。

超过可保存执行的最大数量，或超过实例数据库的存储大小，都会达到最大存储上限。当实例数据库达到该上限时，n8n 只删除执行数据、保留执行记录；而基于执行数量或保留时间的清理则会把记录彻底删除。

### 手动数据清理 <a id="manual-data-pruning"></a>

即使有自动清理机制，较重的执行和使用场景仍可能超出数据库容量。这种情况下，n8n 会手动清理数据以保障实例稳定。

1. 告警系统会在实例磁盘用量达到 85% 时向 n8n 发出警告。
2. n8n 清理执行数据，方式是对实例（工作流、用户、凭据和执行数据）做一次备份，再在不带执行数据的情况下恢复。

由于这个流程包含人工步骤，告警系统并不完美。如果告警在非工作时间触发，或数据消耗速度过快，可能来不及在剩余磁盘空间耗尽前完成清理。

## 相关资源

* [配置 Cloud](/deploy/use-n8n-cloud/configure-cloud/)
* [设置你的时区](/deploy/use-n8n-cloud/configure-cloud/set-your-timezone/)
* [查找你的 IP 地址](/deploy/use-n8n-cloud/configure-cloud/find-your-ip-addresses/)
* [更改实例所有权或用户名](/deploy/use-n8n-cloud/configure-cloud/change-instance-ownership-or-username/)
