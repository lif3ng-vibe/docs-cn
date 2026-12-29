---
title: "隔离 n8n"
description: "阻止你的 n8n 实例连接 n8n 的服务器。"
---


阻止你的 n8n 实例连接 n8n 的服务器。

默认情况下，自托管的 n8n 实例会向 n8n 的服务器发送数据，用于向用户通知可用更新、工作流模板和诊断信息。

要阻止你的 n8n 实例连接 n8n 的服务器，把以下环境变量设为 false：

```
N8N_DIAGNOSTICS_ENABLED=false
N8N_VERSION_NOTIFICATIONS_ENABLED=false
N8N_TEMPLATES_ENABLED=false
```

清空 n8n 的诊断配置：

```
EXTERNAL_FRONTEND_HOOKS_URLS=
N8N_DIAGNOSTICS_CONFIG_FRONTEND=
N8N_DIAGNOSTICS_CONFIG_BACKEND=
```

关于这些变量的更多信息，请参阅[环境变量参考](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)。

## 相关资源

* [配置示例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)
