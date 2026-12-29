---
title: "Wolfram|Alpha 凭据"
---


Wolfram|Alpha 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Wolfram|Alpha 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Wolfram|Alpha](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolwolframalpha/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Wolfram|Alpha 的 Simple API 文档](https://products.wolframalpha.com/simple-api/documentation)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要一个已注册的 [Wolfram ID](https://account.wolfram.com)，以及：

* 一个 **App ID**

获取 App ID 的步骤：

1. 打开 Wolfram|Alpha Developer Portal，前往 [**API Access**](https://developer.wolframalpha.com/access)。
2. 选择 **Get an App ID**。
3. 为你的应用输入 **Name**，例如 `n8n integration`。
4. 为你的应用输入 **Description**。
5. **API** 选择 **Simple API**。
6. 选择 **Submit**。
7. 复制生成的 **App ID**，填入你的 n8n 凭据。

更多信息参见 [Wolfram|Alpha Simple API 文档](https://products.wolframalpha.com/simple-api/documentation)中的 **Getting Started**。

## 解决 Forbidden 连接错误 <a id="resolve-forbidden-connection-error"></a>

如果你填入 App ID 后遇到凭据 **Forbidden** 错误，请确认你已完成 Wolfram ID 邮箱地址的验证：

1. 前往你的 [Wolfram ID Details](https://account.wolfram.com/wolframid)。
2. 如果你的 **Email address** 下方没有显示 **Verified** 标签，请选择 **Send a verification email** 链接。
3. 你必须打开该邮件中的链接来验证邮箱地址。

验证信息同步到 API 可能需要几分钟，完成后重试 n8n 凭据即可成功。
