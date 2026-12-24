---
title: "SeaTable 凭据"
---


SeaTable 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 SeaTable 的身份验证。

这些凭据可用于以下节点的身份验证：

* [SeaTable](/integrations/builtin/app-nodes/n8n-nodes-base-seatable/)
* [SeaTable Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-seatabletrigger/)

## 前置条件 <a id="prerequisites"></a>

在云端或自托管的 SeaTable 服务器上创建一个 [SeaTable](https://seatable.io/en/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [SeaTable 的 API 文档](https://api.seatable.io)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **Environment**：选择与你的 SeaTable 实例匹配的环境：
  * **Cloud-Hosted**
  * **Self-Hosted**
* 一个 **API Token (of a Base)**：在 SeaTable 中通过 base 选项 > **Advanced > API Token** 生成 **Base-Token**。
  * 为令牌使用 **Read-Write** 权限。
  * 更多信息参见 [Creating an API token](https://seatable.io/en/docs/seatable-api/erzeugen-eines-api-tokens/)。
* 一个 **Timezone**：选择你的 SeaTable 服务器所在的时区。
