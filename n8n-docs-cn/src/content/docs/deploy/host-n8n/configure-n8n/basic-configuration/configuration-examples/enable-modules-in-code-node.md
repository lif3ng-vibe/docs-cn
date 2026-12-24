---
title: "在 Code 节点中启用模块"
description: "允许在 Code 节点中同时使用内置模块和外部模块。"
---


允许在 Code 节点中同时使用内置模块和外部模块。

出于安全考虑，Code 节点限制了模块导入。通过设置以下环境变量，可以为内置模块和外部模块解除这一限制：

* `NODE_FUNCTION_ALLOW_BUILTIN`：针对内置模块
* `NODE_FUNCTION_ALLOW_EXTERNAL`：针对来自 n8n/node\_modules 目录的外部模块。未设置该环境变量时，外部模块支持处于禁用状态。

```bash
# Allows usage of all builtin modules <a id="allows-usage-of-all-builtin-modules"></a>
export NODE_FUNCTION_ALLOW_BUILTIN=*

# Allows usage of only crypto <a id="allows-usage-of-only-crypto"></a>
export NODE_FUNCTION_ALLOW_BUILTIN=crypto

# Allows usage of only crypto and fs <a id="allows-usage-of-only-crypto-and-fs"></a>
export NODE_FUNCTION_ALLOW_BUILTIN=crypto,fs

# Allow usage of external npm modules. <a id="allow-usage-of-external-npm-modules"></a>
export NODE_FUNCTION_ALLOW_EXTERNAL=moment,lodash
```

:::note
**如果启用了任务运行器**

如果 n8n 实例配置了[任务运行器（Task Runners）](/deploy/host-n8n/configure-n8n/set-up-task-runners/)，请把这些环境变量加到任务运行器上，而不是加到主 n8n 节点上。
:::

关于这些变量的更多信息，请参阅[环境变量参考](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes/)。

## 相关资源

* [配置示例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)
