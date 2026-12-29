---
title: "Form.io Trigger 凭据"
---


Form.io Trigger 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Form.io Trigger 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Form.io Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-formiotrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Form.io 的 API 文档](https://apidocs.form.io/)。

## 使用 basic auth <a id="using-basic-auth"></a>

要配置此凭据，你需要一个 [Form.io](https://www.form.io/) 账户，以及：

* 你的 **Environment**
* 你登录用的 **Email address**
* 你的 **Password**

设置该凭据的步骤：

1. 选择你的 **Environment**：
   * 如果不是自己托管 Form.io，选择 **Cloud hosted**。
   * 如果是自己托管 Form.io，选择 **Self-hosted**。然后添加：
     * 你的 **Self-Hosted Domain**。只填写域名本身。例如，如果你通过 `https://yourserver.com/yourproject/manage/view` 查看某个表单，那么 Self-Hosted Domain 就是 `https://yourserver.com`。
2. 输入你登录 Form.io 用的 **Email address**。
3. 输入你登录 Form.io 用的 **Password**。

