---
sidebar_label: "部署与模型组"
description: "LiteLLM Router 的部署与模型组分别是什么、路由器会读取哪些字段，以及部署如何获得自己的身份标识。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 部署与模型组

{/* keep-version-note */}

路由器路由到的一切都是部署（deployment），而每个请求请求的都是一个名称，这个名称通常是一个模型组（model group）。本页解释这两者，列出路由器自身会读取的部署字段，并展示部署如何获得自己的身份标识。

## 部署

部署是一个能为模型提供服务的地方，比如 `eastus` 区域的一个 Azure OpenAI 资源、某个 AWS 账号里的一个 Bedrock 模型，或某个 URL 后面的一套 vLLM 集群。它是 `model_list` 中的一条记录——SDK 用户把它传给 `Router()`，代理用户在 `config.yaml` 里配置它。

<Tabs groupId="router-config">
<TabItem value="sdk" label="SDK">

```python
import os
from litellm import Router

router = Router(
    model_list=[
        {
            "model_name": "gpt-4o",  # 调用方请求的模型组
            "litellm_params": {  # 提供商调用的参数
                "model": "azure/gpt-4o-eastus",
                "api_base": "https://eastus.example.openai.azure.com",
                "api_key": os.environ["AZURE_EASTUS_KEY"],
                "rpm": 600,
                "order": 1,
            },
            "model_info": {"id": "gpt-4o-eastus"},  # 关于该部署的元数据
        }
    ]
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
model_list:
  - model_name: gpt-4o            # 调用方请求的模型组
    litellm_params:               # 提供商调用的参数
      model: azure/gpt-4o-eastus
      api_base: https://eastus.example.openai.azure.com
      api_key: os.environ/AZURE_EASTUS_KEY
      rpm: 600
      order: 1
    model_info:                   # 关于该部署的元数据
      id: gpt-4o-eastus
```

</TabItem>
</Tabs>

![一个部署及其两个组成部分：litellm_params 是提供商调用的参数，model_info 是它的元数据](../img/deployments-and-model-groups-1.svg)

`litellm_params` 主要存放提供商调用的参数，部署被选中时路由器会原样透传这些参数。路由器自己会读取其中少数几个字段。

| 字段 | 路由器如何使用它 |
| --- | --- |
| `weight`、`rpm`、`tpm` | 供 `simple-shuffle` 加权使用，按这个优先顺序生效。`rpm` 和 `tpm` 同时也是用量感知策略与调用前检查的限额 |
| `order` | 组内优先级，数值越小越优先。参见[部署是如何被选中的](selection.md) |
| `tags` | 开启标签过滤时，它服务哪些带标签的请求 |
| `use_in_pass_through` | [透传路由](../../pass_through/intro.md)能否使用它 |
| `timeout`、`stream_timeout` | 该次尝试的超时时间，优先级高于路由器的超时设置 |
| `max_parallel_requests` | 同一时刻它上面最多可并行多少次尝试 |

`model_info` 是元数据。路由器会读取谁可以使用该部署（`team_id`、`access_groups`、`access_windows`、`ptu_shares`，参见[团队与访问控制](teams_and_access.md)）、管理员是否暂停了它（`blocked`），以及它如何进入冷却（`cooldown_time`、`allowed_fails`、`allowed_fails_policy`，参见[重试、回退与冷却](reliability.md)）。其余内容会按原样保留，并回交给读取注册表的调用方。

## 身份标识

`model_info.id` 是部署的身份标识。冷却、失败计数、用量与健康检查结果都以它为键，变更集也用它来替换或删除部署。如果配置里没有写它，路由器会用 `deployment_id()` 推导一个：对模型组名称以及每个 `litellm_params` 键值（按顺序）做一次 SHA-256。相同的配置在每个 worker 上都会得到相同的 ID，这正是 worker 之间能共享路由状态的原因。两条具有相同 ID 的记录会同时留在组内并共享这些状态，而按 ID 查找时返回后写入的那条。

## 部署如何构建

路由器按顺序从配置构建部署。对每条记录，它会解析 `os.environ/` 密钥引用、校验该记录、解析服务它的提供商，然后登记它。带 `organization` 列表的记录会为每个组织各生成一个部署。一条记录一旦被接受就立即进入注册表，因此后面的记录能看到前面的记录，出错时也会准确指向引发问题的那条记录。构建失败的记录会被跳过，其余记录照常构建。

![对每条 model_list 记录，路由器先解析密钥、校验记录、找到提供商并登记，然后为它分配 ID 并加入注册表](../img/deployments-and-model-groups-2.svg)

## 模型组

模型组是所有共享同一个 `model_name` 的部署。调用方只会请求一个组，而不会请求某个部署，路由器再从组内挑选一个部署。负载均衡、重试和冷却都发生在单个组内部，回退则把请求从一个组转移到另一个组。

![一个 gpt-4o 请求到达由三个部署、两个 order 组成的 gpt-4o 模型组，随后回退到 claude-sonnet 模型组](../img/deployments-and-model-groups-3.svg)

组的大小会在几处影响行为。在只有一个部署的组里：429 不会把唯一的部署置入冷却，认证错误不会被重试，默认错误率规则也会放过这个孤零零的部署，除非它见过 1,000 个请求且全部失败。这些规则的存在是因为，把唯一的部署冷却掉会让该组的每个请求都失败。细节见[重试、回退与冷却](reliability.md)。

## 注册表

所有部署都存放在注册表中——这是路由器持有的一个不可变、带索引的快照。它按 ID、模型组、别名、通配模式和团队建立索引，并携带一个每次变更都会递增的版本号。每次变更都会替换整个快照，因此已经读过注册表的请求在变更落地期间仍能看到一致的视图。路由器之外的代码通过 `router.registry()` 读取它，通过 `router.apply()` 修改它，参见[入口点](../api_reference/entry_points.md)。
