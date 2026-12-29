---
title: "控制并发"
---


:::note
**仅适用于自托管 n8n**

本文介绍自托管版本的并发控制。n8n Cloud 账户的并发机制请参阅[Cloud 并发](/deploy/use-n8n-cloud/understand-concurrency/)。
:::

在常规模式下，n8n 不限制可以同时运行的生产执行数量。这可能导致并发执行过多、事件循环被反复冲击，造成性能下降和无响应。

为避免这种情况，你可以为常规模式下的生产执行设置并发上限。用它控制同时运行的生产执行数量，超出上限的并发生产执行会进入队列。这些执行会留在队列中，直到并发容量腾出来，再按先进先出（FIFO）顺序处理。

并发控制默认关闭。启用方式：

```sh
export N8N_CONCURRENCY_PRODUCTION_LIMIT=20
```

请注意：

* 并发控制只适用于生产执行：即由 Webhook 或触发器[^1]节点启动的执行。不适用于其他类型，例如手动执行、子工作流执行、错误执行，或从 CLI 启动的执行。
* 无法重试排队中的执行。取消或删除排队中的执行也会将其移出队列。
* 实例启动时，n8n 会恢复排队中的执行，直到达到并发上限，其余的重新入队。
* 要监控并发控制，请观察日志中执行被加入队列和释放的记录。未来版本中，n8n 会在 UI 中展示并发控制。

启用并发控制后，你可以在项目或工作流的执行标签页顶部查看活跃执行数量和配置的上限。

## 与队列模式的对比 <a id="comparison-to-queue-mode"></a>

在队列模式下，你可以使用 [`--concurrency` 标志](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/#configure-worker-concurrency)控制一个 worker 可以并发运行多少个任务。

队列模式下的并发控制与常规模式下的并发控制是相互独立的机制，但环境变量 `N8N_CONCURRENCY_PRODUCTION_LIMIT` 同时控制两者。在队列模式下，如果该变量设置为 `-1` 以外的值，n8n 会采用该值作为上限，否则回退到 `--concurrency` 标志或其默认值。

## 评估并发 <a id="evaluation-concurrency"></a>

评估测试运行使用与生产执行不同的并发上限。默认情况下，上限取决于实例的许可级别（Community/Pro 为 1，Business 为 3，Enterprise 为 5）。可以用 [`N8N_CONCURRENCY_EVALUATION_LIMIT`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/executions/) 覆盖。UI 中滑块的行为请参阅[基于指标的评估](/build/integrate-ai/test-and-improve-ai-workflows/use-metrics-to-measure-quality/#run-test-cases-in-parallel)。

## 相关资源

* [扩缩容](/deploy/host-n8n/configure-n8n/scaling/)
* [测量性能](/deploy/host-n8n/configure-n8n/scaling/measure-performance/)
* [启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)
* [管理执行数据](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/)
* [处理二进制数据](/deploy/host-n8n/configure-n8n/scaling/handle-binary-data/)
* [使用外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)
* [解决内存问题](/deploy/host-n8n/configure-n8n/scaling/fix-memory-issues/)

[^1]: 触发器节点是一种特殊节点，负责在满足特定条件时执行工作流。所有生产工作流都至少需要一个触发器来决定工作流何时运行。

