---
title: "指定自定义节点位置"
description: "为自定义节点添加文件夹并指定路径。"
---


为自定义节点添加文件夹并指定路径。

每个用户都可以添加自定义节点，n8n 会在启动时加载它们。默认位置是启动 n8n 的用户目录下的 `.n8n/custom` 子文件夹。

你可以用环境变量定义更多文件夹：

```bash
export N8N_CUSTOM_EXTENSIONS="/home/jim/n8n/custom-nodes;/data/n8n/nodes"
```

关于该变量的更多信息，请参阅[环境变量参考](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes/)。

## 相关资源

* [配置示例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)
