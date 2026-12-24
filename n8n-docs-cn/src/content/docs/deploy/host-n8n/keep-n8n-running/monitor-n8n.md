---
title: "Monitor n8n"
description: "Get metrics for a health check"
---


Get metrics for a health check

There are three API endpoints you can call to check the status of your instance: `/healthz`, `healthz/readiness`, and `/metrics`.

## healthz and healthz/readiness <a id="healthz-and-healthzreadiness"></a>

The `/healthz` endpoint returns a standard HTTP status code. 200 indicates the instance is reachable. It doesn't indicate DB status. It's available for both self-hosted and Cloud users.

Access the endpoint:

```
<your-instance-url>/healthz
```

The `/healthz/readiness` endpoint is similar to the `/healthz` endpoint, but it returns a HTTP status code of 200 if the DB is connected and migrated and therefore the instance is ready to accept traffic.

Access the endpoint:

```
<your-instance-url>/healthz/readiness
```

:::note
**Customizing health check endpoints**

You can customize the health check endpoint path using the [`N8N_ENDPOINT_HEALTH`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/endpoints/) environment variable.
:::

## metrics <a id="metrics"></a>

The `/metrics` endpoint provides more detailed information about the current status of the instance.

Access the endpoint:

```
<your-instance-url>/metrics
```

:::note
**Feature availability**

The `/metrics` endpoint is available on:

* **Self-hosted:** All editions

It isn't available on n8n Cloud.
:::

## How do I enable metrics and health checks? <a id="enable-metrics-and-health-checks-for-self-hosted-n8n"></a>

The `/metrics` endpoint is disabled by default. The health endpoint is always enabled on the main n8n server. For worker servers in [queue mode](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/), the health endpoint is disabled by default.

To enable them, configure your n8n instance:

```shell
# metrics <a id="metrics"></a>
N8N_METRICS=true
# healthz <a id="healthz"></a>
QUEUE_HEALTH_CHECK_ACTIVE=true
```

Refer to [Configuration methods](/deploy/host-n8n/configure-n8n/basic-configuration/) for more information on how to configure your instance using environment variables.

To diagnose missing execution counts, [enable and check execution ledger metrics](/deploy/host-n8n/keep-n8n-running/troubleshoot-execution-counts/#execution-ledger-metrics).

## Related resources

* [Keep n8n running](/deploy/host-n8n/keep-n8n-running/)
* [Set up logging](/deploy/host-n8n/keep-n8n-running/set-up-logging/)
* [Troubleshoot execution counts](/deploy/host-n8n/keep-n8n-running/troubleshoot-execution-counts/)
* [Visualize metrics with Grafana](/deploy/host-n8n/keep-n8n-running/visualize-metrics-with-grafana/)
* [Back up and restore](/deploy/host-n8n/keep-n8n-running/backup-and-restore/)
* [Update n8n](/deploy/host-n8n/keep-n8n-running/update-n8n/)
* [Trace executions with OpenTelemetry](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/)

