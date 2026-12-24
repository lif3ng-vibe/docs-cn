---
title: "在 AWS 上配置企业版功能"
description: "在 terraform-aws-n8n 模块中配置 S3 执行数据、Prometheus 指标、OpenTelemetry 追踪、日志流和外部密钥。"
---


在 terraform-aws-n8n 模块中配置 S3 执行数据、Prometheus 指标、OpenTelemetry 追踪、日志流和外部密钥。

[terraform-aws-n8n](https://github.com/n8n-io/terraform-aws-n8n) 模块提供了一组 Terraform 输入，可为 AWS 部署接入 n8n 的多项企业版功能。本页介绍每项功能对应的模块专属设置。关于各功能的作用与用法，请参阅链接到的 n8n 功能页面。

## S3 中的执行数据

:::note
**功能可用性**

将执行数据存入 S3 需要 n8n 2.27.0 或更高版本，以及带有 `feat:executionDataS3` 权限项的企业版许可证。
:::

模块始终把 n8n 的二进制数据存放在 S3 中。从 n8n 2.27.0 起，你可以把执行数据也卸载到同一个存储桶，而不再写进 PostgreSQL，从而在大规模场景下减轻数据库写入压力：

```hcl
module "n8n" {
  # ...other inputs...

  n8n_execution_data_storage_mode = "s3" # default: "database"
  n8n_image_tag                   = "2.27.4"
}
```

只有新的执行会转入 S3：没有回填机制，而且把模式切回去也不影响之前在任一模式下已写入的数据。关于 n8n 如何使用外部存储，请参阅[使用外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)。

:::caution
**S3 中的执行数据没有自动备份**

与 PostgreSQL 不同，模块不会对 S3 存储桶做版本管理或备份。如果执行历史对你很重要，请自行给存储桶（`s3_bucket_name` 输出值）加上 S3 版本控制或复制规则。
:::

如果你要添加生命周期规则，请只把它限定在二进制数据对象上。n8n 会依据自己的执行数据清理设置自行删除 S3 中的执行数据，不要为它再添加生命周期规则，否则可能删掉 n8n 仍在引用的数据。

## Prometheus 指标

设置 `n8n_metrics_enabled = true` 即可在端口 `5678` 的 `/metrics` 路径上暴露 n8n 内置的 Prometheus 端点——这也是图表（chart）已用于 UI 和 API 的同一端口。关于 n8n 暴露了哪些内容，请参阅[启用 Prometheus 指标](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/enable-prometheus-metrics/)。模块不配置抓取（scraping）：请给 `n8n-main` Service 添加抓取注解，如果你运行 Prometheus Operator，也可以创建 `ServiceMonitor`。

在多主实例拓扑下，n8n 自身的 `/metrics` 端点无法报告可用的 Bull 队列深度。设置 `redis_exporter_enabled = true` 可以在发布之外额外部署一个 [redis\_exporter](https://github.com/oliver006/redis_exporter)，它在端口 `9121` 上以 `redis_key_size{key="<prefix>:jobs:wait"}` 和 `redis_key_size{key="<prefix>:jobs:active"}` 暴露队列深度。这正是 KEDA 用来扩缩 worker 的同一队列深度指标。

## OpenTelemetry 追踪

:::note
**预览状态**

n8n 的 OpenTelemetry 追踪功能可能变化，不建议用于生产环境。
:::

设置 `n8n_otel_enabled = true` 可在每个 n8n 容器上开启工作流与节点追踪。将 `n8n_otel_exporter_otlp_endpoint` 指向你的 OpenTelemetry collector 的基础 URL（n8n 会自行追加 `/v1/traces`）：

```hcl
module "n8n" {
  # ...other inputs...

  n8n_otel_enabled                = true
  n8n_otel_exporter_otlp_endpoint = "http://otel-collector.observability.svc.cluster.local:4318"
}
```

模块不会部署 collector。请单独部署一个，例如使用上游的 `open-telemetry/opentelemetry-collector` Helm chart。关于可用的调优变量以及 n8n 会追踪哪些内容，请参阅[用 OpenTelemetry 追踪执行](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/)。

## 日志流

:::note
**功能可用性**

日志流需要 n8n 2.19.0 或更高版本，以及企业版许可证。
:::

设置 `n8n_log_streaming_managed_by_env = true` 可以改用 Terraform 而不是 UI 来配置[日志流](/administer/observe-and-log/stream-logs-to-external-systems/)目的地：

```hcl
module "n8n" {
  # ...other inputs...

  n8n_log_streaming_managed_by_env = true
  n8n_log_streaming_destinations = [
    {
      type             = "webhook"
      label            = "Audit events"
      enabled          = true
      subscribedEvents = ["n8n.audit", "n8n.workflow"]
      url              = "https://hooks.example.com/n8n"
      method           = "POST"
    },
  ]
}
```

n8n 会在每次启动时重新应用这些目的地，并且 UI 中的日志流设置会变为只读。把 `n8n_log_streaming_managed_by_env` 改回 `false` 会保留最后应用的目的地，但恢复 UI 的可操作性。

## 外部密钥

n8n 的[外部密钥（External Secrets）](/administer/manage-credentials/use-external-secret-stores/)功能会在运行时从外部 vault 解析工作流凭据的取值。它需要带有 `feat:externalSecrets` 权限项的企业版许可证，并且默认开启（`n8n_external_secrets_enabled = true`）；即使许可证包含该功能，也可以把它设为 `false` 来禁用。

无论哪种情况，连接 vault 提供方都是 n8n UI 中的手动步骤（**实例设置** > **外部密钥**）。Terraform 无法替你建立这个连接。模块能做的，是授予 n8n pod 的 Pod Identity 角色读取指定 AWS Secrets Manager 密钥的权限，这样你就可以在 UI 中选择自动凭据检测，而不必粘贴静态的 IAM 用户密钥：

```hcl
module "n8n" {
  # ...other inputs...

  n8n_external_secrets_aws_enabled      = true
  n8n_external_secrets_aws_secret_names = ["prod/n8n/stripe", "prod/n8n/hubspot"]
}
```

`n8n_external_secrets_aws_secret_names` 为必填项且不接受通配符：请逐个显式列出每个密钥名称，因为 n8n 的 AWS Secrets Manager 集成没有其他方式来限定可读取的密钥范围。

## 凭据覆盖

[凭据覆盖（credential overwrites）](/administer/manage-credentials/credential-overwrites/)让你预先配置共享的凭据字段并对用户隐藏。请通过一个你自己管理的 Kubernetes Secret 提供 JSON 载荷，并用 `n8n_credentials_overwrite_secret_ref` 引用它：

```hcl
module "n8n" {
  # ...other inputs...

  n8n_credentials_overwrite_secret_ref = {
    name = kubernetes_secret_v1.credentials_overwrite.metadata[0].name
  }
}
```

n8n 只会在启动时读取一次这个文件。轮换 Secret 内容后，需要重启 main、worker 和 webhook processor 这几个 deployment 才能生效。

## 相关资源

* [用 Terraform 部署到 AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/)
* [在 AWS 上部署你的第一个 n8n 实例](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/deploy-your-first-instance/)
* [在 AWS 上扩容并以高可用方式运行](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/scale-and-run-at-high-availability/)
* [自定义 AWS 基础设施](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/customize-the-infrastructure/)
* [维护并销毁 AWS 部署](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/maintain-and-tear-down/)
* [使用外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)

