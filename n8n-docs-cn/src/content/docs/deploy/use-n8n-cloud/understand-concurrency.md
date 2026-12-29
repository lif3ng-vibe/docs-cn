---
title: "了解并发"
---


:::note
**仅适用于 n8n Cloud**

本文讨论 n8n Cloud 中的并发。自托管 n8n 实例的并发机制请参阅[自托管 n8n 并发控制](/deploy/host-n8n/configure-n8n/scaling/control-concurrency/)。
:::

过多的并发执行会导致性能下降甚至实例无响应。为避免这种情况、提升实例稳定性，n8n 为常规模式下的生产执行设置了并发上限。

超出上限的执行会排队等待后续处理，并一直留在队列中，直到并发容量空闲出来，再按 FIFO（先进先出）顺序处理。

## 并发上限 <a id="concurrency-limits"></a>

n8n 根据 Cloud 实例的套餐限制并发执行数量。详情请参阅[定价](https://n8n.io/pricing/)。

你可以在项目或工作流的执行标签页顶部，查看当前活跃执行的数量以及套餐的并发上限。

## 细节 <a id="details"></a>

关于并发还需要注意以下几点：

* 并发控制只作用于生产执行，即由 Webhook 或触发器节点启动的执行；不适用于其他类型，例如手动执行、子工作流执行或错误执行。
* [测试评估](#user-content-fn-1)[^1]不计入生产并发上限。每次测试运行（test run）中可以并行运行的测试用例数量另有按套餐划分的限制：自托管社区版和 n8n Cloud Pro 为 1（顺序执行），自托管 Business 为 3，Enterprise（无论 n8n Cloud 还是自托管）为 5。你可以在 **运行测试**（Run Test）气泡框中调整某次运行的该数值。详情参阅[基于指标的评估](/build/integrate-ai/test-and-improve-ai-workflows/use-metrics-to-measure-quality/#run-test-cases-in-parallel)。
* 排队中的执行无法重试。取消或删除一个排队中的执行也会把它从队列中移除。
* 实例启动时，n8n 会恢复排队中的执行，直到达到并发上限，其余的重新入队。

## 与队列模式的对比 <a id="comparison-to-queue-mode"></a>

:::note
**功能可用性**

队列模式适用于 n8n Cloud Enterprise 套餐。如需启用，请[联系 n8n](https://n8n-community.typeform.com/to/y9X2YuGa)。
:::

队列模式下的并发是与常规模式相互独立的另一套机制。队列模式下，并发设置决定每个 worker 可以并行运行多少个任务；常规模式下，并发上限作用于整个实例。

### 查看队列模式实例的 worker

在以队列模式运行的 Cloud 实例上，进入 **实例设置**（Instance settings）> **Workers**，即可查看运行你执行的 worker。每个 worker 会显示所属的 worker 池，以及它从哪个队列获取执行。

如果 **实例设置**（Instance settings）里没有 **Workers**，请[联系 n8n](https://n8n-community.typeform.com/to/y9X2YuGa) 为你的实例开启。

worker 数量由 n8n 为你的实例设定。如需更改，请[联系 n8n](https://n8n-community.typeform.com/to/y9X2YuGa)。

队列模式的工作原理请参阅自托管文档中的[启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)。

## 相关资源

* [使用 n8n Cloud](/deploy/use-n8n-cloud/)
* [先免费试用再选择套餐](/deploy/use-n8n-cloud/start-your-free-trial/)
* [使用 Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)
* [更新你的版本](/deploy/use-n8n-cloud/update-your-version/)
* [配置 Cloud](/deploy/use-n8n-cloud/configure-cloud/)
* [网关额度](/deploy/use-n8n-cloud/gateway-credits/)
* [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/)
* [下载工作流](/deploy/use-n8n-cloud/download-workflows/)

[^1]: 在 n8n 中，评估（evaluation）让你可以标记和整理执行历史，并将其与新的执行进行对比，从而了解工作流在变更过程中的表现。这在开发以 AI 为核心的工作流时尤其有用。
