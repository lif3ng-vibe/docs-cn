---
title: "Airtable Trigger"
---


了解如何在 n8n 中使用 Airtable Trigger 节点。参考技术文档，把 Airtable Trigger 节点集成到你的工作流中。

[Airtable](https://airtable.com/) 是一种电子表格与数据库的混合体，具备数据库的特性，同时以电子表格的形式呈现。Airtable 表中的字段类似于电子表格中的单元格，但具有复选框（checkbox）、电话号码（phone number）、下拉列表（drop-down list）等类型，还可以引用图片等文件附件。

本页列出 Airtable Trigger 节点可以响应的事件，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Airtable 凭据文档](/integrations/builtin/credentials/airtable/)。
:::

## 事件 <a id="events"></a>

* **New Airtable event**

## 相关资源 <a id="related-resources"></a>

n8n 为 Airtable 提供了应用节点。更多信息参见 [Airtable 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-airtable/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/airtable-trigger/)。

Airtable API 的详细信息参见 [Airtable 的文档](https://airtable.com/developers/web/api/introduction)。

## 节点参数 <a id="node-parameters"></a>

使用这些参数来配置你的节点。

### Poll Times <a id="poll-times"></a>

n8n 的 Airtable 节点使用轮询（polling）来检查所配置 Airtable 资源的更新。**Poll Times** 参数用于配置查询频率：

* Every Minute
* Every Hour
* Every Day
* Every Week
* Every Month
* Every X：每隔指定的分钟数或小时数检查一次更新。
* Custom：通过提供 [cron 表达式](https://en.wikipedia.org/wiki/Cron)来自定义轮询间隔。

使用 **Add Poll Time** 按钮可以添加更多轮询间隔。

### Base <a id="base"></a>

你想检查更新的 [Airtable base](https://support.airtable.com/docs/airtable-bases-overview)。可以提供 base 的 URL 或 [base ID](https://support.airtable.com/docs/finding-airtable-ids#finding-base-table-and-view-ids-from-urls)。

### Table <a id="table"></a>

Airtable base 中你想检查更新的 [Airtable table](https://support.airtable.com/docs/tables-overview)。可以提供表的 URL 或 [table ID](https://support.airtable.com/docs/finding-airtable-ids#finding-base-table-and-view-ids-from-urls)。

### Trigger Field <a id="trigger-field"></a>

表中一个"创建时间"或"最后修改时间"类型的字段。Airtable Trigger 节点用它来判断自上次检查以来发生了哪些更新。

### Download Attachments <a id="download-attachments"></a>

是否从表中下载附件。启用后，**Download Fields** 参数会指定附件字段。

### Download Fields <a id="download-fields"></a>

启用 **Download Attachments** 开关后，此字段定义要下载哪些表字段。字段名区分大小写。多个字段名之间用逗号分隔。

### Additional Fields <a id="additional-fields"></a>

使用 **Add Field** 按钮添加以下参数：

* **Fields**：逗号分隔的字段列表，指定输出中包含的字段。如果不在此处指定，输出将只包含 **Trigger Field**。
* **Formula**：一个 [Airtable 公式](https://support.airtable.com/docs/formula-field-reference)，用于进一步过滤结果。你可以用它为触发工作流的事件添加额外约束。注意：手动执行不会考虑公式值，只有生产轮询才会考虑。
* **View ID**：表视图（view）的名称或 ID。设置后，只返回该视图中可用的记录。
