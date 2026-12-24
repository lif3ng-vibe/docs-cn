---
title: "部署到 Google Kubernetes"
---


Google Cloud 提供多种适合托管 n8n 的方式，包括 Cloud Run（为运行容器而优化）、Compute Engine（虚拟机）和 Kubernetes Engine（基于 Kubernetes 运行的容器）。

本指南选用 Google Kubernetes Engine（GKE）作为托管选项。如果你想用 Cloud Run，请参考[这些说明](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-cloud-run/)。

本指南的大部分步骤使用 Google Cloud UI，但你也可以改用 [gcloud 命令行工具](https://cloud.google.com/sdk/gcloud/)完成全部步骤。

## 前置条件 <a id="prerequisites"></a>

* [gcloud 命令行工具](https://cloud.google.com/sdk/gcloud/)
* [gke-gcloud-auth-plugin](https://cloud.google.com/blog/products/containers-kubernetes/kubectl-auth-changes-in-gke)（需先安装 gcloud CLI）

:::note
**自托管知识前置条件**

自托管 n8n 需要一定的技术知识，包括：

* 搭建和配置服务器与容器
* 管理应用资源与扩缩容
* 保护服务器与应用安全
* 配置 n8n

n8n 建议只有专家用户才自行托管。操作失误可能导致数据丢失、安全问题与停机。如果你没有管理服务器的经验，n8n 推荐 [n8n Cloud](https://n8n.io/cloud/)。
:::

:::note
**稳定版与 Beta 版**

n8n 大多数周都会发布新的次版本。`stable` 版本面向生产使用；`beta` 是最新的发布版本，可能不稳定。如需报告问题，请使用[论坛](https://community.n8n.io/c/questions/12)。

当前 `stable`：3.7.5 当前 `beta`：3.8.1
:::

## 创建项目 <a id="create-project"></a>

GCP 鼓励你创建项目来逻辑化地组织资源和配置。从 Google Cloud 控制台为你的 n8n 部署创建一个新项目：选择项目下拉菜单，然后点击 **NEW PROJECT** 按钮。接着选择新建的项目。在执行本指南其他步骤时，请确保选中的是正确的项目。

## 启用 Kubernetes Engine API <a id="enable-the-kubernetes-engine-api"></a>

GKE 默认未启用。在顶部搜索栏搜索 "Kubernetes"，并从结果中选择 "Kubernetes Engine"。

选择 **ENABLE**，为该项目启用 Kubernetes Engine API。

## 创建集群 <a id="create-a-cluster"></a>

在 [GKE 服务页面](https://console.cloud.google.com/kubernetes/list/overview)上，选择 **Clusters** > **CREATE**。务必选择 "Standard" 集群选项，n8n 无法在 "Autopilot" 集群上运行。除非有特别需要修改的地方（例如位置），集群配置保持默认即可。

## 设置 Kubectl 上下文 <a id="set-kubectl-context"></a>

本指南余下的步骤都要求把 GCP 实例设为 Kubectl 上下文。打开集群实例的详情页面并选择 **CONNECT**，即可找到它的连接详情。显示的代码片段是 gcloud CLI 工具的连接串。把它粘贴到 gcloud CLI 中运行，即可把本地 Kubernetes 设置切换为使用新的 gcloud 集群。

## 克隆配置仓库 <a id="clone-configuration-repository"></a>

Kubernetes 和 n8n 需要一系列配置文件。你可以从[这个仓库](https://github.com/n8n-io/n8n-hosting)把它们克隆到本地。下面的步骤会解释各文件的配置方式，以及如何加入你自己的信息。

用以下命令克隆仓库：

```shell
git clone https://github.com/n8n-io/n8n-hosting.git
```

然后切换目录：

```shell
cd n8n-hosting/kubernetes
```

## 配置 Postgres <a id="configure-postgres"></a>

对较大规模的 n8n 部署而言，Postgres 是比 SQLite 更稳健的数据库后端。

### 为持久化存储创建卷 <a id="create-a-volume-for-persistent-storage"></a>

为了让数据在 pod 重启后仍然保留，Postgres 部署需要一个持久卷（persistent volume）。在 GCP 上运行 Postgres 需要一个特定的 Kubernetes Storage Class。细节可以阅读[这篇指南](https://cloud.google.com/architecture/deploying-highly-available-postgresql-with-gke)，不过 `storage.yaml` 清单会替你创建它。你可能想修改 `allowedTopologies` > `matchedLabelExpressions` > `values` 键下创建存储的区域，默认为 `us-central`。

```yaml
…
allowedTopologies:
  - matchLabelExpressions:
      - key: failure-domain.beta.kubernetes.io/zone
        values:
          - us-central1-b
          - us-central1-c
```

### Postgres 环境变量 <a id="postgres-environment-variables"></a>

Postgres 需要设置一些环境变量，传递给容器中运行的应用。

示例文件 `postgres-secret.yaml` 包含若干占位符，你需要用自己的取值替换。Postgres 在创建数据库时会使用这些信息。

`postgres-deployment.yaml` 清单随后会使用该清单文件中的值，传递给应用 pod。

## 配置 n8n <a id="configure-n8n"></a>

### 为文件存储创建卷 <a id="create-a-volume-for-file-storage"></a>

虽然对运行 n8n 来说并非必需，但在以下情况下必须使用持久卷：

* 使用与文件交互的节点，例如二进制数据节点。
* 如果你想在重启之间持久保存[手动设置的 n8n 加密密钥](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)。这会在启动时保存一个包含密钥的文件到文件存储中。

`n8n-claim0-persistentvolumeclaim.yaml` 清单负责创建这个卷，n8n Deployment 则在 `n8n-deployment.yaml` 清单的 `volumes` 部分挂载该 claim。

```yaml
…
volumes:
  - name: n8n-claim0
    persistentVolumeClaim:
      claimName: n8n-claim0
…
```

### Pod 资源 <a id="pod-resources"></a>

[Kubernetes 允许你](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/)可选地指定应用容器所需的最小资源量以及可运行到的上限。上文克隆的示例 YAML 文件在 `n8n-deployment.yaml` 和 `postgres-deployment.yaml` 的 `resources` 部分包含：

```yaml
…
resources:
  requests:
    memory: "250Mi"
  limits:
    memory: "500Mi"
…    
```

这定义了每个容器最小 250mb、最大 500mb 内存，CPU 则交给 Kubernetes 处理。你可以按自己的需求修改这些值。作为参考，以下是 n8n Cloud 各套餐的资源取值：

| 套餐                 | 内存   | CPU                     |
| -------------------- | ------ | ----------------------- |
| Starter              | 320mb  | 10 millicore burstable  |
| Pro（1 万次执行）    | 640mb  | 20 millicore burstable  |
| Pro（5 万次执行）    | 1280mb | 80 millicore burstable  |

### 可选：环境变量 <a id="optional-environment-variables"></a>

你可以使用环境变量配置 n8n 的设置和行为。

创建一个 `n8n-secret.yaml` 文件。关于 n8n 环境变量的详细信息，请参阅[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)。

## 部署 <a id="deployments"></a>

两个部署清单（`n8n-deployment.yaml` 和 `postgres-deployment.yaml`）向 Kubernetes 定义了 n8n 和 Postgres 应用。

:::caution
这些清单运行的是 PostgreSQL 18。首次搭建无需任何额外操作。

如果你已经有一个运行较旧 PostgreSQL 大版本的数据库，不要把这份配置应用到它上面。PostgreSQL 18 无法打开由更旧大版本写入的数据目录，移动文件夹也无济于事，pod 会一直处于 `CrashLoopBackOff`，报 `database files are incompatible with server`。PostgreSQL 不会动你的数据，你可以把镜像固定回原来的版本。

要迁移现有数据库，请先按官方的 [PostgreSQL 升级指南](https://www.postgresql.org/docs/18/upgrading.html)操作。
:::

这些清单定义了以下内容：

* 把定义好的环境变量发送给每个应用 pod
* 定义要使用的容器镜像
* 用 `resources` 对象设置资源消耗限制
* 前文定义的 `volumes`，以及用 `volumeMounts` 指定容器内挂载卷的路径。
* 扩缩容与重启策略。示例清单为每种 pod 各定义了一个实例，你应按自己的需求修改。

## Service <a id="services"></a>

两个 service 清单（`postgres-service.yaml` 和 `n8n-service.yaml`）借助 Kubernetes 负载均衡器把服务暴露给外部世界，分别使用端口 5432 和 5678。

## 发送到 Kubernetes 集群 <a id="send-to-kubernetes-cluster"></a>

用以下命令把所有清单发送到集群：

```shell
kubectl apply -f .
```

:::note
**命名空间报错**

你可能会看到找不到 "n8n" 命名空间的错误信息，这是因为该资源还没就绪。可以再运行一次同样的命令，或者先用以下命令应用命名空间清单：

```shell
kubectl apply -f namespace.yaml
```

:::

## 设置 DNS <a id="set-up-dns"></a>

n8n 通常运行在一个子域名上。在你的域名服务商处为该子域名创建 DNS 记录，并指向 n8n 服务的 IP 地址。在要使用的集群的 **Services & Ingress** 菜单项下，从 **Endpoints** 列即可找到 n8n 服务的 IP 地址。

:::note
**GKE 与 IP 地址**

关于预留 IP 地址如何与 GKE 及 Kubernetes 资源配合使用，请[阅读这篇 GKE 教程](https://cloud.google.com/kubernetes-engine/docs/tutorials/configuring-domain-name-static-ip#configuring_your_domain_name_records)。
:::

## 删除资源 <a id="delete-resources"></a>

用以下命令移除这些清单创建的资源：

```shell
kubectl delete -f .
```

## 后续步骤 <a id="next-steps"></a>

* 进一步了解 n8n 的[配置](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)与[扩缩容](/deploy/host-n8n/configure-n8n/scaling/)。
* 或者开始探索 n8n 的用法：试试[快速开始](/build-your-first-workflow/)。

## 相关资源

* [使用云提供商](/deploy/host-n8n/install-options/use-a-cloud-provider/)
* [DigitalOcean](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-digital-ocean/)
* [Heroku](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-heroku/)
* [Hetzner Cloud](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-hetzner/)
* [AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws/)
* [Azure](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure/)
* [Google Cloud Run](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-cloud-run/)
* [OpenShift Local（CRC）](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-openshift-local-crc/)
* [使用 Docker Compose](/deploy/host-n8n/install-options/use-a-cloud-provider/use-docker-compose/)

