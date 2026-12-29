---
title: "前提条件"
description: "n8n OEM 部署的基础设施容量规划指导和部署最佳实践。"
---


n8n OEM 部署的基础设施容量规划指导和部署最佳实践。

这里给出的需求是一个基于 n8n Cloud 的示例，仅供参考。你的实际需求会随用户数、工作流数和执行数的不同而变化。更多信息请联系 n8n。

| 组件      | 容量                                     | 支持范围                    |
| --------- | ---------------------------------------- | --------------------------- |
| CPU/vCPU  | 最低 10 个 CPU 周期，按需扩展            | 任何公有云或私有云          |
| 数据库    | 512 MB - 4 GB SSD                        | SQLite 或 PostgreSQL        |
| 内存      | 320 MB - 2 GB                            |                             |

## CPU 考量 <a id="cpu-considerations"></a>

n8n 对 CPU 的消耗不大，因此即使是小型实例（来自 AWS、GCP 等服务商）对大多数用例也够用了。通常内存需求比 CPU 需求更关键，规划基础设施时请把资源重点放在内存上。

## 数据库考量 <a id="database-considerations"></a>

n8n 使用数据库存储凭据[^1]、历史执行和工作流。

n8n 的一项核心特性是可以自由选择数据库。所有受支持的数据库各有优缺点，你需要逐一权衡，选择最适合自己需求的那个。如果指定位置没有现成的数据库，n8n 默认会创建一个 SQLite 数据库。

n8n 建议每个 n8n 实例都使用专属数据库。这有助于避免相互依赖和潜在的性能下降。如果无法为每个 n8n 实例都提供专属数据库，n8n 建议利用 Postgres 的 schema 特性。

对于 Postgres，数据库必须已存在于数据库实例上。n8n 进程使用的数据库用户需要对其使用或创建的所有表拥有完整权限。数据库 schema 由 n8n 创建并维护。

### 最佳实践 <a id="best-practices"></a>

* 使用 SSD 存储。
* 在容器化的云环境中，确保在停止/启动容器时数据卷被持久化并重新挂载。否则所有数据都会丢失。
* 如果使用 Postgres，不要使用 `tablePrefix` 配置选项。它很快就会被弃用。
* 关注新版本的 changelog，降级前考虑先回滚迁移（migration）。
* 至少配置基本的数据库安全与稳定性机制，例如 IP 允许列表和备份。

## 内存考量 <a id="memory-considerations"></a>

n8n 实例通常不需要大量可用内存。例如，一个空闲的 n8n Cloud 实例大约只需要 \~100MB。真正决定内存需求的是你的工作流性质和处理的数据。

例如，大多数节点只是把数据传递给工作流中的下一个节点，而 [Code 节点](/build/code-in-n8n/using-the-code-node/)会为数据创建处理前和处理后的副本。处理大型二进制文件时，这可能耗尽所有可用资源。

## 部署建议 <a id="deployment-recommendations"></a>

详细的搭建选项参见[托管文档](/deploy/host-n8n/install-options/use-a-cloud-provider/)。

### 用户数据 <a id="user-data"></a>

n8n 建议你采用与 n8n Cloud 内部相同或相似的做法：用 [Rook](https://rook.io/) 保存用户数据，这样即使某台 n8n 服务器宕机，新实例也会在另一台机器上使用相同的数据启动。

这样一来，除非发生灾难性故障，或者用户想在你规定的保留期内（n8n Cloud 为两周）重新激活账户，否则你不需要依赖备份。

### 备份 <a id="backups"></a>

n8n 建议通过挂载另一个容器并把全部数据复制到这个第二个容器来创建每夜备份。这种方式下 RAM 占用可以忽略不计，因此不会影响服务器能承载的用户数量。

### 重启 <a id="restarting"></a>

如果你的实例宕机或正在重启，这期间错过的执行（例如 Cron 或 Webhook 节点触发的执行）无法恢复。如果你需要保证 100% 在线率，就需要在它前面再架一层代理来缓存数据。

## 相关资源

* [以 OEM 集成方式部署](/deploy/host-n8n/deploy-as-an-oem-integration/)
* [管理工作流](/deploy/host-n8n/deploy-as-an-oem-integration/manage-workflows/)
* [设置令牌交换](/deploy/host-n8n/deploy-as-an-oem-integration/set-up-token-exchange/)

[^1]: 在 n8n 中，凭据存储用于连接特定应用和服务的认证信息。用你的认证信息（用户名和密码、API 密钥、OAuth 密钥等）创建凭据后，就可以使用相应的应用节点与服务交互。
