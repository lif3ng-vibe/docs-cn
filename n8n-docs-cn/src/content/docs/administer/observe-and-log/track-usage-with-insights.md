---
title: "用洞察跟踪使用情况"
description: "洞察（Insights）"
---


洞察（Insights）

洞察让实例所有者和管理员能够了解工作流随时间的运行表现。该功能由三部分组成：

* [**洞察摘要横幅**](#insights-summary-banner)：在 **Overview** 空间顶部展示你实例最近 7 天的关键指标。
* [**洞察仪表盘**](#insights-dashboard)：更详细的可视化拆解，包含按工作流细分的指标和历史对比。
* [**节省时间（工作流 ROI）**](#setting-the-time-saved-by-a-workflow)：对每个工作流，你可以选择设置一个固定的节省时间，或者基于该工作流实际走过的执行路径动态计算节省时间。

:::note
**功能可用性**

展示最近 7 天活动的洞察摘要横幅可用于：

* **n8n Cloud**：所有套餐
* **自托管**：所有版本

洞察仪表盘可用于：

* **n8n Cloud**：Pro、企业版
* **自托管**：Business、企业版
  :::

## 洞察摘要横幅 <a id="insights-summary-banner"></a>

n8n 会为洞察摘要横幅和仪表盘收集多项指标，包括：

* 生产执行总数（不含子工作流执行和手动执行）
* 失败的生产执行总数
* 生产执行失败率
* 节省时间（当至少一个已激活工作流设置了该指标时）
* 平均运行时长（包含所有等待节点的等待时间）

## 洞察仪表盘 <a id="insights-dashboard"></a>

从侧边导航进入 **Insights** 区域。摘要横幅中的每项指标也可以点击，会跳转到对应的图表。

洞察仪表盘还有一张表格，展示每个工作流各自的洞察数据，包括生产执行总数、失败的生产执行数、失败率、节省时间和平均运行时长。

## 洞察时间周期 <a id="insights-time-periods"></a>

默认情况下，洞察摘要横幅和仪表盘显示一个滚动 7 天窗口，并与上一周期对比，以识别各项指标的增减。在仪表盘上，付费套餐还会显示其他日期范围的数据：

* **n8n Cloud Pro**：7 天和 14 天
* **自托管 Business**：24 小时、7 天、14 天和 30 天
* **n8n Cloud 企业版与自托管企业版**：24 小时、7 天、14 天、30 天、90 天、6 个月和 1 年

## 设置工作流的节省时间 <a id="setting-the-time-saved-by-a-workflow"></a>

对每个工作流，你都可以跟踪它为你节省了多少时间。这项设置能帮你算出：自动化一个流程随时间累积省下的时间，与手动完成同样任务或流程所需投入的对比。

配置完成后，n8n 会根据生产执行的次数计算该工作流为你节省的时间，并显示在摘要横幅和洞察仪表盘上。

计算节省时间有两种方法可选：

### 固定节省时间 <a id="fixed-time-saved"></a>

使用固定节省时间时，你设置一个单一的时间值，它对该工作流的每一次生产执行都适用，无论执行走到哪条路径。

配置固定节省时间：

1. 进入该工作流
2. 选择右上角的三点菜单，选择 **Settings**
3. 在 **Estimated time saved** 下拉框中选择 **Fixed**
4. 输入每次执行所节省的工作分钟数
5. 保存你的设置

### 动态节省时间 <a id="dynamic-time-saved"></a>

动态节省时间基于实际走过的执行路径计算节省的时间，适用于不同执行路径节省时间不同的工作流。

配置动态节省时间：

1. 进入该工作流
2. 选择右上角的三点菜单，选择 **Settings**
3. 在 **Estimated time saved** 下拉框中选择 **Dynamic**
4. 保存你的设置
5. 在工作流中节省时间的位置添加 **Time Saved**（节省时间）节点
6. 对每个 Time Saved 节点进行配置：
   * **Time saved**：节省的时间量（分钟）
   * **Calculation mode**：选择对执行中的所有条目只计算一次节省时间，还是按条目计算（后者会用节省的分钟数乘以输入条目的总数）

使用动态节省时间时，n8n 会把该次工作流运行中所有被执行的 Time Saved 节点的时间加总，得到该次执行的总节省时间。

:::note
**子工作流与错误工作流支持**

节省时间跟踪目前只对父工作流生效。子工作流的节省时间目前不受支持，未来版本计划支持。错误工作流的执行不会计入节省时间，尽管 n8n 会把它们计入其他洞察指标。
:::

## 关闭或配置洞察指标收集 <a id="disable-or-configure-insights-metrics-collection"></a>

如果你自托管 n8n，可以使用[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/insights/)关闭或配置洞察与指标收集。

默认情况下，n8n 会把压缩后的洞察数据保留 365 天（`N8N_INSIGHTS_MAX_AGE_DAYS`）。保留期上限为 730 天（两年）；想要更短的窗口就设一个更小的数字。要彻底关闭洞察收集，请设置 `N8N_DISABLED_MODULES=insights`（参见[环境变量页面](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/insights/)）。

:::note
**自托管升级**

在旧版本中，清理（pruning）可能遵循由许可证决定的默认值（通常是 180 天）。现在由 `N8N_INSIGHTS_MAX_AGE_DAYS` 控制清理（默认 365）。如果你想要接近旧默认值的保留窗口，请设置 `N8N_INSIGHTS_MAX_AGE_DAYS=180`。
:::

n8n 以一小时粒度存储最近的洞察数据，随后把较旧的数据压缩成按天和按周的汇总。压缩时机、批次上限、运行时长和延迟可以使用 [Insights 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/insights/)来控制。

把这些阈值提高到默认值之上会让细粒度数据保留得更久。这会给 `insights_by_period` 增加更多行，比单独调大 `N8N_INSIGHTS_MAX_AGE_DAYS` 占用更多数据库空间。如果你只是需要更长的保留窗口，请优先调大 `N8N_INSIGHTS_MAX_AGE_DAYS`。

## 洞察常见问题 <a id="insights-faqs"></a>

### n8n 用哪些执行来计算洞察横幅和仪表盘中的数值？ <a id="which-executions-do-n8n-use-to-calculate-the-values-in-the-insights-banner-and-dashboard"></a>

洞察从生产执行中收集数据，例如由定时器或 Webhook 触发的已发布工作流的执行。这包括错误工作流的执行，但不包括手动（测试）执行和子工作流执行。

n8n 会把错误工作流执行自身的结果和运行时长记在错误工作流头上，而不是失败的那个工作流头上。这会影响执行总数、失败指标和平均运行时长。从 n8n 2.23.0 起，错误工作流执行不再计入节省时间。

### 升级到带洞察功能的版本时，n8n 会使用历史执行数据吗？ <a id="does-n8n-use-historic-execution-data-when-upgrading-to-a-version-with-insights"></a>

只有在你更新到 n8n 1.89.0（首个受支持的版本）之后，n8n 才开始为洞察收集数据。这意味着它只报告从那个时点之后的执行，你不会在洞察中看到更早时期的执行数据。

## 相关资源

* [观测与日志](/administer/observe-and-log/)
* [将日志流式输出到外部系统](/administer/observe-and-log/stream-logs-to-external-systems/)
