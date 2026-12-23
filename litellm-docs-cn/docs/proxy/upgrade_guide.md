---
title: 升级指南
description: 在不停机的情况下升级 LiteLLM。准备滚动部署、保护活跃流、验证新版本，并保留回滚路径。
toc_max_heading_level: 2
---

# 零停机升级 LiteLLM

## 概览

在替代实例就绪之前，让当前版本继续服务。把新请求路由到健康的实例，等活跃请求完成后再退役旧实例。

**准备 → 按需迁移 → 上线并排空 → 验证**

常规升级使用滚动部署；要在切换前先测试整套替换，使用[蓝绿部署](https://docs.litellm.ai/docs/proxy/deploy/ha/blue_green)；要逐步转移流量，使用[金丝雀发布](https://docs.litellm.ai/docs/proxy/deploy/ha/canary)。

## 开始之前 {#before-you-upgrade}

| 检查项 | 本流程所需条件 |
| --- | --- |
| 可用性 | 负载均衡器后至少有两个健康实例，自动扩缩器最小副本数为 2，并为替代实例预留足够的计算资源和数据库连接。 |
| 版本发布 | 固定镜像和 chart/模块版本。对你跨过的每个版本都查看[发布说明](https://docs.litellm.ai/release_notes)。保存当前镜像和配置。 |
| 共享状态 | 保持相同的数据库、Redis、认证设置和 `LITELLM_SALT_KEY`。参见[生产配置](./prod.md)。 |
| 演练 | 备份数据库。在一个已迁移、生产规模的副本上测试两个版本，并在实例替换期间测试一条长流。 |

## 1. 配置滚动部署

把下面这段合并进你的 [Helm values](https://docs.litellm.ai/docs/proxy/deploy/helm)，保留现有的 `extraEnv` 条目。这个 HPA 示例假定**请求上限为 600 秒**；请按你最长的请求（包括流式请求）调整超时。

```yaml title="values.yaml"
gateway:
  hpa:
    minReplicas: 2
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 0
      maxSurge: 1
  terminationGracePeriodSeconds: 650
  extraEnv:
    - name: GRACEFUL_SHUTDOWN_TIMEOUT
      value: "610"
  lifecycle:
    preStop:
      exec:
        command: ["sh", "-c", "sleep 10"]
```

**这些设置只作用于新建的 Pod。** 替换之前，先检查现有 Pod 的关停设置。如果它们无法排空你最长的请求，就先启动替代容量，把旧 Pod 从新流量中摘除，等活跃请求完成后再终止它们。

保持 chart 的 [`/health/readiness` 探针](./health.md#%E6%8E%A2%E9%92%88%E7%AB%AF%E7%82%B9)处于启用状态。使用 KEDA 时，设置 `gateway.keda.minReplicaCount: 2`；没有自动扩缩时，设置 `gateway.replicaCount: 2`。对独立的 backend/UI 组件应用等价设置。

`preStop` 延迟给流量路由留出了更新时间；随后服务器会在关停时排空请求。终止宽限期要大于 **preStop + 服务器排空 + 清理时间**。对齐 ingress 超时并测试流式请求能否完整结束；参见[关停设置](./server_tuning.md#%E8%AE%A9%E9%87%8D%E5%90%AF%E6%97%A0%E6%84%9F%E8%BF%9B%E8%A1%8C)。

`maxUnavailable: 0` 会在更新期间保持可用副本的期望数量，但扩容出的 Pod 仍需要可调度的 CPU、内存和数据库连接。PodDisruptionBudget 只管自愿驱逐，并不控制 Deployment 自身的滚动更新。参见 Kubernetes 的[滚动更新设置](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#rolling-update-deployment)和 [Pod 终止流程](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#pod-termination-flow)。

## 2. 准备数据库 {#database-migrations}

没有数据库就跳过这一步。Helm 会自动通过一个独立的迁移任务执行 schema 变更。从更旧的版本升级或使用自定义部署时，上线前请先查看[迁移保障措施](https://docs.litellm.ai/docs/proxy/database_migrations)。

在应用上线之前，用**目标镜像**运行一次迁移任务。要求 schema 迁移和请求日志索引都成功完成。Helm 和官方 Terraform 模块都提供这个任务；自定义部署使用 [`litellm --skip_server_startup`](https://docs.litellm.ai/docs/proxy/database_migrations)。参见[演练运行](https://docs.litellm.ai/docs/proxy/database_migrations)和[任务超时](https://docs.litellm.ai/docs/proxy/database_migrations)。

## 3. 上线新版本 {#upgrade-with-helm-or-terraform}

| 部署方式 | 操作 |
| --- | --- |
| [Helm](https://docs.litellm.ai/docs/proxy/deploy/helm) | 固定 `image.tag` 或 `image.digest`。保持 `migrationJob.enabled: true` 并启用 Helm pre-upgrade 钩子。运行下面的命令。 |
| [Argo CD](https://docs.litellm.ai/docs/proxy/deploy/helm) | 固定 chart/镜像。启用 Argo CD 迁移钩子并禁用 Helm 钩子。同步完整的 Application，让 PreSync 先完成。 |
| [Terraform](https://docs.litellm.ai/docs/proxy/deploy/terraform) | 固定模块 revision 和 `image`。运行 `terraform init -upgrade`，检查 `terraform plan` 后再 apply。确认你的云运行环境有替代容量并能排空请求。 |
| 自定义容器或虚拟机 | 在负载均衡器后面启动新实例，等待其就绪，然后停止向旧实例发送新请求。让旧实例继续运行，直到活跃请求完成。 |

对 Helm，在下面设置 chart 版本和实测出的超时。使用你现有的 release 名称和命名空间：

```bash
helm upgrade litellm oci://ghcr.io/berriai/litellm/chart/litellm \
  --version "$CHART_VERSION" \
  --namespace litellm --values values.yaml \
  --wait --timeout "$UPGRADE_TIMEOUT"
```

在另一个终端里检查迁移任务和替代 Pod。先查明 gateway Deployment 的名称，然后观察其发布进度，把 `<gateway-deployment>` 替换成该名称：

```bash
kubectl -n litellm get jobs,pods
kubectl -n litellm get deployments -l app.kubernetes.io/instance=litellm
kubectl -n litellm rollout status deployment/<gateway-deployment> --timeout=10m
kubectl -n litellm get events --sort-by=.lastTimestamp
```

上面的观察超时并不会取消或回退发布。重试之前，先检查失败任务的日志或未就绪 Pod 的事件。不要以为 Helm 命令失败就恢复了此前的应用或数据库状态。

如果迁移失败、替代实例一直未就绪或错误增多，就停止发布。排查期间让健康实例继续服务。

## 4. 验证升级

确认每个新实例都通过 `/health/readiness`。通过正常 ingress，用一个已有的虚拟密钥发送一个经过认证的模型请求和一个流式请求。检查流式请求能否完整结束、模型权限是否生效、花费是否记录、所需的回调是否到达。

在你选定的观察期内，把错误、延迟和被打断的流与基线对比。确认每个服务组件都在运行目标镜像，包括独立的 backend/UI 部署。当所有实例都运行目标版本、旧实例已排空且指标保持在约定范围内时，升级即告完成。就绪探针和成功的 Helm 命令并不会测试对提供商的调用；参见[健康检查](./health.md)。

## 必要时回滚

**只有当上一个版本针对当前数据库 schema 测试过时**，才恢复之前的镜像和配置，或把流量切回蓝环境。这种应用回滚要跳过迁移钩子/任务，并排空失败的版本。

回滚镜像并不会撤销迁移。如果旧版本无法使用新 schema，就停下来，执行已演练过的数据库恢复方案；恢复快照需要停机，而且可能丢失快照之后的写入。参见[数据库恢复](https://docs.litellm.ai/docs/proxy/database_migrations)。
