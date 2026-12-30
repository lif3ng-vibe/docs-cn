---
sidebar_label: "团队与访问"
description: "LiteLLM Router 如何把团队部署、访问组、访问窗口与 PTU 份额应用到每个请求上。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 团队与访问

{/* keep-version-note */}

代理用一个路由器服务多个团队，而并非每份部署对每个人都开放。四条规则决定调用方可以使用模型组中的哪些部署。它们都在解析期间和解析之后立即运行，先于任何健康或负载过滤器，因此调用方无权使用的部署绝不会出现在调用方的候选、错误或回退里。

![解析出的部署依次经过访问窗口、访问组、团队部署与 PTU 份额，然后才进入健康与负载过滤器](../img/teams-and-access-1.svg)

调用方的事实随请求进来：`team_id`、调用方是否为代理管理员，以及该密钥和团队可用的模型。代理从发起请求的密钥中把这些填好。

## 团队部署

带 `model_info.team_id` 的部署属于一个团队。只有携带该团队 id 的请求才能使用它，其他所有人的挑选都会跳过它。团队部署还可以带 `model_info.team_public_model_name`，即团队成员调用它时使用的名字。来自团队成员、请求该名字的调用会解析到团队的部署，即使没有任何模型组叫这个名字。

<Tabs groupId="router-config">
<TabItem value="sdk" label="SDK">

```python
from litellm import Router

router = Router(
    model_list=[
        {
            "model_name": "team-a-gpt-4o-ft",  # the internal group name
            "litellm_params": {"model": "azure/ft-gpt-4o-team-a"},
            "model_info": {
                "team_id": "team-a",
                "team_public_model_name": "gpt-4o",  # what the team asks for
            },
        }
    ]
)

# The SDK has no keys, so the caller states its team on each request.
await router.acompletion(
    model="gpt-4o",
    messages=[{"role": "user", "content": "hi"}],
    metadata={"user_api_key_team_id": "team-a"},
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
- model_name: team-a-gpt-4o-ft          # the internal group name
  litellm_params: {model: azure/ft-gpt-4o-team-a, ...}
  model_info:
    team_id: team-a
    team_public_model_name: gpt-4o      # what team-a's members ask for
```

代理从调用方的虚拟密钥中取出团队。

</TabItem>
</Tabs>

当请求的模型组同时有团队部署和共享部署时，调用方自己团队的部署排在前面。不带团队信息的代理管理员可以按名称触达团队部署，前提是这些部署都属于同一个团队。如果分属多个团队，挑选会失败，因为无从判断指的是哪个团队。

## 访问组

`model_info.access_groups` 列出部署所属的访问组。密钥或团队可以按访问组获得授权，而不是按模型名。当调用方只能通过访问组触达所请求的模型时，路由器把调用方限制在这些组内的部署上。于是两个"都有 gpt-4o"的密钥可以被送到它的不同部署上。

## 访问窗口

`model_info.access_windows` 在每天的一个自然时间窗口内为某些团队保留一份部署，例如一份在某个团队工作时段内由它专用的预配部署。

<Tabs groupId="router-config">
<TabItem value="sdk" label="SDK">

```python
deployment = {
    "model_name": "gpt-4o",
    "litellm_params": {"model": "azure/gpt-4o-reserved"},
    "model_info": {
        "access_windows": [
            {
                "start": "09:00",
                "end": "17:00",
                "timezone": "America/New_York",
                "team_ids": ["team-a"],
            }
        ]
    },
}
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
model_info:
  access_windows:
    - start: "09:00"
      end: "17:00"
      timezone: America/New_York
      team_ids: [team-a]
```

</TabItem>
</Tabs>

窗口生效期间，`team_ids` 之外的调用方看不到这份部署。窗口之外，所有人都能看到。当一个组的所有部署此刻都为别人保留时，挑选会失败，并报出一个点名该窗口的错误，而不是笼统的"没有部署"。

## PTU 份额

`model_info.ptu_shares` 把一份预配部署按团队拆分，是一个从团队 id 到整数 PTU 数量的映射。它还需要 `ptu_count`、`cost_per_ptu_per_hour` 与 `ptu_effective_from`，否则该部署通不过校验。带份额的部署只服务持有份额的团队。在组的任一部署上持有份额的团队会被限制在这些部署上；没有份额的团队只会看到未被拆分的部署。

<Tabs groupId="router-config">
<TabItem value="sdk" label="SDK">

```python
deployment = {
    "model_name": "gpt-4o",
    "litellm_params": {"model": "azure/gpt-4o-ptu"},
    "model_info": {
        "ptu_count": 150,
        "cost_per_ptu_per_hour": 1.0,
        "ptu_effective_from": "2026-01-01T00:00:00Z",
        "ptu_shares": {"team-a": 100, "team-b": 50},
    },
}
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
model_list:
  - model_name: gpt-4o
    litellm_params: {model: azure/gpt-4o-ptu, ...}
    model_info:
      ptu_count: 150
      cost_per_ptu_per_hour: 1.0
      ptu_effective_from: "2026-01-01T00:00:00Z"
      ptu_shares:
        team-a: 100
        team-b: 50
```

</TabItem>
</Tabs>

## 回退遵循同样的规则

到另一个模型组的回退，会为同一个调用方解析目标名称，因此同样的规则也适用于目标。在跨组回退之前，路由器还会检查该调用方究竟能否使用目标组、调用方的预算是否允许（`fallback_access_check` 与 `fallback_budget_check`）。调用方无权使用的目标会被跳过，参见[重试、回退与冷却](reliability.md)。
