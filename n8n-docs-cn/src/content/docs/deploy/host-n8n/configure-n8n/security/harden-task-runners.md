---
title: "加固任务运行器"
description: "加固任务运行器，为你的自托管 n8n 实例提供更强的隔离。"
---


加固任务运行器，为你的自托管 n8n 实例提供更强的隔离。

[任务运行器](/deploy/host-n8n/configure-n8n/set-up-task-runners/)负责执行来自 [Code 节点](/integrations/builtin/core-nodes/n8n-nodes-base-code/)的代码。虽然 Code 节点的执行本身是安全的，但你仍可以按以下建议进一步加固任务运行器。

## 以 external 模式把任务运行器作为 sidecar 运行 <a id="run-task-runners-as-sidecars-in-external-mode"></a>

要增强 n8n 核心进程与 Code 节点中代码之间的隔离，可以以 [external 模式](/deploy/host-n8n/configure-n8n/set-up-task-runners/#setting-up-external-mode)运行任务运行器。外部任务运行器作为独立的容器启动，为执行 Code 节点中定义的 JavaScript 提供完全隔离的环境。

## 使用 distroless 镜像 <a id="use-the-distroless-image"></a>

要缩小攻击面，请使用 distroless 变体的 Docker 镜像。distroless 镜像只包含应用及其运行时依赖，不含包管理器、shell 和其他运行时用不到的工具。

要使用 distroless 镜像，请在 Docker 标签后加上 `-distroless` 后缀，例如 `2.4.6-distroless`。

## 以 nobody 用户运行 <a id="run-as-the-nobody-user"></a>

为了更好的安全性，请把任务运行器配置为以无特权的 `nobody` 用户（用户和组 ID 为 65532）运行。这样容器进程就不会以 root 特权运行，能限制安全漏洞可能造成的损害。

## 配置只读的根文件系统 <a id="configure-read-only-root-filesystem"></a>

配置[只读的根文件系统](https://kubernetes.io/docs/tasks/configure-pod-container/security-context/)，防止容器文件系统在运行时被修改。这有助于防范试图篡改系统文件的恶意代码。

任务运行器运行时仍需要一些临时存储。为此，请把一个最小的 `emptyDir` 卷挂载到 `/tmp`。如果你的工作流需要更多临时空间，请相应调大这个卷的容量。

## 配置 AppArmor profile <a id="configure-an-apparmor-profile"></a>

作为一项纵深防御措施，可以应用 [AppArmor](https://apparmor.net/) profile，阻止任务运行器容器读取敏感的 `/proc` 文件（如 `environ` 和 `mounts`）。这些文件会把环境变量（包括密钥和凭据）暴露给容器内运行的代码。如何把 profile 应用到 pod，请参阅 [Kubernetes AppArmor 文档](https://kubernetes.io/docs/tutorials/security/apparmor/)。

在你的 AppArmor profile 中加入以下规则：

```
audit deny @{PROC}/[0-9]*/{environ,mounts} rwl,
```

这会拒绝并记录任何对进程级 `environ` 和 `mounts` 文件的读取、写入或链接尝试。

## 相关资源

* [安全](/deploy/host-n8n/configure-n8n/security/)
