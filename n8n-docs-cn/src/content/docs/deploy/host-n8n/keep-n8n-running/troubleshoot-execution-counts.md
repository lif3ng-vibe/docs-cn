---
title: "排查执行计数问题"
description: "排查自托管 n8n 上执行计数缺失的问题，监控执行账本，并重放已搁置的行。"
---


排查自托管 n8n 上执行计数缺失的问题，监控执行账本，并重放已搁置的行。

工作流运行时，n8n 并不会立即更新执行计数，而是把每次执行记录到执行账本（execution ledger）中，之后再计入计数。这些计数决定了 n8n 为你的许可证上报的用量，以及[工作流执行上限](/administer/policies-and-limits/limit-workflow-executions/)的用量。它们也会出现在 [Prometheus `/metrics` 端点](/deploy/host-n8n/keep-n8n-running/monitor-n8n/#metrics)的 `n8n_production_executions`、`n8n_production_root_executions` 和 `n8n_manual_executions` 指标中。

如果你的工作流已经运行，但这些计数低于预期，说明 n8n 要么尚未处理这些执行，要么在出错后把它们搁置了。通过本页可以判断属于哪种情况，并在不重新运行工作流的前提下恢复被搁置的执行。

:::note
**功能可用性**

`execution-ledger:replay` 命令与已搁置行指标自 n8n 3.7.0 起可用。该版本还默认启用了 `execution-ledger` 和 `execution-limits` 模块。
:::

执行账本记录工作流执行的开始与结束时间。它不是工作流运行列表，也不是执行数据的备份。本页使用以下术语：

* **Fold**：分批处理账本记录并更新计数的后台任务。
* **步骤**（step）：由 Fold 保持最新的一项计数，例如工作流统计。参见 [Fold 步骤](#fold-步骤)。
* **已注册步骤**：因所属模块已启用，n8n 可以在你的实例上运行的步骤。
* **已搁置**（parked）：某步骤在重试后再次失败时被搁置的行，或在滚动升级期间，主实例无法读取由较新主实例写入的值时被搁置的行。已搁置的行会等待你重放。

## Fold 步骤

执行账本的 Fold 会把每一批记录交由一个或多个*步骤*处理。每个步骤各自保持自己的计数最新，某个步骤失败不会影响其他步骤。指标、日志和重放命令都会使用步骤名称：

| 步骤                    | 更新的内容                                                                                                       |
| ----------------------- | -------------------------------------------------------------------------------------------------------------- |
| `workflow_statistics`   | 工作流统计，n8n 用它计算许可证用量。                                                                           |
| `execution_limit_usage` | 执行上限的用量计数。除非你把 `execution-limits` 加入 `N8N_DISABLED_MODULES`，否则该步骤会一直运行。             |

## 排查执行计数缺失

查看[执行账本指标](#执行账本指标)，区分是积压还是计数错误：

| 现象                                                       | 处理方法                                                                                                                                                                                                     |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 最旧的未处理行越来越旧。                                   | 检查主实例日志中 `execution-ledger` 作用域下的错误。Fold 的处理速度跟不上了。重放不会处理积压中的行。                                                                                                         |
| 已搁置行指标显示某个 `step` 的计数非零。                   | 在日志中查找该步骤的错误并在重放前修复。当某步骤在重试后再次失败时，n8n 会为该步骤搁置（*park*）这一批记录。其他步骤仍可统计这些行。                                                                         |
| `step` 标签显示 `_unreadable`。                            | 先完成所有主实例的升级再重放。滚动升级期间，较旧的主实例可能无法识别较新主实例写入的值。                                                                                                                     |

如果你尚未启用指标，可以查看主实例日志。默认情况下，n8n 会在 `execution-ledger` 作用域下记录错误，并在 `step` 字段中带上失败步骤的名称。

:::caution
设置 `N8N_LOG_SCOPES=execution-ledger` 会隐藏该作用域之外的所有日志条目，包括 n8n 其他部分的错误。排查完成后请移除该设置。
:::

## 重放已搁置的执行账本行

重放只更新计数，不会重新运行工作流，也无需停止 n8n。请使用与主实例相同的 n8n 版本、数据库设置和已启用模块来运行 [Server CLI](/deploy/host-n8n/configure-n8n/use-the-command-line/#running-cli-commands)。

1. 修复失败原因，然后把指标或日志中的步骤名称传给 `--step`。例如，要恢复工作流统计，请使用 [Fold 步骤](#fold-步骤)表中的 `workflow_statistics` 步骤：

   ```shell
   n8n execution-ledger:replay --step workflow_statistics
   ```

   这只会更新指定名称的步骤，其他步骤不会重复统计同一批记录。

   对于 `_unreadable` 行，请等所有主实例完成升级后再运行：

   ```shell
   n8n execution-ledger:replay --step _unreadable
   ```

   n8n 会把现在能读取的行发送给每个已注册步骤。仍无法读取的行继续保持搁置状态。
2. 在 CLI 汇总输出中查看已重放和剩余的行数。重放只处理命令启动前 n8n 为所选步骤搁置的行。如果某一批失败，之前成功的批次仍保持已统计状态。修复错误后再次运行命令即可处理剩余的行。

如果命令提示某步骤未注册，请检查其模块是否已被禁用。如果该步骤已不再可用，就无法重放它的行。这些行会保持搁置状态直到过期。

## 已搁置行的保留期

n8n 每天清理一次过期的已搁置行。默认保留 430 天，以执行事件发生的时间为准，而不是 n8n 搁置该行的时间。你可以通过 [`N8N_EXECUTION_LEDGER_PARKED_RETENTION_DAYS`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/executions/) 调整保留期。

:::caution
请在已搁置行过期前重放它们。已清理的行无法重放，受影响的累计计数可能永久偏低。不要手动删除已搁置的行。
:::

## 执行账本指标

要在 [Prometheus `/metrics` 端点](/deploy/host-n8n/keep-n8n-running/monitor-n8n/#metrics)上暴露执行账本指标，请在主实例上设置以下两个变量：

```shell
N8N_METRICS=true
N8N_METRICS_INCLUDE_EXECUTION_LEDGER_METRICS=true
```

只有主实例会暴露这些指标。指标名称使用默认的 `n8n_` 前缀。

| 指标                                                       | 类型    | 含义                                                                                                                                     |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `n8n_execution_ledger_backlog_rows`                        | Gauge   | 对 Fold 尚未处理的行数的上限估计。                                                                                                       |
| `n8n_execution_ledger_backlog_oldest_row_age_seconds`      | Gauge   | 最旧未处理行的年龄（秒）。账本没有积压时为 0。                                                                                           |
| `n8n_execution_ledger_fold_last_success_timestamp_seconds` | Gauge   | 最近一次完成的 Fold 的 Unix 时间戳（秒），即使那次 Fold 没有处理任何行也会更新。已完成的 Fold 仍可能留下已搁置行。                        |
| `n8n_execution_ledger_fold_rows_total`                     | Counter | Fold 已处理的行数，包括被搁置的行。                                                                                                      |
| `n8n_execution_ledger_fold_step_failures_total{step}`      | Counter | 按步骤统计的失败尝试次数，包括失败的重试。统计的是尝试次数，不是行数。                                                                   |
| `n8n_execution_ledger_parked_rows{step}`                   | Gauge   | 按步骤统计的已搁置行数。包括 `_unreadable` 和未注册的步骤。                                                                              |

只有运行 Fold 的那个主实例会更新自己的时间戳和计数器。如果你运行多个主实例，对最近一次成功的 Fold 时间戳请跨实例取 `max()`，对每个 `_total` 计数器请取 `sum()`。

要在单个 n8n 部署中找出存在已搁置行的步骤，可使用以下 PromQL 查询。请用 `max` 而不是 `sum`，因为所有主实例读取的是同一份计数：

```promql
max by (step) (n8n_execution_ledger_parked_rows) > 0
```

已搁置行 Gauge 可能滞后实际变化最多 60 秒。某个步骤一旦没有已搁置行，其时间序列会直接消失，而不是报告 0。数据库中断期间，缓存计数过期后该 Gauge 可能报告 `NaN`。不要把未知计数当作 0。

## 相关资源

* [保持 n8n 运行](/deploy/host-n8n/keep-n8n-running/)
* [设置日志](/deploy/host-n8n/keep-n8n-running/set-up-logging/)
* [监控 n8n](/deploy/host-n8n/keep-n8n-running/monitor-n8n/)
* [用 Grafana 可视化指标](/deploy/host-n8n/keep-n8n-running/visualize-metrics-with-grafana/)
* [备份与恢复](/deploy/host-n8n/keep-n8n-running/backup-and-restore/)
* [更新 n8n](/deploy/host-n8n/keep-n8n-running/update-n8n/)
* [用 OpenTelemetry 追踪执行](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/)
