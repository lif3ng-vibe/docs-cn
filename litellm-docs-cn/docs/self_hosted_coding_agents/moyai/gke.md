---
title: 在 GKE 上用 gVisor 安装 Moyai
sidebar_label: GKE + gVisor
description: 用 Helm 在 GKE Standard 上安装 Moyai。创建 gVisor 节点池，运行一个浏览器任务，并验证重建的工作区能找回文件。
---

这份指南用于在现有 GKE Standard 集群上全新安装。Moyai 把应用跑在你常规的节点池上；每个活跃的智能体工作区会在 gVisor 节点上拿到自己的 Kubernetes Job。如果想让工作区留在 Modal 上，请用[标准 Helm 安装](./deployment.md#kubernetes)。

![浏览器通过 HTTPS 连接 GKE 上的 Moyai 应用。worker 通过 TLS 在独立的 gVisor Job 中运行 shell 与浏览器任务。工作区通过签名 URL 向检查点存储桶保存和恢复文件。](./gke-infrastructure.svg)

[打开完整尺寸的 GKE 架构图](./gke-infrastructure.svg)

{/* keep-version-note */}
:::note 预览
请从 [Moyai 的 `309e280` 提交](https://github.com/BerriAI/moyai/tree/309e2802446a2e06a9383108d909b4b1a97b53f1)构建两个镜像并安装 chart。已签名的 v0.2.1 chart 还没有 `gvisor` 设置。我们在 GKE Standard 1.36.4 上测试了 Chromium 与检查点恢复。[GKE 测试结果](https://github.com/BerriAI/moyai/pull/898)
:::

## 1. 连接到你的集群

你需要 Kubernetes 1.29 及以上、Helm 3.19 及以上、`kubectl`，以及带 `gke-gcloud-auth-plugin` 的 Google Cloud CLI。把 `LOCATION` 设为集群所在可用区或区域。整个安装过程请在同一个 shell 里沿用这些设置。

```bash
PROJECT_ID=your-project-id
CLUSTER=your-cluster
LOCATION=us-west1-b

gcloud container clusters get-credentials "$CLUSTER" --project "$PROJECT_ID" --location "$LOCATION"
kubectl config current-context
helm version --short
gcloud container clusters describe "$CLUSTER" --project "$PROJECT_ID" --location "$LOCATION" \
  --format='yaml(networkConfig.datapathProvider,networkPolicy.enabled)'
```

确认输出里有 `ADVANCED_DATAPATH`（GKE Dataplane V2）或 `networkPolicy.enabled: true`。在运行智能体代码之前，先启用网络策略实施。[GKE 网络策略实施](https://docs.cloud.google.com/kubernetes-engine/docs/how-to/network-policy)

## 2. 准备 gVisor 节点池 {#prepare-the-cluster}

应用继续用常规节点池。如果你的集群已有 gVisor 节点池，跳过创建命令。否则，这条命令会在节点池的每个区域各加一个计费节点。示例中应用与工作区都用 AMD64 节点。[GKE Sandbox 节点池](https://docs.cloud.google.com/kubernetes-engine/docs/how-to/sandbox-pods)

```bash
gcloud container node-pools create moyai-gvisor --cluster "$CLUSTER" \
  --project "$PROJECT_ID" --location "$LOCATION" \
  --sandbox=type=gvisor --image-type=COS_CONTAINERD \
  --machine-type=n2-standard-4 --disk-type=pd-balanced --disk-size=80 --num-nodes=1
```

```bash
kubectl get nodes -l sandbox.gke.io/runtime=gvisor
kubectl get runtimeclass gvisor -o yaml
```

找到 `Ready` 状态的节点。把 RuntimeClass 里的 `overhead.podFixed` 值记下来，第 5 步会用到。每个默认工作区申请 2 vCPU、8 GiB 内存和 20 GiB 临时存储。请放行从 worker 到工作区 Pod IP 的 TCP 8443 流量。

## 3. 配置入口、存储与凭证

如果应用命名空间还不存在，先创建它：

```bash
kubectl create namespace moyai
```

把你的 HTTPS 域名路由到该命名空间中 `8080` 端口上的 Service `moyai-moyai`。chart 会在第 6 步创建这个 Service。你的入口必须支持流式与 WebSocket，且启动期间要能访问到 Pod 的 `/broker/health`。为安装密钥选一个保留（retained）且加密的 StorageClass。[入口要求](https://github.com/BerriAI/moyai/blob/309e2802446a2e06a9383108d909b4b1a97b53f1/charts/moyai/README.md#ingress-and-cloudflare)

准备一个 PostgreSQL 数据库（安装 schema 为空）、一个 Temporal 命名空间、一个带支持 Responses 模型的 LiteLLM 网关，以及一个私有的 S3 兼容存储桶。用于检查点时，存储桶必须支持条件写入、SSE-S3 加密和 SHA-256 校验和。给应用授予列出存储桶、读写检查点对象的权限。工作区 Pod 使用短时效 URL。

用你的密钥管理器在 `moyai` 命名空间里创建这些 Kubernetes Secret。[chart 的 Secret 设置](https://github.com/BerriAI/moyai/blob/309e2802446a2e06a9383108d909b4b1a97b53f1/charts/moyai/README.md#prerequisites-and-secrets)

| Secret | 键 |
| --- | --- |
| `moyai-runtime` | `LITELLM_API_BASE`、`LITELLM_API_KEY`、`AGENT_MODEL`、`OBJECT_STORAGE_BUCKET`、`OBJECT_STORAGE_REGION`，以及一个不少于 16 个字符、用于管理员登录的 `WORKSPACE_PASSWORD`。 |
| `moyai-database` | `MOYAI_DATABASE_URL`，对应 PostgreSQL 数据库。 |

如果使用自定义 S3 端点，把 `OBJECT_STORAGE_ENDPOINT` 设为其 HTTPS URL。如果你的存储使用访问密钥，把 `OBJECT_STORAGE_ACCESS_KEY_ID` 和 `OBJECT_STORAGE_SECRET_ACCESS_KEY` 放进 `moyai-runtime`。Temporal 服务需要密钥的话，也把 `TEMPORAL_API_KEY` 加在那里。安装前先核对 Secret 名称。

```bash
kubectl get secret moyai-runtime moyai-database -n moyai
```

## 4. 构建并发布两个镜像

你需要 Git、[uv](https://docs.astral.sh/uv/)、Docker Buildx，以及 Artifact Registry 中的一个 Docker 仓库。给构建账号写权限，并给两个节点池的服务账号拉取镜像的权限。[GKE 使用 Artifact Registry](https://docs.cloud.google.com/artifact-registry/docs/integrate-gke)

```bash
REVISION=309e2802446a2e06a9383108d909b4b1a97b53f1
git clone https://github.com/BerriAI/moyai.git
cd moyai
git fetch origin "$REVISION"
git checkout --detach "$REVISION"
```

设置仓库所在区域和仓库名称。在 Moyai 检出目录里执行构建。

```bash
REGION=us-west1
REPOSITORY=your-docker-repository
REGISTRY="$REGION-docker.pkg.dev/$PROJECT_ID/$REPOSITORY"
gcloud auth configure-docker "$REGION-docker.pkg.dev"

docker buildx build --platform linux/amd64 --build-arg MOYAI_BUILD_SHA="$REVISION" \
  --tag "$REGISTRY/moyai:$REVISION" --push .
uv sync --frozen
uv run python -m scripts.kubernetes_image --output .data/kubernetes-image
docker buildx build --platform linux/amd64 --tag "$REGISTRY/moyai-workspace:$REVISION" \
  --push .data/kubernetes-image

docker buildx imagetools inspect "$REGISTRY/moyai:$REVISION"
docker buildx imagetools inspect "$REGISTRY/moyai-workspace:$REVISION"
```

把每次检查输出顶部的 `Digest` 分别抄到第 5 步对应的字段里。工作区镜像要能按 digest 继续获取，以便旧检查点可以恢复。

## 5. 保存你的 Helm values

把它保存为 `installation.yaml`。把仓库路径、应用 digest、主机名、StorageClass 和 Temporal 设置换成你自己的。`installationId` 要唯一，最多 8 个小写字母或数字，且以字母开头。

```yaml
installationId: moyaigke
publicUrl: https://moyai.example.com
image:
  repository: us-west1-docker.pkg.dev/PROJECT/REPOSITORY/moyai
  digest: sha256:APPLICATION_DIGEST
runtimeSecret: moyai-runtime
databaseSecret: moyai-database
persistence:
  storageClass: my-retained-storage
temporal:
  address: temporal.example.com:7233
  namespace: moyai
  tls: true
```

把它保存为 `gke-workspaces.yaml`。使用工作区镜像的完整仓库路径和 digest。Helm 会为这些 Job 创建 `moyai-workspaces`。

```yaml
kubernetesSandbox:
  enabled: true
  runtimeClass: gvisor
  namespace: moyai-workspaces
  image: us-west1-docker.pkg.dev/PROJECT/REPOSITORY/moyai-workspace@sha256:WORKSPACE_DIGEST
```

如果第 2 步的 RuntimeClass 声明了 overhead，就把 `kubernetesSandbox.gvisorPodOverhead` 下的 `cpuMillis` 和 `memoryMiB` 设为它每 Pod 的 CPU（毫核）与内存（MiB）。数值向上取整。两者默认都是 0。

chart 已放行到 `kube-system` 中 `kube-dns` 和 `node-local-dns` Pod 的 TCP 与 UDP 53 端口 DNS。如果你的检查点存储使用私有地址，要在 `kubernetesSandbox.extraEgress` 里放行它的 HTTPS 目的地。例如，对于集群外的私有端点，在 `kubernetesSandbox` 下加上这段配置，并把示例 IP 换成该端点的地址。如果端点使用私有证书颁发机构，请让 worker 与工作区镜像信任它。

```yaml
  extraEgress:
    - to:
        - ipBlock:
            cidr: 10.20.30.40/32
      ports:
        - protocol: TCP
          port: 443
```

## 6. 安装 Moyai {#install-the-chart}

在固定的检出目录里，用两个 values 文件运行 Helm。等待应用 Pod 变为 `Ready`。

```bash
helm install moyai ./charts/moyai --namespace moyai \
  -f installation.yaml -f gke-workspaces.yaml \
  --wait --timeout 15m
kubectl get pods -n moyai
```

## 7. 测试工作区并找回文件 {#verify-a-workspace-and-its-checkpoint}

打开第 5 步的 `publicUrl`，用 `WORKSPACE_PASSWORD` 以 `admin` 登录。开一个新会话，发送这条提示词：

> 在浏览器里打开 https://example.com/。把页面标题和你自选的一个标记写入 `/workspace/gke-check.txt`。告诉我这个标记和文件的 SHA-256 校验和。

趁工作区还在运行，找到这个测试 Job。确认 `RUNTIME` 为 `gvisor`，且 `NODE` 对应第 2 步的某个节点。记下 `JOB` 和 `JOB_UID`。

```bash
kubectl get pods -n moyai-workspaces -l moyai.ai/sandbox=true \
  -o custom-columns='POD:.metadata.name,RUNTIME:.spec.runtimeClassName,NODE:.spec.nodeName,JOB:.metadata.ownerReferences[0].name,JOB_UID:.metadata.ownerReferences[0].uid'
```

等这一轮保存完成。如果会话里出现工作区保存警告，先解决再重跑测试。Moyai 接受检查点之后，按名称删除这个测试 Job。

```bash
kubectl delete job YOUR_TEST_JOB -n moyai-workspaces
```

在同一个会话里，让智能体**读取已存在的文件并报告其中的标记和 SHA-256，不要重写文件**。再跑一次 Pod 列表命令。恢复成功会显示新的 Job UID 以及原来的标记和校验和。
