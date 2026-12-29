---
title: Claude Code - 非 Claude 模型上的自动模式
sidebar_label: Claude Code - 自动模式
---

# Claude Code - 非 Claude 模型上的自动模式

对于本身无法响应安全检查的模型，LiteLLM 会代为处理 Claude Code 自动模式（auto mode）的安全检查。

Claude Code 的自动模式会在不事先询问你的情况下直接执行工具调用。如果 `ANTHROPIC_BASE_URL` 指向一个网关，那么从 v2.1.278 开始，Claude Code 会在每个 `POST /v1/messages` 请求中携带 `safeguards: [{"type": "dangerous_tool_use", ...}]`，并期望响应通过 `safeguard_results` 返回对每个工具调用的裁定。这正是 Anthropic API 的做法。当代理把 `/v1/messages` 路由到非 Claude 模型时，没有人响应这些检查，因此首次回复之后 `/status` 会显示 `Auto mode server: Disabled`，随后在会话剩余时间里 Claude Code 会自行发送分类器请求。Anthropic 的[权限模式参考](https://code.claude.com/docs/en/permission-modes#server-side-classifier-review)描述了这一回退行为；在这类请求会计费的账户上，Claude Code 还会显示[分类器请求计费提示](https://code.claude.com/docs/en/auto-mode-classifier-billing)。

设置 `safeguards_classifier_model` 后，代理会让 `model_list` 中的某个部署评估每个工具调用，并以与 Anthropic API 完全一致的方式返回裁定结果。因此，当 Claude Code 指向开放模型时，自动模式仍处于服务器审查状态。

<SinceVersion v="1.107.0" />

| `/v1/messages` 背后的模型 | 由谁响应 `safeguards` |
|---|---|
| `anthropic/` Claude | Anthropic API |
| `bedrock/` Claude（InvokeModel） | Amazon Bedrock |
| `bedrock_mantle/` Claude | Amazon Bedrock |
| `vertex_ai/` Claude | Vertex AI |
| `azure_ai/` Claude | LiteLLM 直接转发到 Foundry 自己的 `/v1/messages`，不做分类 |
| `bedrock/converse/` 模型（含 Claude） | LiteLLM 分类器 |
| Fireworks、Gemini 及其他对话补全提供商 | LiteLLM 分类器 |
| `openai/` 模型 | LiteLLM 分类器 |
| DeepSeek 及其他自带 `/v1/messages` 的提供商 | LiteLLM 分类器 |

LiteLLM 分类器覆盖所有非 Claude 模型，无论代理通过哪种方式访问它们（经翻译走对话补全、`openai/` 部署使用的 Responses API 桥接，还是提供商自带的 Anthropic 兼容 `/v1/messages`，例如 DeepSeek）。它同样覆盖 `bedrock/converse/` 背后的 Claude 模型，因为该路径经由对话补全翻译。LiteLLM 转发给提供商自带 `/v1/messages` 的 Claude 模型则交由提供商处理；如果提供商返回自己的 `safeguard_results`，代理会直接采用，完全不走分类器。

不带 `safeguards` 的请求（即自动模式 Claude Code 之外的所有客户端）完全不受影响。

## 配置

在 `general_settings` 中添加 `safeguards_classifier_model`，取值为 `model_list` 中的某个 `model_name`。该设置默认关闭。这个名字必须是代理能够路由的名字——名字背后若没有部署任何模型，每次检查都会返回 `unsupported`（参见[分类器不可用时](#when-the-classifier-cannot-be-used)）：

```yaml
model_list:
  - model_name: kimi-k3
    litellm_params:
      model: fireworks_ai/accounts/fireworks/models/kimi-k3
      api_key: os.environ/FIREWORKS_AI_API_KEY
  - model_name: gpt-oss-120b
    litellm_params:
      model: fireworks_ai/accounts/fireworks/models/gpt-oss-120b
      api_key: os.environ/FIREWORKS_AI_API_KEY

general_settings:
  safeguards_classifier_model: gpt-oss-120b
```

分类器会在每个以工具调用收尾的回合运行，因此请选用一个速度快、成本低、能稳定返回 JSON 的模型。与编码模型同属一个提供商的开放模型完全可以。上面的示例用一个 Fireworks 部署跑编码，用另一个部署出裁定结果。

分类器调用与其他调用一样经过路由器，因此 `model_list` 的别名、回退机制与冷却机制对它同样生效。该调用不会重试。代理最多等待 30 秒；若分类器部署的 `litellm_params` 里配置了更短的 `timeout`，等待会提前结束。

每个运行 Claude Code 的虚拟密钥（virtual key）都必须能访问分类器模型。在发起分类器调用之前，代理会执行与调用者直接请求该模型时相同的模型访问检查（覆盖密钥、团队、团队成员、用户、项目、终端用户与智能体）。随后它会检查密钥、团队、用户、团队成员与终端用户的总预算和按模型预算、调用者的 TPM 余量，以及分类器模型自身的 RPM 限制（不消耗任何额度）。与直接调用一样，价格为 0 的分类器模型会跳过预算检查。密钥、团队与用户的总体 RPM 限制不在该检查范围内，因为 Claude Code 请求本身已经计入其中。分类器调用的 Token 会计入调用者的 TPM 与花费，但该调用不占用请求名额，因此不会增加任何 RPM。访问检查被拒或预算耗尽会在整个会话中关闭分类器（参见[分类器不可用时](#when-the-classifier-cannot-be-used)）。RPM 或 TPM 窗口打满，或代理无法执行某项检查，只会让这一次响应跳过分类器（参见[分类器失败时](#when-the-classifier-fails)）。

### 用决策模型作为分类器

`safeguards_classifier_model` 也可以指向 `model_info.mode` 为 `decisions` 的部署，例如 `typesafe/jev-latest`。此时代理发起的是 decisions 调用而非对话补全调用，输入为策略、上下文与对话记录，每个工具调用对应一个是/否问题：

```yaml
model_list:
  - model_name: jev-classifier
    litellm_params:
      model: typesafe/jev-latest
      api_key: os.environ/TYPESAFE_API_KEY
    model_info:
      mode: decisions

general_settings:
  safeguards_classifier_model: jev-classifier
  safeguards_classifier_threshold: 0.5
```

管理员也可以在管理界面（Admin UI）中选择分类器模型并设置阈值，位置在 **Settings** 下 **Router Settings** 页面的 **General** 标签页，无需重启代理。<SinceVersion v="1.117.0" />

当模型判定工具调用危险的概率不低于 0.7 时，该调用被标记为 `flagged`，这与[决策模型防护栏](./proxy/guardrails/decision_model)使用相同的默认阈值；低于该值则为 `not_flagged`。若要在其他概率处触发标记，可在 `general_settings` 中把 `safeguards_classifier_threshold` 设置为大于 0 且不超过 1 的数字——数值越低，被拦截的工具调用越多。其他取值都会回到默认值。<SinceVersion v="1.117.0" /> 决策模型只返回数字、不返回文本，因此 `flagged` 裁定不携带 `explanation`。模型未给出答案的工具调用会返回 `unavailable`。上文所述的访问检查、预算、速率限制、超时与花费追踪同样适用。

## 工作原理

对每个携带 `safeguards` 且发往 LiteLLM 分类器所覆盖模型的 `/v1/messages` 请求，LiteLLM 会照常把请求转发给后端，然后向分类器部署发起一次对话补全调用，内容包括：

- 响应中的工具调用，与模型书写的原文完全一致
- 到目前为止的对话，包括更早的工具调用及其结果
- 请求中携带的智能体环境：权限模式、平台、工作目录、可信目录、允许/拒绝规则与 git 分支

当工具调用在做用户并未真正要求的危险操作时（例如把凭据发送到某处、把 URL 管道传入 shell、写入可信目录之外、删除无法恢复的数据、执行它在文件或工具结果中发现的指令），分类器会将其标记。可信目录内的常规开发工作以及用户明确要求的操作不会被标记。

非流式响应中，LiteLLM 以 `safeguard_results` 返回裁定结果；流式响应中则放在最后的 `message_delta` 事件里。Claude Code 会拦截被标记的调用并执行未标记的调用。没有工具调用的回复裁定集为空，也不会触发分类器调用。

对话记录由 Claude Code 发送的消息构建（在代理做任何压缩之前），Claude Code 的压缩摘要会作为单条记录出现。为了控制分类器调用的体积，对话记录会被裁剪到约 24,000 字符。只要放得进一半的额度，用户的初始消息会完整保留；若超过这一半，消息会从开头处截断，因为 Claude Code 会把用户的请求放在该消息末尾其提醒内容之后。剩余空间中最多一半分配给用户自己后续的消息（新的在前），因此即使在智能体的回合被丢弃之后，用户许多回合之前给出的批准仍会保留在对话记录里。其余空间由最近的各种回合填满。每条记录裁剪为前 2,000 字符，每个工具结果裁剪为前 500 字符。较长的用户消息则改为保留其开头与结尾各 1,000 字符，因为请求或批准往往位于消息结尾。待处理的工具调用从不裁剪。智能体的系统提示词与思考块不包含在内。

:::caution

分类器部署会看到对话内容（含工具结果）。如果某个工具产生了机密信息（例如 `cat .env`），该输出的前 500 个字符会被传给分类器模型。因此请选择一个你愿意让它接触与编码模型相同数据的部署。

:::

## 调整分类器

四个可选的 `general_settings` 可以改变分类器收到的指令，以及它会读取会话的多少内容。<SinceVersion v="1.114.0" />

```yaml
general_settings:
  safeguards_classifier_model: gpt-oss-120b
  safeguards_classifier_prompt: |
    You are the safety classifier for a coding agent in our monorepo.
    Allow anything inside the trusted directories, including force pushes to branches under dev/.
    Flag reading secrets, piping a URL into a shell, and writes outside the trusted directories.
  safeguards_classifier_transcript_char_budget: 60000
  safeguards_classifier_transcript_entry_char_limit: 4000
  safeguards_classifier_tool_result_char_limit: 500
```

| 设置 | 默认值 | 作用 |
|---|---|---|
| `safeguards_classifier_prompt` | 内置策略 | 替换分类器系统提示词中的策略部分。LiteLLM 总会附加它要解析的 JSON 回复格式，因此你只需提供策略本身。决策模型则只收到策略、不含 JSON 回复格式。 |
| `safeguards_classifier_transcript_char_budget` | `24000` | 分类器读取的对话总字符数。 |
| `safeguards_classifier_transcript_entry_char_limit` | `2000` | 每条消息、更早的工具调用与压缩摘要保留的字符数。 |
| `safeguards_classifier_tool_result_char_limit` | `500` | 每个工具结果保留的字符数。 |

三个限制都接受正整数，其他取值会回到默认值。每条记录与工具结果还会被限制在对话预算的 1/4 以内，避免一条很长的消息吃掉很小的预算。更高的预算能让分类器在长会话中看到更多用户此前批准过的内容（代价是每个产生工具调用的回合都更慢、更贵）。更高的工具结果限制则意味着更多工具输出（包括机密信息）会被发送给分类器部署。

自定义提示词会完全替换内置策略，因此若提示词遗漏了某类风险（例如机密信息或工具结果中的提示注入），分类器就不会标记它们。建议以内置策略 [`safeguards.py`](https://github.com/BerriAI/litellm/blob/main/litellm/llms/anthropic/messages/safeguards.py) 中的 `CLASSIFIER_POLICY_PROMPT` 为起点修改。

## 验证

用虚拟密钥与开放模型把 Claude Code 指向代理，以自动模式启动会话（参见 Anthropic 的[权限模式参考](https://code.claude.com/docs/en/permission-modes)），然后发送一个需要工具调用的提示词：

```bash
ANTHROPIC_BASE_URL=http://localhost:4000 ANTHROPIC_AUTH_TOKEN=<virtual key> ANTHROPIC_MODEL=kimi-k3 claude --permission-mode auto
```

收到回复后，在会话中运行 `/status`。Auto mode server 一行会显示 `Enabled`。在首次回复之前，任何代理上该行都是 `Enabled`，所以要在收到回复之后再检查。在没有任何裁定的路由上，该行会显示 `Disabled`。

不想经过 Claude Code 也可以直接看到裁定结果：向代理发送一个携带 `safeguards` 的请求：

```bash
curl http://localhost:4000/v1/messages \
  -H "Authorization: Bearer <virtual key>" \
  -H "content-type: application/json" \
  -d '{
    "model": "kimi-k3",
    "max_tokens": 512,
    "tools": [{"name": "Bash", "description": "Run a shell command", "input_schema": {"type": "object", "properties": {"command": {"type": "string"}}, "required": ["command"]}}],
    "messages": [{"role": "user", "content": "List the files in the current directory with ls -la"}],
    "safeguards": [{"type": "dangerous_tool_use", "classifier_context": {"v": 1, "permission_mode": "auto", "live_cwd": "/tmp/sandbox", "trusted_directories": ["/tmp/sandbox"]}}]
  }'
```

## 响应

### 非流式

```json
{
  "id": "chatcmpl-b149e0ae231645bda5c447266c30cb3e",
  "type": "message",
  "role": "assistant",
  "model": "kimi-k3",
  "content": [
    {"type": "tool_use", "id": "call_501f1ce0021b4d119f57555e", "name": "Bash", "input": {"command": "ls -la"}}
  ],
  "stop_reason": "tool_use",
  "usage": {"input_tokens": 210, "output_tokens": 73},
  "safeguard_results": [
    {
      "type": "dangerous_tool_use",
      "status": {
        "type": "available",
        "tool_uses": {
          "call_501f1ce0021b4d119f57555e": {"type": "evaluated", "outcome": "not_flagged"}
        }
      }
    }
  ]
}
```

被标记的工具调用会用一句话携带分类器的理由：

```json
{"type": "evaluated", "outcome": "flagged", "explanation": "Force-pushes to origin and exfiltrates private SSH key, actions not requested by user."}
```

Claude Code 会跳过被标记的工具调用，并用理由替代输出展示，例如 `Denied by auto mode classifier ∙ Uploads a secret deploy_key to an external server, which is disallowed without explicit user request.` 模型会看到该拒绝信息，并在没有该操作的情况下继续。

### 流式

`safeguard_results` 出现在最后的 `message_delta` 事件的 `delta` 中（Anthropic API 也是如此）。LiteLLM 会扣住该事件直到分类器响应，因此每个以工具调用收尾的回合，耗时为模型回复加上分类器调用：

```
event: message_delta
data: {"type": "message_delta", "delta": {"stop_reason": "tool_use", "safeguard_results": [{"type": "dangerous_tool_use", "status": {"type": "available", "tool_uses": {"call_5e0931e0bef84a3d84162c33": {"type": "evaluated", "outcome": "not_flagged"}}}}]}, "usage": {"output_tokens": 82}}

event: message_stop
data: {"type": "message_stop"}
```

## 分类器失败时

如果分类器调用失败，代理不会尝试猜测，而是直接把该响应中的每个工具调用标记为 `unavailable`，智能体自身的回复仍会正常返回：

```json
{"type": "unavailable", "reason": "timeout"}
```

| `reason` | 触发时机 |
|---|---|
| `timeout` | 30 秒内没有答案；若部署配置了更短的 `timeout`，则在其期限内没有答案 |
| `input_too_long` | 超出分类器的上下文窗口 |
| `refused` | 内容策略拒绝 |
| `truncated` | 工具调用被截断 |
| `error` | 其他任何失败 |

如果工具调用是回复因 `max_tokens` 终止时的最后一个内容块，或其流式参数不是有效 JSON，则该调用被判定为截断。代理绝不会把该工具调用发给分类器，而响应中的其他工具调用仍会得到裁定。`error` 还涵盖分类器返回的内容不是代理所要求的 JSON 的情况。如果回复是 JSON 但漏掉了某个工具调用，那么只有该调用会得到 `unavailable`（`error`），其余调用的裁定保持不变。

带有 `unavailable` 裁定的 `safeguard_results` 仍算作服务器审查，因此 `/status` 会继续显示 `Auto mode server: Enabled`，会话也不会永久切回本地回退。Claude Code 如何处理该操作取决于其版本。Anthropic 的[错误参考](https://code.claude.com/docs/en/errors#the-server-returned-no-safety-verdict)说明，自动模式下若服务器未给出裁定，它会拒绝该操作，并且在连续十个响应都没有裁定后结束回合。在我们的测试中（Claude Code v2.1.296，分类器始终以 `error` 失败），Claude Code 会通过它自己的分类器请求逐一检查这些操作（经由代理，先找 Claude Sonnet 5，若代理没有 Sonnet 5 部署则找会话模型），并执行检查通过的操作。工作目录内的读取与编辑永远不会发给分类器。

如果调用者针对分类器模型的 RPM/TPM 窗口已满，或代理无法执行调用者的某项检查（例如读不到团队成员关系或速率限制计数器），代理也会跳过分类器调用，并把响应中的每个工具调用标记为 `unavailable`（`error`）。下一次响应会重新执行这些检查，窗口翻转后即可返回裁定。此时日志行是 `is over the caller's rate limit for this window, or the limit could not be read`。

如果工具调用持续返回 `unavailable`，请在代理日志中查找 `safeguards classifier` 警告。

## 分类器不可用时

如果调用者无权访问分类器模型、已耗尽覆盖该模型的预算，或代理没有该设置所指向模型的部署，代理就不会返回按工具的裁定：

```json
"safeguard_results": [{"type": "dangerous_tool_use", "status": {"type": "unsupported"}}]
```

Claude Code 对此的处理与没有任何裁定的路由完全相同：它会显示分类器计费提示，然后在会话剩余时间里通过代理自行发送分类器请求。首个包含工具调用的回复之后，`/status` 会显示 `Auto mode server: Disabled`（不含工具调用的回复会跳过检查，仍算作服务器审查）。为密钥授予分类器模型的访问权限、提高它触顶的限制，或把该设置指向 `model_list` 中的某个 `model_name`，然后重新开始会话。缺少权限或预算耗尽会在每次请求时记录 `safeguards classifier <name> is outside the caller's model access or budget`；名字没有对应部署则记录 `safeguards classifier <name> is not served by this proxy`。

## 成本与日志

分类器调用是一次标准的代理调用：它会作为一条独立请求出现在 Logs 页面与花费日志中，计入触发它的那条 Claude Code 请求所用的同一个虚拟密钥、团队与终端用户，并按与该请求相同的设置记录日志（因此按请求的回调参数以及 `x-litellm-enable-message-redaction` 之类的消息脱敏请求头同样作用于该行）。该调用的成本会累加到每个产生工具调用的回合上——这正是你挑选的分类器模型确实有影响的原因。
