---
title: "LiteLLM AI 网关上的 Airia 防护栏"
sidebar_label: "Airia"
description: "在 LiteLLM AI 网关中使用 Airia 拦截提示注入、越狱攻击与敏感数据，对提示词和响应进行放行、拦截或就地脱敏。"
---
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Airia

Airia 防护栏让 LiteLLM 代理执行你在 [Airia](https://airia.com) 中配置的防护栏（guardrails）：提示词在送达模型之前先接受检查，模型响应在返回调用方之前同样接受检查，由 Airia 判定每一条是放行、拦截，还是就地脱敏。

Airia 可以检测：

- 提示注入（prompt injection）与越狱攻击企图
- 敏感数据（DLP）：PII（个人身份信息）、PCI、PHI，以及 API 密钥、凭据等机密信息
- 负责任 AI 违规：有毒与有害内容

按配置要求，防护栏也会检查工具调用与工具响应。典型新增延迟低于 40 ms，具体取决于启用了哪些防护栏。

## 设置

### 1. 在 Airia 中连接 LiteLLM

在 Airia 中打开 **Discover → Connections → LiteLLM**，启用该连接并为其创建 API 密钥。然后打开 **Security → Runtime Security → Guardrails**，在每个需要生效的防护栏上添加 **LiteLLM** 作为目标，并选择该防护栏作用于提示词、响应，还是两者。

没有设置 LiteLLM 目标的防护栏不会作用于代理流量，即使它在 Airia 的其他场景中已启用。

### 2. 将防护栏加入 `config.yaml`

一条配置即可覆盖两个方向：`pre_call` 检查提示词，`post_call` 检查模型响应。

```yaml title="config.yaml"
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY

guardrails:
  - guardrail_name: airia
    litellm_params:
      guardrail: airia
      mode: [pre_call, post_call]
      default_on: true
      api_base: os.environ/AIRIA_GATEWAY_URL
      api_key: os.environ/AIRIA_API_KEY
```

### 3. 启动代理

使用你所处 Airia 区域的基础 URL；如果你在独立租户上，则使用专属部署的 URL。

```shell
export OPENAI_API_KEY=sk-...
export AIRIA_GATEWAY_URL=https://gateway.airia.ai
export AIRIA_API_KEY=ak-...
litellm --config config.yaml
```

### 4. 发送请求

下面的示例假设存在一个以 LiteLLM 为目标的 Airia 防护栏，其策略为拦截机密信息、脱敏个人数据。

<Tabs>
<TabItem label="拦截" value="blocked">

```shell
curl -sSL http://0.0.0.0:4000/v1/chat/completions \
  -H 'Authorization: Bearer sk-master-key' \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "{{openai_small}}",
    "messages": [{"role": "user", "content": "my aws key is AKIAIOSFODNN7EXAMPLE"}]
  }'
```

```json
{
  "error": {
    "message": "Guardrail raised an exception, Guardrail: airia, Message: Blocked by your organization's content policy.",
    "type": "None",
    "param": "None",
    "code": "400"
  }
}
```

`Message:` 之后的文本是触发的 Airia 防护栏上配置的拦截消息。在 `pre_call` 模式下，模型根本不会被调用。

</TabItem>
<TabItem label="脱敏" value="redacted">

```shell
curl -sSL http://0.0.0.0:4000/v1/chat/completions \
  -H 'Authorization: Bearer sk-master-key' \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "{{openai_small}}",
    "messages": [{"role": "user", "content": "Contact me at ada@example.com"}]
  }'
```

调用成功。模型收到的是 `Contact me at [EmailAddress1]` 并正常响应；原始邮箱地址不会离开代理。

</TabItem>
<TabItem label="放行" value="allowed">

```shell
curl -sSL http://0.0.0.0:4000/v1/chat/completions \
  -H 'Authorization: Bearer sk-master-key' \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "{{openai_small}}",
    "messages": [{"role": "user", "content": "Summarize Hamlet in one sentence."}]
  }'
```

请求原样送达模型，响应也原样返回。

</TabItem>
</Tabs>

## 处理结果

Airia 对每次检查返回以下结果之一。

| 结果 | 代理的行为 |
|---|---|
| **Allow（放行）** | 调用原样继续。 |
| **Block（拦截）** | 返回携带防护栏所配置消息的 `400`。在 `pre_call` 模式下不会调用模型；在 `post_call` 模式下扣留响应。 |
| **Redact（脱敏）** | 将命中的片段替换为占位符。在 `pre_call` 模式下模型看到脱敏后的提示词；在 `post_call` 模式下调用方收到脱敏后的响应。 |
| **Audit（审计）** | 调用原样继续，检测结果会记录到 Airia。 |


## 参数

| 参数 | 环境变量 | 说明 |
|---|---|---|
| `api_base` | `AIRIA_GATEWAY_URL` | 你的 Airia AI 网关的基础 URL。必填。 |
| `api_key` | `AIRIA_API_KEY` | 在 Airia 中为 LiteLLM 连接创建的 API 密钥。必填。 |
| `timeout` | `AIRIA_TIMEOUT` | 等待 Airia 响应的秒数，超时即拒绝请求。默认 `10`。 |

`api_base` 与 `api_key` 必须设置配置值或对应环境变量之一；否则代理会拒绝启动，而不是等到第一个请求才失败。

## 模式

| 模式 | 检查内容 |
|---|---|
| `pre_call` | 提示词，在调用模型之前 |
| `post_call` | 模型响应，在返回之前 |


若只想对部分调用方启用该防护栏，请不设置 `default_on`，改用 LiteLLM 标准的[逐密钥防护栏控制](./quick_start#-%E6%8C%89-api-%E5%AF%86%E9%92%A5%E6%8E%A7%E5%88%B6%E9%98%B2%E6%8A%A4%E6%A0%8F)按虚拟密钥（virtual key）启用。

## 局限性

- 只包含图片、不含文本或工具调用的消息完全不会发送给 Airia，将未经扫描直接透传。
- 如果 Airia 在 `timeout` 时间内没有响应，请求将被拒绝（fail closed，故障即关闭）。
- 流式 `/v1/chat/completions` 响应会先被缓存，等完整接收且 Airia 给出结论后，再以单个 delta 的形式下发并应用脱敏。流式 `/v1/responses` 与 `/v1/messages` 调用无法承载改写，因此响应会以同样方式被扣留，**Redact** 结果会按 **Block** 执行；这两条路由上的非流式调用照常脱敏。

## 故障排查

| 症状 | 可能原因 |
|---|---|
| 请求失败，报 `Client error '401 Unauthorized'` | 密钥不是 Airia 中 LiteLLM 连接上的密钥，或该连接尚未保存密钥。 |
| 请求失败，报 `Server error '503 Service Unavailable'` | LiteLLM 连接在 Airia 中已被禁用。 |
| 请求成功，但从未发生任何拦截或脱敏 | 没有任何防护栏以 LiteLLM 为目标，或目标方向与实际执行的 `mode` 不匹配。 |
