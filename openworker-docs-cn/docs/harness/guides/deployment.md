# 部署方式

先在你的应用内启动，再在需要时引入共享服务。

Desktop 打包与 Railway 上的 Node 容器使用托管的 SDK 运行时。`owcluster` CLI 用于安装并运维一套独立的 OpenWorker 服务集群；并非每个 SDK 应用部署时都需要它。

在共享集群上，每个应用可以使用自己的 token、智能体修订版本和具名的模型配置（model profile）。参见[集群应用配置](cluster-apps.md)。

## 选择平台

| 平台 | 状态与入手方式 |
|---|---|
| [Railway](railway.md) | 应用托管；单服务方案已实测验证 |
| [私有 Kubernetes 集群](private-kubernetes.md) | 自带现有集群；本地资格验证无法覆盖所有远程环境 |
| [AWS](aws.md) | 实验性的 EKS 服务部署 |
| [GCP](gcp.md) | 实验性；完整的实测资格验证尚待完成 |
| [Azure](azure.md) | 实验性的 AKS 服务部署；全新安装的资格验证进行中 |

面向应用的服务 API 保持一致。云身份、网络、存储与生命周期配置则因提供商而异。[NVIDIA OpenShell](openshell.md) 是这些参考部署中通用的沙盒集成。

## 选择执行位置



| 部署位置 | 适用场景 |
|---|---|
| 托管本地 harness | 桌面应用或单个容器独占一个工作区 |
| 执行就近的服务 | 多个 API 节点需要持久化会话与共享的 worker 容量 |
| 执行分离的服务 | 沙盒所需的硬件、容量或生命周期与智能体 worker 不同 |

SQLite 服务于本地应用。PostgreSQL 支持服务部署，也可通过 Rust SDK 选用。数据库的选择不会削减团队/会话能力。当多个智能体必须共享同一执行环境时，应显式绑定该环境；共享并不会自动化解相互冲突的文件编辑或端口占用。

OpenShell 在沙盒中运行工作区工具。运行时配置（runtime profile）也可以把模型循环放进它自己的沙盒。服务持有会话历史与审批。RuntimeProfile 用于选择提供商与可用资源。profile 是一份配置；供给出来的环境则是一个实例。

从[本地服务搭建](../../../deploy/service/README.md)与[服务 CLI](../../../harness/service-cli/README.md)入手。云凭据、预算与集群身份由运维方管理。云端部署路径尚属实验性；在生产使用之前，请先在目标环境中验证配置。

升级之前，请先阅读[版本与兼容性](releases.md)以及[存储迁移说明](upgrades.md)。
