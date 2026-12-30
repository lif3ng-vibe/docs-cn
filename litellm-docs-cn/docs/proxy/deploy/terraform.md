---
title: 使用 Terraform 部署
sidebar_label: Terraform
toc_max_heading_level: 3
description: 在 AWS ECS Fargate 或 Google Cloud Run 上部署 LiteLLM。查询 Terraform 模块的输入项与默认值。
---

import styles from '@site/src/css/moduleReference.module.css';

# 使用 Terraform 部署

{/* keep-version-note */}

## 前提条件

使用 Terraform 1.9 或更新版本以及 Bash。为 Terraform 配置好云凭据，并完成 AWS 或 Google Cloud CLI 的身份验证。

两个模块默认都会创建公网负载均衡器。请在部署之前先应用 [AWS 私有入口变更](./cloud/aws.md#ecs-module-changes)或 [GCP 私有入口变更](./cloud/gcp.md#cloud-run-module-changes)。

模块会创建 PostgreSQL 和 Redis。请使用[容量规划指南](./sizing.md)来选择它们的容量。

## 部署模块

把你所用云的示例保存为 `main.tf`。将 `source` 设置为包含你的私有入口变更的模块位置和版本。

### AWS {#aws}

为企业主机名提供一张 ACM 证书。选择你的 AWS 区域所支持的 Aurora PostgreSQL 16 版本。参见 [AWS 参考架构](./cloud/aws.md)。

```hcl title="main.tf"
provider "aws" {
  region = "us-east-1"
}

variable "acm_certificate_arn" {
  type = string
}

variable "db_engine_version" {
  type = string
}

module "litellm" {
  source = "git::https://git.example.com/platform/litellm.git//terraform/litellm/aws?ref=DEPLOYMENT_VERSION"

  region = "us-east-1"
  azs    = ["us-east-1a", "us-east-1b"]
  tenant = "acme"
  env    = "prod"

  image               = "ghcr.io/berriai/litellm:lts"
  acm_certificate_arn = var.acm_certificate_arn
  db_engine_version   = var.db_engine_version

  gateway_extra_env = { STORE_MODEL_IN_DB = "True" }
}

output "alb_dns_name" {
  value = module.litellm.alb_dns_name
}
```

执行 apply 之后，把你的私有 DNS 记录指向 `alb_dns_name`。

### GCP {#gcp}

启用[所需的 API](https://github.com/BerriAI/litellm/blob/f52f26d9c636038c6e3609cc7d17cf625d434c3e/terraform/litellm/gcp/examples/default/TUTORIAL.md#enable-required-apis)。让 LiteLLM `lts` 镜像在 Artifact Registry 中可用，并授予 Cloud Run 服务代理拉取该镜像的权限。参见 [GCP 参考架构](./cloud/gcp.md)。

```hcl title="main.tf"
provider "google" {
  project = "my-project"
  region  = "us-central1"
}

provider "google-beta" {
  project = "my-project"
  region  = "us-central1"
}

variable "litellm_image" {
  type        = string
  description = "LiteLLM image URI in Artifact Registry."
}

module "litellm" {
  source = "git::https://git.example.com/platform/litellm.git//terraform/litellm/gcp?ref=DEPLOYMENT_VERSION"

  project_id = "my-project"
  region     = "us-central1"
  tenant     = "acme"
  env        = "prod"

  image      = var.litellm_image
  lb_domains = ["llm.corp.example.com"]

  gateway_extra_env = { STORE_MODEL_IN_DB = "True" }
}

output "lb_ip" {
  value = module.litellm.lb_ip
}
```

执行 apply 之后，把 `lb_domains` 对应的私有 DNS 记录指向 `lb_ip`。

### 执行部署

```bash
terraform init
terraform plan -out=tfplan
terraform apply tfplan
```

使用[健康检查](../health.md)验证部署。


## 输入参数参考

查看全部 [AWS 输入](https://github.com/BerriAI/litellm/blob/f52f26d9c636038c6e3609cc7d17cf625d434c3e/terraform/litellm/aws/variables.tf)与 [GCP 输入](https://github.com/BerriAI/litellm/blob/f52f26d9c636038c6e3609cc7d17cf625d434c3e/terraform/litellm/gcp/variables.tf)。

<div className={styles.reference}>

<details>
<summary>AWS 网络与数据</summary>

| 输入 | 默认值 | 说明 |
| --- | --- | --- |
| `region`, `tenant`, `env` | Required | AWS 区域以及部署所用的名称。 |
| `tags` | `{}` | 模块资源的标签。 |
| `vpc_id` | `""` | 现有 VPC 的 ID。留空则创建 VPC、子网和 NAT 网关。使用现有 VPC 时需提供路由。 |
| `vpc_cidr`, `azs` | `"10.40.0.0/16"`, `[]` | 新 VPC 的地址范围和可用区。由模块创建 VPC 时，请至少设置两个可用区。 |
| `public_subnet_ids`, `private_subnet_ids` | `[]`, `[]` | 使用现有 VPC 时必填，至少使用两个可用区。上游模块把公网 ALB 放在公有子网，把任务和数据存储放在私有子网。 |
| `additional_task_security_group_ids` | `[]` | ECS 任务的额外安全组。 |
| `acm_certificate_arn`, `allow_plaintext_alb` | `""`, `false` | 为 HTTPS 提供 ACM 证书。默认配置会拒绝仅支持 HTTP 的负载均衡器。 |
| `create_database`, `database_url` | `true`, `""` | 创建 Aurora。若要使用现有数据库，把第一个值设为 `false` 并提供连接 URL。 |
| `db_instance_class`, `db_engine_version` | `"db.r6g.large"`, `"16.4"` | Aurora 实例类和 PostgreSQL 版本。请选择你的区域可用的版本。 |
| `db_name`, `db_username` | `"litellm"`, `"litellm_app"` | 数据库名称和 IAM 应用用户。 |
| `create_redis`, `redis_url` | `true`, `""` | 创建 ElastiCache。若要使用现有 Redis，把第一个值设为 `false` 并提供连接 URL。 |
| `redis_node_type`, `redis_num_replicas` | `"cache.t4g.small"`, `1` | Redis 节点类型和副本数量（主节点之外）。 |
| `skip_final_snapshot`, `s3_force_destroy` | `false`, `false` | 控制数据库的最终快照，以及非空 S3 存储桶的删除。 |

</details>

<details>
<summary>AWS 运行时与配置</summary>

| 输入 | 默认值 | 说明 |
| --- | --- | --- |
| `image` | `""` | 所有组件使用的完整镜像 URI。会覆盖 registry 和 tag 输入。 |
| `image_registry`, `image_tag` | `"ghcr.io/berriai"`, `""` | 按 `registry/litellm:tag` 的形式组成镜像 URI。请提供 tag 或完整的 `image` URI。 |
| `gateway_cpu`, `gateway_memory`, `gateway_desired_count` | `1024`, `4096`, `2` | 网关的 CPU 单位、内存（MiB）和初始任务数。 |
| `backend_cpu`, `backend_memory`, `backend_desired_count` | `1024`, `4096`, `1` | 后端的 CPU 单位、内存（MiB）和初始任务数。 |
| `ui_cpu`, `ui_memory`, `ui_desired_count` | `256`, `512`, `1` | UI 的 CPU 单位、内存（MiB）和初始任务数。 |
| `gateway_num_workers` | `1` | 每个任务的网关 worker 数。 |
| `gateway_connection_pool_enabled`, `gateway_pool_max_db_connections`, `gateway_pool_max_client_conn` | `false`, `20`, `1000` | 启用 PgBouncer，并设置其数据库与客户端连接上限。 |
| `gateway_autoscaling_enabled`, `gateway_min_capacity`, `gateway_max_capacity` | `true`, `1`, `10` | 启用网关自动扩缩并设置任务数量范围。部署之后由自动扩缩控制任务数。 |
| `gateway_cpu_target`, `gateway_memory_target` | `70`, `80` | CPU 与内存使用率目标（百分比）。内存目标设为 `0` 可停用该策略。 |
| `gateway_target_requests_per_second`, `gateway_target_tokens_per_second`, `gateway_tokens_metric` | `0`, `0`, `null` | 可选的每任务流量目标。Token 目标需要 CloudWatch 指标定义。 |
| `backend_autoscaling_enabled`, `backend_min_capacity`, `backend_max_capacity`, `backend_cpu_target` | `true`, `1`, `4`, `70` | 后端自动扩缩、任务数量范围和 CPU 目标百分比。 |
| `ui_autoscaling_enabled`, `ui_min_capacity`, `ui_max_capacity`, `ui_cpu_target` | `false`, `1`, `3`, `80` | UI 自动扩缩、任务数量范围和 CPU 目标百分比。 |
| `litellm_master_key`, `litellm_license`, `ui_password` | `""` each | 主密钥留空时会自动生成一个密钥。许可证和 UI 密码可选。模块将这些值存入 Secrets Manager。 |
| `proxy_config` | `{}` | 网关与后端共享的 [LiteLLM 配置](../configuration/overview.md)。模块将其存储在 S3。配置变更会创建新的任务定义。 |
| `gateway_extra_env`, `backend_extra_env` | `{}` each | 各组件额外的非敏感环境变量。 |
| `gateway_extra_secrets`, `backend_extra_secrets` | `{}` each | 把环境变量名映射到 Secrets Manager ARN。把共享的模型凭据加入两个映射。 |
| `gateway_metrics_port`, `gateway_metrics_scrape_cidrs` | `null`, `[]` | 可选的指标 sidecar 端口和允许抓取的 CIDR。该 sidecar 没有密钥认证。 |
| `otel_endpoint`, `otel_exporter`, `otel_headers_secret_arn` | `""`, `"otlp_http"`, `""` | 通过端点启用 OpenTelemetry。可选提供导出器请求头的 Secrets Manager ARN。 |
| `collector_enabled` | `false` | 启用花费日志收集器 sidecar。 |
| `log_retention_days` | `30` | CloudWatch 日志保留时长。 |

</details>

<details>
<summary>GCP 网络与数据</summary>

| 输入 | 默认值 | 说明 |
| --- | --- | --- |
| `project_id`, `tenant`, `env` | Required | Google Cloud 项目 ID 以及部署所用的名称。 |
| `region`, `labels` | `"us-central1"`, `{}` | 区域和资源标签。 |
| `network_id` | `""` | 现有 VPC 资源 ID。留空则创建 VPC 和子网。Cloud Run 的连接器要求网络位于部署项目内。 |
| `create_psa_connection` | `true` | 为 Cloud SQL 和 Memorystore 创建 Private Services Access。如果现有网络已有该连接，则设为 `false`。 |
| `subnet_cidr`, `vpc_connector_cidr` | `"10.40.0.0/16"`, `"10.41.0.0/28"` | 新子网和 Serverless VPC Access 连接器的地址范围。连接器要求使用 `/28`。 |
| `lb_domains`, `allow_plaintext_lb` | `[]`, `false` | 上游公网负载均衡器托管证书使用的域名。默认配置会拒绝仅支持 HTTP 的负载均衡器。 |
| `db_tier`, `db_edition`, `db_version` | `"db-custom-2-7680"`, `"ENTERPRISE"`, `"POSTGRES_16"` | Cloud SQL 的机器层级、版本系列和 PostgreSQL 版本。请选择支持所选版本系列的层级。 |
| `db_name`, `db_username` | `"litellm"`, `"litellm_app"` | 数据库名称和应用用户。 |
| `redis_tier`, `redis_memory_size_gb` | `"STANDARD_HA"`, `1` | Memorystore 的可用性层级和内存大小（GiB）。 |
| `redis_transit_encryption` | `true` | 启用 Redis TLS，并把相关设置注入 Cloud Run。 |
| `cloudsql_deletion_protection`, `gcs_force_destroy` | `true`, `false` | 保护 Cloud SQL 不被删除，并控制非空 GCS 存储桶的删除。 |

</details>

<details>
<summary>GCP 运行时与配置</summary>

| 输入 | 默认值 | 说明 |
| --- | --- | --- |
| `create_runtime` | `true` | 创建 Cloud Run、负载均衡器、连接器和迁移任务。设为 `false` 可改用 [Helm](./helm.md) 单独部署运行时。 |
| `image` | `""` | 所有组件使用的完整镜像 URI。请使用 Cloud Run 能拉取的镜像，例如 Artifact Registry URI。 |
| `image_registry`, `image_tag` | `"ghcr.io/berriai"`, `""` | 按 `registry/litellm:tag` 的形式组成镜像 URI。Cloud Run 无法直接拉取默认的 GHCR 仓库。 |
| `gateway_cpu`, `gateway_memory` | `"1000m"`, `"4Gi"` | 每个网关实例的 CPU 和内存。 |
| `backend_cpu`, `backend_memory` | `"1000m"`, `"4Gi"` | 每个后端实例的 CPU 和内存。 |
| `ui_cpu`, `ui_memory` | `"1000m"`, `"512Mi"` | 每个 UI 实例的 CPU 和内存。 |
| `gateway_min_instances`, `gateway_max_instances`, `gateway_max_instance_request_concurrency` | `1`, `10`, `80` | 网关实例数量范围和每实例最大并发请求数。 |
| `backend_min_instances`, `backend_max_instances`, `backend_max_instance_request_concurrency` | `1`, `4`, `80` | 后端实例数量范围和每实例最大并发请求数。 |
| `ui_min_instances`, `ui_max_instances`, `ui_max_instance_request_concurrency` | `1`, `3`, `200` | UI 实例数量范围和每实例最大并发请求数。 |
| `gateway_num_workers` | `1` | 每个实例的网关 worker 数。 |
| `gateway_connection_pool_enabled`, `gateway_pool_max_db_connections`, `gateway_pool_max_client_conn` | `false`, `20`, `1000` | 启用 PgBouncer，并设置其数据库与客户端连接上限。 |
| `litellm_master_key`, `litellm_license`, `ui_password` | `""` each | 主密钥留空时会自动生成一个密钥。许可证和 UI 密码可选。模块将这些值存入 Secret Manager。 |
| `proxy_config` | `{}` | 网关与后端通过 GCS 卷共享的 [LiteLLM 配置](../configuration/overview.md)。配置变更会创建新的 Cloud Run 修订版本。 |
| `gateway_extra_env`, `backend_extra_env` | `{}` each | 各组件额外的非敏感环境变量。 |
| `gateway_extra_secrets`, `backend_extra_secrets` | `{}` each | 把环境变量名映射到 Secret Manager 的 secret ID（不带版本后缀，模块读取 `latest`）。把共享的模型凭据加入两个映射。 |
| `gateway_metrics_port` | `null` | 可选的指标 sidecar 端口。收集器 sidecar 会把指标导出到 Cloud Monitoring。 |
| `otel_endpoint`, `otel_exporter`, `otel_headers_secret` | `""`, `"otlp_http"`, `""` | 通过端点启用 OpenTelemetry。可选提供导出器请求头的 Secret Manager secret ID。 |
| `collector_enabled` | `false` | 启用花费日志收集器 sidecar。 |

</details>

</div>
