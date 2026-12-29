---
title: Moyai 架构
sidebar_label: 架构
description: 跟踪一个任务在 Moyai worker、LiteLLM 网关与沙箱之间的流转。了解代码在哪里运行、凭证存放在哪里，以及重启后哪些东西还在。
---

**worker 负责运行智能体循环**，**沙箱负责运行智能体选定的命令**。当模型要求运行 `pytest` 时，worker 会在沙箱中执行它，并把输出经 LiteLLM 送回给模型。

<span id="system-design" />

![API 接收来自浏览器或 Slack 的任务。Temporal 调度一个 worker。worker 经 LiteLLM 调用模型，并在单独的沙箱中运行命令。](./architecture.svg)

## 一个任务是如何运行的 {#one-task-from-message-to-answer}

1. API 验证用户身份或校验 Slack 事件，并保存消息。协调器启动或向该对话的 Temporal 工作流发送信号。
2. Temporal 调度一个 worker 来运行 Pydantic AI 智能体。模型调用使用 LiteLLM 的 Responses API。worker 为 shell、文件与浏览器工具使用单独的沙箱。网关与连接应用的凭证只留在 Moyai 的可信服务上。
3. Moyai 保存回复以及智能体发布的所有输出文件。沙箱关闭之后，你仍然可以重新打开这个对话、下载文件或继续追问。

## 计算机后端

本地 Docker 快速上手默认使用 Modal。在 AWS 快速上手中，Moyai 跑在 EC2 上，工作区命令发往 Lambda MicroVM。在 EKS 上，你可以使用 Lambda，也可以让每个工作区跑在你自己的集群里。

| 后端 | 计算机运行的位置 | 如何选择 |
| --- | --- | --- |
| Modal | 一个 Modal 沙箱 | `SANDBOX_PROVIDER=modal`，是 [Docker 快速上手](./setup.md) 的默认值 |
| Lambda MicroVM | AWS 托管的 MicroVM | 使用 `SANDBOX_PROVIDER=lambda`，并配置镜像与检查点设置。参见 [EC2 快速上手](./aws.md)或[EKS 上 Lambda 的 Helm 配置](./helm.md#eks-with-lambda-workspaces)。 |
| EKS Kubernetes Job | EKS 集群专用命名空间中，每个活跃工作区一个隔离 pod | 应用[集群内 Helm 预设](./helm.md#eks-with-kubernetes-computers)，启用 `kubernetesSandbox.enabled` 并固定两个镜像。 |
| GKE Kubernetes Job（预览） | GKE Standard 的 gVisor 节点池上，每个活跃工作区一个 pod | 把 `kubernetesSandbox.runtimeClass` 设为 `gvisor`。参见 [GKE 架构图与安装步骤](./gke.md)。 |

EKS 计算机使用 `isolated-sandbox` RuntimeClass，要求 EKS 1.36 及以上、Auto Mode 以及强制网络策略。它们不会调用 Lambda MicroVM 服务。全新的纯 Kubernetes 安装不需要 Modal 凭证。[EKS 前提条件与恢复](https://github.com/BerriAI/moyai/blob/main/docs/kubernetes-sandboxes.md)

后端选择属于安装级设置。更改它只影响新创建的计算机；已有的计算机与已接受的检查点保留原来的提供商与镜像。请保留恢复它们所需的凭证与镜像。更改默认值不会迁移已有的工作区。

把 Moyai 托管到 EKS 上，并不会自动选择 Kubernetes 计算机，也不会把模型网关、数据库与 Temporal 服务搬到 AWS。这些组件要在 [AWS 支撑服务表](#choose-the-supporting-services)中分别选择。

## 重启之后哪些东西还在 {#state-and-checkpoints}

| 团队部署中的组件 | 存储内容 |
| --- | --- |
| PostgreSQL | 用户、权限、消息与执行记录 |
| 私有对象存储 | 附件与已保存的输出文件 |
| Temporal | 工作流历史与待办工作 |
| 沙箱快照或检查点 | 替换计算机后要恢复的工作区文件 |
| 安装卷 | 签名与加密密钥 |

worker 重启后，Temporal 可以恢复继续工作。替换后的沙箱可以从最后一次被接受的检查点恢复文件。未保存的改动、内存与正在运行的进程都可能丢失。本地 Docker 试用用 SQLite 和一个命名卷代替 PostgreSQL 与对象存储。[团队部署与备份](./deployment.md#backups-and-upgrades)

## 模型成本 {#cost-accounting}

在分离式部署中，中介负责为模型请求授权并记账。Moyai 记录 LiteLLM 上报的最终收费；缺失的收费保持未知。沙箱算力与存储费用出现在你的基础设施账单上。[查看模型用量](./setup.md#track-spend)

## 仅用 AWS 的目标架构 {#eks-architecture}

![仅用 AWS 的目标架构：Moyai 与相互隔离的智能体 Job 分处不同的 EKS 命名空间，Temporal 与 LiteLLM 由 AWS 托管，推理走 Bedrock，外加 PostgreSQL、S3 与持久化的安装状态。](./aws-eks-infrastructure.svg)

[打开完整大图的 EKS 架构图](./aws-eks-infrastructure.svg)

这张图描述的是应用、智能体计算机、数据与模型推理都留在 AWS 上的目标形态。chart 会把 Moyai 应用与沙箱资源安装到一个已有的集群中，但不会替你创建集群、VPC、RDS、S3 存储桶、Bedrock 访问、DNS 或 ingress 控制器。

### 选择支撑服务

| 组件 | 仅用 AWS 的目标 | 配置与替代方案 |
| --- | --- | --- |
| 智能体计算机 | 专用沙箱命名空间中的 EKS Job | `kubernetesSandbox.enabled: true` 会生成 `SANDBOX_PROVIDER=kubernetes`，并安装 RBAC、配额与网络策略。Modal 与 Lambda 仍是独立的[后端选项](#computer-backends)。 |
| 应用数据库 | AWS 上的 PostgreSQL（例如 RDS），并校验 TLS | 在已有的 `databaseSecret` 中设置 `MOYAI_DATABASE_URL`。`postgresql.enabled` 选择 chart 自带的开发数据库。 |
| 工作流服务 | 托管在 AWS 上、具备持久化能力的 Temporal | 设置 `temporal.address`、`temporal.namespace` 与 `temporal.tls`。这里的“外部”指 chart 之外，不一定在 AWS 之外。`temporal.bundled` 选择开发服务器；Temporal Cloud 是另一种选择。 |
| 文件与检查点 | 带工作负载级权限的私有 S3 | 通过 `runtimeSecret` 提供 `OBJECT_STORAGE_*` 设置。Kubernetes 检查点使用该存储桶和专属的 `kubernetesSandbox.checkpointPrefix`。它们要求条件写入、SSE-S3 与 SHA-256 校验和。 |
| 安装状态 | 保留的加密存储（例如 EBS） | 选择 `persistence.storageClass` 或 `persistence.existingClaim`。除数据库与对象外，也要妥善保管其中的签名/加密密钥。 |
| 模型推理 | AWS 托管的 LiteLLM，路由到已启用的 Bedrock 模型/配置文件 | 设置 `LITELLM_API_BASE`、`LITELLM_API_KEY` 与 `AGENT_MODEL`。网关必须暴露兼容的 Responses API。这条路线仍需与签名的 EKS 部署一起做验证。 |
| Ingress 与身份认证 | 托管在 AWS 上、带认证的 HTTPS 端点 | 配置 `publicUrl`、可选的 `brokerUrl`、ingress 与应用认证。chart 不会创建 ingress 控制器或 DNS。Cloudflare 是可选集成。 |
| 产物分发 | 单独验证过的 ECR 镜像与校验路径 | 已发布的 chart 与应用/工作区镜像都来自 GHCR。签名预设会固定这些引用。在该发布工作流中，ECR 还不是一个经过验证的开关；同时也要把代理镜像与启用的依赖镜像考虑进去。 |

Slack 与其他已启用的集成仍是外部服务。如果要求排除所有非 AWS 的网络流量，公共包下载、registry 访问与模型路由也都需要逐一审查。仅把 EKS 作为托管环境，并不等于建立了一个物理隔离（air-gapped）的部署。

跨节点的应用副本部署参见[高可用指南](./high_availability.md)。
