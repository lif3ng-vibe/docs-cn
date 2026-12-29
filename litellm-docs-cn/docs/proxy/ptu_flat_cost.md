import Image from '@theme/IdealImage';

# Azure PTU 固定成本归属

Azure 预置吞吐量（provisioned throughput）按预留容量以小时计费，而非按 Token 计费。团队拥有自己的 PTU 部署后，无论发出一个请求还是一百万个请求，付出的都是同样的时价，因此 LiteLLM 的按 Token 成本追踪结果与账单完全对不上。PTU 固定成本归属解决的正是这种错位：你告诉 LiteLLM 一份部署预留了多少容量、每小时成本是多少，每日任务就会把这笔成本归属到所属团队名下。

PTU 部署只按预留容量计费。LiteLLM 在其上保存的按 Token 价格为零，因此容量承载的流量不会在固定成本之外再被收一次费。

## 启用功能

该功能默认关闭，在你主动开启之前不会生效：

```bash
export LITELLM_ENABLE_PTU_COST_ATTRIBUTION=True
```

未设置该变量时，每日任务不会被调度，模型端点会拒绝 PTU 配置，用量读取路径报告的固定成本为零，模型表单中的 PTU 输入项也保持隐藏。

## 配置部署

PTU 配置存放在部署的 `model_info` 上。在管理界面（Admin UI）中打开 Models + Endpoints，选中该部署并编辑其设置。PTU 输入项就位于按 Token 价格下方，LiteLLM 会替你把这些价格保持为零：

<Image img={require('../../img/ptu_configure_model.png')} />

通过 `POST /model/new` 也能完成同样的配置：

```bash
curl -X POST http://localhost:4000/model/new \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "model_name": "gpt-4o-ptu",
    "litellm_params": {
      "model": "azure/<your-deployment-name>",
      "api_key": "os.environ/AZURE_API_KEY",
      "api_base": "os.environ/AZURE_API_BASE"
    },
    "model_info": {
      "team_id": "<the owning team id>",
      "ptu_count": 100,
      "cost_per_ptu_per_hour": 0.02,
      "ptu_effective_from": "2026-01-01T00:00:00Z"
    }
  }'
```

或者在 `config.yaml` 中：

```yaml
model_list:
  - model_name: gpt-4o-ptu
    litellm_params:
      model: azure/<your-deployment-name>
      api_key: os.environ/AZURE_API_KEY
      api_base: os.environ/AZURE_API_BASE
    model_info:
      id: gpt-4o-ptu-team-a
      team_id: <the owning team id>
      ptu_count: 100
      cost_per_ptu_per_hour: 0.02
      ptu_effective_from: "2026-01-01T00:00:00Z"
```

以这种方式声明的部署必须提供 `model_info.id`，否则代理服务器会拒绝加载，并在启动日志中点名该部署。若不手动指定，id 会从模型名和解析后的 `litellm_params` 推导得出，因此轮换凭证就会生成一个新身份，预留容量会在新身份下被再计一次费，而且事后没有任何机制冲正。任何稳定的字符串都可以，但必须在你所有部署之间唯一。

如果要升级一笔已经产生费用的现有预留，请把 `id` 设为它当前使用的 id，而不是另起新名，否则已入账的费用仍挂在旧身份下，新身份会另起炉灶从头计费。启动报错信息中会引用该现有 id，方便你直接复制。

`team_id` 决定容量费用归属给谁，缺少它的声明不会累计任何费用。

| 字段 | 是否必填 | 说明 |
| --- | --- | --- |
| `id` | in `config.yaml` | 部署的稳定身份。通过 API 或 UI 配置时不需要，系统会替你存好一个 |
| `team_id` | yes | 容量所属的团队。一份部署对应一个团队 |
| `ptu_count` | yes | 预留的预置吞吐单位数 |
| `cost_per_ptu_per_hour` | yes | 你合同约定的每单位每小时价格 |
| `ptu_effective_from` | yes | 预留开始计费的时点 |
| `ptu_effective_to` | no | 计费截止时点。不填表示开放式预留 |

`ptu_count` 和 `cost_per_ptu_per_hour` 必须成对设置，`ptu_effective_from` 也必填，因为固定成本从那一刻起开始累计。缺了它，今天才配置的部署会为它尚不存在的日子计费。

`cost_per_ptu_per_hour` 请取自你的 Azure 合同而非公开标价；PTU 价格是协商出来的，随地区和承诺期限而不同。

## 跨团队共享一个部署

一个部门预留了 50 个 PTU 并让两个团队共用时，只需用 `model_info.ptu_shares` 代替 `team_id`，以 PTU 为单位把划分声明一次：

```bash
curl -X POST http://localhost:4000/model/new \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "model_name": "gpt-4.1-ptu",
    "litellm_params": {
      "model": "azure/<your-deployment-name>",
      "api_key": "os.environ/AZURE_API_KEY",
      "api_base": "os.environ/AZURE_API_BASE"
    },
    "model_info": {
      "base_model": "gpt-4.1",
      "ptu_count": 50,
      "cost_per_ptu_per_hour": 1.0,
      "ptu_effective_from": "2026-01-01T00:00:00Z",
      "ptu_shares": {"<team a id>": 30, "<team b id>": 20}
    }
  }'
```

或者在 `config.yaml` 中：

```yaml
model_list:
  - model_name: gpt-4.1-ptu
    litellm_params:
      model: azure/<your-deployment-name>
      api_key: os.environ/AZURE_API_KEY
      api_base: os.environ/AZURE_API_BASE
    model_info:
      id: gpt-4.1-ptu-shared
      base_model: gpt-4.1
      ptu_count: 50
      cost_per_ptu_per_hour: 1.0
      ptu_effective_from: "2026-01-01T00:00:00Z"
      ptu_shares:
        <team a id>: 30
        <team b id>: 20
```

`ptu_shares` 与 `team_id` 不能同时设置，各份额必须正好加总等于 `ptu_count`，且以整数 PTU 计。会让容量无人认领、或分出去超过预留量的划分，会在 `POST /model/new` 处被 400 拒绝，错误信息会说明已分配的 PTU 数量；没有同时声明 `ptu_count` 与 `cost_per_ptu_per_hour` 的划分同样被拒，因为它既没有加总的依据，也没有可供归集的固定成本。在 `config.yaml` 中，无论是否设置 `LITELLM_ENABLE_PTU_COST_ATTRIBUTION`，代理加载模型时都会丢弃这样的条目：启动日志会点名该部署及原因，代理在缺少它的状态下继续启动，而请求该模型名会得到一个 no healthy deployments 的 400。通过 API 操作时，划分中的每个团队都必须已存在：`POST /model/new` 与 `PATCH /model/{model_id}/update` 会以 400 拒绝点名了未知团队的划分并指明该团队，与它们拒绝未知 `team_id` 的方式一致。

已经通过 `team_id` 归一个团队所有的部署，不会因 `PATCH` 而切换成 `ptu_shares`：`team_id` 行是团队范围的，带有内部路由名，并会出现在该团队的模型列表里；而共享行是代理全局的，因此该补丁会被同样的 400 拒绝。要拆分它，请删除该部署，再用 `ptu_shares` 和相同的 `model_info.id` 重新注册，这样已按该 id 写入的固定成本记录会得以保留。

共享部署保留其公开模型名，并继续出现在模型列表中，但代理只会把它服务给 `ptu_shares` 中点名的团队。来自其他团队的密钥、不属于任何团队的密钥以及主密钥，请求它都会得到 400，无论是否设置 `LITELLM_ENABLE_PTU_COST_ATTRIBUTION`，因为声明的划分本身就是一条访问规则；而下文的上限、成本分摊与 PTU 小时数才需要该标志：

```
Deployment gpt-4.1-ptu is reserved for the teams holding a PTU share of it
```

持有份额的团队只会由它持有份额的那些部署服务。同一模型名下的开放部署则服务未持份额的团队，因此一个团队的上限与 PTU 小时数只统计其预留所服务的流量。要把团队超出份额的溢出流量送往按量付费容量，请使用 Azure 的溢出目标（见 [溢出请求](#溢出请求) 一节），而不是在共享部署旁再放一个开放部署。

在持有份额期间，`ptu_shares` 中点名的团队不能被删除。`POST /team/delete`、对拥有此类团队的组织执行的 `DELETE /organization/delete`，以及 SCIM 的 `DELETE /scim/v2/Groups/{id}`，都会返回 400 并点名该部署，直到份额移交给其他团队为止，否则被删除的团队会继续为无人能用的 PTU 付费。组织删除会在移除任何内容之前先做检查，因此被拒绝的调用不会影响任何团队。

### 每个份额是一条按分钟上限

Azure 用每分钟归一化 Token 来衡量预置吞吐部署的容量：未缓存输入 Token 全额计入，缓存输入按模型的缓存比率计入（GPT-6 系列为十分之一，其余为零），输出 Token 按模型的输出/输入比加权，再除以模型每 PTU 的输入 TPM。LiteLLM 内置了这张表，取自 [Azure 预置吞吐容量页](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/provisioned-throughput-sizing#deployment-parameters-and-throughput-values-by-model)，并把每个份额换算成同一单位的按分钟上限：

```
team ceiling per minute = share x input TPM per PTU for the model
tokens charged per request = uncached input + cached input x cached ratio + output x output ratio
```

团队 A 的 30 个 gpt-4.1 PTU（每 PTU 3,000 输入 TPM，输出按 4 倍计）等于每分钟 90,000 个归一化 Token。每个请求在调用前先按这些单位预留其输入加上输出预算（`max_tokens`；未设置时用代理的输出下限，其大小保证绝不超过份额的四分之一），并在响应返回后按其上报的用量结算，因此并发突发请求加起来也突破不了份额。第一个超出的请求会收到带 `retry-after` 头的 429，团队 B 的 20 个 PTU 不受影响：

```
Rate limit exceeded for model_per_team_ptu: <team a id>:gpt-4.1-ptu. Limit type: tokens. Current limit: 90000, Remaining: 0. Limit resets at: ...
```

根本装不下的请求——例如仅 `max_tokens` 就超过份额在一分钟内容量的请求——会改为得到 400，因为再空的分钟也容纳不了它，`retry-after` 只会让客户端白重试。大的输出预算需要大的份额：gpt-5.4 与 gpt-5.4-mini 的输出按 6 倍计，仅 `max_tokens: 32000` 就是 192,000 个归一化 Token，需要超过 80 个 gpt-5.4 PTU 或 24 个 gpt-5.4-mini PTU 的份额。

份额较小时，未带 `max_tokens` 的请求会被代理代为写入一个。当以输出 Token 计的份额（上限除以输出比）低于 4,096 时，代理会把 `max_tokens` 设为 1,024 或其四分之一中较小的一个——与它在任何这么小的 `tpm_limit` 下写入的上限相同——更长的回复会以 `finish_reason: length` 停止。3 个 gpt-5.4-mini PTU 会把未设上限的回复截到 987 个输出 Token，1 个 gpt-5.4 PTU 则是 100 个。客户端自带 `max_tokens` 时永远不会被改写，因此在小份额上需要长回复的团队应当自行设置。

该上限与团队的 `model_tpm_limit` 共用同一个每分钟窗口，读取与重置方式和你已设置的其他限制一致，而且除了 `LITELLM_ENABLE_PTU_COST_ATTRIBUTION` 之外不需要任何其他配置。容量表条目先按 `model_info.base_model` 查找，再按 `litellm_params` 中的模型查找，因为 Azure 部署名是任意的。共享部署或预留给单个团队的 Azure 部署，若其模型在表中没有条目，会在启动时记录警告、不设上限、也不上报 PTU 小时数；把 `base_model` 设为 Azure 模型名即可修复。其他提供商上的单团队预留只参与固定成本归集，不需要容量表，因此不会告警。

无论请求以何种名称指到共享部署——模型组、`model_group_alias`、路由组、部署的 `model_info.id`、其提供商模型，或路由器借以服务它的 `ptu-*` 之类通配模式——都计入其团队的上限。通配名称只计入路由器实际服务它的那个模式，即匹配到的最具体模式，因此由开放的 `*` 路由服务的请求从不占用份额，而未持份额的团队即使 `*` 也能匹配，在共享模式匹配的名称上仍会得到 400。

上限在代理路由之前、按请求点名的模型检查。回退跳进共享组的那一跳不检查该上限，经由 `/azure` 透传路由的调用同样不检查——它不做任何速率限制检查，其 Token 也不计入上限。横跨多个模型组中共享部署的路由组，会把它的全部流量计入其中一个模型组（模型列表中的第一个），因此请让每个路由组只对应一个共享模型组。

通过 `team_id` 归一个团队所有的部署没有上限，因为该团队已独占全部容量，但其用量仍会上报 PTU 小时数。

## 成本如何计算

每日 00:15 UTC 会运行一个任务，按团队和模型为前一天各写入一行记录：

```
flat cost = ptu_count x cost_per_ptu_per_hour x hours active that day
```

活跃小时数是当天与预留窗口的重叠部分，因此中午开始的预留第一天累计 12 小时，之后每天 24 小时。这些记录写入 `LiteLLM_DailyTeamSpend` 表，使用保留键 `__ptu_flat_cost__`，从而把固定成本与记录在真实 API 密钥名下的按请求花费分开存放。

开始时间早于任务首次看到它的预留同样会被补记：补算环节会把 `ptu_effective_from` 以来每一天的价格都补上，最多回溯 91 天。因此，今天才配置但起始日期提前的部署，会在第一次运行时把整个窗口的费用都补齐。

固定成本不计入团队或密钥预算。预留容量本来就已付费，团队不可能通过使用自己预留的容量把预算耗尽。

## 溢出请求

当 PTU 部署满载时，Azure 可以把溢出流量转到你配置的按量付费部署（即溢出目标），并按 Token 对这些请求计费。LiteLLM 同样如此：带 `x-ms-is-spilled-over: true` 的响应按所服务模型的标准价格计价，而 PTU 自己服务的请求保持为零。无论哪种情况，每小时的固定成本都不变。

溢出请求会在花费日志的元数据中打上标记，便于你在 Logs 页面上区分：

```json
"azure_spillover": {"from_deployment": "<your-deployment-name>"}
```

这需要已设置 `LITELLM_ENABLE_PTU_COST_ATTRIBUTION`，并且价格映射中存在所服务模型的条目（部署名称对不上时请设置 `base_model`）。两者缺其一时，溢出请求仍按零记录。

## 读取成本

`/team/daily/activity` 会报告每天的 `flat_cost` 和区间内的 `total_flat_cost`，与常规的按 Token `spend` 并列：

```bash
curl -s "http://localhost:4000/team/daily/activity?team_ids=<team-id>&start_date=2026-01-01&end_date=2026-01-31" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" | jq '{
    total_spend: .metadata.total_spend,
    total_flat_cost: .metadata.total_flat_cost
  }'
```

管理界面中的 Usage 页面在 Team Usage 下方展示同样的数字，把固定成本与请求成本分开绘图，CSV 导出也包含这两项：

<Image img={require('../../img/ptu_usage_flat_cost.png')} />

## 不可设置的价格

LiteLLM 会拒绝在 PTU 部署上设置按 Token、按秒或缓存价格，并点名被拒绝的字段。传 `0`、全零的价格表或不传值都会被接受：

```
A PTU deployment bills by reserved capacity, so input_cost_per_token cannot be charged on top
of it. Send 0 or no value, or remove ptu_count and cost_per_ptu_per_hour to bill per token.
```

添加 PTU 配置时，部署上已存储的价格会被清零而不是被拒绝，因此在功能启用前就定过价的部署会在下一次保存时自动修正。移除 `ptu_count` 和 `cost_per_ptu_per_hour` 会解除这些零值，部署恢复按 Token 计费。

网络搜索价格按同样方式处理。注意 xAI 模型的每次搜索调用无论如何都会按标价计费，因为其价格读取逻辑会忽略零价格。

## 局限性

旧版 `POST /model/update` 不会执行上述规则，因此通过它配置的 PTU 部署会继续按 Token 计费，永远不会累计固定成本。请改用 `POST /model/new`、`PATCH /model/{model_id}/update`、管理界面或 `config.yaml`。

单独使用的 Python `Router` 会在注册时把按 Token 价格清零，但代理之外没有任何机制调度每日任务，因此固定成本不会在那里累计。
