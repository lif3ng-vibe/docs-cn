# 使用虚拟密钥

{/* keep-version-note */}

调用网关时，请将 LiteLLM 虚拟密钥（virtual key）作为 Bearer 令牌发送。

## 工作原理

LiteLLM 会从每个请求的 `Authorization` 请求头中查找虚拟密钥，以识别调用方。请使用为本网关签发的密钥；模型提供商的凭证由网关另行配置。

## 前提条件

向管理员获取虚拟密钥、网关 URL 以及一个可用的模型名称。管理员可以[创建和管理虚拟密钥](./virtual_keys.md)，并在[访问管理](./access_management/inheritance.md)中配置密钥权限。

## 配置

在客户端环境中设置网关 URL 和你的虚拟密钥：

```bash
export LITELLM_PROXY_URL="https://litellm.example.com"
export LITELLM_API_KEY="<your-virtual-key>"
```

## 测试身份验证 {#send-the-virtual-key-in-a-request}

调用该密钥有权限访问的模型。将 `my-model` 替换为实际配置的模型名称：

```bash
curl "$LITELLM_PROXY_URL/v1/chat/completions" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "my-model",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

请求应返回模型响应。如果身份验证失败，请确认密钥和网关 URL 来自同一管理员。

## 故障排查

检查密钥是否处于激活状态、是否已过期，以及是否以 `Authorization: Bearer <key>` 的形式发送。如果遇到模型访问被拒，请让管理员检查该密钥的[模型权限](./access_management/llm.md)。

## 相关指南

<a id="use-the-openai-sdk"></a>

使用 [OpenAI SDK 示例](./user_keys.md#chatcompletions)或[客户端配置](./client_setup/overview.md)来配置你的应用。若要直接发送身份提供商的令牌，请参见[身份提供商配置](./token_auth.md)或 [OAuth 2.0 提供商配置](./oauth2.md)。
