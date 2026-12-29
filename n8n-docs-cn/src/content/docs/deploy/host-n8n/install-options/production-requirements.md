---
title: "生产环境要求"
description: "查看生产级 n8n 部署所需的数据库、操作系统、运行时、存储和软件要求，并完成部署前检查清单。"
---


查看生产级 n8n 部署所需的数据库、操作系统、运行时、存储和软件要求，并完成部署前检查清单。

在你运行一个由自己管理的生产级 n8n 部署之前，请确认你的数据库、操作系统、运行时、存储和部署工具满足 n8n 的要求。

:::note
**想找快速开始**？ 你不需要本页。[一行命令安装](/deploy/host-n8n/install-options/one-line-setup/)只需要 Docker，并会替你处理数据库和存储。[使用 Docker Compose 安装](/deploy/host-n8n/install-options/install-using-docker-compose/)以内置的 SQLite 数据库起步，PostgreSQL 是可选步骤。当你进入生产阶段、自行运行 PostgreSQL、使用队列模式，或部署到 Kubernetes 或裸金属时，再使用本页。
:::

## 数据库

本节适用于在生产中运行 n8n 的场景。[一行命令安装](/deploy/host-n8n/install-options/one-line-setup/)和 [Docker Compose](/deploy/host-n8n/install-options/install-using-docker-compose/) 指南都以 n8n 内置的 SQLite 数据库起步，适合测试和小型环境。

n8n 需要一个数据库来存储工作流、凭据和执行历史。

* **PostgreSQL**：n8n 推荐在生产中使用 PostgreSQL，并使用[受支持的 PostgreSQL 版本](/deploy/host-n8n/configure-n8n/choose-n8ns-database/#supported-postgresql-versions)。
* **SQLite**：n8n 不支持在队列模式下使用 SQLite，也不推荐将其用于多用户的生产环境。
* **数据库用户权限**：n8n 的数据库用户必须能连接数据库、在配置的 schema 中使用和创建对象，并在迁移期间修改或删除 n8n 的表。最简单的做法是让 n8n 用户拥有它自己创建的表。示例参见[所需权限](/deploy/host-n8n/configure-n8n/choose-n8ns-database/#required-permissions)。

配置 PostgreSQL 所需的环境变量参见[选择 n8n 的数据库](/deploy/host-n8n/configure-n8n/choose-n8ns-database/)。

## 操作系统与运行时

* **操作系统**：n8n 推荐在生产中使用 64 位 Linux 主机。
* **Node.js**：在 n8n 2.x 中，只有 [npm 安装方式](/deploy/host-n8n/install-options/install-with-npm/)需要 Node.js。Docker 和 Kubernetes 安装自带正确版本。受支持的 Node.js 版本参见[使用 npm 安装](/deploy/host-n8n/install-options/install-with-npm/)。从 n8n 3.0 起，n8n 不再支持 npm 安装，因此你需要基于 Docker 的部署。参见 [v3.0 破坏性变更](/changelog/v30-breaking-changes/#docker-based-deployment-required-for-self-hosted-n8n)。

## 存储

[一行命令安装](/deploy/host-n8n/install-options/one-line-setup/)和 [Docker Compose](/deploy/host-n8n/install-options/install-using-docker-compose/) 指南把 n8n 的数据存在 Docker 卷里，因此你不需要为它们单独配置存储。如果你对这两种环境做了改造，请保留一个存放 n8n 数据的卷。本节适用于生产部署，以及[启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)、需要自行管理存储的部署。

对于这类部署，请规划以下内容：

* **n8n 数据目录**：为 n8n 数据目录准备一个持久化卷，其中存放加密密钥以及（启用时的）文件日志。它还存放 [filesystem 模式](/deploy/host-n8n/configure-n8n/scaling/handle-binary-data/#binary-data-storage-mode)下的本地二进制数据——这是 n8n 2.0 起常规模式的默认值。
* **PostgreSQL 数据**：如果你自行运行 PostgreSQL，请为 PostgreSQL 数据准备持久化卷。
* **队列模式下的二进制数据**：除非配置了其他存储模式，n8n 默认把二进制数据存进数据库。如果你的许可证包含相应的[外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)选项，可以使用 AWS S3 或 Azure Blob Storage。如果使用 filesystem 存储，所有处理二进制数据的 main 实例、worker 和 webhook 处理器都必须在相同的配置路径访问同一个共享卷。数据库模式会增大 PostgreSQL 数据库的体积。如果你的许可证包含外部存储，队列模式下请优先使用它。详情参见[处理二进制数据](/deploy/host-n8n/configure-n8n/scaling/handle-binary-data/)。

## Redis

本节仅在你[启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)时适用。

在队列模式下，Redis 在 n8n 主实例与其 worker 之间保存待处理执行的队列状态。PostgreSQL 保存你的工作流和执行数据。如果 Redis 丢失了排队中的任务，n8n 不会从 PostgreSQL 重建它们，而是把受影响的执行标记为崩溃（crashed）。请按你能承受的丢失程度来配置 Redis 的持久化与可用性。提供一个主实例和所有 worker 都能访问的 Redis 实例。连接设置参见[启动 Redis](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/#start-redis)。

## 网络

本节适用于要向用户或外部服务暴露的生产部署。

### 端口

| 端口 | 组件            | 用途                                                                                                                                                                                                                                                                                                                         |
| ---- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5678 | n8n             | HTTP API、编辑器 UI 和 webhook。这是 `N8N_PORT` 的默认值。                                                                                                                                                                                                                                                                   |
| 5432 | PostgreSQL      | 数据库连接。这是 PostgreSQL 的默认端口。                                                                                                                                                                                                                                                                                     |
| 6379 | Redis           | 队列模式下的队列通信。这是 Redis 的默认端口。请使用你的 Redis 服务实际的端口和 TLS 设置，因为托管服务为 TLS 常使用不同的端口。                                                                                                                                                                                              |
| 5679 | n8n 任务代理    | 外部任务运行器的连接。这是 `N8N_RUNNERS_BROKER_PORT` 的默认值。代理默认监听 `127.0.0.1`。如果运行器无法通过 loopback 连接，请把 `N8N_RUNNERS_BROKER_LISTEN_ADDRESS` 设为它们可访问的绑定地址。保持该端口私有，并把访问限制到运行器。                                                                                          |

### 防火墙规则

至少要这样配置防火墙：

* 主 n8n 实例和 worker 能访问 PostgreSQL，以及队列模式下的 Redis。
* 你的负载均衡器或反向代理能通过 5678 端口访问主 n8n 实例。
* n8n 有出站互联网访问能力，能触达工作流使用的外部服务。如果你的 n8n 运行在气隙（air-gapped）环境中、工作流只调用内部服务，则不适用。
* 用户能从自己的网络通过你的负载均衡器或反向代理访问编辑器 UI。
* 调用你 webhook 的服务能访问 webhook URL；如果调用方在外部，则需能从互联网访问。
* 如果你运行多个 main 实例，负载均衡器要使用粘性会话。参见[启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/#multi-main-setup)。

不要把 n8n 进程直接暴露到互联网上，请在它前面放一层反向代理或负载均衡器。

### DNS

创建一条 DNS 记录，把一个主机名（例如 `n8n.example.com`）指向你的负载均衡器或反向代理。你会在 `N8N_HOST`、`N8N_EDITOR_BASE_URL` 和 `N8N_WEBHOOK_URL` 环境变量中使用这个主机名。`N8N_HOST` 填主机名（`n8n.example.com`）。`N8N_EDITOR_BASE_URL` 和 `N8N_WEBHOOK_URL` 填完整 URL（`https://n8n.example.com/`）。`N8N_WEBHOOK_URL` 从 n8n 2.30.0 起可用；更早的版本请使用 `WEBHOOK_URL`。

在反向代理之后，还要设置 `N8N_PROXY_HOPS`，它控制 n8n 是否信任转发的客户端 IP 和协议头。n8n 如何在代理之后构造 webhook URL、以及如何设置 `N8N_PROXY_HOPS`，参见[通过反向代理配置 webhook URL](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-webhook-urls-with-reverse-proxy/)。

### TLS

为你的主机名配置 TLS 证书。n8n 建议在反向代理或负载均衡器上终止 TLS，它还可以按配置自动续期证书。如何为 n8n 设置 SSL 参见[设置 SSL](/deploy/host-n8n/configure-n8n/security/set-up-ssl/)。在 Kubernetes 上，[cert-manager](https://cert-manager.io/docs/) 可以签发和续期证书。

## 软件依赖

根据你部署 n8n 的方式选择对应小节。

### Docker

* 一个受支持的 [Docker Engine](https://docs.docker.com/engine/install/) 或 [Docker Desktop](https://docs.docker.com/desktop/) 版本。
* Docker Compose v2 插件，用于基于 Compose 的环境。

安装步骤参见[使用 Docker Compose 安装](/deploy/host-n8n/install-options/install-using-docker-compose/)。

### Kubernetes

* [官方 n8n Helm chart](https://github.com/n8n-io/n8n-hosting/tree/main/charts/n8n) 支持的 Kubernetes 版本。chart 在 `Chart.yaml` 中声明了其支持的范围。
* [`kubectl`](https://kubernetes.io/docs/tasks/tools/)，已配置好集群访问权限。
* [Helm](https://helm.sh/docs/intro/install/)，用于基于 Helm 的部署。
* 一个受支持的 Ingress 控制器，例如 AWS Load Balancer Controller。

### 裸金属

:::caution
**功能可用性**

基于 npm 的裸金属安装已从 n8n 3.0 中移除。你仍然可以用 npm 安装 n8n 2.x。从 n8n 3.0 起，你需要基于 Docker 的部署。参见 [v3.0 破坏性变更](/changelog/v30-breaking-changes/#docker-based-deployment-required-for-self-hosted-n8n)。
:::

* 一个受支持的 Node.js 版本。参见[使用 npm 安装](/deploy/host-n8n/install-options/install-with-npm/)。
* npm，随 Node.js 一起提供。
* 一个进程管理器，例如 PM2 或 `systemd`。
* 一个反向代理，例如 NGINX 或 Caddy，用于 SSL 终止。

## 部署前检查清单

生产部署请使用这份清单。跳过不适用的条目，例如不使用队列模式时的 Redis，或不使用外部存储时的外部存储。

* [ ] 已取得并准备激活[许可证密钥](/deploy/host-n8n/configure-n8n/manage-your-license/)（如果你使用 Business 或企业版功能）。
* [ ] [PostgreSQL](#数据库)已配置好且可访问，版本受支持。
* [ ] [Redis](#redis)已配置好且可访问（仅队列模式）。
* [ ] 已创建[外部存储](#存储) bucket 或容器（如果你使用外部存储）。
* [ ] [DNS 记录](#dns)已指向你的负载均衡器。
* [ ] [TLS 证书](#tls)已配置好，或已配置 cert-manager。
* [ ] [防火墙规则](#防火墙规则)已配置。
* [ ] 持久化卷已就绪（参见[存储](#存储)）。
* [ ] [加密密钥](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/set-a-custom-encryption-key/)已生成、安全存放，并在每个 n8n 实例上设置为相同的值。运行 `openssl rand -hex 32` 即可生成一个。
* [ ] 已确定[备份策略](/deploy/host-n8n/keep-n8n-running/backup-and-restore/)。
* [ ] 已完成[生产环境安全清单](/deploy/host-n8n/configure-n8n/security/security-checklist/)。

## 相关资源

* [安装选项](/deploy/host-n8n/install-options/)
* [一行命令安装](/deploy/host-n8n/install-options/one-line-setup/)
* [使用 Docker Compose 安装](/deploy/host-n8n/install-options/install-using-docker-compose/)
* [使用 npm 安装](/deploy/host-n8n/install-options/install-with-npm/)
* [使用 Helm 安装](/deploy/host-n8n/install-options/install-with-helm/)
* [使用云服务商](/deploy/host-n8n/install-options/use-a-cloud-provider/)
* [选择 n8n 的数据库](/deploy/host-n8n/configure-n8n/choose-n8ns-database/)
* [启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)
