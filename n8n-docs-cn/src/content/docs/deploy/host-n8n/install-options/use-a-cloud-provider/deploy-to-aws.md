---
title: "部署到 AWS"
---


本托管指南演示如何用 Amazon Web Services（AWS）自托管 n8n。方案采用 n8n + Postgres 作为数据库后端，并用 Kubernetes 管理所需的资源和反向代理。

## 托管选项 <a id="hosting-options"></a>

AWS 提供多种适合托管 n8n 的方式，包括 EC2（虚拟机）和 EKS（基于 Kubernetes 运行的容器）。

本指南选用 [EKS](https://aws.amazon.com/eks/) 作为托管选项。使用 Kubernetes 需要一些额外的复杂度和配置，但它是随需求变化扩缩 n8n 的最佳方式。

:::note
**想要生产级、高可用的方案？**

如需带托管 PostgreSQL、Redis 和自动扩缩 worker 的多主实例部署，请参阅[用 Terraform 部署到 AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/)。
:::

## 前置条件 <a id="prerequisites"></a>

本指南的步骤混合使用了 AWS UI 和 [EKS 的 eksctl CLI 工具](https://eksctl.io)。

虽然 eksctl 的文档没有提到，但你还需要[安装 AWS CLI 工具](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html)，并[为该工具配置认证](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-quickstart.html)。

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

## 创建集群 <a id="create-a-cluster"></a>

使用 eksctl 工具创建集群，用以下命令指定名称和区域：

```shell
eksctl create cluster --name n8n --region <your-aws-region>
```

集群创建可能需要一段时间。

集群创建完成后，eksctl 会自动把 kubectl 上下文切换到该集群。

## 克隆配置仓库 <a id="clone-configuration-repository"></a>

Kubernetes 和 n8n 需要一系列配置文件。你可以从[这个仓库](https://github.com/n8n-io/n8n-hosting)克隆。下面的步骤会说明每个文件的作用，以及你需要修改哪些设置。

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

### 为持久化存储配置卷 <a id="configure-volume-for-persistent-storage"></a>

为了让数据在 pod 重启后仍然保留，Postgres 部署需要一个持久卷（persistent volume）。AWS 默认存储类 [gp3](https://docs.aws.amazon.com/ebs/latest/userguide/general-purpose.html#gp3-ebs-volume-type) 就能满足这个需求。它在 `postgres-claim0-persistentvolumeclaim.yaml` 清单中定义。

```yaml
…
spec:
  storageClassName: gp3
  accessModes:
    - ReadWriteOnce
…
```

### Postgres 环境变量 <a id="postgres-environment-variables"></a>

Postgres 需要设置一些环境变量，传递给容器中运行的应用。

示例文件 `postgres-secret.yaml` 包含若干占位符，你需要用自己的用户信息和目标数据库取值替换它们。

PostgreSQL 使用 root 用户（`POSTGRES_USER`）进行安装和管理，但最佳实践是为 n8n 单独创建一个非 root 用户（`POSTGRES_NON_ROOT_USER`）。root 用户拥有完全控制权，而 n8n 运行只需要非 root 用户的权限。同时配置两者可以提升安全性，并有助于防止对数据库系统的意外改动。

`postgres-deployment.yaml` 清单随后会使用该清单文件中的值，传递给应用 pod。

## 配置 n8n <a id="configure-n8n"></a>

### 为文件存储创建卷 <a id="create-a-volume-for-file-storage"></a>

虽然对运行 n8n 来说并非必需，但使用持久卷有助于保留使用 n8n 期间上传的文件；如果你想在重启之间持久保存[手动设置的 n8n 加密密钥](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)（启动时会保存一个包含密钥的文件到文件存储中），也需要它。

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

[Kubernetes](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/) 允许你指定应用容器所需的最小资源量以及可运行到的上限。上文克隆的示例 YAML 文件在 `n8n-deployment.yaml` 的 `resources` 部分包含：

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
* 设置资源消耗限制
* 前文定义的 `volumes`，以及用 `volumeMounts` 指定容器内挂载卷的路径。
* 扩缩容与重启策略。示例清单为每种 pod 各定义了一个实例，你应按自己的需求修改。

## Service <a id="services"></a>

两个 service 清单（`postgres-service.yaml` 和 `n8n-service.yaml`）借助 Kubernetes 负载均衡器把服务暴露给外部世界，默认分别使用端口 5432 和 5678。

## 发送到 Kubernetes 集群 <a id="send-to-kubernetes-cluster"></a>

在 `n8n-kubernetes-hosting` 目录中运行以下命令，把所有清单发送到集群：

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

n8n 通常运行在一个子域名上。在你的域名服务商处为该子域名创建 DNS 记录，并指向实例的静态地址。

要查找运行在实例上的 n8n 服务地址：

1. 在 AWS 控制台打开 **Amazon Elastic Kubernetes Service** 页面的 **Clusters** 部分。
2. 选择集群名称，打开其配置页面。
3. 选择 **Resources** 标签页，然后选择 **Service and networking** > **Services**。
4. 选择 **n8n** service，复制 **Load balancer URLs** 的值。DNS 使用该值加上 n8n service 端口（5678）作为后缀。

:::note
**使用 HTTP**

本指南为其定义的服务使用 HTTP 连接，例如 `n8n-deployment.yaml` 中。不过，如果你点击 **Load balancer URLs** 的值，EKS 会带你进入一个 "HTTPS" URL，导致报错。解决办法是：打开 n8n 子域名时，务必使用 HTTP。
:::

## 删除资源 <a id="delete-resources"></a>

如果需要删除整套部署，可以用以下命令移除这些清单创建的资源：

```shell
kubectl delete -f .
```

## 后续步骤 <a id="next-steps"></a>

* 进一步了解 n8n 的[配置](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)与[扩缩容](/deploy/host-n8n/configure-n8n/scaling/)。
* 或者开始探索 n8n 的用法：试试[快速开始](/build-your-first-workflow/)。

## 相关资源

* [使用云提供商](/deploy/host-n8n/install-options/use-a-cloud-provider/)
* [用 Terraform 部署到 AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/)
* [DigitalOcean](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-digital-ocean/)
* [Heroku](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-heroku/)
* [Hetzner Cloud](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-hetzner/)
* [Azure](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure/)
* [Google Cloud Run](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-cloud-run/)
* [Google Kubernetes Engine](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-kubernetes/)
* [OpenShift Local（CRC）](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-openshift-local-crc/)
* [使用 Docker Compose](/deploy/host-n8n/install-options/use-a-cloud-provider/use-docker-compose/)

