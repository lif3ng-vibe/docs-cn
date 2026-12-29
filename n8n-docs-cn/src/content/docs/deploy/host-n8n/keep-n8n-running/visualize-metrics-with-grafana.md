---
title: "用 Grafana 可视化指标"
---


先在 n8n 中启用 Prometheus 指标端点，再通过 Prometheus 实例接入 Grafana，即可将 n8n 数据可视化。按照本指南操作前，请先参阅[启用 Prometheus 指标](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/enable-prometheus-metrics/)。

:::note
**功能可用性**

`/metrics` 端点适用于：

* **自托管**：所有版本

n8n Cloud 不提供该端点。
:::

## 可复用的仪表盘模板 <a id="reusable-dashboard-templates"></a>

为 n8n 实例启用 Prometheus 指标后，你接下来往往要构建仪表盘来观察这些指标。

n8n 在这个 GitHub 项目中为多种受支持的 Prometheus 指标发布了可复用的 Grafana 仪表盘：[n8n-observability](https://github.com/n8n-io/n8n-observability)

## 配置 Prometheus 抓取 n8n <a id="configure-prometheus-to-scrape-n8n"></a>

Prometheus 按计划抓取 n8n 的 `/metrics` 端点并存储数据，Grafana 再查询 Prometheus 将其展示出来。

在 `prometheus.yml` 中添加一个指向 n8n 实例的抓取任务：

```yaml
scrape_configs:
  - job_name: n8n
    static_configs:
      - targets:
          - <n8n-host>:<n8n-port>
    metrics_path: /metrics
```

把 `<n8n-host>` 和 `<n8n-port>` 替换为你的 n8n 实例地址。n8n 默认端口是 `5678`。

编辑完成后，重新加载或重启 Prometheus 以应用变更。

## 将 Prometheus 添加为 Grafana 数据源 <a id="add-prometheus-as-a-grafana-data-source"></a>

1. 在 Grafana 中，进入 **连接**（Connections）> **数据源**（Data sources）。
2. 选择 **添加新数据源**。
3. 选择 **Prometheus**。
4. 将 **Prometheus 服务器 URL** 设置为你的 Prometheus 实例地址，例如 `http://prometheus:9090`。
5. 选择 **保存并测试**。

Grafana 会显示成功消息，确认连接正常。

## Webhook 可观测性 <a id="webhook-observability"></a>

:::note
**功能可用性**

Webhook 可观测性自 n8n 2.28.0 起可用。
:::

n8n 会为每次 webhook 调用暴露一个 `n8n_webhook_request_duration_seconds` 直方图。启用以下环境变量即可采集：

| 变量                                  | 默认值  | 说明                                                                                                                        |
| ------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------- |
| `N8N_METRICS_INCLUDE_WEBHOOK_METRICS` | `false` | 暴露 `n8n_webhook_request_duration_seconds` 直方图。                                                                        |
| `N8N_METRICS_INCLUDE_WORKFLOW_INFO`   | `false` | 暴露 `n8n_workflow_info` Gauge，提供人类可读的工作流名称。参见[工作流名称查询](#workflow-name-lookup)。                      |

你可以在 n8n-observability 项目中找到适用于该直方图的[现成仪表盘](https://github.com/n8n-io/n8n-observability/tree/main/dashboards/grafana/n8n-webhook-executions)。

### 该指标记录什么 <a id="what-the-metric-tracks"></a>

`n8n_webhook_request_duration_seconds` 是一个 Prometheus 直方图。对每次 webhook 调用，n8n 都会记录请求耗时（从"收到请求"到"发出响应"的时间）。该指标为每种标签组合暴露三个时间序列：

| 时间序列                | 说明                                                                  |
| ----------------------- | --------------------------------------------------------------------- |
| `_bucket{le="<bound>"}` | 在 `<bound>` 秒内完成的请求的累计计数。                               |
| `_sum`                  | 所有请求消耗的总秒数。                                                |
| `_count`                | 请求总数。                                                            |

每个时间序列都带有以下标签：

| 标签           | 示例               | 说明                                            |
| -------------- | ------------------ | ----------------------------------------------- |
| `method`       | `GET`              | 传入请求的 HTTP 方法。                          |
| `status_code`  | `200`              | n8n 返回的 HTTP 状态码。                        |
| `webhook_path` | `294febd8-…`       | 标识 webhook 端点的 UUID 路径。                 |
| `workflow_id`  | `KhcGg7EmAMoa7Bmv` | 该 webhook 所属工作流的 ID。                    |

### 仪表盘创意 <a id="dashboard-ideas"></a>

| 面板                            | PromQL                                                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 每个工作流的请求速率            | `sum by (workflow_id) (rate(n8n_webhook_request_duration_seconds_count[5m]))`                                |
| 所有 webhook 的 p95 延迟        | `histogram_quantile(0.95, sum by (le) (rate(n8n_webhook_request_duration_seconds_bucket[5m])))`              |
| 每个工作流的 p95 延迟           | `histogram_quantile(0.95, sum by (le, workflow_id) (rate(n8n_webhook_request_duration_seconds_bucket[5m])))` |
| 错误率（非 2xx）                | `sum by (workflow_id) (rate(n8n_webhook_request_duration_seconds_count{status_code!="2.."}[5m]))`            |
| 平均请求耗时                    | `rate(n8n_webhook_request_duration_seconds_sum[5m]) / rate(n8n_webhook_request_duration_seconds_count[5m])`  |

## 表单提交可观测性 <a id="form-submission-observability"></a>

:::note
**功能可用性**

表单提交可观测性自 n8n 2.28.0 起可用。
:::

n8n 会为每次表单提交暴露一个 `n8n_form_submission_duration_seconds` 直方图。启用以下环境变量即可采集：

| 变量                                | 默认值  | 说明                                                                                                                        |
| ----------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------- |
| `N8N_METRICS_INCLUDE_FORM_METRICS`  | `false` | 暴露 `n8n_form_submission_duration_seconds` 直方图。                                                                        |
| `N8N_METRICS_INCLUDE_WORKFLOW_INFO` | `false` | 暴露 `n8n_workflow_info` Gauge，提供人类可读的工作流名称。参见[工作流名称查询](#workflow-name-lookup)。                      |

你可以在 n8n-observability 项目中找到适用于该直方图的[现成仪表盘](https://github.com/n8n-io/n8n-observability/tree/main/dashboards/grafana/n8n-form-executions)。

### 该指标记录什么 <a id="what-the-metric-tracks"></a>

`n8n_form_submission_duration_seconds` 是一个 Prometheus 直方图。对每次表单提交，n8n 会记录从"用户点击提交"到"用户看到提交反馈"的耗时。该指标为每种标签组合暴露三个时间序列：

| 时间序列                | 说明                                                                     |
| ----------------------- | ------------------------------------------------------------------------ |
| `_bucket{le="<bound>"}` | 在 `<bound>` 秒内完成的提交的累计计数。                                  |
| `_sum`                  | 处理所有提交消耗的总秒数。                                               |
| `_count`                | 提交总数。                                                               |

每个时间序列都带有以下标签：

| 标签          | 示例               | 说明                                         |
| ------------- | ------------------ | -------------------------------------------- |
| `status_code` | `200`              | n8n 返回的 HTTP 状态码。                     |
| `form_path`   | `b395d2e2-…`       | 标识表单端点的 UUID 路径。                   |
| `workflow_id` | `qTzTyGlEROwSuVlY` | 该表单所属工作流的 ID。                      |

:::note
**无 method 标签**

表单提交不包含 `method` 标签，因为 n8n 只接受通过 `POST` 提交的表单数据。
:::

### 仪表盘创意 <a id="dashboard-ideas"></a>

| 面板                                 | PromQL                                                                                                       |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| 每个工作流的提交速率                 | `sum by (workflow_id) (rate(n8n_form_submission_duration_seconds_count[5m]))`                                |
| 所有表单的 p95 处理时长              | `histogram_quantile(0.95, sum by (le) (rate(n8n_form_submission_duration_seconds_bucket[5m])))`              |
| 每个工作流的 p95 处理时长            | `histogram_quantile(0.95, sum by (le, workflow_id) (rate(n8n_form_submission_duration_seconds_bucket[5m])))` |
| 错误率（非 2xx）                     | `sum by (workflow_id) (rate(n8n_form_submission_duration_seconds_count{status_code!="2.."}[5m]))`            |
| 平均处理时长                         | `rate(n8n_form_submission_duration_seconds_sum[5m]) / rate(n8n_form_submission_duration_seconds_count[5m])`  |

## 持久化调度器可观测性

n8n 为[持久化调度器](/deploy/host-n8n/configure-n8n/durable-scheduler/)暴露队列深度、调度延迟、分发、重试和死信指标。通过 `N8N_METRICS_INCLUDE_SCHEDULER_METRICS` 启用它们，各项指标的含义参见[持久化调度器可观测性](/deploy/host-n8n/configure-n8n/durable-scheduler/#可观测性)。n8n 还为这些指标发布了[现成的仪表盘](https://github.com/n8n-io/n8n-observability/tree/main/dashboards/grafana/n8n-scheduler)。

## 轮询触发器可观测性

n8n 为[轮询触发器](/deploy/host-n8n/configure-n8n/durable-scheduler/#轮询触发器)暴露轮询耗时、轮询错误、重叠和游标提交指标。通过 `N8N_METRICS_INCLUDE_POLL_TRIGGER_METRICS` 启用它们，各项指标的含义参见[轮询触发器指标](/deploy/host-n8n/configure-n8n/durable-scheduler/#轮询触发器指标)。n8n 还为这些指标发布了[现成的仪表盘](https://github.com/n8n-io/n8n-observability/tree/main/dashboards/grafana/n8n-poll-triggers)。

## 系统任务可观测性

n8n 为自身的[系统任务](/deploy/host-n8n/configure-n8n/system-tasks/)（即清理和压缩数据的维护作业）暴露运行时长、最近成功、进行中、跳过和计时器滞后指标。通过 `N8N_METRICS_INCLUDE_SYSTEM_TASK_METRICS` 启用它们，各项指标的含义参见[系统任务可观测性](/deploy/host-n8n/configure-n8n/system-tasks/#可观测性)。n8n 还为这些指标发布了[现成的仪表盘](https://github.com/n8n-io/n8n-observability/tree/main/dashboards/grafana/n8n-system-tasks)。

## 工作流名称查询 <a id="workflow-name-lookup"></a>

:::note
**功能可用性**

工作流名称查询自 n8n 2.28.0 起可用。
:::

启用 `N8N_METRICS_INCLUDE_WORKFLOW_INFO` 后，n8n 会为每个工作流暴露一个 Gauge：

```
n8n_workflow_info{workflow_id="VaQPuPmx9tPpo6BX",workflow_name="My workflow"} 1
```

通过 `workflow_id` 把它与其他任意 n8n 指标关联起来，就能在 Grafana 面板中用人类可读的名称替换晦涩的 ID。例如，按工作流名称展示 webhook 请求速率：

```promql
sum by (workflow_name) (
  rate(n8n_webhook_request_duration_seconds_count[5m])
  * on(workflow_id) group_left(workflow_name)
  n8n_workflow_info
)
```

## 相关资源

* [保持 n8n 运行](/deploy/host-n8n/keep-n8n-running/)
* [设置日志](/deploy/host-n8n/keep-n8n-running/set-up-logging/)
* [监控 n8n](/deploy/host-n8n/keep-n8n-running/monitor-n8n/)
* [排查执行计数问题](/deploy/host-n8n/keep-n8n-running/troubleshoot-execution-counts/)
* [备份与恢复](/deploy/host-n8n/keep-n8n-running/backup-and-restore/)
* [更新 n8n](/deploy/host-n8n/keep-n8n-running/update-n8n/)
* [用 OpenTelemetry 追踪执行](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/)
