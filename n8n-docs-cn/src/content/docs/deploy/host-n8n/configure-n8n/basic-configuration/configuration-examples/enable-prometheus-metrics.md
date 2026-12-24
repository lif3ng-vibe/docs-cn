---
title: "启用 Prometheus 指标"
description: "启用 Prometheus 指标端点。"
---


启用 Prometheus 指标端点。

为了收集和暴露指标，n8n 使用 [prom-client](https://www.npmjs.com/package/prom-client) 库。

`/metrics` 端点默认关闭，可以通过 `N8N_METRICS` 环境变量启用。

:::caution
**不要把指标端点暴露到公网**

只应把 `/metrics` 端点暴露给消费 Prometheus 数据的内部服务。不要让它能从公共互联网访问，否则可能泄露 n8n 实例的敏感运维数据。
:::

```bash
export N8N_METRICS=true
```

关于暴露哪些指标和标签的配置，请参阅相应的[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/endpoints/)（`N8N_METRICS_INCLUDE_*`）。

`main` 和 `worker` 实例都可以暴露指标。

关于连接 Grafana 与 Prometheus 以可视化 n8n 指标的指南，请参阅 [Grafana](/deploy/host-n8n/keep-n8n-running/visualize-metrics-with-grafana/)。

## 队列指标 <a id="queue-metrics"></a>

要启用队列指标，把 `N8N_METRICS_INCLUDE_QUEUE_METRICS` 环境变量设为 `true`。可以用 `N8N_METRICS_QUEUE_METRICS_INTERVAL` 调整刷新频率。

n8n 从 Bull 收集这些指标，并在 main 实例上暴露。在 multi-main 部署中做聚合查询时，你可以用 `instance_role_leader` gauge 识别主节点：leader main 上为 `1`，其余为 `0`。

```
# HELP n8n_scaling_mode_queue_jobs_active Current number of jobs being processed across all workers in scaling mode. <a id="help-n8nscalingmodequeuejobsactive-current-number-of-jobs-being-processed-across-all-workers-in-scaling-mode"></a>
# TYPE n8n_scaling_mode_queue_jobs_active gauge <a id="type-n8nscalingmodequeuejobsactive-gauge"></a>
n8n_scaling_mode_queue_jobs_active 0

# HELP n8n_scaling_mode_queue_jobs_completed Total number of jobs completed across all workers in scaling mode since instance start. <a id="help-n8nscalingmodequeuejobscompleted-total-number-of-jobs-completed-across-all-workers-in-scaling-mode-since-instance-start"></a>
# TYPE n8n_scaling_mode_queue_jobs_completed counter <a id="type-n8nscalingmodequeuejobscompleted-counter"></a>
n8n_scaling_mode_queue_jobs_completed 0

# HELP n8n_scaling_mode_queue_jobs_failed Total number of jobs failed across all workers in scaling mode since instance start. <a id="help-n8nscalingmodequeuejobsfailed-total-number-of-jobs-failed-across-all-workers-in-scaling-mode-since-instance-start"></a>
# TYPE n8n_scaling_mode_queue_jobs_failed counter <a id="type-n8nscalingmodequeuejobsfailed-counter"></a>
n8n_scaling_mode_queue_jobs_failed 0

# HELP n8n_scaling_mode_queue_jobs_waiting Current number of enqueued jobs waiting for pickup in scaling mode. <a id="help-n8nscalingmodequeuejobswaiting-current-number-of-enqueued-jobs-waiting-for-pickup-in-scaling-mode"></a>
# TYPE n8n_scaling_mode_queue_jobs_waiting gauge <a id="type-n8nscalingmodequeuejobswaiting-gauge"></a>
n8n_scaling_mode_queue_jobs_waiting 0
```

如果你使用 [terraform-aws-n8n](https://github.com/n8n-io/terraform-aws-n8n) 模块在 AWS 上部署 n8n，包括 Bull 队列深度指标在内的模块专属配置请参阅[在 AWS 上配置企业版功能](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/use-enterprise-features-on-aws/#prometheus-metrics)。

## 相关资源

* [配置示例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)
