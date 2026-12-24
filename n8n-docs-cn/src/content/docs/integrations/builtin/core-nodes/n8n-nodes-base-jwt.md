---
title: "JWT"
---


本文档介绍 n8n（一个工作流自动化平台）中的 JWT 节点，包含使用指引与示例链接。

在 n8n 工作流中处理 JSON Web 令牌（JWT）。

:::note
**凭据**

此节点的身份验证信息参见 [JWT 凭据文档](/integrations/builtin/credentials/jwt/)。
:::

## 操作 <a id="operations"></a>

* Decode
* Sign
* Verify

## 节点参数 <a id="node-parameters"></a>

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

* **Credential to connect with**：选择或创建一个用于连接的 [JWT 凭据](/integrations/builtin/credentials/jwt/)。
* **Token**：输入要 **Verify** 或 **Decode** 的令牌。
* 如果选择 **Sign** 操作，还会有这个参数：
  * **Use JSON to Build Payload**：开启后，节点会用 JSON 构建 claims（声明）。此处的选择会影响 Payload Claims 区段中显示的内容。

## Payload Claims <a id="payload-claims"></a>

只有在选择 **Sign** 操作时，节点才会显示 payload claims。显示的内容取决于 **Use JSON to Build Payload** 的选择：

* 如果选择 **Use JSON to Build Payload**，此区段会显示一个 JSON 编辑器，你可以在其中构建 claims。
* 如果没有选择 **Use JSON to Build Payload**，此区段会提示你 **Add Claim**。

你可以添加以下 claims。

### Audience <a id="audience"></a>

**Audience**（即 `aud`）声明标识 JWT 的预期接收方。

更多信息参见 ["aud" (Audience) Claim](https://datatracker.ietf.org/doc/html/rfc7519#section-4.1.3)。

### Expires In <a id="expires-in"></a>

**Expires In**（即 `exp`）声明标识 JWT 过期、此后不再接受处理的时间。

更多信息参见 ["exp" (Expiration Time) Claim](https://datatracker.ietf.org/doc/html/rfc7519#section-4.1.4)。

### Issuer <a id="issuer"></a>

**Issuer**（即 `iss`）声明标识签发 JWT 的主体。

更多信息参见 ["iss" (Issuer) Claim](https://datatracker.ietf.org/doc/html/rfc7519#section-4.1.1)。

### JWT ID <a id="jwt-id"></a>

**JWT ID**（即 `jti`）声明为 JWT 提供一个唯一标识符。

更多信息参见 ["jti" (JWT ID) Claim](https://datatracker.ietf.org/doc/html/rfc7519#section-4.1.7)。

### Not Before <a id="not-before"></a>

**Not Before**（即 `nbf`）声明标识在此时间之前不得接受 JWT 处理。

更多信息参见 ["nbf" (Not Before) Claim](https://datatracker.ietf.org/doc/html/rfc7519#section-4.1.5)。

### Subject <a id="subject"></a>

**Subject**（即 `sub`）声明标识 JWT 所描述的主体。

更多信息参见 ["sub" (Subject) Claim](https://datatracker.ietf.org/doc/html/rfc7519#section-4.1.2)。

## 节点选项 <a id="node-options"></a>

### Decode 节点选项 <a id="decode-node-options"></a>

**Return Additional Info** 开关控制节点返回多少信息。

开启后，节点返回完整解码的令牌，其中包含 header 和签名的信息；关闭后，节点只返回 payload。

### Sign 节点选项 <a id="sign-node-options"></a>

用 **Override Algorithm** 控件选择用于验证令牌的算法。该算法会覆盖凭据中选择的算法。

### Verify 节点选项 <a id="verify-node-options"></a>

此操作包含以下节点选项：

* **Return Additional Info**：此开关控制节点返回多少信息。开启后，节点返回完整解码的令牌，其中包含 header 和签名的信息；关闭后，节点只返回 payload。
* **Ignore Expiration**：此开关控制节点是否忽略令牌的过期时间声明（`exp`）。更多信息参见 ["exp" (Expiration Time) Claim](https://datatracker.ietf.org/doc/html/rfc7519#section-4.1.4)。
* **Ignore Not Before Claim**：此开关控制是否忽略令牌的 not before 声明（`nbf`）。更多信息参见 ["nbf" (Not Before) Claim](https://datatracker.ietf.org/doc/html/rfc7519#section-4.1.5)。
* **Clock Tolerance**：输入检查 `nbf` 和 `exp` 声明时可容忍的秒数。这能帮你应对不同服务器之间的小时钟差。更多信息参见 ["exp" (Expiration Time) Claim](https://datatracker.ietf.org/doc/html/rfc7519#section-4.1.4)。
* **Override Algorithm**：用于验证令牌的算法。该算法会覆盖凭据中选择的算法。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 JWT 集成模板](https://n8n.io/integrations/jwt)或[搜索全部模板](https://n8n.io/workflows/)
