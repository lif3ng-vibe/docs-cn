---
title: "禁用公共 API"
description: "禁用 n8n 公共 REST API，防止他人使用。"
---


禁用 n8n 公共 REST API，防止他人使用。

[n8n 公共 REST API](/connect/n8n-api/) 让你能够以编程方式执行许多与 n8n 图形界面中相同的任务。

如果你不打算使用这个 API，n8n 建议将其禁用，以提升 n8n 安装的安全性。

要禁用[公共 REST API](/connect/n8n-api/)，请把 `N8N_PUBLIC_API_DISABLED` 环境变量设为 `true`，例如：

```bash
export N8N_PUBLIC_API_DISABLED=true
```

## 禁用 API 演练场 <a id="disable-the-api-playground"></a>

要禁用 [API 演练场](/connect/n8n-api/use-an-api-playground/)，请把 `N8N_PUBLIC_API_SWAGGERUI_DISABLED` 环境变量设为 `true`，例如：

```bash
export N8N_PUBLIC_API_SWAGGERUI_DISABLED=true
```

## 相关资源 <a id="related-resources"></a>

* [安全](/deploy/host-n8n/configure-n8n/security/)：对自托管实例进行审计、加固和限制。
* [部署环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)：关于这些环境变量的更多信息。
* [配置](/deploy/host-n8n/configure-n8n/basic-configuration/)：如何设置环境变量。
