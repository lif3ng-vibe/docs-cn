---
title: "Jotform 凭据"
---


Jotform 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Jotform 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Jotform Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-jotformtrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Jotform 的 API 文档](https://api.jotform.com/docs/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要一个 [Jotform](https://www.jotform.com/) 账户，以及：

* 一个 **API Key**
* **API Domain**

设置步骤：

1. 进入 **Settings >** [**API**](https://www.jotform.com/myaccount/api)。
2. 选择 **Create New Key**。
3. 在 Jotform 中选择 **Name**，把 API key 名称改成有辨识度的名字，例如 `n8n integration`。
4. 复制 **API Key** 并填入你的 n8n 凭据。
5. 在 n8n 中，根据你使用的表单选择适用的 **API Domain**：
   * **api.jotform.com**：除非你属于下面其他表单类型，否则用这个。
   * **eu-api.jotform.com**：如果你使用 Jotform [EU Safe Forms](https://www.jotform.com/eu-safe-forms/)，选这个。
   * **hipaa-api.jotform.com**：如果你使用 Jotform [HIPAA 表单](https://www.jotform.com/hipaa/)，选这个。

创建 key 和 API domain 的更多信息参见 [Jotform API 文档](https://api.jotform.com/docs/)。
