---
title: "更新 n8n"
description: "更新自托管 n8n 的最佳实践"
---


更新自托管 n8n 的最佳实践

让 n8n 保持最新版本，即可获得最新的功能和修复。

更新时的一些提示：

* 频繁更新：避免一次跨越多个版本，降低更新造成中断的风险。尽量至少每月更新一次。
* 查看[发布说明](/changelog/release-notes-2-x/)了解破坏性变更。
* 使用[环境](/administer/use-source-control-and-environments/)创建实例的测试版本，先在那里测试更新。

更新步骤请参阅对应安装方式的文档：

* [使用 npm 安装](/deploy/host-n8n/install-options/install-with-npm/#updating)
* [使用 Docker 或 Docker Compose 安装](/deploy/host-n8n/install-options/install-with-docker/#updating)
* [使用 Helm 安装](/deploy/host-n8n/install-options/install-with-helm/#升级-helm-chart)

## 更新队列模式下的实例

在[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)下，主进程、worker 和可选的 webhook 处理器共享同一个数据库。请把它们当作一次协同变更来更新，并在开始前先想好回滚方案。

### 更新队列模式实例前

* 做一次[完整备份](/deploy/host-n8n/keep-n8n-running/backup-and-restore/)，包括数据库和加密密钥。如果 n8n 无法回退本次更新应用的迁移，你需要这份备份才能回到之前的版本。
* 记下数据库 `migrations` 表中最新的迁移名称，这样回滚时才知道停在哪里。例如，没有表前缀时运行 `SELECT name FROM migrations ORDER BY id DESC LIMIT 1;`。如果 n8n 使用表前缀（`DB_TABLE_PREFIX`），请把 `migrations` 替换为带前缀的表名。如果 n8n 使用自定义 schema（`DB_POSTGRESDB_SCHEMA`），请加上 schema 名称，例如 `<schema-name>.migrations`。这两项设置也可能来自对应的 `_FILE` 变量，例如 `DB_POSTGRESDB_SCHEMA_FILE`。
* 阅读从当前版本之后到目标版本（含）之间每个版本的[发布说明](/changelog/release-notes/)。
* 如果你用 [n8n Helm chart](https://github.com/n8n-io/n8n-hosting/tree/main/charts/n8n) 部署，请确认目标 n8n 版本是否需要更新的 chart 版本。chart 有自己独立的版本号，与它部署的 n8n 版本无关。

### 让每个进程运行相同的 n8n 版本

在所有主进程、worker 和所有 webhook 处理器上运行相同的 n8n 版本。固定使用具体的镜像标签，例如 `n8nio/n8n:<n8n-version>`，所有进程都用它，而不是 `latest`。

如果你以[外部模式运行任务运行器](/deploy/host-n8n/configure-n8n/set-up-task-runners/#setting-up-external-mode)，`n8nio/runners` 镜像版本必须与 `n8nio/n8n` 镜像版本一致，两者要一起更新。

如果你打算在本次更新中开启 webhook 响应卸载，请先升级所有主进程和 webhook 处理器，再在 worker 上设置 `N8N_WEBHOOK_RESPONSE_RELAY_OFFLOAD_ENABLED`。详情参见[在升级期间开启卸载](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/#在升级期间开启卸载)。

### n8n 在更新期间如何执行数据库迁移

每个主进程、worker 或 webhook 进程在启动时都会检查并执行待处理的数据库迁移。

在 PostgreSQL 上，从 n8n 2.33.0 起提供迁移锁。一个进程会获取咨询锁（advisory lock）并在单个事务中运行所有待处理的迁移，其他进程等待该锁释放后，发现已没有待处理的迁移。

该锁只是在启动时对迁移进行串行化，并不能保证不同 n8n 版本的进程能协同工作，也不能保证你可以不停机完成更新。

### 回滚队列模式下的更新

把镜像标签或 Helm release 改回旧版本并不会回退数据库迁移。回滚步骤如下：

1. 停止所有 n8n 进程：主进程、worker、所有 webhook 处理器以及外部任务运行器。
2. 用以下两种方式之一，把数据库恢复到更新前的状态：
   * **回滚本次更新应用的迁移**。你需要更新前记录的最新迁移名称；如果没有记录，就改为恢复备份。

     1. 查看数据库中的 `migrations` 表，其中列出了 n8n 已运行的迁移。如果 n8n 使用表前缀，表名会以该前缀开头；如果使用自定义 schema，表就在该 schema 中。如果最新迁移正是你更新前记录的那个，就停止回退，进入下一轮回滚步骤。
     2. 保持其他所有 n8n 进程处于停止状态。用较新的 n8n 版本和现有的数据库配置运行 `n8n db:revert`，例如用较新的镜像启动一个一次性容器。每次运行只回退最近的一个迁移。
     3. 检查命令输出：
        * 如果输出以 `Cancelled command` 开头，或提示 n8n 找不到该迁移的代码，说明 n8n 没有回退该迁移。这些情况下 `n8n db:revert` 仍以状态码 0 退出，因此不能依赖退出状态码。
        * 如果输出显示 `Error reverting last migration`，说明命令失败并以非零状态退出。请先修复错误再重复该步骤。
        * 除此之外的情况，表示 n8n 回退了一个迁移。
     4. 从第 1 步开始重复。

     如果 n8n 无法回退某个迁移，就改为恢复备份。回退迁移会把数据库结构改回去，但不一定能找回迁移删除的数据。
   * **从更新前创建的备份恢复数据库**。这会丢弃备份之后的所有变更。恢复期间保持所有 n8n 进程停止，并且不要在恢复步骤结束后启动 n8n。参见[恢复完整实例](/deploy/host-n8n/keep-n8n-running/backup-and-restore/#恢复完整实例)。
3. 数据库恢复到更新前的状态后，用旧版 n8n 启动所有进程。如果你运行外部任务运行器，也把 `n8nio/runners` 镜像退回到对应的旧版本。

## 相关资源

* [保持 n8n 运行](/deploy/host-n8n/keep-n8n-running/)
* [设置日志](/deploy/host-n8n/keep-n8n-running/set-up-logging/)
* [监控 n8n](/deploy/host-n8n/keep-n8n-running/monitor-n8n/)
* [排查执行计数问题](/deploy/host-n8n/keep-n8n-running/troubleshoot-execution-counts/)
* [用 Grafana 可视化指标](/deploy/host-n8n/keep-n8n-running/visualize-metrics-with-grafana/)
* [备份与恢复](/deploy/host-n8n/keep-n8n-running/backup-and-restore/)
* [用 OpenTelemetry 追踪执行](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/)
* [启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)
