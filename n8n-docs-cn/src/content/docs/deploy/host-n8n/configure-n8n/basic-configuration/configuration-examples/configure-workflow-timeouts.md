---
title: "配置工作流超时"
description: "设置执行超时，限定工作流可以运行多久。"
---


设置执行超时，限定工作流可以运行多久。

超过该时长（单位为秒）后，工作流会超时并被取消。如果工作流在主进程中运行，会触发软超时（在当前节点执行完毕后生效）。如果工作流在自己的进程中运行，n8n 会先尝试软超时，再等待给定超时时长的五分之一，之后杀死该进程。

`EXECUTIONS_TIMEOUT` 的默认值为 `-1`。例如，想把超时设为一小时：

```bash
export EXECUTIONS_TIMEOUT=3600
```

你还可以为每个工作流单独设置最长执行时间（单位为秒）。例如，想把最长执行时间设为两小时：

```bash
export EXECUTIONS_TIMEOUT_MAX=7200
```

关于这些变量的更多信息，请参阅[环境变量参考](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/executions/)。

## 相关资源

* [配置示例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)
