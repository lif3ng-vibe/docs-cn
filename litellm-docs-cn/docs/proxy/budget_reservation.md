---
title: 预算预留
description: LiteLLM 在调用提供商之前，先把请求的预估成本占用到其各项预算上，从而降低并发请求对预算的超支幅度。
---

# 预算预留

<SinceVersion v="1.84.0" />

在调用提供商之前，LiteLLM 会把该请求成本的估算值加到它所属的每个符合条件的预算的花费计数器中，具体见[支持的范围](https://docs.litellm.ai/docs/proxy/budget_reservation#supported-scopes)。这会减少可在调用前计价的请求的并发超支，但并不会让预算变成硬性上限。默认情况下，剩余额度小于预留额的请求会以更小的预留额放行；LiteLLM 无法计价的请求不做预留；没有 Redis 时，每个 worker 只能看到自己的预留。预留默认开启，代理管理员可以在 `config.yaml` 中将其关闭。

## 工作原理 {#how-it-works}

预留按模型费率对该请求的输入 token 数加上其输出上限进行计价。输出上限取请求中所传的最大值，例如 `max_tokens`、`max_completion_tokens` 或 `max_output_tokens`，并收敛到模型的输出上限之内。请求未传任何输出上限，或只在路由不转发给提供商的字段中传了输出上限时，按 16,384 个输出 token 预留；若模型输出上限更低，则按模型输出上限预留。输出会乘以 `n`；LiteLLM 无法统计的输入按模型输入上限预留；嵌入、重排序（rerank）和内容审核请求只预留输入部分。预留在路由之前进行，因此当一个模型组内各部署的价格不同时，会按最贵的部署预留。

当预算已没有剩余额度时，请求会以 [`budget_exceeded` 错误](./budget_exceeded_errors.md)被拒绝，且不会调用提供商。当还有剩余额度但小于预留额时，LiteLLM 会放行该请求并把预留额缩减到剩余额度，因此该请求最终可能略微超出上限。[失败即关闭（fail-closed）的强制执行](./fail_closed_budgets.md)则会改为拒绝该请求。

一旦响应完成计价，LiteLLM 就会用实际成本替换预留额。失败的请求按零结算；在提供商调用已开始后被客户端取消的请求按其输入成本结算。在长请求运行期间，LiteLLM 会持续续期预留额。预留保存在各 worker 通过 Redis 共享的花费计数器中，因此没有 Redis 时，每个 worker 只能看到自己的预留。无法写入的预留会被跳过，此时请求仅对照已记录的花费进行检查，除非开启了失败即关闭的强制执行。

## 支持的范围

除以下几项外，所有预算都会进行预留：整个代理的 `litellm_settings.max_budget`、[按模型预算](./per_model_budgets.md)、客户管理（Customer Management）中客户的 `max_budget`（但其预算窗口会进行预留）、[智能体会话](../a2a_iteration_budgets.md)预算，以及路由器通过[预算路由](./provider_budget_routing.md)强制执行的预算。对[免费模型](./free_model_budgets.md)的请求，以及 LiteLLM 无法在调用前计价的请求（例如按每张图计价的模型组上的图像生成），不做预留。为[限流](./budget_throttling.md)配置的密钥，当预留额会越过其自身预算时，对该预算不做预留。

## 配置项

| 字段 | 设置位置 | 作用 |
| --- | --- | --- |
| `disable_budget_reservation` <SinceVersion v="1.90.0" /> | `config.yaml` 中的 `general_settings` | `true` 会为所有预算关闭预留。此后预算只对照已记录的花费进行检查，因此并发请求可能超出预算。LiteLLM 在加载配置时会记录一次该状态 <SinceVersion v="1.102.0" /> |
| `max_tokens`、`max_completion_tokens`、`max_output_tokens` | 请求体 | 限定预留计价时的输出上限。对接近上限运行的调用方设置其中一个字段，可让预留额更贴近实际成本 |

## 关闭预算预留 {#disable-budget-reservation}

只有在临时救急时才应关闭预留：例如某些请求已经结束，其从未结算的预留仍在持续拒绝后续请求。预算用完后，请求仍会被拒绝。若要在 Redis 不可用或数据过期时仍让预算保持硬性上限，请保持预留开启，并加上[失败即关闭的强制执行](./fail_closed_budgets.md)。

```yaml title="config.yaml"
general_settings:
  disable_budget_reservation: true
```

## 批处理请求

`POST /batches` 请求指定的是输入文件而不是提示词，因此 LiteLLM 无法在提交时对批处理任务计价。为提交而做的预留会在提交响应返回后释放，LiteLLM 会在批处理完成时记录其成本。使用[批处理限流](../batches.md#batches-api-%E9%99%90%E6%B5%81%E7%9A%84%E5%B7%A5%E4%BD%9C%E6%96%B9%E5%BC%8F)来控制批处理吞吐量。
