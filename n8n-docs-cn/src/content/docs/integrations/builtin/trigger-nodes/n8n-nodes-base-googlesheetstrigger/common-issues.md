---
title: "常见问题"
---


n8n（自动化工作流平台）中 Google Sheets Trigger 节点常见问题与疑问的文档。包含问题的详细说明和建议的解决方案。

以下是 [Google Sheets Trigger 节点](/integrations/builtin/trigger-nodes/n8n-nodes-base-googlesheetstrigger/)的一些常见错误和问题，以及解决或排查它们的步骤。

## 等待触发事件时卡住 <a id="stuck-waiting-for-trigger-event"></a>

使用 **Execute step** 或 **Execute workflow** 按钮测试 Google Sheets Trigger 节点时，执行可能看起来卡住，无法停止监听事件。如果出现这种情况，你可能需要退出工作流并重新打开，以重置画布。

监听事件卡住通常由 n8n 之外的网络配置问题引起。具体来说，当你把 n8n 运行在反向代理（reverse proxy）后面而未配置 websocket 代理时，经常会出现这种行为。

要解决此问题，请检查你的反向代理配置（Nginx、Caddy、Apache HTTP Server、Traefik 等），启用 websocket 支持。

## 日期和时间列显示为数字 <a id="date-and-time-columns-are-rendering-as-numbers"></a>

Google Sheets 可以用几种不同的方式呈现日期和时间。

[**serial number**（序列号）格式](https://developers.google.com/sheets/api/reference/rest/v4/DateTimeRenderOption)由 Lotus 1-2-3 推广，被各类电子表格软件采用，它把日期表示为十进制数。整数部分（小数点左边）表示自 1899 年 12 月 30 日以来的天数。小数部分（小数点右边）把时间表示为一整天中的一段比例（例如 `.5` 表示正午）。

要为日期和时间值使用其他格式，请在你的 Google Sheet Trigger 节点中调整格式。当 **Trigger On** 设为 **Row Added** 时可以使用此选项：

1. 在画布上打开 Google Sheet Trigger 节点。
2. 选择 **Add option**。
3. 选择 **DateTime Render**。
4. 把 **DateTime Render** 改为 **Formatted String**。

此后，Google Sheets Trigger 节点会按照各自的数字格式，把日期、时间、日期时间和时长字段格式化为字符串。

数字格式取决于电子表格的区域设置（locale）。你可以打开电子表格并选择 **File > Settings** 来更改区域设置。在 **General** 标签页中，把 **Locale** 设为你偏好的区域。选择 **Save settings** 保存更改。
