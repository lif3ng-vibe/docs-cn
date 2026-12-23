---
title: 花费日志中的 Token 脱敏
description: 在已存储的花费日志内容中掩蔽已知 Token 形态的密钥，不改变发送给提供商的请求或返回给客户端的响应。
---

# 花费日志中的 Token 脱敏

<SinceVersion v="1.110.0" />

LiteLLM 会把已存储花费日志内容中已知 Token 形态的密钥替换为 `REDACTED_BY_LITELM`。`general_settings.redact_tokens_in_spend_logs` 开关**默认开启**。不设置该开关或将其设为 `true` 都会启用脱敏；如需退出，请显式设为 `false`。

该设置只作用于通过 `store_prompts_in_spend_logs: true` 保留的内容，本身并不会启用提示词存储。已[选择关闭提示词存储](./ui_logs.md#%E4%B8%BA%E5%8D%95%E4%B8%AA%E5%AF%86%E9%92%A5%E6%88%96%E5%9B%A2%E9%98%9F%E5%85%B3%E9%97%AD%E6%8F%90%E7%A4%BA%E8%AF%8D%E5%AD%98%E5%82%A8)的密钥或团队仍不会存储任何请求或响应内容。

## 配置

在 `config.yaml` 中启用提示词存储并重启代理（proxy）。Token 脱敏默认生效，因此无需额外的开关。

```yaml
general_settings:
  store_prompts_in_spend_logs: true
```

若要退出脱敏、在存储内容中保留 Token 形态的字符串，请将该开关设为 `false`。

```yaml
general_settings:
  store_prompts_in_spend_logs: true
  redact_tokens_in_spend_logs: false
```

保留你现有的模型与数据库配置。如何启用花费日志内容，参见[请求与响应存储](./ui_logs.md#%E5%9C%A8%E6%97%A5%E5%BF%97%E9%A1%B5%E9%9D%A2%E8%BF%BD%E8%B8%AA%E8%AF%B7%E6%B1%82%E4%B8%8E%E5%93%8D%E5%BA%94%E5%86%85%E5%AE%B9)。

## 涵盖的存储内容

脱敏覆盖 `proxy_server_request` 中已存储请求体里的字符串值，以及已存储 `response` 中的字符串值，包括嵌套的 messages、工具结果、工具调用参数和 logprobs。它还覆盖存储负载（payload）中保留的压缩摘要文本。对于实时（realtime）调用，则覆盖存储在独立 `messages` 列中的序列化消息。

该设置过滤的是存储副本，而不是实际负载。发送给提供商的请求与返回给客户端的响应均保持不变。它也不会改写数据库中已存在的行。

使用 `previous_response_id` 的 `/v1/responses` 后续调用会从花费日志重建历史，因此重放的轮次中包含的是掩蔽后的值；而 `redact_tokens_in_spend_logs: false` 则会在新的花费日志中保留原始值。

## Token 形态

下表列出了 [PR #48968 实现](https://github.com/BerriAI/litellm/pull/48968)中 `_TOKEN_SHAPES` 的全部模式，外加 PEM 私钥块模式。匹配区分大小写。除非该行另有说明，长度均指声明前缀之后的字符数。

| 提供商或格式 | 匹配的形态 |
| --- | --- |
| Google OAuth | `ya29.` 后跟至少 20 个字母、数字或 `_.~+/-` 中的字符。 |
| AWS 访问密钥 ID | `AKIA` 或 `ASIA` 后跟恰好 16 个大写字母或数字，然后是单词边界。它匹配的是 ID，而不是不带前缀的 AWS secret access key。 |
| OpenAI 风格、Anthropic 与 LiteLLM 密钥 | `sk-` 后跟字母、数字、连字符或下划线。后缀最小长度为 `MINIMUM_CUSTOM_KEY_LENGTH - 3`（默认 13），总长最小 16。环境变量 `MINIMUM_CUSTOM_KEY_LENGTH` 可改变此阈值。 |
| Stripe | `sk_live_`、`sk_test_`、`rk_live_` 或 `rk_test_` 后跟至少 24 个字母或数字。 |
| Google API 密钥 | `AIza` 后跟恰好 35 个字母、数字、连字符或下划线。 |
| Databricks | `dapi` 后跟恰好 32 个小写十六进制字符，然后是单词边界。 |
| GitHub 经典版与 OAuth 令牌 | `ghp_`、`gho_`、`ghu_`、`ghs_` 或 `ghr_` 后跟至少 36 个字母或数字。 |
| GitHub 细粒度个人访问令牌 | `github_pat_` 后跟恰好 82 个字母、数字或下划线。 |
| GitLab 个人访问令牌 | `glpat-` 后跟至少 20 个字母、数字、连字符或下划线。 |
| Linear | `lin_api_` 后跟恰好 40 个字母或数字，然后是单词边界。 |
| Slack | `xoxa-`、`xoxb-`、`xoxp-`、`xoxo-`、`xoxs-` 或 `xoxr-` 后跟至少 10 个字母、数字或连字符。 |
| Hugging Face | `hf_` 后跟至少 34 个字母或数字。 |
| npm | `npm_` 后跟恰好 36 个字母或数字，然后是单词边界。 |
| PyPI | `pypi-AgEIcHlwaS5vcmc` 后跟至少 50 个字母、数字、连字符或下划线。 |
| SendGrid | `SG.` 后跟 22 个字母、数字、连字符或下划线，一个点号，再跟同一字符集合中的 43 个字符。最后一段可以以 `-` 结尾，其后必须是字符串结尾或 `[A-Za-z0-9_-]` 之外的字符，使用 `(?![A-Za-z0-9_-])` 而非单词边界。 |
| JWT | 三个以点号分隔的分段。头部以 `eyJ` 开头，后跟至少 10 个字母、数字、连字符或下划线；负载与签名各自至少包含该集合中的一个字符。负载不需要 `eyJ` 前缀，因此 `e30`（即 `{}`）这样的短负载也能匹配。 |
| PEM 私钥 | 从 `-----BEGIN…PRIVATE KEY-----` 到 `-----END…PRIVATE KEY-----` 的完整块，包括多行内容。`BEGIN` 或 `END` 与 `PRIVATE KEY` 之间的文本可以包含大写字母、空格和连字符，例如 RSA 或 EC 密钥头部。该模式不要求头尾标签互相匹配，也不要求块长度固定。 |

具有精确后缀长度但没有尾部单词边界的模式，可能匹配更长字符串中对应的前缀。这些只是形态检查，并非凭证校验。

## 工作原理

在响应发出后的异步花费日志处理过程中，LiteLLM 会对花费日志内容净化器保留的每个字符串执行一遍正则匹配。在长字符串因写入数据库而被截断之前，匹配到的子串会先被替换为 `REDACTED_BY_LITELM`。实时消息在 JSON 序列化之后经过同一个脱敏器。保留的压缩摘要在应用其独立长度上限之前先完成脱敏。

Token 模式从前一个字符不是单词字符的位置开始，或紧跟在 JSON 转义 `\n`、`\r`、`\t` 之后开始。单词字符包括字母、数字和下划线。这条起始规则可以捕获位于文本开头，以及标点、空白或序列化换行之后的 Token，同时不会匹配嵌入在另一个单词内部的 Token 前缀。PEM 块模式不需要这条起始规则。

这一步不会匹配 `password`、`Basic`、`Bearer` 之类的关键字。不具有已知 Token 形态的普通文本不会被这一步改动。既有的花费日志凭证字段掩蔽与负载截断逻辑仍然独立生效。

## 存储的工具结果示例

在 `redact_tokens_in_spend_logs: false` 时，工具结果的存储内容中可以保留一个合成的 GitHub Token。

```json
{
  "type": "tool_result",
  "tool_use_id": "toolu_1",
  "content": "GITHUB_TOKEN=ghp_<example-github-pat>\ndone"
}
```

在默认行为下，或将该开关显式设为 `true` 时，存储副本中包含替换值，并保留周围的文本。

```json
{
  "type": "tool_result",
  "tool_use_id": "toolu_1",
  "content": "GITHUB_TOKEN=REDACTED_BY_LITELM\ndone"
}
```

## 局限性

该开关只作用于花费日志。它不会对 OpenTelemetry、Langfuse 或其他日志回调进行脱敏。这些集成需要单独配置。

只会检测上文列出的已知形态。这不是 PII（个人身份信息）检测，无法发现任意密码、不带前缀的密钥或所有可能的提供商凭证。恰好符合某种 Token 形态的普通文本也可能被掩蔽。请将该设置视为一道额外的保障，而不是"存储内容不含密钥"的保证。

实际的提供商请求与客户端响应保持不变。若要在内容到达提供商之前进行掩蔽，请使用单独的请求防护栏（guardrail），而不是这个花费日志设置。
