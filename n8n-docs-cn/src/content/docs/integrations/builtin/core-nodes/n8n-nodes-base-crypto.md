---
title: "加密（Crypto）"
---


本文介绍 n8n（一个工作流自动化平台）中的 Crypto 节点，包含使用指引和示例链接。

用 Crypto 节点在工作流中执行加密相关的操作。

:::note
**凭据**

此节点的身份验证信息参见 [Crypto 凭据文档](/integrations/builtin/credentials/crypto/)。
:::

## 操作 <a id="actions"></a>

* 用口令（passphrase）或私钥[**Decrypt** 字符串](#decrypt-parameters)
* 用口令或公钥[**Encrypt** 字符串](#encrypt-parameters)
* [**Generate** 随机字符串](#generate-parameters)
* 按指定格式[**Hash** 文本或文件](#hash-parameters)
* 按指定格式[**Hmac** 文本或文件](#hmac-parameters)
* 用私钥[**Sign** 字符串](#sign-parameters)

## 节点参数 <a id="node-parameters"></a>

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

节点参数取决于所选的操作。

**Hmac**、**Sign**、**Encrypt** 和 **Decrypt** 操作需要 [Crypto 凭据](/integrations/builtin/credentials/crypto/)。每种操作使用各自需要的凭据字段：

* **Hmac** 使用 **Hmac Secret**。
* **Sign** 使用 **Private Key**。
* **Encrypt** 和 **Decrypt** 在对称模式下使用 **Encryption Passphrase**，在非对称模式下使用 **Encryption Public Key** 和 **Encryption Private Key**。

### Decrypt 参数 <a id="decrypt-parameters"></a>

* **Mode**：选择要使用的模式，必须与加密该值时用的模式一致。可选：
  * **Symmetric (Passphrase)**：用口令配合认证加密算法（authenticated cipher）解密。
  * **Asymmetric (RSA)**：用 RSA 私钥解密。
* **Cipher**：选择 **Symmetric (Passphrase)** 时，选择要使用的认证加密算法，必须与加密该值时用的算法一致。可选：
  * **AES-256-GCM**
  * **AES-192-GCM**
  * **AES-128-GCM**
  * **ChaCha20-Poly1305**
* **Value**：输入 **Encrypt** 操作生成的 base64 字符串。
* **Property Name**：输入要写入解密结果的属性名。

### Encrypt 参数 <a id="encrypt-parameters"></a>

* **Mode**：选择要使用的模式。可选：
  * **Symmetric (Passphrase)**：用口令配合认证加密算法加密。
  * **Asymmetric (RSA)**：用 RSA 公钥加密。
* **Cipher**：选择 **Symmetric (Passphrase)** 时，选择要使用的认证加密算法，解密该值时必须选择相同的算法。可选：
  * **AES-256-GCM**
  * **AES-192-GCM**
  * **AES-128-GCM**
  * **ChaCha20-Poly1305**
* **Value**：输入要加密的值。
* **Property Name**：输入要写入加密结果的属性名。节点会以 base64 字符串的形式写出结果。

:::note
**RSA 负载大小**

非对称（RSA）模式只能加密较小的负载：使用 2048 位密钥时约为 190 字节。更大的数据请使用对称模式。
:::

### Generate 参数 <a id="generate-parameters"></a>

* **Property Name**：输入要写入随机字符串的属性名。
* **Type**：选择生成字符串所用的编码类型。可选：
  * **ASCII**
  * **BASE64**
  * **HEX**
  * **UUID**
* **Length**：选择 **ASCII**、**BASE64** 或 **HEX** 时，输入生成字符串的长度，默认为 `32`。

### Hash 参数 <a id="hash-parameters"></a>

* **Type**：选择要使用的哈希类型。可选：
  * **MD5**
  * **SHA256**
  * **SHA3-256**
  * **SHA3-384**
  * **SHA3-512**
  * **SHA384**
  * **SHA512**
* **Binary File**：如果要哈希的数据来自二进制文件，打开此参数。
  * **Value**：关闭 **Binary File** 时，输入要哈希的值。
  * **Binary Property Name**：打开 **Binary File** 时，输入包含待哈希数据的二进制属性名。
* **Property Name**：输入要写入哈希值的属性名。
* **Encoding**：选择要使用的编码类型。可选：
  * **BASE64**
  * **HEX**

### Hmac 参数 <a id="hmac-parameters"></a>

* **Binary File**：如果要计算 Hmac 的数据来自二进制文件，打开此参数。
  * **Value**：关闭 **Binary File** 时，输入要计算 Hmac 的值。
  * **Binary Property Name**：打开 **Binary File** 时，输入包含待计算 Hmac 数据的二进制属性名。
* **Type**：选择要使用的哈希类型。可选：
  * **MD5**
  * **SHA256**
  * **SHA3-256**
  * **SHA3-384**
  * **SHA3-512**
  * **SHA384**
  * **SHA512**
* **Property Name**：输入要写入 Hmac 的属性名。
* **Encoding**：选择要使用的编码类型。可选：
  * **BASE64**
  * **HEX**

此操作使用 [Crypto 凭据](/integrations/builtin/credentials/crypto/)中的 **Hmac Secret**。

### Sign 参数 <a id="sign-parameters"></a>

* **Value**：输入要签名的值。
* **Property Name**：输入要写入签名结果的属性名。
* **Algorithm Name or ID**：从列表中选择算法名，或用[表达式](/build/work-with-data/expressions-versus-data-nodes/)指定 ID。
* **Encoding**：选择要使用的编码类型。可选：
  * **BASE64**
  * **HEX**

此操作使用 [Crypto 凭据](/integrations/builtin/credentials/crypto/)中的 **Private Key**。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Crypto 节点的集成模板](https://n8n.io/integrations/crypto)或[搜索全部模板](https://n8n.io/workflows/)
