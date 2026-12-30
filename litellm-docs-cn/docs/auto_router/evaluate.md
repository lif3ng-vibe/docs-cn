---
title: 在自己的真实流量上评估
sidebar_label: 在自己的真实流量上评估
description: 切换前先跑一次影子评估（shadow evaluation），在真实流量上把路由器与你当前使用的模型放在一起评判，切换后再到用量标签页和每条请求中查看它省下了多少。
---

import NavigationCards from '@site/src/components/NavigationCards';

公开基准测试衡量的是别人的提示词。有两个功能衡量你自己的流量：切换前的**影子评估**（shadow evaluation），以及切换后的**节省核算**。

## 影子评估

![影子评估结果卡片](../../blog/autorouter_shadow_evaluations/results_card.png)

- **抽样**：取某个密钥、团队或用户真实流量中的一小部分。
- **复制**：每条被抽样的请求都会经由路由器再发一次，影子响应永远不会到达客户端。
- **盲评**：由一个 LLM 把路由器的回答与当前模型给出的回答做对比。
- **运行**：最长 30 天（默认 7 天），或直到每个目标自身的影子与评审花费达到 `max_budget`（默认 10 美元，上限 10,000 美元）。`max_turns` 已不再支持。
- **比较**：一个任务即可在同一批抽样流量上对比多套路由配置，在做出任何改动之前就敲定分层映射（tier map）与分类器的选择。
- 在我们自己的流量上：**88.1%** 追平或超过了当前模型，共评审 143 个回合，评审花费 1.55 美元。

<NavigationCards
columns={2}
items={[
  {
    title: "影子评估：在自己的生产流量上测试 Auto-Router",
    description: "如何创建评估任务、回合与时长的默认值、选择评审模型、读取结果卡片。",
    to: "https://docs.litellm.ai/blog/auto-router-shadow-evaluations",
  },
  {
    title: "按上下文长度与模态路由",
    description: "多配置影子任务，以及密钥、团队、用户三类目标。",
    to: "https://docs.litellm.ai/blog/auto-router-more-routing-configurations",
  },
]}
/>

## 可选的评分规则打分

偏好判断只告诉你哪个回答更好，即使两个回答都很差。而评分规则任务还会按固定的 1–5 分档，就你给定的标准给每个回答打分。例如，获胜方得 2 分、落败方得 1 分，仍说明两个回答都不好。打分为 `(5, 5)` 的平局则说明两个回答都满足了标准。分数是评审模型给出的估计，并不保证正确。

:::note 可用性

这些端点需要包含[评分规则打分支持](https://github.com/BerriAI/litellm/pull/52321)的代理版本。在使用示例之前，请先确认你部署的构建已包含该改动。该功能默认关闭。

:::

### 开启评分规则任务

在设置 `LITELLM_SHADOW_EVAL_RUBRIC_ENABLED=true` 之前，先升级共享该数据库的所有 API 与抽样 worker。通过部署环境把这个设置下发到每个 worker，然后重启或重新部署这些 worker。

```bash
export LITELLM_SHADOW_EVAL_RUBRIC_ENABLED=true
```

常规的代理 schema 迁移会为任务的评分规则及其版本，以及每个被评估组合的真实与影子分数添加可空字段。它不会改写已有行，也不会给更早的尝试补上分数。现有的纯偏好任务及其结果负载保持不变。仅靠这次迁移并不会启用评分规则打分。

:::warning 先升级所有 worker

旧版 worker 会忽略该功能开关，并把评分规则任务当作纯偏好任务处理。它们可能在没有任何分数的情况下记录成功的判定。只要还有旧版 worker 共享数据库，就不要开启评分规则任务。

:::

### 启动评分规则任务

使用代理管理员凭证创建任务。请求接受的目标、路由器、抽样比例、时长与预算设置与 `POST /auto_router/shadow_eval/start` 相同，另外还要求必填的 `rubric`。提供非空白的纯文本，最多 4,000 个字符。每个任务会存储自己的评分规则，且在该任务的生命周期内固定不变。

示例指向一个已有团队和一个已配置好的 auto-router。把 `LITELLM_ADMIN_KEY` 设为你的管理员凭证，`TEAM_ID` 设为该团队的 ID，`ROUTER_NAME` 设为 auto-router 的模型名。示例使用 `curl` 和 `jq`。

```bash
export PROXY_BASE_URL=http://localhost:4000

JOB_ID=$(
  jq -n \
    --arg team_id "$TEAM_ID" \
    --arg router_name "$ROUTER_NAME" \
    '{team_ids: [$team_id], router_name: $router_name,
      shadow_percentage: 10, max_budget: 1, duration_days: 1,
      rubric: "Answer the question correctly and directly in at most three sentences."}' |
  curl --fail-with-body --silent --show-error \
    "$PROXY_BASE_URL/auto_router/shadow_eval/rubric/start" \
    -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
    -H 'Content-Type: application/json' \
    --data-binary @- |
  jq -er '.job_id'
)
```

成功的请求返回 HTTP 201，包含任务 ID、评分规则和打分契约版本。当功能开关关闭时，创建返回 HTTP 400；评分规则为空或超长时返回 HTTP 422。没有评分规则路由的旧版代理返回 HTTP 404。向原始 start 路由发送 `rubric` 字段并不会创建评分规则任务。

继续用该团队现有的凭证发送正常请求。默认的正向方向会抽样未使用被评估路由器的请求，并让它经由该路由器再发一次。调用方仍然只会收到真实响应。除非你设置了 `judge_model`，评分规则任务会沿用现有的默认评审模型。

### 读取并解读分数

```bash
curl --fail-with-body --silent --show-error \
  "$PROXY_BASE_URL/auto_router/shadow_eval/$JOB_ID/rubric_results" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY"
```

分数端点允许代理管理员和管理员查看者访问。它返回总体以及每个路由器分支（arm）的联合分数分布。下面这个示例响应包含三组已打分的对比，其中一组的两个回答都没有满足评分规则。

```json
{
  "job_id": "example-job-id",
  "rubric": "Answer the question correctly and directly in at most three sentences.",
  "rubric_version": 1,
  "overall": {
    "group": "all",
    "graded_count": 3,
    "ungraded_count": 0,
    "grade_distribution": [
      {"real_grade": 1, "shadow_grade": 1, "turn_count": 1},
      {"real_grade": 5, "shadow_grade": 5, "turn_count": 2}
    ]
  },
  "by_router": [
    {
      "group": "your-auto-router",
      "graded_count": 3,
      "ungraded_count": 0,
      "grade_distribution": [
        {"real_grade": 1, "shadow_grade": 1, "turn_count": 1},
        {"real_grade": 5, "shadow_grade": 5, "turn_count": 2}
      ]
    }
  ]
}
```

| 分数 | 相对该任务评分规则的含义 |
| --- | --- |
| 1 | 不满足标准 |
| 2 | 只满足少量标准 |
| 3 | 大约满足一半标准 |
| 4 | 满足大部分标准 |
| 5 | 完全满足标准 |

`real_grade` 始终描述调用方收到的响应。`shadow_grade` 描述被复制的那份响应，包括在反向任务中也是如此。评审模型看到的是随机化的 A/B 标签，在分数写入之前会被映射回去。分数相同仍可能存在偏好的一方。

`graded_count` 统计两个分数都存在的对比。`ungraded_count` 统计缺少某个分数的成功偏好判定，例如由旧版 worker 写入的结果。这些行会被排除在 `grade_distribution` 之外，绝不会被当作零分或低分。对于包含多个路由器的任务，总体计数按每个请求与每个路由器分支各算一次对比。用 `by_router` 来比较各分支。

偏好结论、置信度摘要与评估错误仍通过现有的 `GET /auto_router/shadow_eval/{job_id}` 端点读取。分数无效或缺失会使整个评分规则判定失效，并产生一条已记录的评估错误，而不是一个成功的纯偏好判定。分数必须是从 1 到 5 的 JSON 整数。字符串、布尔值、浮点数和超出范围的值都会被拒绝。出错的那次评估会从分数分布中排除。对纯偏好任务，分数端点返回 HTTP 404。

### 回滚前先停止任务

在启动任何不支持评分规则的 worker 之前，先在所有已升级的 worker 上关闭该功能，停止每个正在运行的评分规则任务，并等待或清空它们进行中的评估。应用该开关需要重启或重新部署。你可以用管理员凭证通过现有端点停止每个任务。

```bash
curl --fail-with-body --silent --show-error -X POST \
  "$PROXY_BASE_URL/auto_router/shadow_eval/$JOB_ID/stop" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY"
```

在启动旧版 worker 之前，先清空或停止已升级的 worker。只等待大约 10 秒的任务缓存过期，并不能保证进行中的评估已经结束。仅靠功能开关无法保障回滚安全，因为旧版 worker 会忽略它。降级到不支持评分规则的版本时，评分规则任务无法不中断地继续。

## 在自己的提示词上评估 JEV

先用[测试路由](/docs/auto_router/setup#jev-分类器typesafe-ai)检查分层选择，再用影子评估对比实际回答。分类器与你的分层标签对得上，并不能说明所选模型回答得好。在把 JEV 与其他分类器做比较之前，先冻结你的评分规则与标签，并把分歧情况与正确率分开上报

[JEV 基准测试](https://docs.litellm.ai/blog//blog/jev-auto-router-benchmark)在人工编写的合成用例上测量了分类器延迟，以及按注册表（registry）定价的分类器成本。要评估一次部署，就应把分类器花费、下游补全、启用时的嵌入（embedding）调用，以及影子与评审请求都算进去。除了成功调用的平均值，还要记录回退率与 p95 延迟

JEV 会为 `typesafe/<model>` 分类器调用单独记录一条日志，并通过父请求的元数据归因。成功的 JEV 路由决策也会携带 `classifier_cost`，并从上报的路由器节省金额中扣除。这段元数据描述的是已经单独记账的分类器费用：汇总花费记录时不要重复计算。缺少用量数据或注册表中没有对应条目时，分类器成本就无从得知；请求被取消也不代表提供商的计费为零

## 切换之后的节省

![成本优化页面中的 Auto-Router 用量标签页](../../blog/autorouter_spend_visibility/auto-router-usage-tab.png)

- **按请求**：路由器选了哪个模型、为什么这么选，以及同一请求在所配置最难分层中最贵的模型上会花多少钱。两者的差额（扣除分类器调用费用后）会标记在该请求上。
- **汇总**：计入每日花费表，可按密钥、团队、标签和组织分头查看。
- **用量标签页**：预计节省总额、会话数与回合数、按回合类型划分的提示词缓存命中率。对 40 万个会话做 30 天窗口的查询，38 毫秒即可返回。
- **分类器成本**：只要记录了分类器成本，就会通过 `x-litellm-classifier-cost` 响应头按请求返回，包括一次成功的 JEV 分类。
- **诚实的基线**：续接回合按热缓存计价；切换之后的首次缓存写入会从节省中扣除，因此单条请求的节省可能显示为负数。计算公式与所有展示位置见[上报的节省金额](/docs/proxy/auto_routing#节省额报告)。

<NavigationCards
columns={2}
items={[
  {
    title: "AutoRouter：轻松看清你的节省金额",
    description: "用量标签页、按请求的分类器成本，以及针对你自己部署的预设匹配。",
    to: "https://docs.litellm.ai/blog/auto-router-spend-visibility",
  },
  {
    title: "决策日志",
    description: "每次路由决策输出一行可检索日志：原因、分层、分数、信号、所选模型。",
    to: "/docs/proxy/auto_routing#decision-log",
  },
]}
/>

## 解读单次决策

- 日志中每条经过路由的请求都以一张路由决策卡片开头：分层、原因（含 `jev_classifier`），以及实际服务的模型。
- 添加模型（Add Model）表单中的测试路由会显示同样的卡片，生产环境中遇到令人意外的决策时，可以用同一个提示词在表单里复现验证。
