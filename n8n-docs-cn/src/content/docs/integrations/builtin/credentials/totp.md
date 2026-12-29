---
title: "TOTP 凭据"
---


TOTP 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 TOTP 的身份验证。

这些凭据可用于以下节点的身份验证：

* [TOTP](/integrations/builtin/core-nodes/n8n-nodes-base-totp/)

## 前置条件 <a id="prerequisites"></a>

生成一个 TOTP **Secret** 和 **Label**。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Secret 与 label

## 相关资源 <a id="related-resources"></a>

基于时间的一次性密码（Time-based One-time Password，TOTP）是一种利用当前时间生成一次性密码（OTP）的算法。更多信息参见 [Google Authenticator | Key URI format](https://github.com/google/google-authenticator/wiki/Key-Uri-Format)。

## 使用 secret 与 label <a id="using-secret-and-label"></a>

配置此凭据需要：

* **Secret**：设置身份验证器应用时编码在二维码中的密钥。它是用 Base32 编码的任意密钥值，例如：`BVDRSBXQB2ZEL5HE`。更多信息参见 [Google Authenticator Secret](https://github.com/google/google-authenticator/wiki/Key-Uri-Format#secret)。
* **Label**：账户的标识符。它包含一个 URI 编码的账户名称。你可以加上前缀来标明管理该账户的提供商或服务。如果使用前缀，请用字面冒号或 URL 编码的冒号分隔发行方前缀与账户名称，例如：`GitHub:john-doe`。更多信息参见 [Google Authenticator Label](https://github.com/google/google-authenticator/wiki/Key-Uri-Format#label)。
