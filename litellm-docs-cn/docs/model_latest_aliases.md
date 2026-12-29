---
sidebar_label: "最新模型别名"
description: "在有更新版本到来时保持同一个模型名。在 LiteLLM SDK 和 AI 网关中使用 -latest 别名。"
---

# 最新模型别名

<SinceVersion v="1.109.0" />

形如 `openai/gpt-luna-latest` 的别名指向该家族中的某个模型，目标由 LiteLLM 维护。当 LiteLLM 把别名切换到更新的模型时，你的应用仍然使用同一个模型字符串。

请使用下表中的完整 `provider/model-latest` 名称，无需自己创建别名映射。每个提供商的页面也列出了该提供商对应的别名。

如果你想直接使用提供商的新模型 ID 而不是别名，参见 [fallback generalizations](https://docs.litellm.ai/docs/fallback_generalizations)。这类 ID 可以在成本表中尚无精确条目时就完成解析，且不会使用猜测出来的价格。

## Python SDK

用 `pip install litellm` 安装 `litellm`，并把 `OPENAI_API_KEY` 设为你的 [OpenAI API 密钥](./providers/openai.md#required-api-keys)。

```python
from litellm import completion

response = completion(
    model="openai/gpt-luna-latest",
    messages=[{"role": "user", "content": "Say hello."}],
)
print(response.choices[0].message.content)
```

调用成功时会打印别名背后模型的问候语。

## AI 网关

对于[已有的网关](./proxy/docker_quick_start.md)，在网关环境中设置 `OPENAI_API_KEY`，把下面这段配置加进 `config.yaml` 的 `model_list` 下，然后用该配置重启网关。

```yaml
model_list:
  - model_name: openai/gpt-luna-latest
    litellm_params:
      model: openai/gpt-luna-latest
      api_key: os.environ/OPENAI_API_KEY
```

如果你的网关已经通过[通配路由（wildcard routing）](./wildcard_routing.md)承载了 `openai/*`，那么不加模型条目也能使用这个别名。

把 `LITELLM_PROXY_API_BASE` 设为网关的基地址（例如 `http://localhost:4000`），把 `LITELLM_PROXY_API_KEY` 设为有权访问该模型的 LiteLLM 密钥，然后在客户端机器上发送请求。

```bash
curl "$LITELLM_PROXY_API_BASE/chat/completions" \
  -H "Authorization: Bearer $LITELLM_PROXY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"openai/gpt-luna-latest","messages":[{"role":"user","content":"Say hello."}]}'
```

成功的响应会在 `choices[0].message.content` 中包含问候语。网关响应里的 `model` 字段可能显示别名，LiteLLM 会按实际服务该请求的模型计算成本。

## 支持的别名

这些别名调用各提供商自己的 API。

| 提供商 | 模型名 |
| --- | --- |
| OpenAI | `openai/gpt-luna-latest`、`openai/gpt-sol-latest`、`openai/gpt-terra-latest`、`openai/gpt-astra-latest`、`openai/gpt-mini-latest` |
| Anthropic | `anthropic/claude-opus-latest`、`anthropic/claude-sonnet-latest`、`anthropic/claude-haiku-latest`、`anthropic/claude-fable-latest` |
| xAI | `xai/grok-latest` |
| Moonshot | `moonshot/kimi-latest` |
| Z.AI | `zai/glm-latest`、`zai/glm-flash-latest` |
| DeepSeek | `deepseek/deepseek-pro-latest`、`deepseek/deepseek-flash-latest` |
| DashScope | `dashscope/qwen-max-latest`、`dashscope/qwen-flash-latest` |
| MiniMax | `minimax/minimax-latest` |

Gemini、Mistral 以及 DashScope 的 `qwen-plus-latest` 本身就有提供商管理的 latest 名称，LiteLLM 对它们原样透传。

### 托管别名

同样的模型家族也可以通过下列托管提供商使用。别名带主机的品牌前缀，LiteLLM 发送的是主机自己的模型 ID。例如 `bedrock/claude-haiku-latest` 发送给 Bedrock 时是 `global.anthropic.claude-haiku-5-5`，`vertex_ai/claude-haiku-latest` 发送给 Vertex AI 时是 `claude-haiku-5-5`。Bedrock 别名指向 `global.` 跨区域推理配置（inference profile）。Azure OpenAI 别名会把目标模型名作为部署名发送。

| 提供商 | 模型名 |
| --- | --- |
| Azure OpenAI | `azure/gpt-luna-latest`、`azure/gpt-sol-latest`、`azure/gpt-terra-latest`、`azure/gpt-astra-latest`、`azure/gpt-mini-latest` |
| Azure AI Foundry | `azure_ai/gpt-luna-latest`、`azure_ai/gpt-sol-latest`、`azure_ai/gpt-terra-latest`、`azure_ai/gpt-astra-latest`、`azure_ai/gpt-mini-latest`、`azure_ai/claude-opus-latest`、`azure_ai/claude-sonnet-latest`、`azure_ai/claude-haiku-latest`、`azure_ai/claude-fable-latest`、`azure_ai/grok-latest`、`azure_ai/kimi-latest`、`azure_ai/glm-latest`、`azure_ai/glm-flash-latest`、`azure_ai/deepseek-pro-latest`、`azure_ai/deepseek-flash-latest`、`azure_ai/minimax-latest` |
| Amazon Bedrock | `bedrock/gpt-luna-latest`、`bedrock/gpt-sol-latest`、`bedrock/gpt-terra-latest`、`bedrock/gpt-astra-latest`、`bedrock/claude-opus-latest`、`bedrock/claude-sonnet-latest`、`bedrock/claude-haiku-latest`、`bedrock/claude-fable-latest`、`bedrock/grok-latest`、`bedrock/kimi-latest`、`bedrock/glm-latest` |
| Bedrock Mantle | `bedrock_mantle/gpt-luna-latest`、`bedrock_mantle/gpt-sol-latest`、`bedrock_mantle/gpt-terra-latest`、`bedrock_mantle/gpt-astra-latest`、`bedrock_mantle/claude-opus-latest`、`bedrock_mantle/claude-sonnet-latest`、`bedrock_mantle/claude-haiku-latest`、`bedrock_mantle/grok-latest` |
| Vertex AI | `vertex_ai/claude-opus-latest`、`vertex_ai/claude-sonnet-latest`、`vertex_ai/claude-haiku-latest`、`vertex_ai/claude-fable-latest`、`vertex_ai/grok-latest` |
| Databricks | `databricks/gpt-luna-latest`、`databricks/gpt-sol-latest`、`databricks/gpt-terra-latest`、`databricks/gpt-astra-latest`、`databricks/gpt-mini-latest`、`databricks/claude-opus-latest`、`databricks/claude-sonnet-latest`、`databricks/claude-haiku-latest`、`databricks/claude-fable-latest`、`databricks/grok-latest`、`databricks/kimi-latest`、`databricks/glm-latest`、`databricks/glm-flash-latest` |
| GitHub Copilot | `github_copilot/gpt-luna-latest`、`github_copilot/gpt-sol-latest`、`github_copilot/gpt-terra-latest`、`github_copilot/gpt-astra-latest`、`github_copilot/claude-opus-latest`、`github_copilot/claude-sonnet-latest`、`github_copilot/claude-haiku-latest`、`github_copilot/claude-fable-latest`、`github_copilot/grok-latest`、`github_copilot/kimi-latest` |
| Baseten | `baseten/kimi-latest`、`baseten/glm-latest`、`baseten/glm-flash-latest`、`baseten/deepseek-pro-latest`、`baseten/deepseek-flash-latest` |
| Fireworks AI | `fireworks_ai/kimi-latest`、`fireworks_ai/minimax-latest` |
| Together AI | `together_ai/kimi-latest`、`together_ai/glm-latest`、`together_ai/glm-flash-latest`、`together_ai/deepseek-pro-latest`、`together_ai/qwen-flash-latest` |

只有当主机确实提供该模型、且其所在行尚未超过弃用日期时，才会有对应别名，所以有些家族出现在更少的主机之下。

每个别名在[模型成本表](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)中都是独立条目，其 `alias_of` 字段指向目标模型，例如 `"claude-haiku-latest": {"alias_of": "claude-haiku-5-5"}`，因此别名会按目标模型的价格计费。如果你想自己控制换模型的时机，请改用具体的模型 ID。新的目标模型可能改变价格和模型行为。
