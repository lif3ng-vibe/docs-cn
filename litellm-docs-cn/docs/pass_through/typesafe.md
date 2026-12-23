# TypeSafe AI（Jev）

面向 [TypeSafe AI](https://docs.typesafe.ai/api) System One API 的透传端点。Jev 返回的是带类型的判定结果（一个选项、一个分数，或一个是/否概率），而不是文本，因此要通过它自己的 evaluate 端点调用，而不是 `/chat/completions`。

| 功能 | 支持情况 | 说明 |
|-------|-------|-------|
| 成本追踪 | ✅ | 依据响应中的 `usage` 与模型注册表定价 |
| 日志 | ✅ | 适用于所有集成 |
| 终端用户追踪 | ❌ | [如需此能力请告诉我们](https://github.com/BerriAI/litellm/issues/new) |
| 流式 | ❌ | TypeSafe API 不提供 |

只需把 `https://api.typesafe.ai` 替换为 `LITELLM_PROXY_BASE_URL/typesafe` 🚀

LiteLLM 会从代理环境中取出 TypeSafe API 密钥，因此客户端只需要一把 LiteLLM 虚拟密钥。

如果你想通过 `model_list` 调用 Jev，并获得负载均衡、回退与按部署配置密钥的能力，或者想把同一请求发给 OpenAI、Perplexity、OpenRouter、Cloudflare 或 Strands Decider，请改用统一的 [`/v1/systemone` 端点](../decisions.md#v1systemone)。它接受同样的 System One 请求体，而 [`/v1/decisions`](../decisions.md#v1decisions) 则接受 OpenAI Decisions 格式

要让 JEV 为一次补全挑选模型，请配置 [JEV Auto Router](/docs/auto_router/setup#jev-分类器typesafe-ai)，设置 `classifier_type: jev` 与 `jev_classifier_config`。它会为所配置的各档位提出一个 System One Choice 问题，然后把请求分发到选中的补全模型。详见[路由上下文、回退与记账](/docs/proxy/auto_routing#jev-分类器)以及[实测的分类器对比](https://docs.litellm.ai/blog//blog/jev-auto-router-benchmark)

[OSS 分类器指南](/docs/auto_router/decision_classifiers)记录的是规范的 `classifier_type: oss_classifier` 与 `opensource_classifier_config.provider: jev` 名称，它们要求网关版本包含 [backend #43626](https://github.com/BerriAI/litellm/pull/43626)。两种配置都使用 TypeSafe 传输层；新后端仍然接受既有的 Jev 名称。

## 快速上手

1. 在代理环境中设置 TypeSafe API 密钥

```bash showLineNumbers
export TYPESAFE_API_KEY=""
# optional, defaults to https://api.typesafe.ai
export TYPESAFE_API_BASE="https://api.typesafe.ai"
```

2. 启动代理

```bash showLineNumbers
litellm

# RUNNING on http://0.0.0.0:4000
```

3. 通过代理向 Jev 提问

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/typesafe/v1/systemone' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "state": "Help! My payouts have been failing for 3 days.",
  "model": "jev-latest",
  "questions": {
    "department": {
      "type": "choice",
      "instructions": "Which team should handle this?",
      "criteria": {
        "billing": "Payments, invoicing, refunds",
        "technical": "Bugs, outages, integrations",
        "sales": "Pricing, upgrades, new accounts"
      }
    }
  }
}'
```

返回的响应就是 TypeSafe 的原始响应，未经改动：

```json
{
  "model": "jev-1.13.0",
  "answers": {
    "department": {
      "type": "choice",
      "choice": "technical",
      "probabilities": {"billing": 0.08, "technical": 0.85, "sales": 0.07},
      "confidence": 0.82
    }
  },
  "usage": {"input_tokens": 312, "output_tokens": 48}
}
```

`/typesafe/` 下的任意路径都会被转发，因此 `GET /typesafe/v1/models` 可以列出可用模型。[TypeSafe API 参考见此](https://docs.typesafe.ai/api)

## 在管理界面中试用 {#try-it-in-the-admin-ui}

Playground 中有一个 **System One** 标签页（Beta），无需 curl 即可发送 Jev 请求。打开 `LITELLM_PROXY_BASE_URL/ui/?page=llm-playground&tab=system-one`，或进入 **Playground** 并选择 **System One**。代理仍然需要 `TYPESAFE_API_KEY`；没有它，上游错误会直接内联显示

左侧预载了一个问题分诊（issue triage）示例请求，它对每种类型各提一个问题：`area`（choice）、`has_repro_steps`（noul）与 `severity`（score）。`model` 是在请求里设置的（例如 `jev-latest`），而不是从模型列表中挑选；**Reset example** 会把示例恢复原样

编辑器默认打开 **Form** 标签页，让你无需手写 JSON 就能构建请求。把模型要读取的文本输入 **Input**，然后编辑每张问题卡片：名称、类型（**Choice**、**Yes / no** 或 **Score**）、**Instructions** 以及它的 criteria。choice 类型可以配置带描述的选项；是/否问题配置 **Yes means** 与 **No means**；score 类型配置从 0 开始编号的档位。**Add question**、**Add option** 与 **Add level** 用来新增行，垃圾桶按钮用来删除

**JSON** 标签页以原始 JSON 编辑同一个请求，任一标签页的修改都会同步到另一个，而且表单没有输入框的字段（例如 `metadata`）会被保留。表单无法呈现的请求（例如语法错误的 JSON）会显示一个 **Edit in JSON** 按钮代替。该标签页上的 **Format JSON** 会重新缩进请求。没有 **Form** 标签页的版本只显示 JSON 编辑器

输入时请求会被实时校验。`state` 与非空的 `questions` 对象为必填；每个问题都需要 `instructions`；choice 的 `criteria` 必须把 1 到 255 个标签映射到描述；noul 的 `criteria` 可选，需要 `true` 与 `false` 的描述；score 的 `criteria` 是至少 2 个档位的列表。错误会按 JSON 路径列出并禁用 **Send**；score 档位超过 10 个只显示警告。这些之外的字段会原样转发给 TypeSafe

**Virtual Key Source** 用来选择密钥：**Current UI Session** 使用你的仪表板登录会话，**Virtual Key** 允许你粘贴一把虚拟密钥，让这次调用归到该密钥名下并计入其预算。**Send** 会请求 `/typesafe/v1/systemone`，与上面的 curl 是同一个端点，因此花费与日志的落点也一致

右侧显示状态与每个问题 criteria 的 **Question breakdown**；调用返回后，其上方还会显示答案：被选中的选项及其置信度与每个选项的概率条、noul 的概率，以及 score 的图例与各档位概率。TypeSafe 上报的模型、输入与输出 Token 数、延迟和原始 JSON 响应会显示在答案下方。认证错误与上游错误（例如未知密钥导致的 401）会内联显示

## 成本追踪

花费依据响应中的 `usage.input_tokens` 与 `usage.output_tokens`，以及 LiteLLM 模型注册表中的 `typesafe/<model>` 条目（`jev-1.13.0`、`jev-latest`、`jev-preview`）计算。请求会按 TypeSafe 上报的带版本号的模型记录日志，例如 `typesafe/jev-1.13.0`，即使请求使用了别名也是如此。
