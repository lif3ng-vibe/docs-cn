# Azure

Azure 参考部署面向 AKS、PostgreSQL 与 Blob 产物存储，为安装、集群/工作负载操作与独立清理分别使用不同的托管标识（managed identity）。OpenShell 提供沙盒执行层。

可选的节点规格限定为 `Standard_D4s_v5`、`Standard_D8s_v5` 与 `Standard_D4as_v7`。DSv5 并非 SDK 的硬性要求：选择有可用配额、且订阅没有相应限制的受支持 AMD64 规格即可。这几个 4 vCPU 规格为每个节点提供 16 GiB 内存；参考部署会创建两个 Ubuntu 节点。

当导出的计划包含基础设施时，`owcluster deploy azure preflight` 还会检查所选 SKU 的架构、能力与区域可用性，以及初始节点池未使用的区域配额与 VM 系列配额。由于参考部署不请求可用区，仅限可用区的限制仍会显示出来。这些检查既不预留容量，也不代表 AKS/OpenShell 已具备运行资格。请为管理 VM 与升级余量另行做预算；它们的 CPU 需求不计入初始节点池的配额检查。在部署的其余部分完成验证之前，`applyReady` 会一直保持 false。

Azure 的 SKU 目录枚举起来可能超过一分钟。对于包含基础设施的计划，可以在不更改订阅、也不重试的前提下，给读取留出一段有限度的更长超时：

```sh
owcluster deploy azure preflight --plan ./azure-infrastructure --out ./azure-preflight \
  --timeout-seconds 180 --overall-timeout-seconds 300
```

## 设置流程

1. 选择租户、订阅、区域以及专用的工作负载/控制资源组。
2. 审查精确范围的 Entra/托管标识授权与现有的密钥引用。
3. 导出并校验 ARM 基础设施与独立清理配置。
4. 核实私有 AKS/数据库访问、存储、镜像与 OpenShell 前提条件。
5. 在订阅中验证安装、真实的智能体工作负载、恢复与清理。

工作负载与清理控制拥有各自独立的生命周期。安装程序不会假设自己拥有订阅的 Owner 权限，常规执行器也不会被授予更改角色分配的权限。请把客户自有/共享资源排除在试用版清理范围之外。

如需私有清理镜像，请把 `guardRegistryResourceId` 指向控制资源组中现有的 ACR，并在 `guardImage` 中使用其按摘要固定的镜像。清理包会配置托管标识拉取，并导出一条精确的 `AcrPull` 角色分配供审查。不支持注册表密码，也不支持由工作负载自有的清理镜像。

可选的 `managementAccess` 对象接受 `operatorIpv4`，以及为 Canonical `ubuntu-24_04-lts:server` 镜像固定的 `ubuntuImageVersion`。在 Dasv7 节点上，这会额外添加一台 `Standard_D2as_v7` 管理 VM，且仅允许从该单一 IPv4 地址进行 SSH。该 VM、NIC、公网 IP 与安全组由和工作负载相同的到期清理机制跟踪；其生成的 OS 磁盘采用随 VM 删除而删除的策略。私有 AKS API 保持私有。预检（preflight）会把额外的 2 个 vCPU 计算在内；一条经过验证的 SSH 隧道可以让操作者的 Azure 凭据留在其本机。

这条部署路径仍属实验性质。使用前请在自己的订阅中验证真实的 Azure 权限、网络、OpenShell 兼容性与独立清理。

可以从 [service CLI](../../../harness/service-cli/README.md) 与[部署方式](deployment.md)入手。

## 从源码规划部署

service CLI 是一个从源码构建的运维工具，与 npm SDK 相互独立。这条实验性流程要求具备已认证的云访问、限定范围的引导权限、准备好的设置档案，以及一个镜像已固定的发布清单。仅有配置文件并不足以在全新账号上完成部署。

```sh
cargo build --manifest-path harness/Cargo.toml --locked --release -p openworker-service-cli
cp deploy/service/up/azure.yaml deployment.yaml
# 修改账号/订阅、区域、规格与已审查的设置引用。
harness/target/release/ows deploy azure up --config deployment.yaml --plan-only
```

在实际创建资源之前，先审查计划与前提条件。要应用这份已审查的配置，请运行同一命令并去掉 `--plan-only`。它会在改动云端之前请求审批。计划估算与预算数值并不是硬性的计费上限。请保留部署状态目录，以便后续续跑与清理。

设置身份、镜像准备、私有访问与连接输出的完整说明，请参阅[完整的协调器说明](../../../deploy/service/up/README.md)。即将推出的合并版 YAML 与 UI/录制控制项仍在单独验证中；不要假设旧版 `ows` 二进制文件接受这些选项。
