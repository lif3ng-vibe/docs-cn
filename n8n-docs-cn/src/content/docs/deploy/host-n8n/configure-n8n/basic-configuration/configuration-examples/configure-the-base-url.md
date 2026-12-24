---
title: "配置 Base URL"
description: "配置 Base URL 环境变量，定义 n8n 前端访问后端 REST API 的路径。"
---


配置 Base URL 环境变量，定义 n8n 前端访问后端 REST API 的路径。

:::caution
**需要手动构建 UI**

该用例涉及配置 `VUE_APP_URL_BASE_API` 环境变量，它需要手动构建 `n8n-editor-ui` 包。默认的 n8n Docker 镜像无法使用它——镜像中该变量的默认值为 `/`，即使用根域名。
:::

你可以配置前端连接后端 REST API 所用的 Base URL。当你想把 n8n 的前端和后端分开托管时，这就很重要。

```bash
export VUE_APP_URL_BASE_API=https://n8n.example.com/
```

关于该变量的更多信息，请参阅[环境变量参考](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)。

## 相关资源

* [配置示例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)
