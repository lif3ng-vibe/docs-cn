---
title: "监控 n8n"
description: "获取用于健康检查的指标"
---


获取用于健康检查的指标

有三个 API 端点可以用来检查实例状态：`/healthz`、`healthz/readiness` 和 `/metrics`。

## healthz 和 healthz/readiness <a id="healthz-and-healthzreadiness"></a>

`/healthz` 端点返回标准 HTTP 状态码。200 表示实例可达，但不反映数据库状态。自托管用户和 Cloud 用户都可以使用它。

访问该端点：

```
<your-instance-url>/healthz
```

`/healthz/readiness` 端点与 `/healthz` 类似，但当数据库已连接并完成迁移、实例已就绪可以接收流量时，它返回 200 状态码。

访问该端点：

```
<your-instance-url>/healthz/readiness
```

:::note
**自定义健康检查端点**

你可以用 [`N8N_ENDPOINT_HEALTH`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/endpoints/) 环境变量自定义健康检查端点路径。
:::

## metrics <a id="metrics"></a>

`/metrics` 端点提供关于实例当前状态更详细的信息。

访问该端点：

```
<your-instance-url>/metrics
```

:::note
**功能可用性**

`/metrics` 端点可用于：

* **自托管**：所有版本

n8n Cloud 不提供该功能。
:::

## 如何启用指标与健康检查？ <a id="enable-metrics-and-health-checks-for-self-hosted-n8n"></a>

`/metrics` 端点默认关闭。健康端点在主 n8n 服务器上始终开启；[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)下的 worker 服务器则默认关闭。

要启用它们，请这样配置你的 n8n 实例：

```shell
# metrics <a id="metrics"></a>
N8N_METRICS=true
# healthz <a id="healthz"></a>
QUEUE_HEALTH_CHECK_ACTIVE=true
```

关于如何用环境变量配置实例的更多信息，请参阅[配置方法](/deploy/host-n8n/configure-n8n/basic-configuration/)。

要诊断执行计数缺失的问题，请[启用并查看执行台账指标](/deploy/host-n8n/keep-n8n-running/troubleshoot-execution-counts/#执行账本指标)。

## 相关资源

* [让 n8n 持续运行](/deploy/host-n8n/keep-n8n-running/)
* [设置日志](/deploy/host-n8n/keep-n8n-running/set-up-logging/)
* [排查执行计数问题](/deploy/host-n8n/keep-n8n-running/troubleshoot-execution-counts/)
* [用 Grafana 可视化指标](/deploy/host-n8n/keep-n8n-running/visualize-metrics-with-grafana/)
* [备份与恢复](/deploy/host-n8n/keep-n8n-running/backup-and-restore/)
* [更新 n8n](/deploy/host-n8n/keep-n8n-running/update-n8n/)
* [用 OpenTelemetry 追踪执行](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/)

