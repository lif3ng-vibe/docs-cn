---
title: "控制遥测"
description: "退出 n8n 实例上的数据遥测收集。"
---


退出 n8n 实例上的数据遥测收集。

n8n 会从自托管的 n8n 安装中收集匿名遥测数据。你可以选择退出数据遥测收集。

## 收集的数据 <a id="collected-data"></a>

n8n 收集哪些数据的详情请参阅 [隐私 | 遥测](/privacy-and-security/privacy/#遥测)。

## 收集机制 <a id="how-collection-works"></a>

n8n 会在事件发生时发送大部分数据。工作流执行计数和实例心跳（instance pulse）则按周期发送（每 6 小时一次）。

## 退出数据收集 <a id="opting-out-of-data-collection"></a>

n8n 默认开启遥测收集。要禁用它，请配置以下环境变量。

### 退出遥测事件 <a id="opt-out-of-telemetry-events"></a>

要退出诊断遥测，请把 `N8N_DIAGNOSTICS_ENABLED` 环境变量设为 false：

```bash
export N8N_DIAGNOSTICS_ENABLED=false
```

### 退出检查 n8n 新版本 <a id="opt-out-of-checking-for-new-versions-of-n8n"></a>

要退出版本通知，请把 `N8N_VERSION_NOTIFICATIONS_ENABLED` 环境变量设为 false：

```bash
export N8N_VERSION_NOTIFICATIONS_ENABLED=false
```

## 禁用与 n8n 服务器的所有连接 <a id="disable-all-connection-to-n8n-servers"></a>

要阻断与 n8n 服务器的所有通信，请参阅[隔离 n8n](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/isolate-n8n/)。

## 相关资源 <a id="related-resources"></a>

* [安全](/deploy/host-n8n/configure-n8n/security/)：对自托管实例进行审计、加固和限制。
* [部署环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)：关于这些环境变量的更多信息。
* [配置](/deploy/host-n8n/configure-n8n/basic-configuration/)：如何设置环境变量。
