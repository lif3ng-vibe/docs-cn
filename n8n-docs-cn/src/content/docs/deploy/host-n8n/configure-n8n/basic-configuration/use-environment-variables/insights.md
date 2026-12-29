---
title: "洞察"
description: "通过环境变量为自托管 n8n 实例配置洞察指标收集。"
---


通过环境变量为自托管 n8n 实例配置洞察指标收集。

:::note
**基于文件的配置**

你可以为单个变量添加 `_FILE` 后缀，将其配置放在单独的文件中提供。详情请参阅[将敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

洞察（Insights）让实例所有者和管理员能够了解工作流随时间的运行表现。详情请参阅[洞察](/administer/observe-and-log/track-usage-with-insights/)。

:::caution
**存储与压缩阈值**

`N8N_INSIGHTS_COMPACTION_HOURLY_TO_DAILY_THRESHOLD_DAYS` 和 `N8N_INSIGHTS_COMPACTION_DAILY_TO_WEEKLY_THRESHOLD_DAYS` 设置在每次压缩步骤（从小时桶合并到天桶，再从天桶合并到周桶）之前，n8n 保留高分辨率洞察数据（按一小时一个桶存储的指标）的天数。这些天数在你的实例上配置。

调高这些值会推迟压缩，这会给 `insights_by_period` 增加更多行并提高数据库占用。它与保留策略的关系请参阅[洞察](/administer/observe-and-log/track-usage-with-insights/#disable-or-configure-insights-metrics-collection)。
:::

如果你在压缩期间遇到数据库负载问题，可以调整压缩运行的频率以及 n8n 每次运行处理的工作量：

* 调低 `N8N_INSIGHTS_COMPACTION_INTERVAL_MINUTES`，让压缩运行得更频繁。这可以减少两次运行之间累积的数据量。
* 调高 `N8N_INSIGHTS_COMPACTION_BATCH_DELAY_MILLISECONDS`，让批次之间等待更久。
* 调低 `N8N_INSIGHTS_COMPACTION_MAX_BATCHES_PER_RUN`，让每次运行处理更少的批次。
* 调低 `N8N_INSIGHTS_COMPACTION_MAX_RUNTIME_SECONDS`，让每次运行更早停止。

这些设置只控制压缩的工作量与调度，不会改变保留策略或各压缩步骤的期限阈值。

| 变量                                                     | 类型   | 默认值  | 说明                                                                                                                                              |
| -------------------------------------------------------- | ------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_DISABLED_MODULES`                                   | String | -       | 设为 `insights` 可为实例禁用该功能和指标收集。                                                                                                    |
| `N8N_INSIGHTS_COMPACTION_BATCH_SIZE`                     | Number | 500     | 单个批次中要压缩的原始洞察数据条数。                                                                                                              |
| `N8N_INSIGHTS_COMPACTION_BATCH_DELAY_MILLISECONDS`       | Number | 100     | 完整压缩批次之间的延迟（毫秒）。调大可让批次之间等待更久；设为 `0` 则跳过延迟。                                                                    |
| `N8N_INSIGHTS_COMPACTION_DAILY_TO_WEEKLY_THRESHOLD_DAYS` | Number | 180     | n8n 将每日洞察数据行压缩为每周数据行的期限（天）。                                                                                                |
| `N8N_INSIGHTS_COMPACTION_HOURLY_TO_DAILY_THRESHOLD_DAYS` | Number | 90      | n8n 将每小时洞察数据行压缩为每日数据行的期限（天）。                                                                                              |
| `N8N_INSIGHTS_COMPACTION_INTERVAL_MINUTES`               | Number | 60      | 压缩运行的间隔（分钟）。调低可让压缩运行得更频繁，并减少两次运行之间累积的数据量。                                                                |
| `N8N_INSIGHTS_COMPACTION_MAX_BATCHES_PER_RUN`            | Number | 1000    | 单次运行处理的最大压缩批次数量。调低可让每次运行处理更少的批次；设为 `0` 则不限制。                                                               |
| `N8N_INSIGHTS_COMPACTION_MAX_RUNTIME_SECONDS`            | Number | 300     | 单次压缩运行的最长运行时间（秒）。调低可让每次运行更早停止；设为 `0` 则不限制。                                                                   |
| `N8N_INSIGHTS_FLUSH_BATCH_SIZE`                          | Number | 1000    | 刷新前缓冲区中可保留的最大洞察数据条数。                                                                                                          |
| `N8N_INSIGHTS_FLUSH_INTERVAL_SECONDS`                    | Number | 30      | n8n 将洞察数据刷入数据库的间隔（秒）。                                                                                                            |
| `N8N_INSIGHTS_MAX_AGE_DAYS`                              | Number | 365     | n8n 在清理前保留已压缩洞察数据的天数。最大值为 730（两年）。                                                                                      |
| `N8N_INSIGHTS_PRUNE_CHECK_INTERVAL_HOURS`                | Number | 24      | 实例检查并删除超过有效最大保留期的洞察数据的频率（小时）。                                                                                        |

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)

