---
title: 为团队部署 Moyai
sidebar_label: 团队部署
description: 选择 Docker Compose、Helm 或 AWS Terraform 部署一套持久化的 Moyai 安装，并规划要备份哪些状态。
---

{/* keep-version-note */}

| 如果你已有… | 请用… | 命令在哪里运行 |
| --- | --- | --- |
| 一台装了 Docker Compose 的服务器 | [Docker 发布包](#docker-compose) | 默认 Modal，或 AWS Lambda MicroVM |
| 一个有 Lambda MicroVM 与 Bedrock 访问权限的 AWS 账户 | [EC2 快速上手](./aws.md) | 你 AWS 账户里的 Lambda MicroVM |
| 一个 EKS 集群 | [用 Helm 安装](./helm.md)或[用 Terraform 部署集群内 Pod](./terraform.md) | [Lambda MicroVM](./helm.md#eks-with-lambda-workspaces)或[集群内的隔离 Pod](./helm.md#eks-with-kubernetes-computers) |
| 一个 GKE Standard 集群 | [用 gVisor 节点池安装（预览版）](./gke.md) | 每个活跃 workspace 一个 gVisor Pod |
| 其他 Kubernetes 集群 | [Moyai Helm chart](#kubernetes) | 默认 Modal |

下面的 Docker 与 Helm 示例使用较早的 [Moyai v0.1.6 发布版](https://github.com/BerriAI/moyai/releases/tag/v0.1.6)。两个包都把应用镜像固定在同一修订版本上。需要签名过的 EKS 发布版，请使用 [EKS 安装指南](./helm.md)。

## Docker Compose

在主机上使用 Docker Compose 2.30 或更新版本。准备一个 HTTPS 域名（origin）、一个带空安装 schema 的 PostgreSQL 数据库、一个私有的 S3 兼容桶，以及一个带支持 Responses API 模型的 LiteLLM 网关。默认沙箱提供商需要 Modal token。你可以用已有的 Temporal namespace，也可以启动内置的 Temporal 服务。

在 Docker 主机上下载并解压发布包。

```bash
curl -fLO https://github.com/BerriAI/moyai/releases/download/v0.1.6/moyai-docker.tar.gz
tar -xzf moyai-docker.tar.gz
cd moyai-docker
```

从你的密钥管理器（secret manager）导出主机、数据库、存储、模型与沙箱配置。发布包里的 `README.md` 提供了完整的环境变量示例。启动一个应用容器，并使用内置的 Temporal 服务。

```bash
export MOYAI_TEMPORAL_MODE=bundled
sh moyai.sh up
sh moyai.sh status
```

要把 API、协调器（coordinator）、broker 与 worker 拆成独立容器，请在**首次启动之前**导出 `MOYAI_INSTALL_TOPOLOGY=split`。要使用已有的 Temporal 服务，把它的地址、namespace 与凭据替代内置配置项传入。[发布配置与拓扑选项](https://github.com/BerriAI/moyai/blob/v0.1.6/deploy/docker/README.md#first-installation)

打开你的 HTTPS 域名，以 `admin` 登录。如果让安装程序生成了密码，用 `sh moyai.sh password` 私下取回。然后[运行文件任务](./setup.md#check-the-model-connection)验证模型与沙箱。

## Kubernetes

发布的 chart 把四个 Moyai 角色跑在**一个 Pod** 里。它要求 Kubernetes 1.29+、Helm 3.19+、一个已有的 namespace、一个私有桶、持久化存储，以及支持流式与 WebSocket 的 ingress。broker 路由在启动期间必须可达。持久化的团队部署请使用外部 PostgreSQL 与 Temporal。该 chart 也为开发环境提供内置服务。

创建运行时与数据库的 Secret，并写一个 `values.yaml` 配置你的域名、存储与 Temporal namespace。参见[发布 chart 的前置条件与 values 示例](https://github.com/BerriAI/moyai/blob/v0.1.6/charts/moyai/README.md#prerequisites-and-secrets)。在 values 文件所在目录，安装到你准备好的 namespace。

```bash
helm install moyai oci://ghcr.io/berriai/charts/moyai \
  --version 0.1.6 --namespace moyai --values values.yaml
kubectl get pods --namespace moyai
```

Pod 就绪后，打开配置好的域名，[运行文件任务](./setup.md#check-the-model-connection)。

要把 Moyai 应用副本跨两个可用区运行，参见[Moyai 高可用部署](./high_availability.md)，其中给出所需 chart 与切换发布版的步骤。

## 备份与升级

备份安装的签名与加密密钥连同 PostgreSQL、所引用的对象与检查点（checkpoint），以及 Temporal 的持久化数据。通过登录、打开一个已保存的文件并继续它的对话来验证一次恢复。

更换镜像时，使用发布版的 [Docker 维护流程](https://github.com/BerriAI/moyai/blob/v0.1.6/deploy/docker/README.md#maintenance-upgrades)或 [Helm 升级指引](https://github.com/BerriAI/moyai/blob/v0.1.6/charts/moyai/README.md#restart-recovery-and-upgrades)。改动运行中安装的拓扑、数据库或对象存储需要做迁移。
