---
title: "使用 Helm 安装"
description: "用官方 n8n Helm chart 在 Kubernetes 上安装自托管的 n8n，从单 pod 快速开始到带 worker 的队列模式。"
---


用官方 n8n Helm chart 在 Kubernetes 上安装自托管的 n8n，从单 pod 快速开始到带 worker 的队列模式。

官方 n8n Helm chart 把自托管的 n8n 安装到 Kubernetes 上，可以是单个 pod，也可以是带独立 worker 的队列模式。

该 chart 由 n8n 在 [n8n-hosting 仓库](https://github.com/n8n-io/n8n-hosting/tree/main/charts/n8n)中维护，发布地址为 `oci://ghcr.io/n8n-io/n8n-helm-chart/n8n`。你可以在 [Artifact Hub](https://artifacthub.io/packages/helm/n8n-io/n8n) 上浏览 chart 的版本和默认值。本页介绍 chart 2.x，它安装的是 n8n 3.x。如果你在用 chart 1.x，参见[升级到 Helm chart 2.0](/deploy/host-n8n/install-options/install-with-helm/upgrade-to-helm-chart-20/)了解变更内容和升级方法。

要运行 n8n 2.x，请改用 chart 1.x。chart 仓库的 [`release/n8n-2.x` 分支](https://github.com/n8n-io/n8n-hosting/tree/release/n8n-2.x/charts/n8n)保存着 1.x chart，其 README 说明了如何安装和配置。

本指南中的 n8n 命令使用命名空间 `n8n` 和 release 名称 `n8n`。如果你选择其他名称，请在每条命令中相应替换。

## Helm chart 的前提条件

* 一个运行 Kubernetes 1.25 或更高版本的集群，并且有默认 StorageClass。
* `kubectl`，已为该集群配置好。
* [Helm](https://helm.sh/docs/intro/install/) 3.12 或更高版本。
* OpenSSL，用于生成加密密钥和任务运行器令牌。

<details>

<summary>用 kind 创建本地集群</summary>

如果你没有集群，[kind](https://kind.sigs.k8s.io/docs/user/quick-start/#installation) 可以在你的电脑上用 Docker 跑一个。它自带默认 StorageClass：

```bash
kind create cluster --name n8n
```

kind 会把 `kubectl` 指向新集群。检查集群是否就绪：

```bash
kubectl get nodes
```

用完后要删除集群，运行 `kind delete cluster --name n8n`。

</details>

### 创建命名空间和核心 Secret

chart 会从你创建的一个 Kubernetes Secret 中读取 n8n 的加密密钥和任务运行器令牌。这样它们就不会出现在你的 values 文件和 Helm release 历史里。本页的每个安装都使用这个命名空间和 Secret，所以只需创建一次：

```bash
kubectl create namespace n8n

kubectl create secret generic n8n-core-secrets --namespace n8n \
	--from-literal=N8N_ENCRYPTION_KEY="$(openssl rand -base64 32)" \
	--from-literal=N8N_RUNNERS_AUTH_TOKEN="$(openssl rand -base64 32)"
```

该 Secret 包含两个键：

* `N8N_ENCRYPTION_KEY`：n8n 用于加密已存储凭据的密钥。
* `N8N_RUNNERS_AUTH_TOKEN`：[任务运行器](/deploy/host-n8n/configure-n8n/set-up-task-runners/)连接 n8n 所用的令牌。任务运行器在一个 sidecar 容器中执行 Code 节点的代码。

## 用单个 n8n pod 快速开始

快速开始在 standalone 模式下运行 n8n：一个 pod，在持久化卷上使用 SQLite 数据库。它不需要其他服务，因此是在 Kubernetes 上试用 n8n 的最快方式。要为团队或生产环境运行 n8n，请接着看[以队列模式安装 n8n](#以队列模式安装-n8n)。

### 以 standalone 模式安装 chart

创建一个 values 文件，然后用它安装 chart：

```bash
cat > values.yaml <<'EOF'
queueMode:
  enabled: false

database:
  type: sqlite

redis:
  enabled: false

persistence:
  enabled: true

secretRefs:
  existingSecret: n8n-core-secrets
EOF

helm install n8n oci://ghcr.io/n8n-io/n8n-helm-chart/n8n \
	--namespace n8n \
	--values values.yaml \
	--version '^2.0.0'
```

`--version '^2.0.0'` 会选择最新的 chart 2.x 版本。chart 会按 schema 校验你的 values 文件，所以拼错的键会让安装直接停止，并且报错会指出是哪个键。

### 检查 n8n 是否在运行

等待 rollout 完成，然后运行 chart 的连接测试：

```bash
kubectl rollout status deployment --namespace n8n \
	--selector app.kubernetes.io/instance=n8n
helm test n8n --namespace n8n
```

要查看 pod，运行 `kubectl get pods --namespace n8n`。standalone 模式运行一个含 2 个容器的 `n8n-main` pod。它的 `READY` 列应显示 `2/2`。

:::note
**如果 pod 一直没有就绪**

运行 `kubectl describe pod --namespace n8n` 查看 pod 的事件，其中会指明缺失的 Secret 或键。如果 pod 启动后又停止了，`kubectl logs deployment/n8n-main --namespace n8n` 会显示原因。
:::

### 打开 n8n

chart 会创建一个 `ClusterIP` Service，只能在集群内部访问。把本地端口转发到它：

```bash
kubectl port-forward service/n8n-main --namespace n8n 5678:5678
```

打开 `http://localhost:5678` 并创建所有者账户。要停止转发，按 `Ctrl+C`。

## 以队列模式安装 n8n

生产规模的部署请使用队列模式。在这种模式下，main pod 提供编辑器和 API，worker pod 从 Redis 队列领取执行任务。这样你就可以在不影响编辑器的情况下增加 worker。队列模式需要 PostgreSQL 和 Redis。工作原理参见[启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)。

如果快速开始的 release 还在运行，请先移除它。快速开始实例的数据保存在 SQLite 中，不会迁移到 PostgreSQL，因此队列模式会作为一个新实例启动。Helm 会连同 release 一起删除它的卷。命名空间和 Secret 会保留，所以 n8n 仍使用同一个加密密钥：

```bash
helm uninstall n8n --namespace n8n
```

### 部署 PostgreSQL 和 Redis

chart 不会安装 PostgreSQL 或 Redis。这一步会在 `n8n` 命名空间中部署两者各自的基础示例，方便你上手。

:::caution
**仅为示例数据库**

这一步的 PostgreSQL 和 Redis 只是帮你上手的示例。它们以单 pod 运行，没有备份、复制或调优。生产环境请按自己的需求运行 PostgreSQL 和 Redis，例如使用云服务商的托管服务。受支持的 PostgreSQL 版本参见[选择 n8n 的数据库](/deploy/host-n8n/configure-n8n/choose-n8ns-database/)。
:::

首先，用一个生成的数据库密码创建 Secret。PostgreSQL 和 chart 都会读取它：

```bash
kubectl create secret generic n8n-db-secret --namespace n8n \
	--from-literal=password="$(openssl rand -hex 24)"
```

然后部署 PostgreSQL（数据库和用户都叫 `n8n`）以及 Redis：

```bash
kubectl apply --namespace n8n -f - <<'EOF'
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
spec:
  serviceName: postgres
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
        - name: postgres
          image: postgres:18-alpine
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_USER
              value: n8n
            - name: POSTGRES_DB
              value: n8n
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: n8n-db-secret
                  key: password
          readinessProbe:
            exec:
              command: ["pg_isready", "-U", "n8n", "-d", "n8n"]
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 10Gi
---
apiVersion: v1
kind: Service
metadata:
  name: postgres
spec:
  selector:
    app: postgres
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
spec:
  replicas: 1
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
    spec:
      containers:
        - name: redis
          image: redis:8-alpine
          ports:
            - containerPort: 6379
          readinessProbe:
            exec:
              command: ["redis-cli", "ping"]
---
apiVersion: v1
kind: Service
metadata:
  name: redis
spec:
  selector:
    app: redis
  ports:
    - port: 6379
EOF
```

等待两者就绪：

```bash
kubectl rollout status statefulset/postgres --namespace n8n
kubectl rollout status deployment/redis --namespace n8n
```

### 以队列模式安装 chart

创建一个把 n8n 指向这两个 Service 的 values 文件，然后用它安装 chart：

```bash
cat > values.yaml <<'EOF'
queueMode:
  enabled: true
  workerReplicaCount: 2

database:
  type: postgresdb
  host: postgres
  database: n8n
  user: n8n
  passwordSecret:
    name: n8n-db-secret
    key: password

redis:
  enabled: true
  host: redis

secretRefs:
  existingSecret: n8n-core-secrets
EOF

helm install n8n oci://ghcr.io/n8n-io/n8n-helm-chart/n8n \
	--namespace n8n \
	--values values.yaml \
	--version '^2.0.0'
```

要改用你自己的 PostgreSQL 和 Redis 而不是示例，请跳过[部署 PostgreSQL 和 Redis](#部署-postgresql-和-redis)中的清单。用你的数据库密码创建 `n8n-db-secret`，并把 `database.host` 和 `redis.host` 设为你的主机地址。n8n 会在启动时创建自己的表，但不会创建数据库本身，所以请先创建一个由 n8n 用户所有的空数据库。密码、TLS 和其他连接设置参见 chart 中的 [`values.yaml`](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/values.yaml)。

### 检查队列模式是否在运行

等待 rollout 完成，然后运行 chart 的连接测试：

```bash
kubectl rollout status deployment --namespace n8n \
	--selector app.kubernetes.io/instance=n8n
helm test n8n --namespace n8n
```

要查看 pod，运行 `kubectl get pods --namespace n8n`。队列模式运行一个 `n8n-main` pod 和两个 `n8n-worker` pod。每个 worker 的 `READY` 列显示 `2/2`，因为一个 worker pod 有两个容器：n8n 和任务运行器 sidecar。

要打开编辑器，像快速开始那样转发端口：

```bash
kubectl port-forward service/n8n-main --namespace n8n 5678:5678
```

然后打开 `http://localhost:5678`。

## 用 Gateway API 暴露 n8n

要从集群外访问 n8n，需要把它挂到一个 Gateway 上。chart 会为 n8n 创建一个 `HTTPRoute`，Gateway 则由你的集群提供。本节用 [Envoy Gateway](https://gateway.envoyproxy.io/) 搭建一个 Gateway，并在你的域名上通过 HTTPS 提供 n8n 服务。

先设置你的域名。这是唯一需要修改的值，后面的命令都会读取它：

```bash
export N8N_DOMAIN=<your-n8n-domain>
```

### 安装 Gateway 控制器

Gateway 控制器在集群中实现 Gateway API。这一步以安装 Envoy Gateway 为例，同时安装 Gateway API 的资源定义：

```bash
helm install envoy-gateway oci://docker.io/envoyproxy/gateway-helm \
	--namespace envoy-gateway-system \
	--create-namespace \
	--wait
```

:::note
**使用你已有的 Gateway 控制器**

如果你的集群已经在运行某个 Gateway API 实现，例如 Cilium、Istio 或云服务商提供的实现，请跳过这一步。在下一步中，省略 `GatewayClass`，并把 `gatewayClassName` 设为你的集群提供的类。
:::

### 创建 Gateway

Gateway 的 HTTPS 监听器从名为 `n8n-tls` 的 Secret 中读取证书。想先试试，可以创建一个自签名证书：

```bash
openssl req -x509 -newkey rsa:2048 -nodes -days 365 \
	-keyout tls.key -out tls.crt \
	-subj "/CN=$N8N_DOMAIN" \
	-addext "subjectAltName=DNS:$N8N_DOMAIN"

kubectl create secret tls n8n-tls --namespace n8n \
	--cert tls.crt --key tls.key
```

浏览器会对自签名证书发出警告。生产环境请用浏览器信任的证书创建 `n8n-tls`，例如通过 [cert-manager](https://cert-manager.io/docs/usage/gateway/)。

然后创建 Gateway：

```bash
kubectl apply -f - <<EOF
apiVersion: gateway.networking.k8s.io/v1
kind: GatewayClass
metadata:
  name: envoy-gateway
spec:
  controllerName: gateway.envoyproxy.io/gatewayclass-controller
---
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: n8n
  namespace: n8n
spec:
  gatewayClassName: envoy-gateway
  listeners:
    - name: https
      protocol: HTTPS
      port: 443
      hostname: $N8N_DOMAIN
      tls:
        certificateRefs:
          - name: n8n-tls
EOF
```

### 把 n8n 挂到 Gateway 上

把路由加进 `values.yaml`，然后应用变更：

```bash
cat >> values.yaml <<EOF

httpRoute:
  enabled: true
  parentRefs:
    - name: n8n
  hostnames:
    - $N8N_DOMAIN
EOF

helm upgrade n8n oci://ghcr.io/n8n-io/n8n-helm-chart/n8n \
	--namespace n8n \
	--values values.yaml \
	--version '^2.0.0'
```

chart 会把 n8n 的编辑器和 webhook URL 设为 `https://` 加第一个主机名，因此 webhook 和 OAuth 回调 URL 都使用你的域名。

Envoy Gateway 会为 Gateway 创建一个 `LoadBalancer` Service。要查看它的地址，运行：

```bash
kubectl get gateway n8n --namespace n8n
```

把你的域名 DNS 记录指向 `ADDRESS` 列中的值，然后打开 `https://` 加你的域名。在没有负载均衡器的集群上（例如本地 kind 集群），这一列会是空的。

如果 n8n 没有路由，而人们通过 `localhost` 以外的地址访问它，请把 `editor.url` 设为那个地址，包括 `http://` 或 `https://`。

chart 还可以让 webhook 使用独立的主机名，或者用 Ingress 代替路由。参见 chart README 中的 [Gateway API](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/README.md#gateway-api) 和 [Ingress 与 HTTPS](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/README.md#ingress-and-https)。

## 添加你的 n8n 许可证密钥

如果你有许可证密钥，把它存进一个 Secret。第一条命令会要求输入密钥，且不会在屏幕上显示：

```bash
printf "n8n license key: "; IFS= read -r -s N8N_LICENSE_KEY; echo
kubectl create secret generic n8n-license --namespace n8n \
	--from-literal=license-key="$N8N_LICENSE_KEY"
```

把这个块加入 `values.yaml`，然后运行[升级 Helm chart](#升级-helm-chart)中的 `helm upgrade` 命令：

```yaml
license:
  enabled: true
  existingSecret:
    name: n8n-license
    key: license-key
```

n8n 会在下次启动时激活该密钥；一旦实例已有激活的许可证，就会忽略它。想在 UI 中激活许可证，参见[管理你的许可证](/deploy/host-n8n/configure-n8n/manage-your-license/)。

## 用 Helm chart 扩展 n8n

在队列模式下，你可以对 n8n 的各个部分分别扩展。修改 `values.yaml` 中的值，然后运行[升级 Helm chart](#升级-helm-chart)中的 `helm upgrade` 命令：

| 目标                                        | 要设置的值                                                           | 说明                                                                                                                         |
| ------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 同时运行更多执行                            | `queueMode.workerReplicaCount`                                       | 默认情况下每个 worker 同时最多运行 10 个执行。                                                                               |
| 在独立的 pod 上处理生产 webhook             | `webhookProcessor.enabled: true` 和 `webhookProcessor.replicaCount`  | 这样 webhook 流量就不会拖慢编辑器。chart 的 `HTTPRoute` 会把生产 webhook 路径发到这些 pod。                                   |
| 运行多个 main pod                           | `multiMain.enabled: true` 和 `multiMain.replicas`                    | 需要企业版[许可证](#添加你的-n8n-许可证密钥)，并且你的 Gateway 或负载均衡器需要粘性会话。                                    |

用 HPA 或 KEDA 做自动伸缩，参见 chart README 中的[伸缩指导](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/README.md#scaling-guidance)。

## 升级 Helm chart

本节介绍 chart 2.x 内的升级。

:::note
**检查你的 release 运行的是哪个 chart**

查看 `helm list --namespace n8n` 的 `CHART` 列。如果显示的是 1.x 版本（例如 `n8n-1.21.0`），不要使用本节的命令。要迁移到 chart 2.x，请按照[升级到 Helm chart 2.0](/deploy/host-n8n/install-options/install-with-helm/upgrade-to-helm-chart-20/)操作。要在 chart 1.x 内升级，参见 chart 仓库 [`release/n8n-2.x` 分支](https://github.com/n8n-io/n8n-hosting/tree/release/n8n-2.x/charts/n8n)上的 README。
:::

每个 chart 发布默认安装一个 n8n 版本，因此升级 chart 的同时也会更新 n8n。[chart 发布页](https://github.com/n8n-io/n8n-hosting/releases)列出了每个发布所安装的 n8n 版本，以及相关升级注意事项。

升级前，请备份数据库、加密密钥以及持久化卷（如果你使用了的话）。较新的 n8n 版本可能改变数据库结构，而 Helm 无法撤销这一点。然后升级到最新的 chart 2.x 版本：

```bash
helm upgrade n8n oci://ghcr.io/n8n-io/n8n-helm-chart/n8n \
	--namespace n8n \
	--values values.yaml \
	--version '^2.0.0'
```

要指定 chart 版本，把范围替换为 chart 发布页中的某个版本。要在同一个 chart 上运行其他 n8n 版本，请在 `values.yaml` 中设置 `image.tag`。

用 `--values` 传入你的 values 文件，不要使用 `--reuse-values`。`--reuse-values` 保留的是你安装的那个 chart 版本的默认值，它们可能与新版本冲突。如果你已经没有自己的 values 文件，`helm get values n8n --namespace n8n --output yaml` 可以打印你设置过的值。

`helm rollback` 恢复的是之前的 Kubernetes 资源，但不包括数据库和卷。升级失败后要回退，还需要恢复那些备份。参见[备份与恢复](/deploy/host-n8n/keep-n8n-running/backup-and-restore/)。

## 卸载 n8n

先移除 release，再删除命名空间：

```bash
helm uninstall n8n --namespace n8n
kubectl delete namespace n8n
```

:::danger
**删除命名空间会删除你的数据**

删除命名空间会移除其中的所有内容，包括加密密钥、n8n 的卷，以及示例 PostgreSQL 及其数据。请先备份你想保留的一切。
:::

如果你为本指南安装了 Envoy Gateway，也请移除它：

```bash
kubectl delete gatewayclass envoy-gateway
helm uninstall envoy-gateway --namespace envoy-gateway-system
kubectl delete namespace envoy-gateway-system
```

## 后续步骤

你可以定制 n8n Helm chart 来满足各种各样的部署需求。

为帮助你上手，chart 仓库提供了[参考示例](https://github.com/n8n-io/n8n-hosting/tree/main/charts/n8n/examples)：完整的 values 文件，每个都针对一种常见的 n8n 运行方式编写。

| 如果你想要                                                         | 从这里开始                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 运行单 pod，不依赖其他服务                                         | [`standalone.yaml`](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/examples/standalone.yaml)                                                                                                                                                                                                                                                                |
| 用最少的设置运行队列模式                                           | [`minimal.yaml`](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/examples/minimal.yaml)                                                                                                                                                                                                                                                                      |
| 以高可用、S3 存储和自动伸缩运行生产环境                            | [`production-s3.yaml`](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/examples/production-s3.yaml) 或 [`multi-main-queue.yaml`](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/examples/multi-main-queue.yaml)                                                                                                                                  |
| 按队列长度伸缩 worker                                              | [`keda-autoscaling.yaml`](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/examples/keda-autoscaling.yaml)                                                                                                                                                                                                                                                    |
| 暴露 n8n，或让 webhook 使用独立主机名                              | [`gateway-httproute.yaml`](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/examples/gateway-httproute.yaml)、[`gateway-webhook-host.yaml`](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/examples/gateway-webhook-host.yaml) 或 [`https-ingress.yaml`](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/examples/https-ingress.yaml) |
| 把 main pod 和 worker 放到不同的节点池                             | [`node-placement.yaml`](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/examples/node-placement.yaml)                                                                                                                                                                                                                                                        |

示例的 [README](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/examples/README.md) 列出了所有示例，并说明了哪些需要企业版许可证。

本页只介绍大多数安装最先用到的设置。其余内容见 chart 的 [README](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/README.md)，全部取值见它的 [`values.yaml`](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/values.yaml)。这两个链接都指向 chart 的开发分支。要看你安装的版本，请打开对应的 [release 标签](https://github.com/n8n-io/n8n-hosting/tags)。

* [验证 chart](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/README.md#verify-the-chart)：安装前检查 chart 版本的 cosign 签名。
* [环境变量](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/README.md#environment-variables)：为所有 pod 或单个组件设置 n8n 的[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)。
* [Secret 管理](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/README.md#secret-management)：使用外部 secrets operator 或加密密钥文件。
* [二进制数据](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/README.md#binary-data)：选择 n8n 存放文件的位置，包括 S3。
* [客户端 IP 地址](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/README.md#client-ip-addresses)：当 n8n 前面有多个代理时如何配置。
* [任务运行器](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/README.md#task-runners)：调整或定制任务运行器 sidecar。
* [节点放置](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/README.md#node-placement)与[安全上下文](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/README.md#security-context)：控制 pod 运行在何处、以哪个用户运行，包括在 OpenShift 上。

## 相关资源

* [安装选项](/deploy/host-n8n/install-options/)
* [升级到 Helm chart 2.0](/deploy/host-n8n/install-options/install-with-helm/upgrade-to-helm-chart-20/)
* [一行命令安装](/deploy/host-n8n/install-options/one-line-setup/)
* [使用 Docker Compose 安装](/deploy/host-n8n/install-options/install-using-docker-compose/)
* [使用 npm 安装](/deploy/host-n8n/install-options/install-with-npm/)
* [使用 Docker 安装](/deploy/host-n8n/install-options/install-with-docker/)
* [生产环境要求](/deploy/host-n8n/install-options/production-requirements/)
* [使用云服务商](/deploy/host-n8n/install-options/use-a-cloud-provider/)
* [启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)
* [设置任务运行器](/deploy/host-n8n/configure-n8n/set-up-task-runners/)
