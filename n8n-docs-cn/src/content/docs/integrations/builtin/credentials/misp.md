---
title: "MISP 凭据"
---


MISP 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 MISP 的身份验证。

这些凭据可用于以下节点的身份验证：

* [MISP](/integrations/builtin/app-nodes/n8n-nodes-base-misp/)

## 前置条件 <a id="prerequisites"></a>

安装并运行一个 [MISP](https://misp.github.io/MISP/) 实例。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [MISP 的 Automation API 文档](https://www.circl.lu/doc/misp/automation)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**：在 MISP 中称为 Automation key。从 **Event Actions > Automation** 获取 automation key。生成更多 key 的操作说明参见 [MISP 的 automation keys 文档](https://www.circl.lu/doc/misp/automation/#automation-key)。
* 一个 **Base URL**：你的 MISP URL。
* 选择是否启用 **Allow Unauthorized Certificates**：启用后，即使 SSL 证书验证失败，凭据也会继续连接。
