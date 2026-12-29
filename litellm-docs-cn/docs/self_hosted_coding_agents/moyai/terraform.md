---
title: 在 EKS 上用 Terraform 部署 Moyai
sidebar_label: EKS + Terraform
toc_max_heading_level: 3
description: 用 Terraform 在 EKS 上安装 Moyai。设置每个工作区的 CPU 与内存，在隔离 Pod 中检查 JVM 堆，并查询 chart 默认值。
---

import styles from '@site/src/css/moduleReference.module.css';

# 在 EKS 上用 Terraform 部署 Moyai

{/* keep-version-note */}

用 Terraform 的 Helm provider 在你的 EKS 集群上安装 Moyai。Moyai 会为每个活跃工作区创建一个 Kubernetes Job。本例中，你的智能体在一个隔离 Pod 里运行命令，配备 **4 vCPU 和 16 GiB 内存**。

## 前置条件

安装 Terraform 1.x（1.9 或更新）和 `kubectl`。在 Kubernetes 1.36 及以上的 EKS Auto Mode 上运行。启用网络策略实施，并放行 Moyai worker 经 TCP 8443 访问沙箱 Pod IP。[EKS 集群搭建](https://github.com/aws-samples/sample-eks-docs/tree/main/agents/terraform) · [沙箱前置条件](https://github.com/BerriAI/moyai/blob/v0.3.0/docs/kubernetes-sandboxes.md#prerequisites)

创建 `moyai` 命名空间并配置 HTTPS 入口。选择带 `Retain` 回收策略的加密存储类。本例使用外部的 PostgreSQL 与 Temporal，并给 worker 授予访问私有 S3 存储桶（存放检查点）的权限。[高可用与内置 Temporal](./high_availability.md)

在 `moyai` 命名空间里创建两个 Kubernetes Secret。把 LiteLLM 网关凭证、Responses API 模型名和存储桶设置放进 `moyai-runtime`；把 PostgreSQL URL 存进 `moyai-database`。把 Secret 名称传给 Terraform，避免凭证进入 state。[必需的 Secret 键](https://github.com/BerriAI/moyai/blob/v0.3.0/charts/moyai/README.md#prerequisites-and-secrets)

要新建网关，参见[使用 Terraform 部署 LiteLLM](../../proxy/deploy/terraform.md)。要管理团队和虚拟密钥，使用 [LiteLLM Terraform provider](../../proxy/configuration/terraform.md)。

## 部署 Helm release

### AWS EKS {#aws}

选定你的 kubeconfig 文件，确认集群上下文与沙箱 RuntimeClass。

```bash
export KUBECONFIG="$HOME/.kube/config"
export TF_VAR_kubeconfig_path="$KUBECONFIG"
export TF_VAR_kube_context="$(kubectl config current-context)"
kubectl config current-context
kubectl get runtimeclass isolated-sandbox
kubectl get secret moyai-runtime moyai-database -n moyai
```

把 chart 下载到一个新目录。

```bash
curl -fLO https://github.com/BerriAI/moyai/releases/download/v0.3.0/moyai-0.3.0.tgz
shasum -a 256 moyai-0.3.0.tgz
```

校验 chart 与镜像签名。把校验和与发布说明中的 chart 层对照，然后解出带两个镜像 digest 的 EKS 预设。[Moyai v0.3.0 校验说明](https://github.com/BerriAI/moyai/releases/tag/v0.3.0)

```bash
tar -xOf moyai-0.3.0.tgz moyai/files/eks-values.yaml > eks-values.yaml
```

把 `installation.yaml` 保存到同一目录。设置你的 HTTPS URL、Temporal 地址与命名空间，以及存储类。

```yaml title="installation.yaml"
installationId: moyai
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

把 Terraform 配置保存为 `main.tf`。在 `kubernetesSandbox` 下设置 `cpu` 和 `memoryGiB` 来划定每个工作区的规格。对于堆为 16 GiB 的 Java 应用，可以试 `cpu = 4`、`memoryGiB = 32`，给本地内存和构建工具留出余量。

把 `eks-values.yaml` 放在最后，以启用 Kubernetes 工作区并固定两个镜像。

```hcl title="main.tf"
terraform {
  required_version = ">= 1.9, < 2.0"

  required_providers {
    helm = {
      source  = "hashicorp/helm"
      version = "~> 3.3.0"
    }
  }
}

variable "kubeconfig_path" {
  type = string
}

variable "kube_context" {
  type = string
}

provider "helm" {
  kubernetes = {
    config_path    = pathexpand(var.kubeconfig_path)
    config_context = var.kube_context
  }
}

resource "helm_release" "moyai" {
  name      = "moyai"
  namespace = "moyai"
  chart     = "${path.module}/moyai-0.3.0.tgz"
  wait      = true
  timeout   = 900

  values = [
    file("${path.module}/installation.yaml"),
    yamlencode({
      kubernetesSandbox = {
        cpu       = 4
        memoryGiB = 16
      }
    }),
    file("${path.module}/eks-values.yaml"),
  ]
}
```

### 执行部署

```bash
terraform init
terraform plan -out=tfplan
terraform apply tfplan
```

### 验证工作区

在 `publicUrl` 登录。开一个新会话，让 Moyai 在工作区里运行 `uname -m`。已有的 Lambda 工作区保持原来的 provider。

趁工作区活跃，在集群终端里查看该 Job 及其 Pod。

```bash
kubectl get jobs -n moyai-moyai-sandboxes -l moyai.ai/sandbox=true
kubectl get pods -n moyai-moyai-sandboxes -l moyai.ai/sandbox=true \
  -o 'custom-columns=POD:.metadata.name,RUNTIME:.spec.runtimeClassName,CPU:.spec.containers[0].resources.requests.cpu,REQUEST:.spec.containers[0].resources.requests.memory,LIMIT:.spec.containers[0].resources.limits.memory'
```

对应 `main.tf` 里的示例，`RUNTIME` 应显示 `isolated-sandbox`，`CPU` 为 `4`，`REQUEST` 与 `LIMIT` 均为 `16Gi`。

### 运行一个 Java 应用 {#java}

在 16 GiB 工作区里，让 Moyai 安装 OpenJDK 21，并用 12 GiB 堆检查 JVM 设置。剩下 4 GiB 留给本地内存和其他进程。

```bash
apt-get update
apt-get install -y --no-install-recommends openjdk-21-jdk-headless
java -Xms12g -Xmx12g -XshowSettings -version 2>&1 | grep -E 'Heap Size|Effective CPU Count'
```

确认最小和最大堆大小都是 `12.00G`，有效 CPU 数为 `4`。用同样的堆设置运行你的可执行 JAR，把 `/workspace/app.jar` 换成你的构建产物。[Java 21 启动器选项](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html)

```bash
java -Xms12g -Xmx12g -jar /workspace/app.jar
```

## 输入参数参考

默认值来自 chart，即尚未应用 EKS 预设、也未在 `main.tf` 里覆盖 `cpu` 和 `memoryGiB` 时的取值。[Moyai chart values](https://github.com/BerriAI/moyai/blob/v0.3.0/charts/moyai/values.yaml)

<div className={styles.reference}>

<details>
<summary>Terraform 与集群访问</summary>

| 输入项 | 默认值 | 说明 |
| --- | --- | --- |
| `kubeconfig_path` | 必填 | kubeconfig 文件路径。把 `TF_VAR_kubeconfig_path` 设为你配合 `kubectl` 使用的那个文件。 |
| `kube_context` | 必填 | 该文件中的集群上下文。把 `TF_VAR_kube_context` 设为 `kubectl config current-context` 输出的名称。 |

</details>

<details>
<summary>Moyai 安装</summary>

| 输入项 | 默认值 | 说明 |
| --- | --- | --- |
| `installationId` | `moyai` | 共享同一数据库、存储桶或队列的每套安装，各选一个唯一 ID。 |
| `publicUrl` | `https://moyai.example.com` | 设置你的 HTTPS 源站与路径。启动期间把 broker 流量路由到应用 Pod。 |
| `runtimeSecret` | `moyai-runtime` | 存放网关与存储设置的 Secret 名称。 |
| `databaseSecret` | `moyai-database` | 存放 `MOYAI_DATABASE_URL` 的 Secret 名称。 |
| `temporal.address`, `temporal.namespace` | `""`, `moyai` | 提供外部 Temporal 端点和一个已存在的命名空间。 |
| `temporal.tls` | `true` | Temporal 连接使用 TLS。 |
| `persistence.storageClass` | `""` | 为安装密钥使用保留且加密的卷。 |

</details>

<details>
<summary>Kubernetes 工作区的大小与生命周期</summary>

这些键放在 `kubernetesSandbox` 下。每个 EKS 工作区按 20 GiB 临时存储和 256 MiB 运行时内存开销预留。[工作区容量与恢复](https://github.com/BerriAI/moyai/blob/v0.3.0/docs/kubernetes-sandboxes.md#capacity-and-recovery)

EKS Pod 的内存申请与上限在启动时由 `memoryGiB` 设定。Lambda MicroVM 则在镜像创建时选定基线：4 GB 基线峰值可扩到 16 GB，8 GB 基线可扩到 32 GB。[AWS MicroVM 规格](https://docs.aws.amazon.com/lambda/latest/dg/microvms-images.html#microvms-images-sizing)

| 输入项 | 默认值 | 说明 |
| --- | --- | --- |
| `enabled`, `image` | `false`, `""` | 用 EKS 预设启用 Kubernetes Job，并按 digest 选定工作区镜像。 |
| `runtimeClass` | `isolated-sandbox` | EKS Auto Mode 上工作区 Pod 的运行时。 |
| `namespace` | `""` | 留空则使用 `<release>-moyai-sandboxes`。应用请用单独的命名空间。 |
| `architecture` | `amd64` | 选择 `amd64` 或 `arm64`，与你的节点容量匹配。 |
| `cpu` | `2` | 每个工作区可选 2、4、8、16、32 或 64 vCPU。 |
| `memoryGiB` | `8` | 总内存设为每 vCPU 2、4 或 8 GiB。4 vCPU 时可选 8、16 或 32 GiB。 |
| `maxActive` | `10` | 限制运行中与排队中的工作区 Pod 数量。 |
| `startupTimeoutSeconds` | `300` | 等待工作区启动完成的时间。 |
| `idleTimeoutSeconds` | `600` | 工作区退出前的空闲时间。 |
| `lifetimeSeconds` | `3600` | 工作区 Job 的最长存在时间。 |

</details>

</div>
