---
title: "Calendar 操作"
---


自动化工作流平台 n8n 中 Google Calendar 节点 Calendar 操作的文档。包含操作与配置的详细信息，并提供示例与凭据信息的链接。

此操作用于检查 Google Calendar 中某个日历的可用性。Google Calendar 节点本身的更多信息参见 [Google Calendar](/integrations/builtin/app-nodes/n8n-nodes-base-googlecalendar/)。

## 可用性 <a id="availability"></a>

此操作用于检查某个时间段在日历中是否可用。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Calendar 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Calendar**。
* **Operation**：选择 **Availability**。
* **Calendar**：选择要查询的日历。选择 **From list** 从下拉列表中选择日历名称，或选择 **By ID** 输入日历 ID。
* **Start Time**：要查询的时间段的开始时间。默认使用求值为当前时间的表达式（`{{ $now }}`）。
* **End Time**：要查询的时间段的结束时间。默认使用求值为一小时后的表达式（`{{ $now.plus(1, 'hour') }}`）。

### 选项 <a id="options"></a>

* **Output Format**：选择可用性信息的输出格式：
  * **Availability**：返回已有活动是否与给定时间段重叠。
  * **Booked Slots**：返回已占用的时间段。
  * **RAW**：返回 API 的原始数据。
* **Timezone**：响应中使用的时区。默认使用 n8n 的时区。

更多信息参见 [Freebusy: query | Google Calendar](https://developers.google.com/calendar/api/v3/reference/freebusy/query) API 文档。
