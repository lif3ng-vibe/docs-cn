# GCP

GCP 参考部署面向 GKE Standard、Cloud SQL PostgreSQL、Cloud Storage 与 Artifact Registry，并由 NVIDIA OpenShell 提供工具沙盒。

应用使用与其他部署相同的 OpenWorker 服务 API 与会话模型。

## 设置流程

1. 选定项目、地域、计费/预算边界与部署生命周期。
2. 审阅各自独立的安装、执行、工作负载与清理身份。
3. 运行引导/预检检查，并审阅生成的基础设施计划。
4. 在创建付费工作负载之前，先建立独立的清理机制。
5. 对集群、私有安装通道、OpenShell、智能体执行与清理进行资格验证。

使用限定范围的服务账号模拟（service-account impersonation）与 workload identity，而不是把管理员凭据复制进 Pod。用 OpenShell 验证所选节点的操作系统/内核与网络配置；不要假定不同的 GKE 模式可以互换。

这条部署路径尚属实验性。生产部署需要你在自己的项目中验证实际的 GCP 权限、OpenShell 兼容性以及独立的清理机制。

从[服务 CLI](../../../harness/service-cli/README.md)与[部署方式](deployment.md)入手。
