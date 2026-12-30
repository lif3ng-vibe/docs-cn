---
title: "洞察"
description: "查看团队或用户可以在哪些地方减少花费、Lens 如何估算节省金额，以及每条建议背后有哪些已记录会话作为支撑。"
---

import {ReportScreenshot as LensScreenshot} from '@site/src/components/LensReports';

# 洞察

{/* keep-version-note: Lens ships independently of the LiteLLM gateway. */}

在 **Internal**（内部）视图中，打开 **Insights**（洞察）。Lens 会按预估节省的金额，为所选人员和日期范围对建议排序。展开一条建议，可以查看 Lens 是如何为其定价的，以及这项估算由哪些团队构成。

<LensScreenshot src="/img/lens/company-insights-demo.png" alt="Insights ranks potential savings in demo data. An expanded suggestion shows the estimate by team and a link to supporting traces." maxWidth="min(94%, 960px)" />

## 判断一项改动是否值得

在这个例子中，Lens 估算改用更便宜的模型可以在 92 条追踪记录上节省 2,670 美元。选择 **View supporting traces**，挑几个有代表性的任务，在建议的模型上试跑，并在更改 Agent 的模型之前确认回答仍能满足你的要求。

**Estimated savings**（预估节省）会处理重叠情况：当同一笔花费同时符合多条建议时，Lens 对这笔花费只计入其中最大的那个估算值。

## 哪些建议会出现？

在工作区管理员于 **Settings > Analysis models** 中设置好四个分析模型之前，**Insights** 会保持锁定。当已记录流量具备每条估算所需的用量和定价数据时，Lens 会标记出计费的失败调用、重复出现的未缓存指令，以及体积较大的工具结果。分析模型还会识别出可以批量执行的离线工作，以及值得尝试改用更便宜模型的例行工作。

对于 **Fetch large tool results in smaller pages** 这条建议，看看 Agent 实际用到了工具响应中的多少内容。如果第一页就能回答问题，就尝试只在需要时才获取下一页。每次都获取所有页会降低预估的节省金额。
