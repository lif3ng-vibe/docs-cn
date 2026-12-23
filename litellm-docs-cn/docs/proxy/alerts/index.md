---
title: 告警
sidebar_label: 概览
description: 查看模型弃用与网关用量的变化，或配置邮件和 webhook 通知。
slug: /proxy/alerts
---

{/* keep-version-note */}

在管理界面（Admin UI）中打开 **Alerts**，即可查看模型弃用和性能发现结果。选择一条发现即可查看它的用量图表和受影响的资源。用 **Mark resolved** 或 **Dismiss** 记录你的处理决定，之后还可以重新打开。

网关管理员可以管理告警，只读管理员可以查看。

<figure style={{margin: '24px 0'}}>
  <a href="/img/alerts/inbox.webp">
    <img src="/img/alerts/inbox.webp" alt="LiteLLM 网关的 Alerts 页面，性能监控已开启，含 Open、Resolved、Dismissed 标签页，以及模型退役、花费、错误和响应时间的发现结果。" width="3456" height="1924" loading="lazy" style={{display: 'block', width: '100%', height: 'auto'}} />
  </a>
  <figcaption style={{fontSize: '0.85em', marginTop: '8px'}}>带演示数据和企业版许可证的 Alerts 收件箱。<a href="/img/alerts/inbox.webp">查看大图</a></figcaption>
</figure>

## 仪表板中的告警

| 告警 | 展示内容 | 可用性 |
| --- | --- | --- |
| [模型弃用](./model-deprecations.md) | 正在使用、已退役或将在 30 天内退役的模型，并附迁移细节。 | 不消耗性能告警额度。 |
| [性能告警](./performance.md) | 与近期用量相比的花费激增、流量激增、错误率升高或响应变慢。 | 默认开启。免费保存 5 条告警，之后需要企业版。 |

通知铃铛会显示这两个类别中最多 5 条未解决的告警。选择其中一条可打开详情，或选择 **See all** 打开 Alerts 页面。

<figure style={{maxWidth: '384px', margin: '24px auto'}}>
  <a href="/img/alerts/notifications.webp">
    <img src="/img/alerts/notifications.webp" alt="通知铃铛菜单，含 5 条未解决告警和一个 See all 链接。" width="772" height="1122" loading="lazy" style={{display: 'block', width: '100%', height: 'auto'}} />
  </a>
  <figcaption style={{fontSize: '0.85em', marginTop: '8px'}}>从通知铃铛打开一条告警。演示数据。</figcaption>
</figure>

## 仪表板之外的通知

请求失败、慢请求、预算事件以及其他受支持的事件，请使用 [Slack 和 webhook](../alerting.md)。你也可以配置[邮件通知](../email.md)或 [PagerDuty](../pagerduty.md)。邮件还涵盖[密钥到期告警](../email.md#4-%E9%85%8D%E7%BD%AE%E5%AF%86%E9%92%A5%E8%BF%87%E6%9C%9F%E5%91%8A%E8%AD%A6%E5%8F%AF%E9%80%89)，在密钥到期前提醒其所有者。

性能发现结果出现在仪表板和 [Alerts API](./api.md) 中。它们不会发送邮件、Slack 或 webhook 通知。**Performance monitoring** 开关只控制性能检测。你已有的通知设置和模型弃用告警不受影响，继续正常工作。
