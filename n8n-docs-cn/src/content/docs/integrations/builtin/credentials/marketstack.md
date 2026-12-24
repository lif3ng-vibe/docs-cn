---
title: "Marketstack 凭据"
---


Marketstack 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Marketstack 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Marketstack](/integrations/builtin/app-nodes/n8n-nodes-base-marketstack/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Marketstack](https://marketstack.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Marketstack 的 API 文档](https://marketstack.com/documentation)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **API Key**：在 Marketstack 的[账户仪表盘](https://marketstack.com/dashboard)中查看和生成 API key。
* 选择是否 **Use HTTPS**：根据你的 Marketstack 账户套餐级别决定：
  * Free 套餐：关闭 **Use HTTPS**
  * 其他所有套餐：打开 **Use HTTPS**
