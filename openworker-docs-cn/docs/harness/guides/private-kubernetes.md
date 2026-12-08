# 私有 Kubernetes 集群

在由你自行运营的 Kubernetes 集群中运行 OpenWorker 服务——既可部署在本地机房，也可部署在你自己的云网络内。你的应用连接服务 API；各 worker 运行智能体循环，NVIDIA OpenShell 承载沙盒化的工具执行。

```text
Your application → OpenWorker API → Agent workers
                         │                │
                    PostgreSQL      OpenShell gateway
                                          │
                                    Tool sandboxes
```

## 你需要提供的内容

- 显式指定的 kubeconfig/context，以及具备经审查的集群与命名空间权限的安装器。安装沙盒平台组件所需的权限不止于命名空间级访问。
- PostgreSQL、持久化存储、可访问的镜像仓库，以及所选 OpenShell 版本所需的网络/控制器组件。
- 服务/网关 TLS，以及通过 Kubernetes Secrets 或你自己的密钥管理系统下发的限定范围凭据。智能体不会获得集群管理员密钥。
- 一条经过身份验证、通往 OpenWorker API 的路由。Kubernetes 管理 API 可以保持私有；应用无需直接访问 Kubernetes。

## 安装流程

1. 验证集群、存储与网络的前置条件。
2. 选择既有的 OpenShell 网关，或由安装器持有、版本固定的网关。
3. 审查 OpenWorker 的 Helm values、镜像、数据库与密钥引用。
4. 安装服务，建立首个管理员，并注册 RuntimeProfile。
5. 提交一个测试智能体，检查其进度，并对恢复与清理进行资格验证。

`owcluster` 安装器会一并规划并检查 OpenShell/OpenWorker 的安装。既有网关保留其原有归属；选择它并不等于授权安装器删除或重新配置无关资源。

本地安装器带有测试夹具（fixture）的命名空间/context 约束。对你自行运营的集群，请使用[服务 Helm chart](../../../deploy/service/chart/README.md)；不要把仅支持 kind 的测试命令当作通用的生产安装器。

接下来可阅读 [OpenShell 集成](openshell.md)与[部署方式](deployment.md)。
