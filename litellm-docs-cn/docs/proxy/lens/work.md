---
title: 工作分解
description: 按花费、Token 数或会话数比较工作类型和模型。打开一个类别，查看它背后的会话。
---

import {ReportScreenshot as LensScreenshot} from '@site/src/components/LensReports';

# 工作分解

{/* keep-version-note: Lens ships independently of the LiteLLM gateway. */}

在 Internal 视图中，打开 **Work**。选择 **Work type** 和 **Spend**，可以看到所选用户或团队中哪些活动花费最多。切换到 **Sessions**，可以看到人们最常进行哪些活动

<LensScreenshot src="/img/lens/company-work-demo.png" alt="In the Work breakdown with Demo data on, code review accounts for 31.4% of spend across 32 sessions. Debugging has more sessions and a smaller share." maxWidth="min(100%, 960px)" />

选择一个工作类型即可打开它的[追踪记录](./traces.md#%E6%A3%80%E6%9F%A5%E4%B8%80%E6%AC%A1%E8%BF%90%E8%A1%8C)。日期范围和用户或团队的选择会自动沿用。要比较模型，选择 **Model**，然后按 **Spend**、**Tokens** 或 **Sessions** 排序

要用这些工作类型为将来的请求做路由，请[根据你的流量构建一个自动路由器](./autorouter.md)。

## 选择工作类别

在分析模型设置好之前，**Work** 会一直处于锁定状态。工作区管理员可以打开 **Settings > Analysis models > Configure models**，选择四个模型角色并保存。Lens 使用 **Decision model** 按工作类型对会话进行分类

工作区管理员可以在 **Work** 中选择 **Edit categories**，开启或关闭某个类别，或者输入 **New category** 并选择 **Add**。然后选择 **Save categories**。对于不属于已启用类别的其他工作，Lens 会归入 **Other**
