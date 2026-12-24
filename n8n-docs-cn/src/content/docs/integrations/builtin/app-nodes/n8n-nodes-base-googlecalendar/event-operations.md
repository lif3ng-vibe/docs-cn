---
title: "Event 操作"
---


自动化工作流平台 n8n 中 Google Calendar 节点 Event 操作的文档。包含操作与配置的详细信息，并提供示例与凭据信息的链接。

这些操作用于在 Google Calendar 中创建、删除、获取和更新活动（event）。Google Calendar 节点本身的更多信息参见 [Google Calendar](/integrations/builtin/app-nodes/n8n-nodes-base-googlecalendar/)。

## 创建 <a id="create"></a>

此操作用于向 Google Calendar 添加活动。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Calendar 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Event**。
* **Operation**：选择 **Create**。
* **Calendar**：选择要添加活动的日历。选择 **From list** 从下拉列表中选择日历名称，或选择 **By ID** 输入日历 ID。
* **Start Time**：活动的开始时间。默认使用求值为当前时间的表达式（`{{ $now }}`）。
* **End Time**：活动的结束时间。默认使用求值为一小时后的表达式（`{{ $now.plus(1, 'hour') }}`）。
* **Use Default Reminders**：是否按照日历配置为活动启用默认提醒。

### 选项 <a id="options"></a>

* **All Day**：活动是否为全天活动。
* **Attendees**：要邀请参加活动的人员。
* **Color Name or ID**：活动的颜色。从列表中选择，或用表达式指定 ID。
* **Conference Data**：创建会议链接（Hangouts、Meet 等）并附加到活动上。
* **Description**：活动的描述。
* **Guests Can Invite Others**：组织者以外的参加者能否邀请其他人参加活动。
* **Guests Can Modify**：组织者以外的参加者能否修改活动。
* **Guests Can See Other Guests**：组织者以外的参加者能否看到活动的其他参加者。
* **ID**：活动的不透明标识符。
* **Location**：活动的地理位置，以自由文本填写。
* **Max Attendees**：响应中包含的参加者人数上限。如果参加者人数超过指定数量，只返回参与者。
* **Repeat Frequency**：重复活动的重复间隔。
* **Repeat How Many Times?**：重复活动要创建的实例数量。
* **Repeat Until**：重复活动的停止日期。
* **RRULE**：重复规则。设置后会忽略 Repeat Frequency、Repeat How Many Times 和 Repeat Until 参数。
* **Send Updates**：是否发送关于创建新活动的通知。
* **Show Me As**：活动是否在日历上占用时间。
* **Summary**：活动的标题。

更多信息参见 [Events: insert | Google Calendar](https://developers.google.com/calendar/api/v3/reference/events/insert) API 文档。

## 删除 <a id="delete"></a>

此操作用于从 Google Calendar 中删除活动。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Calendar 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Event**。
* **Operation**：选择 **Delete**。
* **Calendar**：选择要从中删除活动的日历。选择 **From list** 从下拉列表中选择日历名称，或选择 **By ID** 输入日历 ID。
* **Event ID**：要删除的活动 ID。

### 选项 <a id="options"></a>

* **Send Updates**：是否发送关于删除该活动的通知。

更多信息参见 [Events: delete | Google Calendar](https://developers.google.com/calendar/api/v3/reference/events/delete) API 文档。

## 获取 <a id="get"></a>

此操作用于从 Google Calendar 中检索活动。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Calendar 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Event**。
* **Operation**：选择 **Get**。
* **Calendar**：选择要从中获取活动的日历。选择 **From list** 从下拉列表中选择日历名称，或选择 **By ID** 输入日历 ID。
* **Event ID**：要获取的活动 ID。

### 选项 <a id="options"></a>

* **Max Attendees**：响应中包含的参加者人数上限。如果参加者人数超过指定数量，只返回参与者。
* **Return Next Instance of Recurrent Event**：是否返回重复活动的下一个实例，而不是活动本身。
* **Timezone**：响应中使用的时区。默认使用 n8n 的时区。

更多信息参见 [Events: get | Google Calendar](https://developers.google.com/calendar/api/v3/reference/events/get) API 文档。

## 获取多个 <a id="get-many"></a>

此操作用于从 Google Calendar 中检索多个活动。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Calendar 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Event**。
* **Operation**：选择 **Get Many**。
* **Calendar**：选择要从中获取活动的日历。选择 **From list** 从下拉列表中选择日历名称，或选择 **By ID** 输入日历 ID。
* **Return All**：返回全部结果，还是只返回到给定上限为止。
* **Limit**：（未选择"Return All"时）要返回的结果数上限。
* **After**：检索在此时间之后发生的活动。活动至少有一部分要在此时间之后。默认使用求值为当前时间的表达式（`{{ $now }}`）。把字段切换为"fixed"可从日期控件中选择日期。
* **Before**：检索在此时间之前发生的活动。活动至少有一部分要在此时间之前。默认使用求值为当前时间加一周的表达式（`{{ $now.plus({ week: 1 }) }}`）。把字段切换为"fixed"可从日期控件中选择日期。

### 选项 <a id="options"></a>

* **Fields**：指定要返回的字段。默认返回 Google 预定义的一组常用字段。使用"\*"可返回所有字段。更多信息参见 [Google Calendar 关于使用部分资源的文档](https://developers.google.com/calendar/api/guides/performance#partial)。
* **iCalUID**：指定要包含在响应中的活动 ID（iCalendar 格式）。
* **Max Attendees**：响应中包含的参加者人数上限。如果参加者人数超过指定数量，只返回参与者。
* **Order By**：响应中活动的排序方式。
* **Query**：用于查找匹配活动的自由文本搜索词。搜索除扩展属性（extended properties）之外的所有字段。
* **Recurring Event Handling**：对重复活动的处理方式：
  * **All Occurrences**：返回指定时间范围内重复活动的所有实例。
  * **First Occurrence**：返回指定时间范围内重复活动的第一个活动。
  * **Next Occurrence**：返回指定时间范围内重复活动的下一个实例。
* **Show Deleted**：是否在结果中包含已删除的活动（状态等于"cancelled"的活动）。
* **Show Hidden Invitations**：是否在结果中包含隐藏的邀请。
* **Timezone**：响应中使用的时区。默认使用 n8n 的时区。
* **Updated Min**：活动最后修改时间的下界（[RFC 3339 时间戳](https://datatracker.ietf.org/doc/html/rfc3339)）

更多信息参见 [Events: list | Google Calendar](https://developers.google.com/calendar/api/v3/reference/events/list) API 文档。

## 更新 <a id="update"></a>

此操作用于更新 Google Calendar 中的活动。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Calendar 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Event**。
* **Operation**：选择 **Update**。
* **Calendar**：选择要添加活动的日历。选择 **From list** 从下拉列表中选择日历名称，或选择 **By ID** 输入日历 ID。
* **Event ID**：要更新的活动 ID。
* **Modify**：对于重复活动，选择是更新重复活动本身，还是更新重复活动的特定实例。
* **Use Default Reminders**：是否按照日历配置为活动启用默认提醒。
* **Update Fields**：要更新的活动字段：
  * **All Day**：活动是否为全天活动。
  * **Attendees**：要邀请参加活动的人员。可以选择添加参加者，或替换现有的参加者列表。
  * **Color Name or ID**：活动的颜色。从列表中选择，或用表达式指定 ID。
  * **Description**：活动的描述。
  * **End**：活动的结束时间。
  * **Guests Can Invite Others**：组织者以外的参加者能否邀请其他人参加活动。
  * **Guests Can Modify**：组织者以外的参加者能否对活动做出更改。
  * **Guests Can See Other Guests**：组织者以外的参加者能否看到活动的其他参加者。
  * **ID**：活动的不透明标识符。
  * **Location**：活动的地理位置，以自由文本填写。
  * **Max Attendees**：响应中包含的参加者人数上限。如果参加者人数超过指定数量，只返回参与者。
  * **Repeat Frequency**：重复活动的重复间隔。
  * **Repeat How Many Times?**：重复活动要创建的实例数量。
  * **Repeat Until**：重复活动的停止日期。
  * **RRULE**：重复规则。设置后会忽略 Repeat Frequency、Repeat How Many Times 和 Repeat Until 参数。
  * **Send Updates**：是否发送关于创建新活动的通知。
  * **Show Me As**：活动是否在日历上占用时间。
  * **Start**：活动的开始时间。
  * **Summary**：活动的标题。
  * **Visibility**：活动的可见性：
    * **Confidential**：活动为私密。此值仅为兼容性而提供。
    * **Default**：使用日历上活动的默认可见性。
    * **Public**：活动为公开，活动详情对日历的所有读者可见。
    * **Private**：活动为私密，只有活动参加者可以查看活动详情。

更多信息参见 [Events: update | Google Calendar](https://developers.google.com/calendar/api/v3/reference/events/update) API 文档。
