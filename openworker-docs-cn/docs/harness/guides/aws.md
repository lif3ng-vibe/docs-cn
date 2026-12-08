# AWS

AWS 参考部署将 OpenWorker 放在 EKS 上，用 PostgreSQL 持久化服务状态、用 S3 存放产物，并集成 NVIDIA OpenShell 提供工具沙盒。API 与 worker 容量可以独立于沙盒执行容量进行扩缩。

## 设置流程

1. 选择账号、区域、工作负载范围、预算与到期策略。
2. 审查导出的设置身份与工作负载角色。安装权限与 pod 访问产物的权限相互分离；智能体不会继承安装者的权限。
3. 针对身份、配额、网络与锁定版本运行只读预检（preflight）。
4. 预置已审查的基础设施，然后安装 OpenShell 与 OpenWorker。
5. 提交一个智能体，并验证流式、持久化状态、产物与恢复。

保持 Kubernetes 管理 API 处于私有状态，并为安装程序提供一条经授权的网络路径。把经过身份验证的 OpenWorker API 暴露给你的应用程序。预算告警不是硬性支出上限；该参考部署中独立的清理机制是试用生命周期的一部分。

这条部署路径目前是实验性的。在用于生产环境之前，请先验证你的账号策略、网络、OpenShell 版本以及恢复/清理行为。

使用 [AWS 部署命令](../../../deploy/aws/README.md)与[服务 CLI](../../../harness/service-cli/README.md) 进行设置与操作。

## 从源码规划部署

服务 CLI 是一个从源码构建的运维工具，与 npm SDK 相互独立。这条实验性流程需要经过身份验证的云访问权限、范围受限的引导（bootstrap）权限、一份准备好的设置档案（setup profile），以及镜像版本已锁定的发布清单（release manifest）。仅有配置文件不足以应对全新的账号。

```sh
cargo build --manifest-path harness/Cargo.toml --locked --release -p openworker-service-cli
cp deploy/service/up/aws.yaml deployment.yaml
# 编辑账号/订阅、区域、规格以及已审查的设置引用。
harness/target/release/ows deploy aws up --config deployment.yaml --plan-only
```

在预置之前请先审查计划与前置条件。要应用这份已审查的配置，请运行同一命令但去掉 `--plan-only`。它会在改动云资源之前请求审批。计划估算值与预算值不是硬性计费上限。请保留部署状态目录，以便续跑与清理。

使用[完整的协调器（coordinator）说明](../../../deploy/service/up/README.md)了解设置身份、镜像准备、私有访问与连接输出。即将推出的整合版 YAML 与 UI/录制控制项正在单独进行验证；不要假定旧版 `ows` 二进制文件接受这些选项。
