---
title: "Trace executions with OpenTelemetry"
description: "Send workflow and node execution traces from n8n to an OpenTelemetry collector."
---


Send workflow and node execution traces from n8n to an OpenTelemetry collector.

n8n can emit [OpenTelemetry](https://opentelemetry.io/) traces for workflow and node executions. Use these traces to monitor execution latency, debug failures, and track requests across services in your observability stack.

:::note
**Preview status**

OpenTelemetry tracing is in Preview from n8n 2.19.0 and may change in future releases. Avoid relying on it in production workflows. n8n plans to add OpenTelemetry-formatted metrics in a later release.
:::

Watch an overview of OpenTelemetry tracing in n8n:

[▶ Embedded video / content](https://www.youtube.com/embed/xOi8K_-GLRM)

## What you get <a id="what-you-get"></a>

When you turn on tracing, n8n exports two kinds of spans for each execution:

* **`workflow.execute`**: One span per workflow execution. It records the workflow ID, name, version, project, node count, execution mode, status, and any error type.
* **`node.execute`**: One span per node execution, nested inside its workflow span. It records the node ID, name, type, version, the number of input and output items, and the execution, workflow, and project it belongs to. From n8n 3.7.0, a [sub-node](/key-concept-glossary/#sub-node-n8n) span nests inside the span of the node that called it instead, such as an **AI Agent** node. Refer to [Span hierarchy](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/#span-hierarchy).

n8n exports a span when it ends. To see a run while it's still going, turn on [start spans](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/#start-spans).

Workflow, node, and [agent](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/#agent-tracing) spans are the only spans n8n exports by default. To add spans from other sources, such as expressions, refer to [Choose which spans n8n exports](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/).

n8n also continues a trace that an inbound webhook request started, and can add trace headers to outbound requests. Refer to [Propagate trace context](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context/).

To turn on tracing, refer to [Set up OpenTelemetry tracing](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/set-up-tracing/).

## In this section

* [Set up OpenTelemetry tracing](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/set-up-tracing/): turn on tracing, choose the OTLP protocol, and see how n8n reads the standard `OTEL_*` variables.
* [Choose which spans n8n exports](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/): see which spans reach your OTLP endpoint, reduce their volume, and turn on extra tracing sources.
* [Propagate trace context](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context/): link n8n traces to upstream callers and downstream services.
* [Add custom span attributes](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes/): add your own attributes to project, workflow, and node spans, or with an external hook.
* [Span reference](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/): look up how n8n nests spans and the attributes on each span, and read the span of a crashed execution.
* [Troubleshoot OpenTelemetry tracing](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/troubleshoot-tracing/): fix missing traces, spans, and attributes.

## Related resources <a id="related-resources"></a>

* [Keep n8n running](/deploy/host-n8n/keep-n8n-running/)
* [Logging in n8n](/deploy/host-n8n/keep-n8n-running/set-up-logging/)
* [Monitoring](/deploy/host-n8n/keep-n8n-running/monitor-n8n/)
* [Troubleshoot execution counts](/deploy/host-n8n/keep-n8n-running/troubleshoot-execution-counts/)
* [Visualize metrics with Grafana](/deploy/host-n8n/keep-n8n-running/visualize-metrics-with-grafana/)
* [Back up and restore](/deploy/host-n8n/keep-n8n-running/backup-and-restore/)
* [Update n8n](/deploy/host-n8n/keep-n8n-running/update-n8n/)
* [OpenTelemetry environment variables](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/)
* [W3C Trace Context specification](https://www.w3.org/TR/trace-context/)
* [W3C Baggage specification](https://www.w3.org/TR/baggage/)
* [OpenTelemetry Collector documentation](https://opentelemetry.io/docs/collector/)

