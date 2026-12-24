---
title: "持久化调度器"
description: "持久化调度器如何从基于数据库的队列为自托管 n8n 实例运行基于时间的定时工作流。"
---


持久化调度器如何从基于数据库的队列为自托管 n8n 实例运行基于时间的定时工作流。

持久化调度器从基于数据库的队列运行基于时间的定时工作流（例如以 Schedule Trigger 节点开始的工作流），而不是从每个实例的内存运行。自 n8n 2.45.0 起默认开启。本页说明它带来了哪些变化、如何配置，以及如何[使用内存调度器](#使用内存调度器)。配置它的环境变量请参阅[调度器环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/scheduler/)。

:::note
**功能可用性**

持久化调度器自 n8n 2.36.0 起可用。更早的版本（从 n8n 2.32.0 起）以预览功能的形式包含它。n8n 2.45.0 之前默认关闭；自 n8n 2.45.0 起，无论新建还是已有实例都默认开启，除非你显式将其关闭。
:::

## 内存调度器与持久化调度器的对比 <a id="in-memory-vs-durable"></a>

内存调度器是 n8n 2.45.0 之前的默认调度器。它计算活跃调度应在何时触发，并将这些定时器保存在 main 实例的进程中。这对单实例运行良好，但存在局限：

* **重启会丢失待运行的运行**。实例停止时，其内存定时器也随之消失。对于停机期间错过时刻的运行，n8n 会直接跳过，而不是补跑。
* **多实例需要 leader**。在多 main 部署中，只有 leader 触发调度。如果 leader 更替发生在错误的时刻，时间可能会偏移。

持久化调度器把调度移入数据库，从而同时解决这两个问题：

* **运行能在重启后存活**。调度器会在每个即将到来的运行到期前将其记录到数据库中，重启不会丢失它。只要仍在宽限期内，实例停机期间错过时刻的运行会在实例恢复后延迟触发；超过宽限期后，则由触发器的 [misfire 策略](#misfire-policy)决定如何处理。
* **每个运行只由一个实例认领**。所有 main 实例共享同一个队列并从中认领运行。任一时刻每个运行只被一个实例持有，因此工作会分摊到各个 main 上，而不是依赖单一 leader。

### 功能上的变化 <a id="functional-changes"></a>

升级到 n8n 2.45.0 或开启持久化调度器后，会有以下行为：

* **计时依然精确**。运行仍会在计划时刻触发，与内存调度器一致。
* **固定间隔是自 n8n 2.45.0 起的默认方式**。"每 N 秒"和"每 N 分钟"调度以工作流发布时间为起点、按统一间隔运行。设为 `N8N_SCHEDULER_TRIGGER_NODE_MODE=legacy` 可保持与时钟对齐的计时。参阅[Schedule Trigger 计时](#trigger-node-mode)。
* **错过的运行遵循 misfire 策略**。由于调度器会提前记录运行，停机期间错过的运行仍保留在记录中。在宽限期内它会延迟触发；超过宽限期后，由触发器的 [misfire 策略](#misfire-policy)决定 n8n 是丢弃它还是补跑一次。

## 配置持久化调度器 <a id="turn-on"></a>

自 n8n 2.45.0 起，`N8N_SCHEDULER_ENABLED` 默认为 `true`，无需设置。如果升级前把它设为 `false`，保留它即可继续使用内存调度器；删除该变量并重启 n8n 即可改用持久化调度器。n8n 2.45.0 之前，需将其设为 `true` 才会启用。

:::caution
只有工作流发布服务也开启时，持久化调度器才会接管 Schedule Trigger 节点。`N8N_USE_WORKFLOW_PUBLICATION_SERVICE` 默认开启。如果将其设为 `false`，n8n 会记录警告，且即使 `N8N_SCHEDULER_ENABLED` 为 `true`，Schedule Trigger 节点仍会在内存调度器上运行。
:::

其余[变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/scheduler/)只在调度器开启时生效。默认值适合大多数实例，只有在需要调整计时精度、存储或实例间负载时才需要修改。除特别说明外，所有时长单位均为秒。

### 使用内存调度器

:::caution
**功能可用性**

内存调度器和 `N8N_SCHEDULER_ENABLED` 自 n8n 2.45.0 起弃用。它们仍可作为回退方案使用，但未来版本将移除。
:::

要保留或恢复内存调度，请设置此环境变量并重启 n8n：

```bash
export N8N_SCHEDULER_ENABLED=false
```

这适用于实例上的所有 Schedule Trigger 和旧版 Cron 节点。在多 main 部署中，每个 main 实例都要使用相同的值。

如果你设置了 `N8N_SCHEDULER_ENABLED` 或 `N8N_SCHEDULER_TRIGGER_NODE_MODE`，n8n 会在启动时记录一条弃用警告。如果取值与新的默认值一致，请移除该变量。

**跳过持久化调度器**节点设置和 `N8N_ENV_FEAT_SKIP_DURABLE_SCHEDULER` 已在 n8n 2.45.0 中移除。现有节点设置不再能让单个触发器保留在内存中，请改用 `N8N_SCHEDULER_ENABLED=false` 切换整个实例。

### 轮询触发器与系统任务

轮询触发器（带 **Poll Times** 参数的触发器节点，例如 Google Sheets Trigger 或 Airtable Trigger）默认仍留在内存调度器上，除非你通过 [`N8N_SCHEDULER_POLL_TRIGGERS_ENABLED`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/scheduler/#enable-vars)（自 n8n 2.33.0 起可用）将其纳入持久化调度器。轮询触发器的支持尚未 100% 稳定，因此除非你准备好密切监控轮询工作流，否则请在生产环境保持关闭。轮询在持久化调度器下的行为，以及 n8n 建议与 `N8N_SCHEDULER_POLL_TRIGGERS_ENABLED` 一起开启的[持久化轮询游标](#持久化轮询游标)，请参阅[轮询触发器](#轮询触发器)。

自 n8n 2.51.0 起，支持持久化模式的 n8n 内部维护任务也运行在持久化调度器上，其余任务保持各自的定时器模式。在更早的版本中（自 n8n 2.45.0 起），除非你将 [`N8N_SCHEDULER_SYSTEM_TASKS_ENABLED`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/scheduler/#enable-vars) 设为 `true`，它们会留在进程内定时器上。要退出，设为 `false` 即可。参阅[在持久化调度器上运行系统任务](/deploy/host-n8n/configure-n8n/system-tasks/#run-system-tasks-on-the-durable-scheduler)。

## 持久化调度器的工作方式 <a id="how-it-works"></a>

理解这些术语有助于理清各环境变量：

* **调度（schedule）**：一条循环规则，例如 Schedule Trigger 节点的"每 15 分钟"设置。调度器会把每条调度存入数据库。
* **运行（run）**：一条调度在特定时刻的一次触发。调度器会提前把即将到来的运行记录为单独的行。

调度器运行五个阶段，每个阶段都有各自的[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/scheduler/)：

1. **物化（materialization）**。调度器扫描你的活跃调度，并记录即将到来的运行（在*物化窗口*内）。这会在运行到期前将其提交到数据库。如果物化捕获某个运行时它已超出 [misfire 宽限期](#misfire-policy)，则由该调度的 misfire 策略处理，而不是按原样记录。
2. **执行（execution）**。调度器会提前最多一个检查间隔认领每条已记录的运行，确保其他实例无法夺取，并在计划时刻启动工作流。
3. **恢复（recovery）**。如果实例认领了某个运行却在完成前停止（例如崩溃后），*清理器（reaper）*会释放该运行，让其他实例可以接手。
4. **保留（retention）**。调度器会把已完成的运行作为近期历史保留一段时间，然后删除，以保持表体积可控。
5. **所有者对账（owner reconciliation）**。每条调度都有所有者，例如创建它的工作流。调度器会定期检查每个所有者是否仍然存在，并退役所有者已不存在的调度。参阅[所有者对账环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/scheduler/#所有者对账)。

在多实例场景下，每个 main 都会运行全部五个阶段。认领机制保证了这一点是安全的：由于每个运行只由一个实例认领，到处运行这些循环是在分摊负载，而不是重复工作。

## Misfire 策略 <a id="misfire-policy"></a>

运行一旦晚于其宽限期就算作错过（misfire）。宽限期默认取 `N8N_SCHEDULER_MISFIRE_GRACE`（默认一分钟）；自 n8n 2.36.0 起，从该版本开始添加的 Schedule Trigger 节点可以通过 **Missed Execution Grace Period (Seconds)** 节点选项设置自己的宽限期。当设置值低于实例推导出的最小值（基于 `N8N_SCHEDULER_EXECUTOR_INTERVAL` 和 `N8N_SCHEDULER_MATERIALIZATION_WINDOW`）时，n8n 会将其提升到该最小值，并限制其上限为 30 天。

错过的运行以及其后积压的运行如何处理，取决于触发器的 misfire 策略：

* **不运行错过的执行**（默认）。n8n 完全丢弃错过的运行积压，调度从它的下一次运行继续。这与内存调度器一致，后者从不会延迟补跑错过的触发。
* **运行最近一次错过的执行**。积压会合并为该节点的一次补跑，时间取其所有触发规则中最晚的错过时刻，然后调度继续。
* **按规则运行最近一次错过的执行**。与上一策略类似，但每条触发规则各自补跑，因此拥有多条触发规则的节点可以每条规则补跑一次。

自 n8n 2.36.0 起，从该版本开始添加的 Schedule Trigger 节点可以用 **If Execution Is Missed** 节点选项选择策略；参见 [Schedule Trigger 节点文档](/integrations/builtin/core-nodes/n8n-nodes-base-scheduletrigger/#node-options)。轮询类触发节点（例如 Google Sheets Trigger 或 Airtable Trigger）总是跳过错过的运行，轮询从下一次计划运行继续。

无论采用哪种策略，调度的时钟都会越过积压继续前进：没有任何策略会逐个重放积压。一次性调度没有下一次触发可供继续，因此补跑策略仍会延迟运行它，而跳过策略则会将其永久丢弃。

:::note
选择宽限期时，先从下限入手：`N8N_SCHEDULER_MISFIRE_GRACE` 应高于 `N8N_SCHEDULER_EXECUTOR_INTERVAL`，且至少为 `N8N_SCHEDULER_MATERIALIZATION_WINDOW`（不满足时 n8n 会在启动时发出警告）。在下限之上，把它设置为运行在被判为错过之前可容忍的最长延迟，例如你的实例上重启或 leader 更替所需的时间。按默认值，这是 60 秒或更多。
:::

## Schedule Trigger 计时（偏差） <a id="trigger-node-mode"></a>

在持久化调度器下，大多数 Schedule Trigger 调度的触发方式与内存中相同。上述实例级变化仍然适用：错过的运行遵循 misfire 策略，每个运行只由一个实例认领。在此基础上，有两种节奏在特定情况下与内存调度器不同：

* **"每 N 秒"和"每 N 分钟"**。`N8N_SCHEDULER_TRIGGER_NODE_MODE` 控制这些调度的触发方式。这是该设置唯一影响的节奏。
* **"每 N 小时""天""周"或"月"**。这两种模式下，它们在日常使用中的触发方式与之前相同。持久化调度器能比内存调度器更正确地处理几个罕见的日历边界情况：闰年、一年的第 53 周，以及夏令时切换——在这些情况下内存调度器可能会偏移一个周期。

`N8N_SCHEDULER_TRIGGER_NODE_MODE` 有两个取值：

* `new`（自 n8n 2.45.0 起为默认值）：运行之间间隔固定的秒数，从你发布工作流的时刻起算，而不是按时钟边界。例如，在每分钟第 7 秒发布，"每 30 秒"的运行会落在 :37、下一分钟的 :07，以此类推。间隔始终保持为你设置的值，包括跨分钟边界，因此"每 7 秒"不会漂移。
* `legacy`（n8n 2.45.0 之前的默认值）：运行按时钟边界触发，与内存调度器相同。"每 30 秒"在每分钟的 :00 和 :30 触发。该模式在每分钟开头重新开始，因此不能整除 60 的间隔会在分钟边界处留下不均匀的间隙。"每 7 秒"在 :00、:07、:14 一直到 :56 触发，然后跳回 :00，形成 4 秒而不是 7 秒的间隙。

要保持与时钟对齐的计时，请设置 `N8N_SCHEDULER_TRIGGER_NODE_MODE=legacy`。这会保持持久化调度器开启。n8n 2.45.0 弃用了 `legacy` 模式和此变量，未来版本将移除它们。如果你已把该变量设为 `new`，可以直接移除。

:::note
`N8N_SCHEDULER_TRIGGER_NODE_MODE` 只影响"每 N 秒"和"每 N 分钟"调度。其他所有节奏（包括原生 cron 表达式）在两种取值下的触发方式都相同。
:::

## 轮询触发器

开启 [`N8N_SCHEDULER_POLL_TRIGGERS_ENABLED`](#turn-on) 后，轮询触发器的每个轮询时刻都会作为一条独立的持久化调度运行：轮询与任何其他运行一样能在重启后存活，并分摊到各实例。轮询触发器有三个特有行为：

* **错过的轮询总是被跳过**。轮询会获取自上次运行以来的所有新数据，补跑轮询只会重复同样的获取。参阅[Misfire 策略](#misfire-policy)。
* **轮询偶尔可能运行两次**。调度器保证每个派发的轮询至少运行一次，但不保证只运行一次。轮询可能重复，例如某实例停滞而由另一实例接管时。请开启[持久化轮询游标](#持久化轮询游标)，让重复的轮询不会丢失或重复处理条目。
* **运行过久的轮询会被放弃**。自 n8n 2.37.0 起，运行时间超过 [`N8N_SCHEDULER_POLL_TIMEOUT`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/scheduler/#轮询触发器)（默认 45 秒）的轮询会被放弃。n8n 不再等待它，也不记录任何内容：游标保持原位，下一次轮询会覆盖同样的范围，因此不会丢失数据。这可以防止轮询卡在一个永不响应的服务上。持续超时的轮询会被视为失败，n8n 会以逐渐拉大的间隔重新轮询，而不是不断冲击一个跟不上节奏的服务。请将超时保持在 `N8N_SCHEDULER_LEASE_DURATION` 以下，这样被放弃的轮询就不可能在其他实例接管其运行时仍在运行。超时达到租约时长时，n8n 会在启动时发出警告。

### 持久化轮询游标

每个轮询触发器节点都维护一个游标：记录它已经读取到哪里，使每次轮询只获取新数据。默认情况下，n8n 把游标存储在工作流的静态数据中，并与轮询产生的执行分开保存。如果实例在两次保存之间崩溃，或者两个实例同时轮询同一个节点，游标和执行就会失去同步，工作流要么跳过条目，要么重复处理。

自 n8n 2.36.0 起，将 `N8N_POLLER_DURABLE_CURSORS_ENABLED` 设为 `true` 可以避免这种情况。此时 n8n 会把每个节点的游标保存在各自的数据库表中，并与执行一起保存，因此一轮轮询要么完整发生，要么根本没有发生。只要轮询触发器运行在持久化调度器上，n8n 就建议开启它。

自 n8n 2.37.0 起，该设置只有在 `N8N_SCHEDULER_ENABLED`、`N8N_SCHEDULER_POLL_TRIGGERS_ENABLED` 和 `N8N_USE_WORKFLOW_PUBLICATION_SERVICE` 全部开启时才生效。任何一项关闭时，n8n 会在启动时记录警告，游标仍保留在工作流静态数据中。

开启后可以预期：

* **切换是安全的**。节点下一次轮询会把它当前的游标迁移到新表中，不会重复获取或跳过任何数据。
* **n8n 会先检查你的工作流（仅 n8n 2.36）**。启动时，n8n 会扫描每个活跃工作流的已发布版本，查找重复或缺失的触发器节点 ID。如果发现问题，或无法扫描某个工作流，n8n 会关闭持久化轮询游标，让整个实例的轮询触发器留在内存调度器上，并记录一条错误，指出受影响的工作流及修复方法。
* **重新关闭不会回退**。游标仍留在各自的表中，只是不再与执行一起保存。
* **可以观察游标保存**。通过 `N8N_METRICS_INCLUDE_POLL_TRIGGER_METRICS` 开启[轮询触发器指标](#轮询触发器指标)。

:::caution
请将 `N8N_POLLER_DURABLE_CURSORS_ENABLED` 与 `N8N_SCHEDULER_POLL_TRIGGERS_ENABLED` 一起开启。在游标仍存于工作流静态数据的情况下让轮询触发器运行在持久化调度器上，会有条目丢失或重复的风险。
:::

## 可观测性

持久化调度器在 `/metrics` 端点上暴露 Prometheus 指标，让你能判断运行是否按时启动、是否成功，以及队列是否在消化。用两个环境变量开启：

```bash
export N8N_METRICS=true
export N8N_METRICS_INCLUDE_SCHEDULER_METRICS=true
```

只有 main 实例会发出调度器指标。端点本身的搭建请参阅[启用 Prometheus 指标](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/enable-prometheus-metrics/)。指标的图表化请参阅[用 Grafana 可视化指标](/deploy/host-n8n/keep-n8n-running/visualize-metrics-with-grafana/)；n8n 发布了一个[现成的持久化调度器仪表盘](https://github.com/n8n-io/n8n-observability/tree/main/dashboards/grafana/n8n-scheduler)，每个面板都附带建议操作。

n8n 自身的维护任务有独立的指标集，由 `N8N_METRICS_INCLUDE_SYSTEM_TASK_METRICS` 控制。无论它们运行在持久化调度器还是内存定时器上，都会被覆盖。参阅[系统任务](/deploy/host-n8n/configure-n8n/system-tasks/)。

指标名中有两个词需要解释一下。*task* 是调度器记录在数据库中的运行；*occurrence* 是调度器从某条调度计算出来的运行，一旦被物化记录就成为 task。大多数序列都带一个 `task_type` 标签，取值为 `workflow:schedule-trigger` 或 `workflow:poll-trigger`，便于区分 Schedule Trigger 节点和轮询触发器。

### 队列健康

这四个仪表（gauge）是队列的快照，每次抓取都会重新读取。它们描述的是整个集群，因此每个 main 报告的值相同：聚合时用 `max` 或 `avg`，绝不要用 `sum`。

| 指标                                       | 含义                                                                                                                                                             |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `n8n_scheduler_tasks_pending`              | 有多少已记录的运行在等待。它反映的是你有多少条调度，因此要看趋势而不是绝对数值。                                                                                      |
| `n8n_scheduler_tasks_due`                  | 有多少已记录的运行已过时刻但尚未开始。应接近零。                                                                                                                  |
| `n8n_scheduler_tasks_running`              | 当前集群各实例已认领并正在运行的运行数量。                                                                                                                        |
| `n8n_scheduler_oldest_pending_age_seconds` | 最早到期的运行落后了多少。这是最清晰的积压信号：`0` 表示没有到期等待的运行，数值攀升表示调度器跟不上了。                                                          |

每次抓取只对数据库查询一次以获取这四个仪表。`N8N_METRICS_SCHEDULER_INTERVAL`（默认 20 秒）会缓存该查询，因此过密的抓取间隔也不会反复冲击调度器读取的表。

### 运行吞吐量与失败

计数器和直方图记录的是每个 main 自身的工作，要求集群总量时请在各 main 之间求和。

| 指标                                      | 类型      | 说明                                                                                                                                                                                                                                                                                                    |
| ----------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `n8n_scheduler_tasks_dispatched_total`    | Counter   | 调度器交给处理器启动的运行数量，即你的调度吞吐量。                                                                                                                                                                                                                                                      |
| `n8n_scheduler_tasks_completed_total`     | Counter   | 达到最终结果的运行数量，按 `result` 标签分为 `success` 或 `failure`。失败占比上升指向工作流或数据库的问题，而不是调度器。                                                                                                                                                                               |
| `n8n_scheduler_task_retries_total`        | Counter   | 调度器排入队列等待再次尝试的失败运行数量。                                                                                                                                                                                                                                                              |
| `n8n_scheduler_tasks_reclaimed_total`     | Counter   | 清理器从已认领但中途停止的实例那里收回的运行数量。数值上升意味着实例正在崩溃或在运行中途丢失认领。                                                                                                                                                                                                       |
| `n8n_scheduler_tasks_lease_lost_total`    | Counter   | 在另一个实例已收回其认领之后才完成的运行数量，因此同一运行可能已执行两次。按 `task_type` 拆分。对轮询触发器而言，这是跨实例重叠的信号；发生时[持久化轮询游标](#持久化轮询游标)能保持游标正确。                                                                                                          |
| `n8n_scheduler_tasks_dead_lettered_total` | Counter   | n8n 在 `N8N_SCHEDULER_MAX_ATTEMPTS` 次尝试后放弃的运行数量。每一个都是从未发生的运行，因此任何增长都应视为警报。                                                                                                                                                                                        |
| `n8n_scheduler_dispatch_lag_seconds`      | Histogram | 每个运行从到期到启动之间等待了多久。关注高百分位：p99 与 p50 拉开差距，说明是一部分运行停滞了，而不是整个队列变慢。                                                                                                                                                                                     |

### 后台过程

这些计数器覆盖让队列持续运转的[五个阶段](#how-it-works)。当某个阶段停止工作时它们最有用。

| 指标                                           | 类型    | 说明                                                                                                                                                                                                                               |
| ---------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `n8n_scheduler_occurrences_materialized_total` | Counter | 调度器写入数据库的即将到来的运行数量。在有已发布调度的情况下一直停在 0，说明物化已停止。                                                                                                                                           |
| `n8n_scheduler_jobs_deferred_total`            | Counter | 物化无法规划并将重试的调度数量，例如包含无法读取的表达式的调度。                                                                                                                                                                   |
| `n8n_scheduler_occurrences_misfired_total`     | Counter | 被 [Misfire 策略](#misfire-policy)丢弃而没有记录的到期运行数量，按 `task_type` 和丢弃它们的 `policy` 拆分。停机后会出现尖峰；持续增长则说明运行经常迟到。                                                                          |
| `n8n_scheduler_occurrences_retired_total`      | Counter | 调度器因被补跑运行取代而丢弃的已记录运行数量。                                                                                                                                                                                     |
| `n8n_scheduler_occurrences_missed_total`       | Counter | 超过截止时刻仍无人认领、被清理器标记为错过的已记录运行数量。                                                                                                                                                                       |
| `n8n_scheduler_tasks_pruned_total`             | Counter | 保留策略删除的已完成运行数量。如果一直不增长，调度器表会持续膨胀。                                                                                                                                                                 |
| `n8n_scheduler_jobs_quarantined_total`         | Counter | 因所有者已不存在而被所有者对账停止的调度数量。自 n8n 2.39.0 起可用。                                                                                                                                                               |
| `n8n_scheduler_orphaned_jobs_deleted_total`    | Counter | 所有者持续缺失并超过隔离宽限期后，被所有者对账删除的已停止调度数量。自 n8n 2.39.0 起可用。                                                                                                                                         |
| `n8n_scheduler_jobs_revived_total`             | Counter | 因所有者最终确实存在而被所有者对账恢复的已停止调度数量。自 n8n 2.39.0 起可用。                                                                                                                                                     |

### 轮询触发器指标

轮询触发器有自己的指标集，由独立开关 `N8N_METRICS_INCLUDE_POLL_TRIGGER_METRICS` 控制，与上面的调度器指标相互独立：

```bash
export N8N_METRICS=true
export N8N_METRICS_INCLUDE_POLL_TRIGGER_METRICS=true
```

只有 main 实例会发出这些指标。它们来自轮询引擎本身而非调度器，因此即使持久化调度器没有派发你的轮询也能工作。与调度器计数器一样，它们记录每个 main 自身的轮询：求集群总量时请在各 main 之间求和。n8n 为它们发布了一个[现成的轮询触发器仪表盘](https://github.com/n8n-io/n8n-observability/tree/main/dashboards/grafana/n8n-poll-triggers)。

| 指标                                              | 类型      | 说明                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `n8n_poll_trigger_duration_seconds`               | Histogram | 每次轮询耗时，按 `node_type` 和 `status` 拆分。耗时随时间变长的轮询正在逼近自己的间隔。一旦耗时越过该间隔，轮询就开始重叠。                                                                                                                                                                                                                |
| `n8n_poll_trigger_errors_total`                   | Counter   | 抛出错误的轮询数量，按 `node_type` 和 `kind` 标签（`auth`、`rate_limited` 或 `thrown`）拆分。`auth` 指向失效的凭据，`rate_limited` 指向轮询频率超过服务允许的上限。                                                                                                                                                                        |
| `n8n_poll_trigger_overlapping_ticks_total`        | Counter   | 在同一进程中上一个轮询尚未结束时就开始的轮询数量。跨实例的重叠则体现在 `n8n_scheduler_tasks_lease_lost_total` 中。                                                                                                                                                                                                                          |
| `n8n_poll_trigger_timeouts_total`                 | Counter   | 持久化调度器因运行时间超过 `N8N_SCHEDULER_POLL_TIMEOUT` 而放弃的轮询数量，按 `node_type` 拆分。被放弃的轮询不记录任何内容，下一次轮询会覆盖同样的窗口。持续增长说明被轮询的服务响应慢于超时。只有持久化调度器会放弃轮询，因此在内存调度器上该值始终为 0。自 n8n 2.37.0 起可用。 |
| `n8n_poll_trigger_cursor_commits_total`           | Counter   | 已完成的游标保存次数，按 `operation`（`with_execution` 或 `cursor_only`）和 `result` 拆分。`result` 为 `fence_rejected` 表示一个过期的轮询失去了认领、未被允许推进游标，这正是保护机制在起作用；`result` 为 `failure` 表示保存本身失败。                                                                                                     |
| `n8n_poll_trigger_cursor_commit_duration_seconds` | Histogram | 每次游标保存耗时，带有相同的 `operation` 和 `result` 标签。                                                                                                                                                                                                                                                                                                                                                |

这两个游标指标跟踪专用游标表。开启[持久化轮询游标](#持久化轮询游标)后，节点会从它的第一次轮询起开始报告这些指标。关闭该设置后它们仍会继续报告，因为节点的游标仍留在表中。

以上所有名称均假设使用默认的 `n8n_` 指标前缀。如果你设置了 `N8N_METRICS_PREFIX`，请替换为你自己的前缀。

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)

