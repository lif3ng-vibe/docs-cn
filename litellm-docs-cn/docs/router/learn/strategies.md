---
sidebar_label: "策略与子路由器"
description: "LiteLLM Router 的策略、路由组、子路由器与路由插件如何选出一份部署或一个模型组。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 策略、路由组与子路由器

{/* keep-version-note */}

当过滤器留下了一份可以服务请求的部署清单后，就由一个策略从中挑出一份。路由组让不同的模型组使用不同的策略，而子路由器则在此之前决定请求应去往哪个模型组。本页涵盖这三者，外加自定义策略与路由插件。

![一个请求由子路由器路由到某个模型组，经解析与过滤后，由所选策略挑出一份部署](../img/strategies-1.svg)

## 策略

| 策略 | 挑选方式 | 读取内容 |
| --- | --- | --- |
| `simple-shuffle`（默认） | 一份按权重随机挑选的部署 | 逐请求权重，其次 `weight`，再次 `rpm`，再其次 `tpm`，都没有则均匀随机 |
| `least-busy` | 在途请求最少的部署 | 在途计数器 |
| `usage-based-routing-v2` | 本分钟 tpm 最低且仍在自身 tpm 与 rpm 之内的部署 | 每分钟用量计数器 |
| `usage-based-routing` | 上述策略的 v1 版本，为旧配置保留 | 每分钟用量 |
| `latency-based-routing` | 近期延迟最低（流式场景为首个 Token 时间）且在缓冲区内的部署 | 延迟样本 |
| `cost-based-routing` | 仍在自身限额之内、最便宜的部署 | 模型成本映射、用量 |
| `lar1` | 按调用方的置信度等级挑选部署，阈值来自 `routing_strategy_args` | 请求上的 `metadata.lar1` |

`simple-shuffle` 不需要状态。其他策略各自维护计数器，由 litellm 的日志回调喂入。每个策略都在过滤器之后运行，因此它只会看到过滤器已经放行的部署。

### `simple-shuffle` 中的权重

![simple-shuffle 如何确定权重：逐请求权重，否则 weight，否则 rpm，否则 tpm，否则均匀随机](../img/strategies-2.svg)

在任一候选上取值为止的第一个正值的来源，会被用于全部候选，而没有设置该来源的候选项权重为 0。逐请求权重来自密钥或团队级别的 `router_settings`，代理把它们以 `{model_group: {deployment_id: weight}}` 的形式放到请求上。这样一个团队就可以把某个组的大部分流量送到一份部署上，而其他所有团队仍走全局分配，无需为每个团队单独建一个路由器。SDK 没有密钥和团队来承载这些设置，因此 SDK 调用方直接在调用上传入同样的映射。

<Tabs groupId="router-config">
<TabItem value="sdk" label="SDK">

```python
await router.acompletion(
    model="gpt-4o",
    messages=[{"role": "user", "content": "hi"}],
    _router_weights={"gpt-4o": {"gpt-4o-eastus": 9, "gpt-4o-westus": 1}},
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

参见[密钥与团队路由器设置](../../proxy/keys_teams_router_settings.md)。

</TabItem>
</Tabs>

## 哪种策略生效

![哪种策略生效：请求的 routing_strategy，否则路由组的，否则路由器的，否则 simple-shuffle](../img/strategies-3.svg)

逐请求的 `routing_strategy` 优先。代理会从密钥或团队的 `router_settings` 转发它，SDK 调用方则在调用上传 `routing_strategy=`。其次是已解析名称所属路由组的策略，再次是路由器自身的 `routing_strategy`。有状态的策略按作用域分别保存状态，因此两个路由组使用同一策略也不会混用各自的计数器。

## 路由组

路由组是一组有名字的模型组，并带有自己的策略。

<Tabs groupId="router-config">
<TabItem value="sdk" label="SDK">

```python
from litellm import Router

router = Router(
    model_list=model_list,
    routing_groups=[
        {
            "group_name": "fast",
            "models": ["gpt-4o-mini", "claude-haiku"],
            "routing_strategy": "latency-based-routing",
        },
        {
            "group_name": "tiers",
            "models": ["gpt-4o-ptu", "gpt-4o-paygo"],
            "routing_strategy": "priority",
            "model_priorities": {"gpt-4o-ptu": 1, "gpt-4o-paygo": 2},
        },
    ],
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
router_settings:
  routing_groups:
    - group_name: fast
      models: [gpt-4o-mini, claude-haiku]
      routing_strategy: latency-based-routing
    - group_name: tiers
      models: [gpt-4o-ptu, gpt-4o-paygo]
      routing_strategy: priority
      model_priorities: {gpt-4o-ptu: 1, gpt-4o-paygo: 2}
```

</TabItem>
</Tabs>

路由组的名字是可调用的。请求 `fast` 会解析到两个成员的部署，并在其中做基于延迟的路由。直接请求 `gpt-4o-mini` 同样会走基于延迟的路由，因为这个模型组属于 `fast`。凡是没有加入已配置路由组的模型组，都属于隐式的默认路由组，它使用路由器的 `routing_strategy`。

优先级组是例外。它不按自己的策略挑选，而是把每个成员的优先级作为其部署的 `order` 来提供，因此只要优先级 1 还有健康部署，order 过滤器就会把所有流量送到那里，一旦失败，order 回退会沿优先级依次下行。order 过滤器参见[如何挑选部署](selection.md)，order 回退参见[重试、回退与冷却](reliability.md)。

## 子路由器

语义自动路由器、复杂度路由器、质量路由器、自适应路由器与 Switchyard 都是子路由器。它们在名称解析之前，选择应由哪个模型组服务请求。每个子路由器都配置成一份部署，其 `litellm_params.model` 以 `auto_router/` 开头。`auto_router/complexity_router...`、`auto_router/quality_router...`、`auto_router/adaptive_router...` 与 `auto_router/switchyard...` 分别选中那四个路由器；`auto_router/` 下的其他名字选中的是语义自动路由器。请求该部署的 `model_name` 就会运行对应的子路由器。

| 子路由器 | 依据 |
| --- | --- |
| 自动路由器 | 提示词与每条路由所配置示例提示词的嵌入相似度有多接近 |
| 复杂度路由器 | 提示词看起来有多难，把简单提示词送到更便宜的组 |
| 质量路由器 | 提示词的复杂度映射到一个质量档位，再选路由偏好匹配该档位的模型 |
| 自适应路由器 | 请求的类型（代码、写作、推理等），以及一个从历史响应中学习哪类请求用哪个模型最好、并与成本权衡的 bandit |
| [Switchyard](../../auto_router/optimize_classifier.md#use-nvidia-nemo-switchyard) | 智能体近期的工具调用与结果，不确定的轮次可选配一个评审模型 |

![请求 smart 进入自动路由器，它对提示词分类并返回 gpt-4o-mini，随后路由器在该组内挑选](../img/strategies-4.svg)

路由器在每次挑选、解析之前询问一次子路由器，并解析它返回的模型组。该尝试上报的模型组仍是请求的名称 `smart`，因此响应头和消费日志显示的是调用方请求的东西。标记部署会从所有候选清单中剔除，因此永远不会被直接调用。调用方能否使用属于某团队的子路由器，取决于代理的团队检查，路由器会就此询问代理。

会话绑定发生在同一点：属于某编码会话的请求，可以被绑定到到目前为止服务该会话的模型组。

## 路由插件

`Router(plugins=[...])` 接受路由插件：这类对象审视一个请求，收窄可以服务它的模型组或部署，或者附加信号供后续阶段读取。插件在预路由阶段运行，随后路由器只保留它们留下的模型的部署。

## 自定义策略

用 `CustomRoutingStrategyBase` 调 `router.register_plugin(strategy)` 并不会插入到策略这一步，而是替换整个挑选过程。路由器按原样服务自定义策略返回的部署，不经过解析、过滤，也不用自带的策略。自定义策略甚至可以返回注册表中不存在的部署。`lar1` 就是这样工作的。参见[入口点](../api_reference/entry_points.md)。
