---
title: "升级到 Helm chart 2.0"
description: "了解 n8n Helm chart 2.0 的新变化，以及如何把 chart 1.x 的 release 升级到它——这会把 n8n 从 2.x 迁移到 3.0。"
---


了解 n8n Helm chart 2.0 的新变化，以及如何把 chart 1.x 的 release 升级到它——这会把 n8n 从 2.x 迁移到 3.0。

Helm chart 2.0 是安装 n8n 3.0 的官方 n8n Helm chart 版本。本页列出新变化，并演示如何升级 chart 1.x 的 release。

chart 2.x 安装 n8n 3.x，chart 1.x 则停留在 n8n 2.x。chart 仓库的 [`release/n8n-2.x` 分支](https://github.com/n8n-io/n8n-hosting/tree/release/n8n-2.x/charts/n8n)保存着 1.x chart 及其 README。全新安装参见[使用 Helm 安装](/deploy/host-n8n/install-options/install-with-helm/)。

chart 2.0 的每一处变更，见 chart 仓库中的这些文件：

* [Changelog](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/CHANGELOG.md)：每个 chart 发布的全部变更，包括破坏性变更。
* [升级指南](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/UPGRADING.md)：每个被改动的 values 键及其替代键，以及按主题划分的变更。
* [Chart 发布页](https://github.com/n8n-io/n8n-hosting/releases)：每个 chart 发布安装的 n8n 版本。

## Helm chart 2.0 有什么新变化

chart 2.0 把 n8n 3.0 带到 Kubernetes，并让 n8n 运行得更安全、配置更简单。

主要变化有：

* **n8n 3.0**：chart 默认安装 n8n 3.0。n8n 本身的变更参见 [n8n 3.0 破坏性变更](/changelog/v30-breaking-changes/)。
* **默认启用任务运行器**：worker pod（或 standalone 模式下的 main pod）会运行一个任务运行器 sidecar，把 Code 节点的代码放到 n8n 进程之外执行。sidecar 需要你的核心 Secret 中有一个令牌。
* **环境变量改为 map 形式**：`env.shared`、`env.main`、`env.worker`、`env.webhookProcessor` 和 `env.taskRunner` 这些 map 取代了 `extraEnv` 列表。map 会在多个 values 文件之间合并，因此 overlay 文件只需设置它改动的变量。
* **严格的 values 校验**：chart 会拒绝它不认识的 values 键，因此拼错的键会让安装直接停止，而不是悄悄放过。chart 2.0 已废弃的键会报错，并指出替代键。
* **Gateway API 与独立的 webhook 主机**：chart 可以通过 `HTTPRoute` 把 n8n 挂到 Gateway 上，也可以让 webhook 使用独立的主机名。它会根据路由到的主机来设置 n8n 的公开 URL 和代理设置。
* **S3 中的二进制数据**：设置 `s3.enabled: true` 后，n8n 把二进制数据存在 bucket 里，而不是每个 pod 的磁盘上。
* **更严格的 pod 默认设置**：除非你显式开启，n8n 的 pod 不再自动获得 Kubernetes API 令牌、Role 或 service link 变量。
* **values 迁移脚本**：chart 中的 `scripts/migrate-values.sh` 可以把 chart 1.x 的 values 文件转换为 chart 2.0 格式，并报告它改动了什么。

## 从 Helm chart 1.x 升级到 2.0

要把 release 从 chart 1.x 升级到 2.0，先让 n8n 做好升级 3.0 的准备，用 chart 的脚本迁移你的 values 文件，然后升级 release。以下小节就是按顺序排列的步骤。

:::caution
**升级到 n8n 3.0 是单向的**

n8n 3.0 会在首次启动时改变数据库，而 n8n 2.x 无法运行在改变后的数据库上。唯一的退路是恢复升级前的数据库备份。
:::

本页的命令假设 release 名为 `n8n`、命名空间为 `n8n`、核心 Secret 名为 `n8n-core-secrets`、values 文件名为 `values.yaml`。如果你的名称不同，请在每条命令中相应替换。chart 以 release 名称命名它的资源，例如 release 名为 `prod` 时，main Deployment 就是 `prod-n8n-main`。

## 让你的 release 为 n8n 3.0 做好准备

1. 把 n8n 更新到最新的 2.x 版本，并修复迁移报告中的问题。以实例所有者或管理员身份，在 n8n 中打开 **Instance settings > Migration report**。先修复标记为 **Upgrade blocked** 和 **Executions will fail** 的问题。较新的 2.x 版本会检查更多 n8n 3.0 的变更，所以读报告前先更新。详情参见 [n8n 3.0 迁移工具](/changelog/v30-migration-tool/)。
2. 找到你当前的 values 文件。如果已经丢失，可以导出你设置过的值：

   ```bash
   helm get values n8n --namespace n8n --output yaml > values.yaml
   ```

   检查文件里是否设置了 `image.tag`、`image.digest` 或 `taskRunners.image` 下的同名键。这些会把 n8n 版本钉死，导致升级后仍停留在 n8n 2.x。删除它们，或设为你想要的 n8n 3.x 版本。
3. 规划一个维护窗口，备份数据库、加密密钥以及持久化卷（如果你使用了的话）。升级期间，n8n 可能短暂不可用。对于 SQLite，请先停止 n8n 或对卷做快照，因为在 n8n 写文件时复制的副本可能不完整。参见[备份与恢复](/deploy/host-n8n/keep-n8n-running/backup-and-restore/)。

## 把 values 文件迁移到 Helm chart 2.0

chart 自带一个迁移 chart 1.x values 文件的脚本。它会重命名或删除 chart 2.0 已废弃的 values 键，把 `extraEnv` 列表转换成 `env` map，并删除 n8n 3.0 不再读取的环境变量。脚本需要 [`yq`](https://github.com/mikefarah/yq) 4 版本。

下载 chart，并对你的 values 文件运行脚本：

```bash
helm pull oci://ghcr.io/n8n-io/n8n-helm-chart/n8n --version '^2.0.0' --untar
bash n8n/scripts/migrate-values.sh values.yaml > values-2.0.yaml
```

脚本会把新的 values 写入 `values-2.0.yaml`，并打印一份包含两个列表的报告：`Changed` 记录它移动或删除的内容，`Check` 记录需要你自己修改的内容。关于脚本的更多信息，见 chart 升级指南中的[迁移脚本](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/UPGRADING.md#the-migration-script)。

检查新文件，逐行处理 `Check` 下的每一项。脚本有这些限制：

* 它只读取一个纯 YAML 文件。如果你分层使用多个 values 文件，请先合并为一个。它不读取 `.gotmpl` 模板文件，也不读取 Argo CD 或其他工具从模板生成的 values。
* 它看不到 Secret 或 ConfigMap 内部，包括你用 `envFrom` 加载的那些。这些内容需要你自己修改。
* 如果你设置了 `executions.concurrency.productionLimit: 0`，脚本会把它转换成 `N8N_CONCURRENCY_PRODUCTION_LIMIT: 0` 并删除 `queueMode.workerConcurrency`。chart 1.x 会忽略 `0` 限制，所以请删掉该变量，并把你的 `workerConcurrency` 加回来。

然后用新的 values 文件渲染 chart。渲染会报告每一个仍然残留的已废弃键及其替代键。修改 `values-2.0.yaml` 直到渲染通过：

```bash
helm template n8n ./n8n --namespace n8n --values values-2.0.yaml > /dev/null
```

## 为 Helm chart 2.0 添加任务运行器令牌

chart 2.0 默认运行任务运行器，runner sidecar 需要一个令牌才能连接 n8n。运行 sidecar 的 pod 若没有令牌就无法启动。如果你设置了 `taskRunners.enabled: false`，或者 `taskRunners.authToken.existingSecret` 已指向含该令牌的 Secret，请跳过本节。

如果你通过 `secretRefs.existingSecret` 使用自己的核心 Secret，渲染看不到它的内部，需要你自己检查。下面的输出会列出键名但不显示值：

```bash
kubectl describe secret n8n-core-secrets --namespace n8n
```

如果缺少 `N8N_RUNNERS_AUTH_TOKEN`，请添加它：

```bash
kubectl patch secret n8n-core-secrets --namespace n8n --type merge --patch-file /dev/stdin <<EOF
{"stringData":{"N8N_RUNNERS_AUTH_TOKEN":"$(openssl rand -base64 32)"}}
EOF
```

如果这个 Secret 由外部 secrets operator 之类的工具管理，请在那个工具中添加该键，否则工具会再次把它删掉。不要复用 chart 1.x 创建的以 `-task-runners` 结尾的 Secret，因为 Helm 会在升级过程中删除它。

如果核心 Secret 由 chart 替你创建，请改为在 `values-2.0.yaml` 中设置 `secretRefs.env.N8N_RUNNERS_AUTH_TOKEN`。在你设置之前，渲染会一直失败。

## 检查 Helm 无法捕获的变更

渲染能拦住已废弃的键，但有些变更能通过渲染、却仍然改变 n8n 的行为。请先检查这四项：

* **核心 Secret 中的主机设置**：n8n 不再读取 `N8N_HOST`、`N8N_PORT` 和 `N8N_PROTOCOL`。没有 Ingress 或路由时，请设置 `editor.url`，否则 n8n 会在 `localhost` 上展示 webhook 和 OAuth URL。在你确认不再需要回滚之前，请保留这些键，因为 chart 1.x 的 pod 缺了它们无法启动。
* **`extraEnv` 值中的 `$(VAR)` 引用**：这些值现在通过 ConfigMap 传给 n8n，而 Kubernetes 不会在其中展开引用。请把每个值写完整。
* **用 `envFrom` 加载的 ConfigMap 或 Secret**：它们的键现在会覆盖 chart ConfigMap 中的值。在 chart 1.x 中，chart 的值优先。请确认其中只包含你确实想设置的键。
* **客户端 IP 地址**：使用 Ingress 或 `HTTPRoute` 时，n8n 现在看到的是客户端 IP 而不是代理的 IP。请检查 Webhook 节点上的 IP 允许列表。

其余内容参见 chart 升级指南中的[渲染无法捕获的变更](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/UPGRADING.md#changes-the-render-does-not-catch)。它的[哪些小节与你相关](https://github.com/n8n-io/n8n-hosting/blob/main/charts/n8n/UPGRADING.md#which-sections-apply-to-you)表格说明了针对你的配置该读哪些内容。

## 把 release 升级到 Helm chart 2.0

用你下载的 chart 和新的 values 文件升级 release：

```bash
helm upgrade n8n ./n8n --namespace n8n --values values-2.0.yaml
```

用 `--values` 传入 values 文件，不要使用 `--reuse-values`。`--reuse-values` 保留的是 chart 1.x 的默认值，而 chart 2.0 会拒绝其中一些。

## 检查到 Helm chart 2.0 的升级

1. 等每个 n8n Deployment 的 rollout 完成，然后运行 chart 的测试：

   ```bash
   kubectl rollout status deployment --namespace n8n \
   	--selector app.kubernetes.io/instance=n8n
   helm test n8n --namespace n8n
   ```
2. 打开一个 Webhook 节点，检查它的 URL 用的是你的公网地址，而不是 `localhost`。
3. 运行一个带 Code 节点的工作流。这能验证任务运行器及其令牌。

如果 main pod 一直没有就绪，且日志中同时提到 `binaryData` 和 `storage`，说明 n8n 发现了两个存储目录。n8n 3.0 在首次启动时会把 `/home/node/.n8n/binaryData` 重命名为 `/home/node/.n8n/storage`，两者同时存在时无法启动。使用 chart 时这种情况很少见，因为 chart 挂载的是整个 `/home/node/.n8n` 目录。迁移报告会以 **Both storage directories exist** 标记这个问题，并说明如何修复。

## 回滚到 Helm chart 1.x

`helm rollback` 恢复 chart 1.x 的资源和 n8n 2.x，但不恢复数据库。n8n 2.x 无法运行在 n8n 3.0 改变过的数据库上，所以在 n8n 重新启动之前，请先恢复你的备份。

如果你已从核心 Secret 中删除了 `N8N_HOST`、`N8N_PORT` 和 `N8N_PROTOCOL`，请先把它们加回来。chart 1.x 的 pod 缺了它们无法启动。

1. 如果你使用 KEDA，暂停每个 ScaledObject，把它的 pod 保持为零。否则在恢复备份时 KEDA 会重新启动 worker 和 webhook 处理器。列出 ScaledObject，然后对每个执行第二条命令，替换 `<scaledobject-name>`：

   ```bash
   kubectl get scaledobject --namespace n8n
   kubectl annotate scaledobject <scaledobject-name> --namespace n8n \
   	autoscaling.keda.sh/paused=true autoscaling.keda.sh/paused-replicas=0
   ```
2. 把每个 n8n Deployment 缩容到零以停止 n8n，并在继续之前确认没有 n8n pod 在运行：

   ```bash
   kubectl scale deployment --namespace n8n \
   	--selector app.kubernetes.io/instance=n8n --replicas=0
   kubectl get pods --namespace n8n --selector app.kubernetes.io/instance=n8n
   ```
3. 恢复升级前备份的数据库和卷。
4. 找到使用 chart 1.x 的最后一个 release 修订版本，并回滚到它。`CHART` 列显示 chart 版本。把 `<revision>` 替换为修订号：

   ```bash
   helm history n8n --namespace n8n
   helm rollback n8n <revision> --namespace n8n
   ```
5. 如果你在第 1 步暂停了 KEDA，请移除每个 ScaledObject 上的注解，因为回滚会保留你手动添加的注解。然后确认每个 n8n Deployment 都重新运行：

   ```bash
   kubectl annotate scaledobject <scaledobject-name> --namespace n8n \
   	autoscaling.keda.sh/paused- autoscaling.keda.sh/paused-replicas-
   kubectl get deployments --namespace n8n --selector app.kubernetes.io/instance=n8n
   ```

   回滚会启动那些副本数固定的 Deployment，而 KEDA 管理的 Deployment 会在你移除注解后由 KEDA 启动。由 `HorizontalPodAutoscaler` 管理的 Deployment 会保持在零，因为自动伸缩器不会从零扩容。请把每个都扩回 chart 1.x values 文件中的最小副本数。例如，对于最小副本数为 2 的 worker：

   ```bash
   kubectl scale deployment n8n-worker --namespace n8n --replicas=2
   ```

## 相关资源

* [使用 Helm 安装](/deploy/host-n8n/install-options/install-with-helm/)
* [更新自托管的 n8n](/deploy/host-n8n/keep-n8n-running/update-n8n/)
* [备份与恢复](/deploy/host-n8n/keep-n8n-running/backup-and-restore/)
* [n8n 3.0 破坏性变更](/changelog/v30-breaking-changes/)
