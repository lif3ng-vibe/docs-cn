---
title: 使用 Helm 部署
description: 使用 Argo CD 或 Helm 在 Kubernetes 上安装 LiteLLM。Chart 设置与默认值请查阅 values.yaml 参考。
toc_max_heading_level: 2
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 使用 Helm 部署

如需更新的模型价格，可[在不升级镜像或 Helm Chart 的情况下重载价格](../keep_prices_up_to_date)。

{/* keep-version-note */}

## 前置条件

使用 Kubernetes 1.25 或更新版本，以及 Helm 3.8 或更新版本。

准备好 PostgreSQL 和 Redis，并确保只有集群内部可以访问。可参考[规格指南](./sizing.md)选择容量。

安装前先创建 `litellm` 命名空间和以下 Secret：

| Secret | 字段 |
| --- | --- |
| `litellm-master-key-secret` | `master-key` |
| `litellm-writer-secret` | `username`、`password` |
| `litellm-redis` | `password` |
| `litellm-env` | `LITELLM_SALT_KEY` 以及各提供商凭据 |

## 安装 Chart

<Tabs queryString="install">
<TabItem value="argocd" label="Argo CD" default>

设置数据库和 Redis 的主机地址，并为你的控制器添加 [ingress 配置](https://docs.litellm.ai/docs/proxy/deploy/helm#ingress)。

```yaml title="application.yaml"
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: litellm
  namespace: argocd
spec:
  project: default
  source:
    repoURL: ghcr.io/berriai/litellm/chart
    chart: litellm
    targetRevision: "1.0.0"
    helm:
      valuesObject:
        image:
          tag: lts
        database:
          writer:
            host: postgres.internal.example.com
            dbname: litellm
        redis:
          host: redis.internal.example.com
          ssl: true
          sslCertReqs: required
          passwordSecret:
            name: litellm-redis
        gateway:
          envSecrets: [litellm-env]
          extraEnv:
            - name: STORE_MODEL_IN_DB
              value: "True"
        backend:
          envSecrets: [litellm-env]
          extraEnv:
            - name: STORE_MODEL_IN_DB
              value: "True"
        migrationJob:
          hooks:
            helm:
              enabled: false
            argocd:
              enabled: true
  destination:
    server: https://kubernetes.default.svc
    namespace: litellm
```

同步整个 Application。迁移 Job 会先于各服务运行。参见 [Argo CD 的 Helm 设置](https://argo-cd.readthedocs.io/en/stable/user-guide/helm/)与 [sync hooks](https://argo-cd.readthedocs.io/en/stable/user-guide/sync-waves/)。

</TabItem>
<TabItem value="cli" label="Helm CLI">

把以下覆盖配置保存为 `values.yaml`，替换数据库和 Redis 的主机地址，并为你的控制器添加 [ingress 配置](https://docs.litellm.ai/docs/proxy/deploy/helm#ingress)。

```yaml title="values.yaml"
image:
  tag: lts
database:
  writer:
    host: postgres.internal.example.com
    dbname: litellm
redis:
  host: redis.internal.example.com
  ssl: true
  sslCertReqs: required
  passwordSecret:
    name: litellm-redis
gateway:
  envSecrets: [litellm-env]
  extraEnv:
    - name: STORE_MODEL_IN_DB
      value: "True"
backend:
  envSecrets: [litellm-env]
  extraEnv:
    - name: STORE_MODEL_IN_DB
      value: "True"
```

```bash
helm upgrade --install litellm oci://ghcr.io/berriai/litellm/chart/litellm \
  --namespace litellm --values values.yaml \
  --wait --timeout 30m
```

</TabItem>
</Tabs>

## values.yaml 参考

全部设置请查看[完整 values.yaml](https://github.com/BerriAI/litellm/blob/main/litellm/deploy/helm/litellm/values.yaml)。

`<component>` 表示 `gateway`、`backend` 或 `ui`。同一行中的短名称共享第一个值的路径前缀。

<details>
<summary>镜像与部署模式</summary>

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `image.repository` | `ghcr.io/berriai/litellm` | 容器镜像仓库。 |
| `image.tag` | `""` | 为空时使用 Chart 的 `appVersion`。 |
| `image.digest` | `""` | 容器镜像 digest。 |
| `image.pullPolicy` | `IfNotPresent` | Kubernetes 镜像拉取策略。 |
| `imagePullSecrets` | `[]` | release 命名空间中已有的镜像仓库 Secret。 |
| `monolith.enabled` | `false` | 为 true 时以单服务模式运行一个 proxy，使用 `gateway.*` 并忽略 `backend.*` 与 `ui.*`。 |
| `monolith.extraArgs` | `[]` | 单服务 proxy 的额外 CLI 参数。 |
| `gateway.enabled`、`backend.enabled`、`ui.enabled` | 全为 `true` | 分服务模式下分别启用各服务。单服务模式下忽略。 |
| `nameOverride`、`fullnameOverride` | 均为 `""` | 覆盖自动生成的资源名称。 |

</details>

<details>
<summary>Secret 与连接</summary>

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `masterKey.secretName`、`masterKey.secretKey` | `litellm-master-key-secret`、`master-key` | 存放主密钥（master key）的 Secret 及字段。 |
| `masterKey.generate` | `false` | 仅当为 true 且 `masterKey.secretName` 为空时自动生成主密钥。 |
| `database.writer.host` | `""` | 必填，除非你设置了 `database.writer.passwordSecret.hostKey` 或 `urlKey`。 |
| `database.writer.port` | `5432` | 使用主机名（而非完整 URL）时的写入端口。 |
| `database.writer.dbname`、`database.writer.schema` | 均为 `""` | host 模式下必须提供数据库名。schema 可选。 |
| `database.writer.passwordSecret` | 名称为 `litellm-writer-secret`，键为 `username` 与 `password` | 已有的凭据 Secret。`hostKey` 与 `urlKey` 默认为空。提供完整 URL 时会取代各项单独的连接设置。 |
| `database.writer.useIAMAuth`、`useAzureEntraAuth` | 均为 `false` | 使用数据库 token 代替密码。最多启用其中一项，并保留用户名 Secret。 |
| `database.writer.sslMode`、`sslRootCert` | 均为 `""` | 数据库 TLS 设置。仅提供根证书时等价于 `verify-full`。 |
| `database.reader.host` | `""` | 可选的只读副本。设置 host、`passwordSecret.hostKey` 或 `passwordSecret.urlKey` 即可启用。 |
| `database.reader.port`、`dbname`、`schema` | `5432`、`""`、`""` | host 模式下必须提供 reader 数据库名。完整 URL 自带连接字段。 |
| `database.reader.passwordSecret` | 名称为 `litellm-reader-secret`，键为 `username` 与 `password` | reader 凭据。`hostKey` 与 `urlKey` 默认为空。 |
| `database.reader.useIAMAuth`、`useAzureEntraAuth` | 均为 `false` | reader 的 token 认证需要 writer 端启用对应选项。 |
| `database.connectionPool` | `enabled: false`、`maxDbConnections: 20`、`maxClientConn: 1000` | 启用容器内的网关连接池（connection pool）。backend 与迁移 Job 仍直连数据库。 |
| `redis.host`、`redis.passwordSecret.hostKey`、`redis.passwordSecret.urlKey` | 全为 `""` | Redis 端点选项。提供完整 URL 时会取代各项单独的连接设置。 |
| `redis.port`、`redis.cluster` | `6379`、`false` | Redis 端口与集群发现模式。 |
| `redis.passwordSecret.name`、`passwordKey` | `""`、`password` | 已有的 Redis Secret。使用 `hostKey` 或 `urlKey` 时必须提供 Secret。名称为空表示允许无密码的主机。 |
| `redis.ssl`、`sslCertReqs`、`sslCaCerts` | `false`、`""`、`""` | TLS、证书校验模式与挂载的 CA 路径。使用完整 URL 时，请改用 `rediss://` 及 URL 中的 TLS 参数。 |

</details>

<details id="ingress">
<summary>Ingress</summary>

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `ingress.enabled` | `false` | 创建 Ingress 资源。控制器需另行安装。 |
| `ingress.className` | `""` | Kubernetes ingress class。请按已安装的控制器设置。 |
| `ingress.controller` | `alb` | 选择 `alb`、`appgw` 或 `nginx` 的路径语法。<SinceVersion v="1.117.0" /> Azure Application Gateway Ingress Controller 请设为 `appgw`。 |
| `ingress.host` | `""` | 路径路由共用的主机名。为空时创建不带 host 的规则。 |
| `ingress.annotations` | `{}` | 控制器相关设置，例如内网 frontend、证书和监听端口。 |
| `ingress.tls` | `[]` | 供支持的控制器使用的 Kubernetes ingress TLS 条目。 |
| `ingress.componentHosts.ui`、`.backend`、`.gateway` | 全为 `""` | 各组件独立的主机名。三项需一起设置，并将 `ingress.host` 与 `ingress.extraPaths` 留空。 |
| `ui.publicUrl`、`ui.backendUrl`、`backend.gatewayUrl` | 全为 `""` | 分服务模式下设置了组件主机名时必填。请使用不带路径的 origin。共用主机名的路径路由无需这些值。 |
| `ingress.extraPaths` | `[]` | 在 backend 兜底路由之前追加路径。条目必须包含 `path`。组件目标默认为 `service: gateway` 与 `pathType: Prefix`。与内置路由重复的条目会被拒绝。 |
| `ingress.extraPaths[].serviceName`、`.servicePort` | 未设置 | 把额外的路径路由到另一个 Kubernetes Service。两者都需设置并省略 `service`。 |

单服务模式下，内置路径与指向组件的路径都使用 monolith Service。健康检查与 metrics 端点请保持私有。

组件模式下，Chart 会把 gateway 提供的每个路径都路由到 gateway Service。使用 `alb` 控制器时，它会在每条 ALB 规则中放入两个 gateway 前缀，因此默认安装不会超过 ALB 监听器默认允许的 100 条规则。旧版 Chart 会把 `/decisions`、`/v1/decisions`、`/deepgram`、`/extraction`、`/v1/extraction`、`/fal_ai`、`/gigachat`、`/live/sessions`、`/v1/live/sessions`、`/nvidia_nim`、`/openrouter`、`/systemone`、`/v1/systemone`、`/tinyfish`、`/watsonx` 以及精确路径 `/eu_jev/v1/systemone` 发送到 backend 兜底路由。如果你当时为了绕过这个问题把其中某些路径加进了 `ingress.extraPaths`，升级时请删除这些条目。与内置路由路径和路径类型都相同的条目会导致 Chart 渲染失败。网络部署位置请参考[云平台参考架构](./cloud/overview.md)。

使用 Jev 时请用 `/v1/systemone` 或 `/v1/decisions`，Chart 会把它们路由到 gateway。移除了 TypeSafe 透传（pass-through）的构建版本对 `/typesafe/...` 返回 404。`ingress.extraPaths` 条目无法恢复被移除的 API 路由。请删除旧的 `/typesafe` 覆盖配置，并按照[迁移示例](https://docs.litellm.ai/docs/decisions#migrate-from-typesafe-pass-through)操作，包括 JSON 图片格式与需显式启用的请求头。

</details>

<details>
<summary>资源与扩缩容</summary>

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `gateway.resources` | 请求 `1` CPU / `4Gi`，上限 `2` CPU / `4Gi` | 每个 gateway 容器的资源。同样适用于 monolith。 |
| `backend.resources` | 请求 `1` CPU / `4Gi`，上限 `2` CPU / `4Gi` | 每个管理 backend 容器的资源。 |
| `ui.resources` | 请求 `500m` CPU / `500Mi`，上限 `1` CPU / `1Gi` | 每个静态 UI 容器的资源。 |
| `gateway.numWorkers` | `1` | 每个 gateway 或 monolith Pod 的 worker 进程数。 |
| `<component>.replicaCount` | `null` | HPA 禁用时的固定副本数。gateway 还要求 KEDA 处于禁用状态。为空时省略该字段。 |
| `gateway.hpa` | 已启用，`1–10` 个副本，CPU `70%`，内存 `80%` | gateway 自动扩缩容目标。 |
| `backend.hpa` | 已启用，`1–4` 个副本，CPU `70%` | backend 自动扩缩容目标。 |
| `ui.hpa` | 已禁用，`1–3` 个副本，CPU `80%` | UI 自动扩缩容目标（启用后生效）。 |
| `<component>.hpa.behavior` | `{}` | Kubernetes 扩容与缩容策略。 |
| `gateway.hpa.targetRequestsPerSecond`、`targetTokensPerSecond` | 均为 `""` | 可选的单 Pod 目标值。需要启用指标采集和 Prometheus Adapter。 |
| `gateway.keda` | 已禁用，`minReplicaCount: 1`，`maxReplicaCount: 10` | gateway 的替代自动扩缩器。需要安装 KEDA 并设置 `gateway.hpa.enabled: false`。 |
| `gateway.keda.pollingInterval`、`cooldownPeriod` | `30`、`300` 秒 | KEDA 轮询间隔与缩容到零的冷却设置。 |
| `gateway.keda.triggers`、`advanced`、`fallback` | `[]`、`{}`、`{}` | 自定义 KEDA 触发器与行为。 |
| `gateway.keda.prometheus` | 服务器地址与工作负载目标默认为空 | 设置 `serverAddress` 并同时提供 `targetRequestsPerSecond` 或 `targetTokensPerSecond`，即可添加工作负载触发器。 |
| `<component>.pdb` | 已禁用，`minAvailable` 与 `maxUnavailable` 为空 | Pod 中断预算（PodDisruptionBudget）。需设置其中一个限制。两项都未设置就启用时使用 `maxUnavailable: 1`。 |

gateway 自动扩缩容可在 CPU 和内存之外增加 [RPS 与 TPS 目标](./autoscaling.md#scale-on-requests-and-tokens-per-pod)。容量规划参见[规格与扩缩容](./sizing.md)。

</details>

<details>
<summary>配置与 Pod 设置</summary>

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `gateway.config.create` | `true` | 创建并挂载共享的 proxy 配置。 |
| `gateway.config.proxy_config` | `{}` | 由 gateway 和 backend 加载的 LiteLLM YAML 配置。参见[配置](../configuration/overview.md)。 |
| `<component>.logLevel` | `INFO` | 组件日志级别。 |
| `<component>.extraEnv`、`envSecrets`、`envConfigMaps` | 全为 `[]` | 环境变量，以及已有 Secret 或 ConfigMap 的名称。 |
| `<component>.extraEnvMap` | `{}` | <SinceVersion v="1.115.0" /> 以名称为键的字面环境变量，适用于 `gateway`、`backend`、`ui` 和 `migrationJob`。分层 values 文件会合并这些键。map 条目会覆盖 `extraEnv` 中的同名变量；值为 `null` 的条目则省略该变量。`valueFrom` 条目请继续放在 `extraEnv` 中。 |
| `<component>.volumes`、`volumeMounts` | 均为 `[]` | 额外的 Kubernetes 卷与容器挂载。 |
| `<component>.service.type` | `ClusterIP` | Kubernetes Service 类型。 |
| `gateway.service.port`、`backend.service.port`、`ui.service.port` | `4000`、`4001`、`3000` | Service 端口。monolith 使用 `gateway.service.port`。 |
| `<component>.service.annotations`、`loadBalancerClass` | `{}`、`""` | Service 注解与可选的 load balancer class。 |
| `<component>.livenessProbe`、`readinessProbe` | gateway/backend：`/health/liveliness`、`/health/readiness`。UI：`/` | HTTP 健康探针。超时和阈值请查看完整默认值。 |
| `<component>.startupProbe`、`strategy` | 均为 `{}` | 可选的启动探针与部署策略。strategy 为空时继承 Kubernetes 滚动更新默认值。 |
| `<component>.minReadySeconds`、`terminationGracePeriodSeconds` | 均为 `""` | 默认省略。Kubernetes 默认值分别为 `0` 和 `30` 秒。 |
| `<component>.podSecurityContext`、`securityContext` | 均为 `{}` | Pod 与容器安全设置。 |
| `<component>.deploymentLabels`、`deploymentAnnotations`、`podLabels`、`podAnnotations` | 全为 `{}` | 额外的标签与注解。 |
| `<component>.nodeSelector`、`affinity`、`tolerations`、`topologySpreadConstraints` | `{}`、`{}`、`[]`、`[]` | Pod 摆放与可用区分布。 |
| `<component>.lifecycle`、`extraContainers`、`extraInitContainers` | `{}`、`[]`、`[]` | 生命周期钩子、sidecar 与 init 容器。 |
| `serviceAccounts.<component>` | `create: false`、`name: ""`、`annotations: {}` | 使用已有指定名称的服务账号或命名空间默认账号。启用 `create` 可新建一个。 |
| `serviceAccounts.<component>.automount` | gateway/backend 为 `true`，UI 为 `false` | 挂载 Kubernetes 服务账号 token。 |
| `extraResources` | `[]` | 随 release 一起渲染的额外 Kubernetes 资源。 |

</details>

<details>
<summary>指标与可选工作负载</summary>

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `gateway.metricsServer.enabled`、`.port` | `false`、`4001` | 独立的 metrics sidecar 与私有的 metrics Service。 |
| `gateway.metricsServer.resources` | 请求 `50m` CPU / `128Mi`，内存上限 `512Mi` | metrics sidecar 的资源。 |
| `gateway.serviceMonitor.enabled`、`.interval`、`.scrapeTimeout` | `false`、`15s`、`10s` | Prometheus Operator 监控。需要 `gateway.metricsServer.enabled: true`。 |
| `gateway.serviceMonitor.scheme`、`.tlsConfig` | `http`、`{}` | Prometheus 抓取的传输设置。 |
| `gateway.serviceMonitor.labels`、`.annotations`、`.relabelings`、`.namespaceSelector.matchNames` | `{}`、`{}`、`[]`、`[]` | 发现用的标签与抓取选项。命名空间选择为空时使用 release 所在命名空间。 |
| `gateway.collector.enabled`、`.address` | `false`、`unix:///var/run/litellm/collector.sock` | 把响应后的花费处理移到 sidecar。 |
| `gateway.collector.bufferSize`、`.onUnavailable`、`.drainTimeoutSeconds` | `1000`、`fallback`、`10` | 每个 worker 的缓冲区、collector 不可用时的行为，以及关机排水时间。 |
| `gateway.collector.resources` | 请求 `500m` CPU / `1Gi`，上限 `1` CPU / `2Gi` | collector sidecar 的资源。 |
| `gateway.collector.scaleOnGatewayContainerCpu` | `true` | 在 collector 与 CPU HPA 均启用时，仅按主容器的 CPU 扩缩。需要 Kubernetes 1.30 或更新版本。 |
| `migrationJob.enabled`、`.hooks.helm.enabled`、`.hooks.argocd.enabled` | `true`、`true`、`false` | 迁移 Job 与各控制器的 hook。 |
| `migrationJob.mode` | `data-plane` | 选择数据面或 `control-plane`（控制面）迁移。 |
| `migrationJob.controlPlane.databaseSecret.name`、`.key` | `""`、`database-url` | 存放控制面数据库 URL 的 Secret。控制面迁移必需。 |
| `migrationJob.backoffLimit`、`.activeDeadlineSeconds`、`.ttlSecondsAfterFinished` | `4`、`1800`、`120` | Job 重试次数、总时限与清理延迟。Argo CD 使用 hook 清理而非 TTL。 |
| `migrationJob.serviceAccountName`、`.automountServiceAccountToken` | `""`、`false` | Job 的身份。云数据库认证需要时，可填写已有账号名称。 |
| `billingMetrics.enabled` | `false` | 企业版请求计量。 |
| `liteadmin.enabled` | `false` | 可选的管理 worker。需要设置 `liteadmin.existingSecret`、`liteadmin.gatewayUrl` 和 `liteadmin.model`。 |
| `lens.enabled` | `false` | 连接单独部署的 Lens 服务。需要其内网与公网 URL，以及 gateway 与 service-token 的 Secret。 |

</details>
