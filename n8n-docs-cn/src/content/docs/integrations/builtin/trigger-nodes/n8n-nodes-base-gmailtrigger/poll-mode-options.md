---
title: "轮询模式选项"
---


了解 n8n 中 Gmail Trigger 节点可用的轮询模式选项，以及如何配置它们。

使用 [Gmail Trigger 节点](/integrations/builtin/trigger-nodes/n8n-nodes-base-gmailtrigger/)的 **Poll Time** 参数设置轮询触发频率。**Mode** 的选择会相应增删相关字段。

## 轮询模式选项 <a id="poll-mode-options"></a>

每种 **Mode** 的使用详情参见下文各节。

#### Every Hour 模式 <a id="every-hour-mode"></a>

输入在一小时内的第几分钟触发轮询（**Minute**），取值范围 `0` 到 `59`。

#### Every Day 模式 <a id="every-day-mode"></a>

* 输入在一天中的第几小时触发轮询（24 小时制，**Hour**），取值范围 `0` 到 `23`。
* 输入在一小时内的第几分钟触发轮询（**Minute**），取值范围 `0` 到 `59`。

#### Every Week 模式 <a id="every-week-mode"></a>

* 输入在一天中的第几小时触发轮询（24 小时制，**Hour**），取值范围 `0` 到 `23`。
* 输入在一小时内的第几分钟触发轮询（**Minute**），取值范围 `0` 到 `59`。
* 选择触发轮询的星期（**Weekday**）。

#### Every Month 模式 <a id="every-month-mode"></a>

* 输入在一天中的第几小时触发轮询（24 小时制，**Hour**），取值范围 `0` 到 `23`。
* 输入在一小时内的第几分钟触发轮询（**Minute**），取值范围 `0` 到 `59`。
* 输入在一个月中的第几天触发轮询（**Day of the Month**），取值范围 `0` 到 `31`。

#### Every X 模式 <a id="every-x-mode"></a>

* 输入轮询触发频率的数值 **Value**，以分钟或小时计。
* 为该数值选择 **Unit**。支持的单位为 **Minutes** 和 **Hours**。

#### Custom 模式 <a id="custom-mode"></a>

输入自定义的 **Cron Expression** 来触发轮询。可用的取值和范围如下：

* 秒（Seconds）：`0` - `59`
* 分钟（Minutes）：`0` - `59`
* 小时（Hours）：`0` - `23`
* 日（Day of Month）：`1` - `31`
* 月（Months）：`0` - `11`（1 月 - 12 月）
* 星期（Day of Week）：`0` - `6`（周日 - 周六）

可以用 [crontab guru](https://crontab.guru) 生成 Cron 表达式。把你用 crontab guru 生成的表达式粘贴到 n8n 的 **Cron Expression** 字段中。

**示例**

如果你想每天在 04:08:30 触发工作流，在 **Cron Expression** 字段中输入以下内容。

```
30 8 4 * * *
```

如果你想每天在 04:08 触发工作流，在 **Cron Expression** 字段中输入以下内容。

```
8 4 * * *
```

**为什么 Cron 表达式里有六个星号**

Cron 表达式中的第六个星号代表秒。这一项是可选的。即使不设置秒的值，节点也会执行。

|   \*   |   \*   |  \*  |      \*      |   \*  |      \*     |
| :----: | :----: | :--: | :----------: | :---: | :---------: |
| 秒 | 分钟 | 小时 | 日 | 月 | 星期 |
