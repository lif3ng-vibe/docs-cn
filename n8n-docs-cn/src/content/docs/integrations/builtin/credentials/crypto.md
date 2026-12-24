---
title: "Crypto 凭据"
---


Crypto 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Crypto 节点的身份验证。

这些凭据可用于以下节点的身份验证：

* [Crypto](/integrations/builtin/core-nodes/n8n-nodes-base-crypto/)

## 凭据字段

只需配置你所用操作需要的字段。所有字段都是可选的。

* **Hmac Secret**：**Hmac** 操作所用的密钥。
* **Private Key**：**Sign** 操作所用的私钥。
* **Encryption Passphrase**：**Encrypt** 和 **Decrypt** 操作在对称模式下所用的口令。请使用 16 个及以上随机字符，或由密码管理器生成的强口令。
* **Encryption Public Key**：**Encrypt** 操作在非对称模式下所用的 RSA 公钥（PEM，SPKI 格式）。
* **Encryption Private Key**：**Decrypt** 操作在非对称模式下所用的 RSA 私钥（PEM，PKCS#8 格式）。

## 相关资源

每个操作的详情参见 [Crypto 节点文档](/integrations/builtin/core-nodes/n8n-nodes-base-crypto/)。

