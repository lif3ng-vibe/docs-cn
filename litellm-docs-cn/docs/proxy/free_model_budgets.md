---
title: 免费模型与预算
description: 对价格恰好为每 Token $0 的模型发出的请求会跳过预算检查，因此已用完预算的调用方仍能访问免费或自托管模型。
---

# 免费模型与预算

<SinceVersion v="1.81.9" />

对输入和输出 Token 价格都设为 `0` 的模型发出的请求会跳过预算检查，因此已用完预算的密钥、用户或团队仍能使用免费或自托管模型，而付费模型则会拒绝它们。无论模型价格是在 `config.yaml` 中还是通过 `/model/new` 和 `/model/update` 设置的，都由管理价格的人决定哪些模型是免费的。

## 工作原理

LiteLLM 按模型组判断，依据是该组路由到的部署。一个组只有同时满足以下条件才算免费：输入和输出 Token 价格都为 0；至少一个部署在其 `litellm_params` 或 `model_info` 中显式设置了价格；没有任何部署存在正数的 Token 价格；且没有部署通过 `ptu_count` 和 `cost_per_ptu_per_hour` 把预置吞吐量按固定成本计费 <SinceVersion v="1.98.0" />。所有部署都未设置价格的组会被视为付费，但一个未定价的部署与显式免费的部署同组时，整个组算免费。对于对话补全、补全、Responses 和 Messages 请求，LiteLLM 会在应用团队、密钥和路由器别名之后，判断实际服务该请求的模型 <SinceVersion v="1.111.0" />。指定多个模型的请求只有在其中每一个都免费时才会跳过预算检查。

免费的请求仍会被记录日志，花费记为 $0，并且不占用[预算预留](./budget_reservation.md)。速率限制和模型访问规则照常生效。

## 支持的预算范围

除了[代理会话](../a2a_iteration_budgets.md)预算、客户管理（Customer Management）预算，以及路由器通过[预算路由](./provider_budget_routing.md)强制执行的预算之外，所有预算范围都会被跳过——这三类仍会照常检查。

## 配置项

| 字段 | 设置位置 | 作用 |
| --- | --- | --- |
| `input_cost_per_token`, `output_cost_per_token` | 部署的 `litellm_params` 或 `model_info`，位于 `config.yaml` 或 `/model/new` 与 `/model/update` 中 | 两者都设为 `0` 即标记该部署免费。请给组内每个部署都设置零价格，因为只要有一个付费部署，整个组就是付费的 |

## 示例

```yaml title="config.yaml"
model_list:
  - model_name: my-free-model
    litellm_params:
      model: ollama/llama3
      api_base: http://localhost:11434
      input_cost_per_token: 0
      output_cost_per_token: 0
```

## 限制

预算检查只运行一次，在路由器选择回退之前。当一个免费模型通过路由器的 `fallbacks` 回退到付费模型时，`general_settings.enforce_fallback_budget` <SinceVersion v="1.103.0" />（默认开启）会在付费模型运行之前，重新检查密钥的 `max_budget`、覆盖该密钥的所有者 [`max_budget`](./internal_user_budgets.md)，以及团队成员 <SinceVersion v="1.107.0" />和组织、项目与标签 <SinceVersion v="1.114.0-rc.1" />上的按模型上限。其他预算不会重新检查。参见[在回退上强制执行预算](./reliability.md#%E5%9B%9E%E9%80%80%E6%97%B6%E5%BC%BA%E5%88%B6%E6%89%A7%E8%A1%8C%E9%A2%84%E7%AE%97)。一个 Token 价格为零但按其他单位计费的部署（例如 `input_cost_per_second`）同样算作免费，因此请不要为它设置 Token 价格。
