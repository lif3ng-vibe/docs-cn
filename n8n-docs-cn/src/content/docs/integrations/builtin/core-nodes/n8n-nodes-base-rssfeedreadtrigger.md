---
title: "RSS Feed Trigger"
---


了解如何在 n8n 中使用 RSS Feed Trigger 节点。参考技术文档，把 RSS Feed Trigger 节点集成到你的工作流中。

RSS Feed Trigger 节点让你在发布新的 RSS 源条目时启动 n8n 工作流。

本页列出 RSS Feed Trigger 节点支持的操作，并提供更多资源的链接。

## 节点参数 <a id="node-parameters"></a>

* **Poll Times**：选择轮询 **Mode** 来设置触发轮询的频率。你选择的 **Mode** 会增删相关字段。每种模式的参数配置参见下文各节。
* **Feed URL**：输入要轮询的 RSS 源的 URL。

#### Every Hour 模式 <a id="every-hour-mode"></a>

输入触发轮询的小时内分钟数 **Minute**，取值 `0` 到 `59`。

#### Every Day 模式 <a id="every-day-mode"></a>

* 以 24 小时制输入触发轮询的一天中的小时数 **Hour**，取值 `0` 到 `23`。
* 输入触发轮询的小时内分钟数 **Minute**，取值 `0` 到 `59`。

#### Every Week 模式 <a id="every-week-mode"></a>

* 以 24 小时制输入触发轮询的一天中的小时数 **Hour**，取值 `0` 到 `23`。
* 输入触发轮询的小时内分钟数 **Minute**，取值 `0` 到 `59`。
* 选择触发轮询的 **Weekday**。

#### Every Month 模式 <a id="every-month-mode"></a>

* 以 24 小时制输入触发轮询的一天中的小时数 **Hour**，取值 `0` 到 `23`。
* 输入触发轮询的小时内分钟数 **Minute**，取值 `0` 到 `59`。
* 输入触发轮询的月中日期 **Day of the Month**，取值 `0` 到 `31`。

#### Every X 模式 <a id="every-x-mode"></a>

* 输入触发轮询频率的度量 **Value**，以分钟或小时为单位。
* 为该值选择 **Unit**。支持的单位有 **Minutes** 和 **Hours**。

#### Custom 模式 <a id="custom-mode"></a>

输入自定义 **Cron Expression** 来触发轮询。使用以下值和范围：

* 秒：`0` - `59`
* 分：`0` - `59`
* 时：`0` - `23`
* 月中日期：`1` - `31`
* 月：`0` - `11`（1 月 - 12 月）
* 周中日期：`0` - `6`（周日 - 周六）

你可以使用 [crontab guru](https://crontab.guru) 生成 Cron 表达式。把用 crontab guru 生成的 Cron 表达式粘贴到 n8n 的 **Cron Expression** 字段中。

**示例**

如果想每天在 04:08:30 触发工作流，请在 **Cron Expression** 字段中输入以下内容。

```
30 8 4 * * *
```

如果想每天在 04:08 触发工作流，请在 **Cron Expression** 字段中输入以下内容。

```
8 4 * * *
```

**为什么 Cron 表达式中有六个星号**

Cron 表达式中的第六个星号表示秒。此设置是可选的。即使不设置秒的值，节点也会执行。

|   \*   |   \*   |  \*  |      \*      |   \*  |      \*     |
| :----: | :----: | :--: | :----------: | :---: | :---------: |
| second | minute | hour | day of month | month | day of week |

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 RSS Feed Trigger 节点的集成模板](https://n8n.io/integrations/rss-feed-trigger)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

n8n 为 RSS Feeds 提供了一个应用节点。更多信息参见 [RSS Read 节点文档](/integrations/builtin/core-nodes/n8n-nodes-base-rssfeedread/)。
