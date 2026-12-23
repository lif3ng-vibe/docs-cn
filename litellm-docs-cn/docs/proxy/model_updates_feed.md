---
title: 订阅模型与价格更新
description: 通过 Slack 或任意 RSS 阅读器关注 models.litellm.ai 上的新模型、价格变动与弃用通知，并可按你在用的提供商和模型过滤。
---

# 订阅模型与价格更新

{/* keep-version-note */}

[models.litellm.ai](https://models.litellm.ai/) 基于[模型成本表（model cost map）](./model_cost_map)发布 RSS 订阅源，你可以在 Slack 或任意 RSS 阅读器中关注新模型、价格变动与弃用通知，而不必反复查看网站。所有订阅源均为公开，无需账号或密钥。

| 订阅源 | URL | 发布内容 |
|---|---|---|
| 更新日志 | `https://models.litellm.ai/changelog.xml` | 成本表中的每一处价格、新模型、新提供商、能力与弃用变更，并附指向提交的链接 |
| 新模型 | `https://models.litellm.ai/new-models.xml` | 最近加入成本表的 50 个模型及其价格 |
| 弃用 | `https://models.litellm.ai/deprecated-models.xml` | 在生效当日发布的提供商模型弃用信息 |
| 即将生效的弃用 | `https://models.litellm.ai/deprecated-models.xml?days=30` | 从今天起 30 天内（UTC）生效的弃用；参数可取 0 到 180 之间的任意整数 |

## 为你运行的模型构建订阅源

获取过滤后订阅源最快的方式，是使用更新日志页面上的构建器。

1. 打开 [models.litellm.ai/changelog](https://models.litellm.ai/changelog)，展开 **Build a feed for the models you run**。
2. 在 **Post** 下选择发布频率（每次变更、每个目录提交一条，或每 30 分钟、每小时、每 4 小时、每天一条），然后勾选你关心的变更类型，例如价格与弃用。全部不勾选则会得到精选摘要。
3. 勾选某个提供商即可关注其全部内容，也可以点击提供商名称，只勾选你在用的模型。使用 **Government clouds** 复选框可只关注 Bedrock GovCloud 或 Azure Government 的条目。
4. 点击 **Copy URL** 获取用于 RSS 阅读器的链接，或点击 **Copy Slack command** 获取用于 Slack 的命令。

提供商列表下方的标签（chip）会显示你正在关注的内容，以及该订阅源在过去 30 天会发送多少条消息，方便你在订阅前评估消息量。

## 订阅 Slack 频道

Slack 通过其 RSS 应用读取订阅源（参见 [Slack 官方指南](https://slack.com/help/articles/218688467-Add-RSS-feeds-to-Slack)）。先把该应用添加到你的工作区，然后在希望接收消息的频道里运行构建器生成的命令：

```text
/feed subscribe https://models.litellm.ai/changelog.xml?digest=1h
```

Slack 场景请使用带 `digest` 的订阅源。否则更新日志会为每条变更单独发一条消息，而一次目录更新就可能涉及数百个模型。`?digest=1h` 每小时发送一条消息，汇总该小时内的所有变更；`?digest=commit` 则每个成本表提交发送一条消息。在频道中运行 `/feed list` 可查看其订阅，运行 `/feed remove <id>` 可取消某一项。

## 在 RSS 阅读器中订阅

把上表中的任意订阅源 URL，或构建器生成的 URL，粘贴到阅读器的添加订阅源或订阅对话框中即可。Feedly、Inoreader、NetNewsWire、Thunderbird 以及其他支持 RSS 2.0 的阅读器都可以使用。条目 ID 在网站重建后保持不变，因此阅读器不会重复显示同一条变更。

## 手动过滤更新日志订阅源

构建器会写入以下查询参数，你也可以自行将它们添加到 `changelog.xml`。

| 参数 | 示例 | 效果 |
|---|---|---|
| `kind` | `?kind=price,deprecation` | 只保留这些变更类型，而不是默认的精选摘要：`price`、`model`、`provider`、`capability`、`deprecation`、`metadata` |
| `all` | `?all=anthropic,bedrock` | 这些提供商（按其 LiteLLM provider id 标识）上的所有变更 |
| `models` | `?models=openai:gpt-5.1,claude-opus-4-5` | 只保留这些模型；`provider:model` 把模型限定在单个提供商，不带前缀的模型名则会在所有提供商上跟踪该模型 |
| `cloud` | `?cloud=bedrock-gov,azure-gov` | 只保留 Bedrock 与 Azure 上的 GovCloud 条目 |
| `digest` | `?digest=1h` | 按时间窗口（`30m`、`1h`、`4h`、`1d`）或按提交（`commit`）合并为一条，而不是每条变更一条 |

`all` 与 `models` 可以叠加，因此 `?all=anthropic&models=openai:gpt-5.1` 会关注 Anthropic 上的全部内容，外加 OpenAI 上的 GPT-5.1。`kind` 与 `cloud` 会在该结果上进一步收窄，因此 `?all=bedrock&kind=price&digest=1d` 就是 Bedrock 价格变动的每日汇总。用相同的参数打开 `https://models.litellm.ai/changelog`，可以看到构建器已按该订阅源预填好。
