---
title: 用 Helm 在 EKS 上安装 Moyai
sidebar_label: 用 Helm 安装
description: 用已签名的 Helm chart 在现有 EKS 集群上安装 Moyai。智能体命令可运行在 AWS Lambda MicroVM 或隔离的 Kubernetes Pod 中。
---

{/* keep-version-note */}

以下步骤适用于在 EKS 上全新安装 Moyai。两种工作区方案用的是同一个已签名的 Helm chart。在第 5 步中，选择智能体命令运行在 Lambda MicroVM 还是集群内的 Pod 里。

![Moyai 运行在 EKS 上，并连接 PostgreSQL、Temporal、LiteLLM 与 S3。工作节点把命令发给隔离的 Kubernetes Job 或 Lambda MicroVM。两者都用 S3 保存工作区检查点。](./helm-infrastructure.svg)

[打开完整大图的 EKS 部署图](./helm-infrastructure.svg)

## 1. 准备你的 EKS 集群 {#deploy-moyai-on-eks}

需要 Helm 3.19 或更高版本，以及 EKS 1.29 或更高版本。使用集群内工作区时，需要 EKS 1.36 或更高版本并启用 Auto Mode。确认 `kubectl` 指向你想用的集群。

```bash
kubectl config current-context
helm version --short
```

如果 `moyai` 命名空间不存在，先创建它。

```bash
kubectl create namespace moyai
```

为 Moyai 的 UI 和 broker 配置 HTTPS。broker 路由必须能在应用启动阶段访问到应用 Pod。[Ingress 要求](https://github.com/BerriAI/moyai/blob/v0.2.1/charts/moyai/README.md#prerequisites-and-secrets)

## 2. 添加你的凭据

用你的密钥管理器在 `moyai` 命名空间里创建两个 Kubernetes Secret。本指南使用已有的 PostgreSQL 数据库、Temporal 命名空间、私有 S3 存储桶和 LiteLLM 网关。

| Secret | 需要设置的键 |
| --- | --- |
| `moyai-runtime` | `OBJECT_STORAGE_BUCKET`、`OBJECT_STORAGE_REGION`、`LITELLM_API_BASE`、`LITELLM_API_KEY`、`AGENT_MODEL` |
| `moyai-database` | `MOYAI_DATABASE_URL`，指向你的 PostgreSQL 数据库 |

选择一个支持 Responses API 的模型。通过 Moyai 的 IAM 角色或存储凭据，让它能访问存储桶。如果使用密码登录，把 `moyai-runtime` 里的 `WORKSPACE_PASSWORD` 设为至少 16 个字符。确认两个 Secret 都已存在。[Secret 设置](https://github.com/BerriAI/moyai/blob/v0.2.1/charts/moyai/README.md#prerequisites-and-secrets)

```bash
kubectl get secret moyai-runtime moyai-database -n moyai
```

## 3. 下载并校验 chart

在你打算存放 Helm values 的目录下运行这些命令。

```bash
mkdir -p verified
curl -fL https://github.com/BerriAI/moyai/releases/download/v0.2.1/moyai-0.2.1.tgz \
  -o ./verified/moyai-0.2.1.tgz
shasum -a 256 ./verified/moyai-0.2.1.tgz
```

按照 [v0.2.1 的 Cosign 说明](https://github.com/BerriAI/moyai/releases/tag/v0.2.1)校验 chart 与镜像签名。确认上面的哈希值与发布说明中经过校验的 chart 压缩包一致。

## 4. 保存安装设置

把下面内容保存为 `installation.yaml`。把示例中的 URL、Temporal 命名空间和存储类换成你自己的。Moyai 的安装密钥请使用可保留的加密存储类。

```yaml
publicUrl: https://moyai.example.com
runtimeSecret: moyai-runtime
databaseSecret: moyai-database
temporal:
  address: temporal.example.com:7233
  namespace: moyai
  tls: true
persistence:
  storageClass: retained-encrypted-ebs
```

## 5. 选择智能体命令的运行位置

下面两个方案**只选其一**。两者都会为第 6 步生成 `workspace-values.yaml`。你的选择会作用于新建的工作区。

### EKS + Lambda MicroVM {#eks-with-lambda-workspaces}

如果你希望由 AWS 管理工作区容量，我们推荐 Lambda MicroVM。Moyai 运行在 EKS 上，把智能体命令发给 Lambda。

<span id="prepare-the-lambda-workspace" />

在你的账号能使用 Lambda MicroVM 的区域里[构建 Moyai 客户机镜像](https://github.com/BerriAI/moyai/blob/v0.2.1/docs/aws-lambda-microvms.md)。镜像版本显示 `SUCCESSFUL` 后，记下它的 ARN 和版本。为这套安装选择一个启用 S3 托管加密（SSE-S3）的私有 S3 存储桶和检查点前缀。

给工作节点授予 [MicroVM、网络连接器和 S3 权限](https://github.com/BerriAI/moyai/blob/v0.2.1/docs/aws-lambda-microvms.md#provision-and-connect)，允许它访问 MicroVM 端点和 S3。对于下面的示例，还需要配置 [IAM 角色](https://docs.aws.amazon.com/eks/latest/userguide/associate-service-account-role.html)，让它信任 `moyai` 命名空间里的 `moyai` 服务账号。

<span id="install-with-lambda-values" />

把下面内容保存为 `workspace-values.yaml`。替换其中的角色 ARN、区域、镜像 ARN 与版本，以及检查点存储桶。版本号要保留引号。

```yaml
serviceAccount:
  name: moyai
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::123456789012:role/moyai-worker
kubernetesSandbox:
  enabled: false
config:
  SANDBOX_PROVIDER: lambda
  LAMBDA_REGION: us-east-1
  LAMBDA_IMAGE: arn:aws:lambda:us-east-1:123456789012:microvm-image:moyai-workspace
  LAMBDA_IMAGE_VERSION: "1.0"
  LAMBDA_CHECKPOINT_BUCKET: example-moyai-checkpoints
  LAMBDA_CHECKPOINT_PREFIX: moyai/lambda
```

### 仅用 AWS 的架构（集群内 Pod）{#eks-with-kubernetes-computers}

Moyai 会把每个活跃的工作区作为 Kubernetes Job 运行在独立的沙箱命名空间里。如果智能体命令必须留在你的集群内部，选这个方案。想用 Terraform 管理这次发布，参见[用 Terraform 在 EKS 上部署 Moyai](./terraform.md)，其中有一个 16 GiB 工作区的示例。

<span id="eks-prerequisites" />

确认 Auto Mode 提供了沙箱运行时。启用网络策略执行，并允许 Moyai 工作节点通过 TCP 8443 访问沙箱 Pod IP。给工作节点授予 S3 访问权限以便保存检查点。[集群与存储前提条件](https://github.com/BerriAI/moyai/blob/v0.2.1/docs/kubernetes-sandboxes.md#prerequisites)

```bash
kubectl get runtimeclass isolated-sandbox
```

从经过校验的 chart 中提取集群内配置。这一步会生成 `workspace-values.yaml`，并固定应用镜像与工作区镜像的版本。

```bash
tar -xOf ./verified/moyai-0.2.1.tgz moyai/files/eks-values.yaml > workspace-values.yaml
```

[仅用 AWS 的架构图与配套服务](./architecture.md#eks-architecture)

## 6. 安装 Moyai {#install-the-signed-chart}

用你保存的两个文件运行 Helm。把 `workspace-values.yaml` 放在最后，Helm 才会以你的工作区选择为准。Helm 结束后，确认应用 Pod 显示 `Ready`。

```bash
helm install moyai ./verified/moyai-0.2.1.tgz \
  --namespace moyai \
  -f installation.yaml -f workspace-values.yaml \
  --wait --timeout 15m
kubectl get pods -n moyai
```

## 7. 测试一个工作区

打开第 4 步的 `publicUrl`，登录后开启一个新对话。让智能体**把 `hello` 写入 `/workspace/hello.txt` 并报告它的 SHA-256 校验和**。根据你的选择，确认 AWS 出现了新的 MicroVM，或 Kubernetes 在沙箱命名空间里出现了 Job。

<span id="verify-lambda-workspace-recovery" />

要测试恢复，先等 Moyai 在 S3 里接受一个检查点，然后终止这台测试 MicroVM 或删除这个测试 Job。在同一个对话里，让智能体读取已有文件并报告校验和。该校验和应与第一轮的一致。[Lambda 恢复验收](https://github.com/BerriAI/moyai/blob/v0.2.1/docs/aws-lambda-microvms.md#slack-and-checkpointrestore-acceptance) · [Kubernetes 恢复验收](https://github.com/BerriAI/moyai/blob/v0.2.1/docs/kubernetes-sandboxes.md)

<span id="execution-and-recovery-evidence" />

我们在 [v0.2.1](https://github.com/BerriAI/moyai/releases/tag/v0.2.1) 中用集群内 Job 验证过恢复。本版本的 EKS + Lambda 恢复仍需实测。

随着 Temporal 队列增长需要增加工作节点时，请[在你的 HA 发布上配置工作节点池](./high_availability.md#scale-workers-independently)。
