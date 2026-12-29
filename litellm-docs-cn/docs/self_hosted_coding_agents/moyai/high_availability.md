---
title: 高可用部署 Moyai
sidebar_label: 高可用
description: 让 Moyai 跨两个 Kubernetes 可用区运行，用 Helm 设置 worker 副本上限，并在节点故障后测试恢复。
---

{/* keep-version-note */}

在两个可用区的不同节点上至少运行两个 Moyai 应用 Pod。失去一个节点后，你可以通过幸存的 Pod 重新连回同一个会话并开始下一轮（turn）。正在故障节点上运行的那一轮可能超时。当前的沙箱提供商可以继续沿用。

:::note chart 获取方式
做 HA（每个应用 Pod 内一个 worker）请使用[签名的 Moyai v0.3.0 chart](https://github.com/BerriAI/moyai/releases/tag/v0.3.0)。要独立的 worker 池，请检出[经过测试的 worker-pool 修订版](https://github.com/BerriAI/moyai/tree/d50cb8ced2f1863bf0f4e8f3044d830215faf556)，用 `--build-arg MOYAI_BUILD_SHA="$(git rev-parse HEAD)"` 构建并推送镜像，把 `image.repository` 与 `image.digest` 设为你推送的镜像，并使用该检出中 `./charts/moyai` 下的 chart。
:::

## 准备集群

```mermaid
flowchart LR
    client[Client] --> ingress[Regional load balancer]
    subgraph region[One region]
        ingress --> a[Moyai pod in zone A]
        ingress --> b[Moyai pod in zone B]
    end
    a --> state[Shared PostgreSQL, Temporal and object storage]
    b --> state
```

- **节点分布。** 给 worker 节点打上 `kubernetes.io/hostname` 与 `topology.kubernetes.io/zone` 标签。每个可用区的容量要能独立扛住全部负载，并为发布滚动时多出的一个 Pod 留出余量。
- **共享状态。** 两个副本连到同一个 PostgreSQL writer 端点、同一个 Temporal namespace 和同一个私有对象桶。使用支持跨可用区故障转移的 PostgreSQL 服务，以及两个可用区都能访问的 Temporal 服务。用外部 PostgreSQL 与 Temporal 时，设置 `postgresql.enabled: false` 与 `temporal.bundled: false`，并提供 `temporal.address` 与 `temporal.namespace`。把 `MOYAI_DATABASE_URL` 放进 `databaseSecret` 指定的 Secret 里。
- **流量。** 公网与 broker 的 URL 都要经过能同时到达两个可用区就绪后端的 ingress。如果你自行管理 NetworkPolicy，请在切换前放行带 `app.kubernetes.io/component=moyai-ha` 标签的新 Pod。

默认情况下，每个应用 Pod 都运行 API、broker、协调器（coordinator）与 worker。两个 Pod 都对外服务。后台任务由其中一个协调器持有的 PostgreSQL advisory lock 保证独占。worker 轮询同一个 Temporal 队列。针对有计划的节点排水（drain），chart 自带 `maxUnavailable: 1` 的 PodDisruptionBudget。参见 [LiteLLM 网关单区域 HA 模式](../../proxy/deploy/ha/overview.md#make-one-region-resilient)。

## 先激活单个 Pod

在 Moyai 检出目录的根下用 Bash 操作，准备好 Helm、`kubectl` 与 `jq`。设置你的 Helm release 名称与既有 namespace。把完整的安装 values 写进 `values.yaml`，包括沙箱与存储相关配置。如果你用过额外的 values 文件，请按原有顺序传给两条 Helm 命令。

```bash
RELEASE=moyai
NAMESPACE=moyai
CHART=./charts/moyai
```

如果你用的是签名 chart，把 `CHART` 指向已校验的 chart 包路径。

**全新安装**：先准备好[运行时与数据库 Secret](https://github.com/BerriAI/moyai/blob/9a3bdfa9a53bd530a5fc7f7d7123f02e5bf27eb8/charts/moyai/README.md#prerequisites-and-secrets)，然后以单 Pod 模式安装。

```bash
helm install "$RELEASE" "$CHART" -n "$NAMESPACE" -f values.yaml \
  --set application.mode=singlePod --wait --timeout 15m
```

**既有安装**：先让它已激活的单 Pod 用上支持 HA 的镜像。如果还在跑旧镜像，先完成[单 Pod 上的镜像升级](https://github.com/BerriAI/moyai/blob/9a3bdfa9a53bd530a5fc7f7d7123f02e5bf27eb8/charts/moyai/README.md#restart-recovery-and-upgrades)。

登录后[创建并下载一个文件](./setup.md#check-the-model-connection)。保留这个会话用于恢复测试。备份原始状态卷并妥善保存，供维护时使用。

## 把发布切换到 HA 模式

每个副本都需要自己的一份 `installation.json`，里面是安装密钥。把该文件从 API 容器流式导入 release namespace 里一个专门的不可变（immutable）Secret。为这次修订取一个新名字。内容不要进 Helm values、日志或 Git。

```bash
set -o pipefail
RECEIPT_SECRET=moyai-activated-r1
kubectl -n "$NAMESPACE" exec "deployment/${RELEASE}-moyai" -c api -- \
  cat /data/installation.json |
  kubectl -n "$NAMESPACE" create secret generic "$RECEIPT_SECRET" \
    --from-file=installation.json=/dev/stdin --dry-run=client -o json |
  jq -e 'select(.data["installation.json"] | @base64d | fromjson? | type == "object") | .immutable = true' |
  kubectl -n "$NAMESPACE" create -f -
```

把下面的内容存为 `ha.yaml`，`installationSecret` 与你上一步用的名字保持一致。

```yaml
application:
  mode: highAvailability
  highAvailability:
    installationSecret: moyai-activated-r1
    replicas: 2
```

为切换安排一个维护窗口。用相同的镜像、安装 ID、URL、凭据与数据目的地升级**同一个 release**。切换期间流量可能暂停，直到新 Pod 通过就绪探针。

```bash
helm upgrade "$RELEASE" "$CHART" -n "$NAMESPACE" \
  -f values.yaml -f ha.yaml --wait --timeout 15m
```

## 扩缩 worker 池 {#scale-workers-independently}

如果 API 与 broker 能处理到来的请求、而任务在 Temporal 里排队，就该用独立的 worker 池。你可以增加 worker，同时把 API、broker 与协调器 Pod 保持在 `application.highAvailability.replicas`。只要有空位，每个 worker 就会从多个会话接任务。如果你用 Lambda MicroVM，就把 EKS 容量留给 worker Pod，把会话计算机交给 Lambda。

从一个已激活的 HA release 出发。如果你在跑 v0.3.0，先按[升级 HA 安装](#升级-ha-安装)把安装升到 worker-pool 修订版，再启用 worker 池。

固定大小的池：把 `application.highAvailability.workerPool.enabled` 设为 `true`，`workerPool.replicas` 设为你的 worker 数。要按队列深度伸缩，先安装 KEDA 2.21 或更高版本，并把下面这份 overlay 存为 `workers.yaml`。

```yaml
application:
  highAvailability:
    workerPool:
      enabled: true
      replicas: 2
      autoscaling:
        enabled: true
        maxReplicas: 25
        targetQueueSize: 5
        authenticationRef: moyai-temporal-scaler
```

**在部署的 Helm values 里设置 `maxReplicas`。** 自动伸缩的上限必须至少等于 `workerPool.replicas`（下限）。为上限再加一个 worker 预留 EKS 容量与 PostgreSQL 连接数，以覆盖发布滚动期。

在 `targetQueueSize: 5` 时，模型队列积压 20 个任务会把目标 worker 数推到 4。Horizontal Pod Autoscaler（HPA）取 main、control、model、tool 四个队列中最高的目标值。

外部 Temporal 启用 TLS 时，把 `authenticationRef` 设为 Moyai namespace 中某个 `TriggerAuthentication` 的名字，使用有权限描述（describe）任务队列的 Temporal API 密钥或 mTLS 证书与私钥。内置 Temporal 则省略 `authenticationRef`。[KEDA Temporal 认证](https://keda.sh/docs/2.21/scalers/temporal/)

如果你自行管理网络策略，放行带 `app.kubernetes.io/component=moyai-worker` 标签的 Pod 访问 Temporal、PostgreSQL、存储，以及配置好的模型与沙箱服务。

把 overlay 应用到你的 HA release。要调整上限，改 `workers.yaml` 里的 `maxReplicas`，然后用相同的 values 文件重跑 `helm upgrade`。

```bash
helm upgrade "$RELEASE" "$CHART" -n "$NAMESPACE" \
  -f values.yaml -f ha.yaml -f workers.yaml --wait --timeout 15m
kubectl -n "$NAMESPACE" get hpa "keda-hpa-${RELEASE}-moyai-worker"
kubectl -n "$NAMESPACE" get deploy "${RELEASE}-moyai-ha" "${RELEASE}-moyai-worker"
```

确认 `MINPODS` 是 `2`、`MAXPODS` 是 `25`。发起并发对话，观察 worker 副本数。缩容时 HPA 取过去五分钟里的最高建议值，每分钟最多移除一个 worker。

## 验证故障转移

检查两个就绪 Pod 是否落在不同节点与不同可用区。查看公网 Service 的就绪端点；如果配置了独立的 broker URL，也查看 broker Service。

```bash
kubectl -n "$NAMESPACE" get pods -o wide \
  -l "app.kubernetes.io/instance=$RELEASE,app.kubernetes.io/component=moyai-ha"
kubectl get nodes -L topology.kubernetes.io/zone
kubectl -n "$NAMESPACE" get endpointslices \
  -l "kubernetes.io/service-name in (${RELEASE}-moyai,${RELEASE}-moyai-broker)" \
  -o 'custom-columns=SERVICE:.metadata.labels.kubernetes\.io/service-name,NODES:.endpoints[*].nodeName,READY:.endpoints[*].conditions.ready'
```

在测试集群里，检查每个 Pod 在 `8788` 端口上的协调器：`GET /health` 的响应头里应出现 `X-Moyai-Coordinator-State: leader`。启动一轮对话，把该 leader 所在节点下线，再用你平时的 URL 重连。打开已保存的文件，在同一会话里提交新一轮。在新一轮完成前保持节点下线。重试操作之前，先核对被打断那一轮的状态与工具结果。

在一个模拟可用区的本地集群加 Modal 沙箱环境中，节点丢失 6 秒后出现了第一次成功的带认证读取；23 次尝试中有 14 次成功读取。节点丢失 25 秒后 Moyai 接受了新一轮对话，并在约 45 秒时完成。已保存文件的校验和保持不变。故障发生时正在运行的那一轮超时了。[节点丢失测试结果](https://github.com/BerriAI/moyai/pull/867)

要度量可用区级故障的恢复能力，请在真实可用区之间重演这套演练。按你自己的恢复目标，测试数据库 writer 故障转移，以及 Temporal、存储或 ingress 端点丢失的场景。

## 升级 HA 安装

镜像或 schema 变更请预留维护窗口。在当前镜像上用 `application.suspended: true` 把 release 退回 `singlePod` 模式。如果你启用了独立 worker 池，请在同一次升级里同时关掉 `workerPool.enabled` 与 `workerPool.autoscaling.enabled`。等 HA 应用与 worker Pod 全部退出后，清除 `application.suspended`，在原始状态卷上激活单 Pod。升级步骤遵循 [chart 维护流程](https://github.com/BerriAI/moyai/blob/d50cb8ced2f1863bf0f4e8f3044d830215faf556/charts/moyai/docs/high-availability.md#recovery-and-maintenance)。在新镜像上完成激活后，重新生成一份 receipt Secret，再切回 HA。
