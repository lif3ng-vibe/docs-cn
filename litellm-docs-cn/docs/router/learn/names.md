---
sidebar_label: "名称解析"
description: "LiteLLM Router 如何通过别名、通配、路由组、团队名称、部署 id 与默认值解析请求的名称。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 名称如何找到部署

{/* keep-version-note */}

请求会指名一个模型，而这个名称不一定是模型组。它可以是别名、通配匹配、路由组、团队自己对某模型的称呼，或部署 id。解析把名称变成可以服务这个调用方的部署列表，供后续步骤使用。解析在每次挑选开始时都会运行，所以重试或回退会再次解析名称。

## 名称的种类

| 名称 | 示例 | 请求中的写法 | 解析为 |
| --- | --- | --- | --- |
| 模型组 | `gpt-4o` | `gpt-4o` | 具有该 `model_name` 的部署 |
| 别名 | `model_group_alias={"gpt-4": "gpt-4o"}` | `gpt-4` | 目标组。`{"model": "gpt-4o", "hidden": true}` 还会在模型列表中隐藏该别名 |
| 路由组 | `routing_groups=[{"group_name": "fast", "models": [...]}]` | `fast` | 每个成员组的全部部署，参见[策略、路由组与子路由器](strategies.md) |
| 通配 | `model_name` 为 `openai/*` 的部署，参见[通配](#wildcards) | `openai/gpt-4o-mini` | 该部署，请求的模型会填进它的参数 |
| 团队公开名称 | `model_info` 中的 `team_public_model_name`，参见[团队与访问](teams_and_access.md#team-deployments) | `my-gpt` | 该团队的部署，仅对该团队成员生效 |
| 部署 id | `gpt-4o-eastus` | `gpt-4o-eastus` | 那一个部署，即使它正在冷却也会被服务 |
| 指名部署 | 某部署的 `litellm_params.model` | `azure/gpt-4o`，并带 `specific_deployment=True` | litellm 模型恰好等于该名称的部署 |
| 其他任何名称 | | `unknown-model` | 若设置了 `default_deployment` 则用它，否则用 `default_fallbacks` 的第一个模型组，否则报错 |

## 解析顺序

这些检查按固定顺序运行，第一个命中的生效。

![名称按顺序解析：specific_deployment、部署 id、别名、路由组、已配置的组，然后是 litellm 模型名、第一个 default_fallbacks 组，或报错](../img/names-1.svg)

每条路径上都有两条规则。作为子路由器标记的部署（如 `auto_router/...`）永远不会被返回，因为它们本就不是用来调用的。当下被访问窗口预留给其他团队的部署会被扣住，参见[团队与访问](teams_and_access.md)。

## 别名

别名把一个名称映射到模型组。别名来自路由器的 `model_group_alias` 与进程的模型别名映射表，后者由路由器通过动态配置读取。解析会先做别名替换，再查其他任何东西，所以别名也可以指向路由组。尝试结果向调用方上报的仍然是请求时的名称。

## 通配

`model_name` 含 `*` 的部署（如 `openai/*` 或 `anthropic/claude-*`）可以服务它匹配到、且没有任何模型组认领的任意名称。注册表把模式按从最具体到最泛化排序，所以 `anthropic/claude-3-*` 优先于 `anthropic/*`。匹配到的部分会代入部署的 `litellm_params.model`：`model_name: openai/*` 且 `model: openai/*` 的部署服务 `openai/gpt-4o-mini` 请求时，实际调用 `openai/gpt-4o-mini`。通配只对不是已配置模型组的名称做检查，所以已配置的组总是胜过同样能匹配它的模式。按原样拼写没有任何团队通配能匹配的裸名称，会再带上它的提供商前缀试一次，因此 `gpt-4o-mini` 也能匹配某个团队的 `openai/*`。

<Tabs groupId="router-config">
<TabItem value="sdk" label="SDK">

```python
from litellm import Router

router = Router(
    model_list=[
        {"model_name": "openai/*", "litellm_params": {"model": "openai/*"}},
    ]
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
model_list:
  - model_name: openai/*
    litellm_params:
      model: openai/*
```

</TabItem>
</Tabs>

## 部署 id

一个不是模型组但确实是部署 id 的名称会解析到那一个部署。即使它正在冷却，路由器也会服务它，并跳过策略——因为没有可挑的。调用方就是这样把请求钉在单个部署上的。

## 默认部署与默认回退

`default_deployment` 是一个能服务其他任何手段都没匹配到的名称的部署，并会代入请求的模型。没有它时，解析不出任何结果的名称会尝试 `default_fallbacks`（兜底回退列表），解析到它的第一个模型组。如果这个列表也是空的，挑选就会失败，报错说明该模型没有配置部署。

## 解析结果

解析返回三样东西：部署列表、命中的名称种类，以及尝试上报的模型组。对别名或路由组来说，这个模型组就是请求时的名称，因此响应头与日志显示的是调用方要的东西，而部署来自目标。[如何挑选部署](selection.md)从这里接手。
