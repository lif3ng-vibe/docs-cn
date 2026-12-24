---
title: "Schedule Trigger"
---


了解如何在 n8n 中使用 Schedule Trigger 节点。参考技术文档，把 Schedule Trigger 节点集成到你的工作流中。

使用 Schedule Trigger 节点按固定间隔和时间运行工作流。其工作方式与类 Unix 系统中的 Cron 软件工具类似。

:::note
**必须发布工作流**

如果工作流使用 Schedule 节点作为触发器，请确保保存并发布该工作流。
:::

:::note
**时区设置**

节点依赖时区设置。n8n 会使用：

1. 工作流时区（如果已设置）。更多信息参见[工作流设置](/build/manage-workflows/configure-workflow-settings/)。
2. n8n 实例时区（如果未设置工作流时区）。自托管实例的默认值为 `America/New York`。n8n Cloud 会在实例所有者注册时尝试检测其时区，检测失败则回退为默认的 GMT。自托管用户可以使用[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/timezone-and-localization/)更改实例设置。n8n Cloud 实例所有者可以在 n8n Cloud 控制台中[更改实例时区](/deploy/use-n8n-cloud/configure-cloud/set-your-timezone/)。
   :::

## 节点版本

本页描述的是**节点版本 1.4**，它是新建 **Schedule Trigger** 节点的默认版本。

| 节点版本                 | 状态      | 可用版本起  | 变更类型         | 摘要                                                            |
| ------------------------ | --------- | ----------- | ---------------- | --------------------------------------------------------------- |
| [1.4](#node-version-1.4) | Default   | n8n 2.36.0  | Added            | 新增实例停机期间错过的执行的设置。                              |
| [1.3](#node-version-1.3) | Supported | n8n 1.121.0 | Behavior changed | 超出范围的间隔会让触发器报错停止。                              |
| [1.2](#node-version-1.2) | Supported | n8n 1.39.0  | Behavior changed | 空的 **Trigger at Minute** 按 0 计。                            |
| [1.1](#node-version-1.1) | Supported | n8n 0.233.0 | Behavior changed | Cron 表达式使用标准的月份和星期数字。                           |
| [1](#node-version-1)     | Supported | n8n 0.199.0 | Initial          | 首个节点版本。                                                  |

各状态的含义以及如何升级到更新的节点版本，参见[节点版本](/integrations/builtin/node-versions/)。

### 选择节点版本

* **新工作流**：使用节点版本 1.4。
* **使用节点版本 1 到 1.3 的现有工作流**：要选择如何处理错过的执行，请添加一个新的节点版本 1.4 的 **Schedule Trigger** 节点并重新设置规则。途中没有 **Security** 或 **Breaking** 条目。
  * 检查每个间隔是否在范围内。从节点版本 1.3 起，发布工作流时，超出范围的值会让触发器报错停止。
  * 节点版本 1.1 和 1.2 的 **Behavior changed** 条目自 n8n 1.51.0 起不再适用，因为所有节点版本运行的调度代码相同。在较旧的 n8n 版本上，迁移节点版本 1 的工作流之前请先阅读这些条目，因为 **Custom (Cron)** 中像 `11` 这样的月份含义会发生变化。

## 节点参数 <a id="node-parameters"></a>

这些参数适用于节点版本 1.4。

添加 **Trigger Rules** 来决定触发器何时运行。

使用 **Trigger Interval** 选择调度触发器的时间间隔单位。其他所有参数都取决于你选择的间隔。可选：

* [Seconds 触发间隔](#seconds-trigger-interval)
* [Minutes 触发间隔](#minutes-trigger-interval)
* [Hours 触发间隔](#hours-trigger-interval)
* [Days 触发间隔](#days-trigger-interval)
* [Weeks 触发间隔](#weeks-trigger-interval)
* [Months 触发间隔](#months-trigger-interval)
* [Custom (Cron) 间隔](#custom-cron-interval)

你可以添加多个 **Trigger Rules**，让节点按不同的定时运行。

每个 **Trigger Interval** 的配置详情参见下文各节。更多示例参见 [模板与示例](#templates-and-examples)。

从节点版本 1.3 起，发布工作流时节点会检查每个间隔。如果值超出范围，触发器会报错 `Invalid interval` 并停止。范围为：秒 1 到 59，分 1 到 59，时 1 到 23，天 1 到 31，月 1 或更大。

:::note
**自 n8n 2.45.0 起的默认计时**

只要 `N8N_USE_WORKFLOW_PUBLICATION_SERVICE` 保持开启（其默认值），Schedule Trigger 节点就默认使用持久化调度器（durable scheduler）。Seconds 和 Minutes 触发间隔以工作流发布时间为起点按均匀间隔运行，而不是按整点边界运行。Custom (Cron) 间隔保持原有计时。要对齐整点计时，参见 [Schedule Trigger timing](/deploy/host-n8n/configure-n8n/durable-scheduler/#trigger-node-mode)；要切换调度器，参见 [使用内存调度器](/deploy/host-n8n/configure-n8n/durable-scheduler/#使用内存调度器)。
:::

### Seconds 触发间隔 <a id="seconds-trigger-interval"></a>

* **Seconds Between Triggers**：输入每次工作流触发之间的秒数。例如，在这里输入 `30`，触发器就会每 30 秒运行一次。

### Minutes 触发间隔 <a id="minutes-trigger-interval"></a>

* **Minutes Between Triggers**：输入每次工作流触发之间的分钟数。例如，在这里输入 `5`，触发器就会每 5 分钟运行一次。

### Hours 触发间隔 <a id="hours-trigger-interval"></a>

* **Hours Between Triggers**：输入每次工作流触发之间的小时数。
* **Trigger at Minute**：输入节点运行时在整点后第几分钟触发，取值 `0` 到 `59`。

例如，输入 **Hours Between Triggers** 为 `6`、**Trigger at Minute** 为 `30`，节点就会每 6 小时在整点后 30 分钟运行一次。

### Days 触发间隔 <a id="days-trigger-interval"></a>

* **Days Between Triggers**：输入每次工作流触发之间的天数。
* **Trigger at Hour**：选择一天中触发节点的小时。
* **Trigger at Minute**：输入节点运行时在整点后第几分钟触发，取值 `0` 到 `59`。

例如，输入 **Days Between Triggers** 为 `2`、**Trigger at Hour** 为 **9am**、**Trigger at Minute** 为 `15`，节点就会每两天在上午 9:15 运行一次。

### Weeks 触发间隔 <a id="weeks-trigger-interval"></a>

* **Weeks Between Triggers**：输入每次工作流触发之间的周数。
* **Trigger on Weekdays**：选择一周中要触发节点的日期。
* **Trigger at Hour**：选择一天中触发节点的小时。
* **Trigger at Minute**：输入节点运行时在整点后第几分钟触发，取值 `0` 到 `59`。

例如，输入 **Weeks Between Triggers** 为 `2`、**Trigger on Weekdays** 为 **Monday**、**Trigger at Hour** 为 **3pm**、**Trigger at Minute** 为 `30`，节点就会每两周在周一 15:30 运行一次。

### Months 触发间隔 <a id="months-trigger-interval"></a>

* **Months Between Triggers**：输入每次工作流触发之间的月数。
* **Trigger at Day of Month**：输入每月触发节点的日期，取值 `1` 到 `31`。如果某个月没有这一天，节点就不会触发。例如，在这里输入 `30`，节点在二月就不会触发。
* **Trigger at Hour**：选择一天中触发节点的小时。
* **Trigger at Minute**：输入节点运行时在整点后第几分钟触发，取值 `0` 到 `59`。

例如，输入 **Months Between Triggers** 为 `3`、**Trigger at Day of Month** 为 `28`、**Trigger at Hour** 为 **9am**、**Trigger at Minute** 为 `0`，节点就会每季度在当月 28 日上午 9:00 运行一次。

### Custom (Cron) 间隔 <a id="custom-cron-interval"></a>

输入自定义 cron **Expression** 来设置触发器的定时。

你可以使用 [crontab guru](https://crontab.guru) 生成 Cron 表达式。把用 crontab guru 生成的 Cron 表达式粘贴到 n8n 的 **Expression** 字段中。

#### 示例 <a id="examples"></a>

| 类型               | Cron 表达式        | 说明                                                         |
| ------------------- | ------------------ | ------------------------------------------------------------ |
| 每隔 X 秒           | `*/10 * * * * *`   | 每 10 秒一次。                                               |
| 每隔 X 分钟         | `*/5 * * * *`      | 每 5 分钟一次。                                              |
| 每小时              | `0 * * * *`        | 每小时整点。                                                 |
| 每天                | `0 6 * * *`        | 每天 6:00。                                                  |
| 每周                | `0 12 * * 1`       | 每周一中午 12 点。                                           |
| 每月                | `0 0 1 * *`        | 每月 1 日零点。                                              |
| 每隔 X 天           | `0 0 */3 * *`      | 每 3 天零点一次。                                            |
| 仅工作日            | `0 9 * * 1-5`      | 周一至周五上午 9:00。                                        |
| 自定义小时范围      | `0 9-17 * * *`     | 每天上午 9:00 到下午 5:00 之间的每个整点。                   |
| 每季度              | `0 0 1 1,4,7,10 *` | 1 月、4 月、7 月和 10 月的 1 日零点。                        |

:::caution
**在 Cron 表达式中使用变量**

定时触发器中可以使用变量，但变量的值只在工作流发布时求值。发布工作流后在设置中修改变量的值，不会改变 cron 定时。要重新求值变量，请取消发布工作流，然后重新发布。
:::

#### 为什么 Cron 表达式中有六个星号 <a id="why-there-are-six-asterisks-in-the-cron-expression"></a>

Cron 表达式中的第六个星号表示秒。此设置是可选的。即使不设置秒的值，节点也会执行。

|   (\*)   |   \*   |  \*  |      \*      |   \*  |          \*          |
| :------: | :----: | :--: | :----------: | :---: | :------------------: |
| (second) | minute | hour | day of month | month | day of week(Sun-Sat) |

## 节点选项 <a id="node-options"></a>

节点的 **Settings** 标签页提供了一些选项，用于控制执行错过计划时间时的处理方式（例如实例停机导致）。自节点版本 1.4 起：

* **If Execution Is Missed**：如何处理错过的执行。可选：
  * **Don't Run Missed Executions**（默认）：丢弃错过的执行，并按计划继续。
  * **Run the Most Recent Missed Execution**：在最近一个错过的时间点运行一次补跑执行，然后按计划继续。
  * **Run the Most Recent Missed Execution Per Rule**：与上一选项类似，但每条触发规则各自运行一次补跑执行。
* **Missed Execution Grace Period (Seconds)**：执行可以晚多久开始而不算错过。设为 `0` 表示使用实例设置（`N8N_SCHEDULER_MISFIRE_GRACE`，默认 60 秒）。低于实例最小值（默认配置下为 60 秒）的值会被 n8n 提升到该最小值，超过 30 天的值会被封顶。

:::note
**功能可用性**

这些选项自 n8n 2.36 起、在该版本及之后添加的 Schedule Trigger 节点上可用。它们只在实例运行[持久化调度器](/deploy/host-n8n/configure-n8n/durable-scheduler/)（自 n8n 2.45.0 起默认开启）时生效。如果你设置 `N8N_SCHEDULER_ENABLED=false`，Schedule Trigger 节点会使用内存调度器，后者从不运行错过的执行。
:::

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-base.scheduletrigger 的集成模板](https://n8n.io/integrations/schedule-trigger)或[搜索全部模板](https://n8n.io/workflows/)。

## 常见问题 <a id="common-issues"></a>

常见疑问、问题及建议的解决方案参见 [常见问题](/integrations/builtin/core-nodes/n8n-nodes-base-scheduletrigger/common-issues/)。

## 版本历史

最新的节点版本在前。每个条目只列出与上一个节点版本相比的变更。每条 **Upgrade from** 说明列出了[升级到更新的节点版本](/integrations/builtin/node-versions/#move-to-a-newer-node-version)时需要在新节点中检查的内容。

### 节点版本 1.4 <a id="node-version-1.4"></a>

自 n8n 2.36.0 起可用。为新建节点的默认版本。

* **Added**：在 **Settings** 标签页新增 **If Execution Is Missed** 和 **Missed Execution Grace Period (Seconds)**。它们决定实例停机期间到期的执行如何处理。它们只在持久化调度器下生效。默认值 **Don't Run Missed Executions** 与自 n8n 2.36.0 起更早节点版本在持久化调度器下的行为一致。

**Upgrade from node version 1.3**：只要不在 **If Execution Is Missed** 中选择其他选项，行为就不会变化。

### 节点版本 1.3 <a id="node-version-1.3"></a>

自 n8n 1.121.0 起可用。

* **Behavior changed**：发布工作流时，节点会检查每个间隔是否在范围内，例如 **Hours Between Triggers** 为 1 到 23。超出范围的值会让触发器报错 `Invalid interval` 并停止。更早的节点版本会接受该值，但定时不会按预期运行。

**Upgrade from node version 1.2**：发布工作流之前，检查每条 **Trigger Rules** 的间隔是否在范围内。

### 节点版本 1.2 <a id="node-version-1.2"></a>

自 n8n 1.39.0 起可用。

* **Behavior changed**：空的 **Trigger at Minute** 按第 0 分钟计。

从 n8n 1.51.0 起，节点版本 1 到 1.2 运行相同的调度代码，因此这一差异不再存在。在当前版本（已在 n8n 3.4.5 上测试）中，如果你在编辑器中清空 **Trigger at Minute**，它会回到 0，节点在第 0 分钟运行。如果工作流 JSON 把分钟设为 `null`（例如通过 API 构建的工作流），每个节点版本都会选择一个因工作流而异的固定分钟。

### 节点版本 1.1 <a id="node-version-1.1"></a>

自 n8n 0.233.0 起可用。

* **Behavior changed**：在 **Custom (Cron)** 表达式中，月份使用标准数字 1 到 12，0 和 7 都表示周日。在节点版本 1 中，节点把表达式交给一个从 0 开始计月份的库。

从 n8n 1.51.0 起，节点版本 1 到 1.2 运行相同的调度代码，因此这一差异不再存在。这改变了现有的节点版本 1 节点：在 n8n 1.50.0 中，节点版本 1 cron 表达式里的月份 `11` 表示 12 月；从 n8n 1.51.0 起，它表示 11 月。

### 节点版本 1 <a id="node-version-1"></a>

自 n8n 0.199.0 起可用。

* **Initial**：首个节点版本。
