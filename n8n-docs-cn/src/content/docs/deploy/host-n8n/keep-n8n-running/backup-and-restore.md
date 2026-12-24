---
title: "备份与恢复"
description: "备份和恢复自托管的 n8n 实例，包括 CLI 备份包含什么、缺少什么，以及如何恢复完整实例。"
---


备份和恢复自托管的 n8n 实例，包括 CLI 备份包含什么、缺少什么，以及如何恢复完整实例。

备份自托管的 n8n 实例，以便从数据丢失中恢复、回滚失败的更新，或迁移到新服务器。完整备份包含的内容多于 CLI 导出命令单独产出的内容。本页介绍完整备份包含什么、CLI 的 `--backup` 标志会导出什么，以及如何恢复每种备份。

## 完整备份包含什么

自托管 n8n 实例的完整备份由两部分组成：

* `.n8n` 用户文件夹，默认位于 `~/.n8n`。它保存着存储凭据加密密钥的 `config` 文件。使用默认 SQLite 数据库时，它还保存数据库文件本身。如果二进制数据或执行数据使用 `filesystem` 存储模式，它也保存这些数据。

你可以用 `N8N_USER_FOLDER` 环境变量更改该文件夹的位置：n8n 会使用你所设路径下的 `.n8n` 子文件夹。

* 你的外部数据库（如果你用 PostgreSQL 而不是默认的 SQLite）。请用数据库自己的工具备份它。`.n8n` 文件夹仍然是备份的一部分，因为数据库中的凭据是用它持有的密钥加密的。

如果你为二进制数据或执行数据配置了外部存储，例如 S3 或 Azure Blob Storage，也要备份该存储。如果二进制数据或执行数据存放在自定义文件系统路径上，也要把该位置纳入备份。如果你从 `N8N_CUSTOM_EXTENSIONS` 环境变量指定的目录加载自定义节点，也要备份这些目录：恢复出来的实例如果没有它们，就会缺少工作流引用的节点。

使用默认 SQLite 数据库时，复制 `.n8n` 文件夹前请先停止 n8n。在 n8n 正在写入时复制数据库文件可能产生不一致的备份。如果无法停止 n8n，请改用能对 SQLite 文件做一致性快照的工具。

如果你用 Docker 运行 n8n，`.n8n` 文件夹位于挂载在 `/home/node/.n8n` 的 `n8n_data` 卷中。关于 Docker 中持久数据的更多信息，请参阅[用 Docker 安装](/deploy/host-n8n/install-options/install-with-docker/)。

:::note
**恢复凭据必须有加密密钥**

n8n 以加密形式把凭据保存到数据库。没有 `config` 文件中的加密密钥或自定义的 `N8N_ENCRYPTION_KEY`，恢复出来的数据库或加密的凭据导出将无法解密。更多信息请参阅[设置自定义加密密钥](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/set-a-custom-encryption-key/)。
:::

n8n 建议在更新前做一次完整备份。更新流程请参阅[更新 n8n](/deploy/host-n8n/keep-n8n-running/update-n8n/)。

## 用 CLI 备份工作流与凭据

你可以使用 [Server CLI](/deploy/host-n8n/configure-n8n/use-the-command-line/) 把工作流和凭据导出为 JSON 文件：

```bash
n8n export:workflow --backup --output=backups/workflows/
n8n export:credentials --backup --output=backups/credentials/
```

`--backup` 标志等价于 `--all --pretty --separate`，因此每个工作流和凭据都会写成单独、可读的 JSON 文件。

两条命令请使用不同的输出目录。当输入目录中同时含有工作流文件时，`import:credentials --separate` 目前会失败。这是一个[已知问题](https://github.com/n8n-io/n8n/issues/37814)。

如果你用 Docker 运行 n8n，容器内的 `backups/` 目录不会被持久化：只有 `.n8n` 文件夹在卷中。请为备份绑定挂载一个宿主机目录，或在重建容器之前把导出的文件复制出来。

### CLI 备份不包含的内容

`--backup` 导出只包含工作流和凭据，不包括：

* 用户及其角色。导入到全新实例后，n8n 会再次显示所有者设置界面，第一个完成设置的人成为所有者。
* 执行历史与日志。
* 变量。
* 实例设置，包括加密密钥。

这意味着 CLI 备份足以在实例之间迁移工作流，但单靠它不足以恢复完整实例。要做到这一点，请按[完整备份包含什么](#完整备份包含什么)所述，同时备份 `.n8n` 文件夹和外部数据库。

## 恢复

### 恢复工作流与凭据

导入 CLI 备份中的文件。在全新实例上，先完成所有者设置：导入命令需要一个已存在的用户，导入的凭据需要一个所有者。如果你的实例有多个用户或项目，请用 `--userId` 或 `--projectId` 为导入的凭据指定归属。

```bash
n8n import:workflow --separate --input=backups/workflows/
n8n import:credentials --separate --input=backups/credentials/
```

导出内容包含原始的工作流和凭据 ID。如果目标实例已有相同 ID 的条目，它们会被覆盖。导入的工作流默认处于未激活状态。导入后可在 UI 中激活它们，或传入 `--activeState=fromJson` 来恢复每个工作流导出时的激活状态（仅在队列模式或多主实例模式下有效）。完整的标志列表与注意事项请参阅[使用命令行](/deploy/host-n8n/configure-n8n/use-the-command-line/)。

要恢复凭据，导入方实例必须能解密它们。你有两个选择：

* 使用与导出方实例相同的加密密钥。把 `config` 文件恢复到 `.n8n` 文件夹，或设置相同的 `N8N_ENCRYPTION_KEY` 环境变量。
* 使用 `--decrypted` 标志导出，凭据会以明文写出。

:::caution
**敏感信息**

`--decrypted` 导出包含明文的全部凭据数据。请像对待凭据本身一样谨慎保管，恢复完成后立即删除。
:::

### 恢复完整实例

要恢复一个完整实例：

1. 停止 n8n。
2. 把 `.n8n` 文件夹恢复到原位置，同时恢复你用 `N8N_CUSTOM_EXTENSIONS` 配置的所有自定义节点目录。
3. 如果你使用 PostgreSQL，从备份恢复数据库。
4. 恢复你的部署配置：数据库连接的环境变量、自定义的 `N8N_ENCRYPTION_KEY`（如果使用），以及所有外部存储设置。缺少它们，恢复出来的实例无法连上数据库，也无法解密数据。
5. 启动 n8n。

使用默认 SQLite 数据库时，`.n8n` 文件夹就包含恢复实例所需的一切：SQLite 数据库文件（含用户、设置和执行数据）、加密密钥，以及在文件系统存储模式下的二进制数据和执行数据。使用 PostgreSQL 时，`.n8n` 文件夹仍保存加密密钥，其余内容在数据库备份中。

## 相关内容

* [让 n8n 持续运行](/deploy/host-n8n/keep-n8n-running/)：运营自托管 n8n 实例的指南。
* [使用命令行](/deploy/host-n8n/configure-n8n/use-the-command-line/)：完整的 Server CLI 参考，包括所有导出与导入标志。
* [设置自定义加密密钥](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/set-a-custom-encryption-key/)：如何显式提供 `N8N_ENCRYPTION_KEY`。
* [选择 n8n 的数据库](/deploy/host-n8n/configure-n8n/choose-n8ns-database/)：SQLite 与 PostgreSQL 配置。
* [更新 n8n](/deploy/host-n8n/keep-n8n-running/update-n8n/)：npm 和 Docker 安装的更新流程。

## 相关资源

* [让 n8n 持续运行](/deploy/host-n8n/keep-n8n-running/)
* [设置日志](/deploy/host-n8n/keep-n8n-running/set-up-logging/)
* [监控 n8n](/deploy/host-n8n/keep-n8n-running/monitor-n8n/)
* [排查执行计数问题](/deploy/host-n8n/keep-n8n-running/troubleshoot-execution-counts/)
* [用 Grafana 可视化指标](/deploy/host-n8n/keep-n8n-running/visualize-metrics-with-grafana/)
* [更新 n8n](/deploy/host-n8n/keep-n8n-running/update-n8n/)
* [用 OpenTelemetry 追踪执行](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/)

