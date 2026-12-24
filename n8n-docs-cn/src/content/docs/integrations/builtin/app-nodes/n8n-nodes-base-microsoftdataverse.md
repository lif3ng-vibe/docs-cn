---
title: "Microsoft Dataverse"
---


在 n8n 工作流中创建、更新、删除和查询 Microsoft Dataverse 行。

用 Microsoft Dataverse 节点自动化 Microsoft Dataverse 中的工作，并把 Microsoft Dataverse 与其他应用集成。你可以使用 Dataverse Web API 在标准和自定义表中创建、读取、更新和删除行。

:::note
**凭据**

身份验证的设置指引参见 [Microsoft Dataverse 凭据](/integrations/builtin/credentials/microsoftdataverse/)。此节点通过 **Microsoft Dataverse OAuth2 API** 凭据支持委托用户访问和应用级访问。
:::

## 操作

* **Row**
  * **Create**：添加新行。
  * **Create or Update**：使用行 ID 或备用键（alternate key）创建行或更新现有行。
  * **Delete**：删除行。
  * **Get**：按 ID 获取行。
  * **Get Many**：获取多行，可选用过滤和排序。
  * **Update**：更新现有行。此操作不会创建缺失的行。

## 选择表和行

把 **Resource** 设为 **Row**，然后选择一个 **Operation**。

在 **Table Name or ID** 中选择 **From List** 可搜索你环境中的表。要手动输入表，选择 **By ID** 并填入其 Web API 实体集名称，例如 `accounts` 或 `contacts`。这不是表的显示名称、单数逻辑名称或 GUID。

对于 **Get**、**Update** 和 **Delete**，可用 **Row ID** **From List** 选择行，或用 **By ID** 填入其 GUID。例如 `00000000-0000-0000-0000-000000000001` 符合要求的格式。请替换为你环境中某行的 ID。

只有 **Create or Update** 支持[备用键寻址](#创建或更新行)。

## 创建和更新行

对于 **Create**、**Update** 和 **Create or Update**，需要选择 **Input Mode**：

| 输入模式                       | 值的填写方式                                                                                                         |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| **JSON**（默认）               | 在 **Row Item (JSON)** 中输入一个对象。用列的逻辑名称作为键，并使用列所要求的数据类型。             |
| **Fields (Key / Value Pairs)** | 在 **Fields** 下选择 **Add Field**，选择 **Field Name or ID**，并输入 **Field Value**。为每一列重复此操作。 |

至少提供一个字段。节点会拒绝空的行对象。字段选择器会显示所选操作可写的列。对于 **Create or Update**，它会显示同时支持创建和更新行的列。

**Field Value** 输入是字符串字段。节点不会自动把字面文本转换成数字或布尔值。需要保留这些类型或发送 `null` 时，请使用 **JSON**。

### 创建账户

要创建账户，选择 **Create**，把 **Table Name or ID** 设为 `accounts`，并使用 **JSON** 输入。在 **Row Item (JSON)** 中输入这个对象：

```json
{
	"name": "Contoso",
	"accountnumber": "ACC-001",
	"numberofemployees": 25,
	"creditonhold": false
}
```

对于 **Update**，选择现有账户的 **Row ID**，只发送你想更改的字段。例如 `{"telephone1": "555-0100"}` 只更新电话号码，不会替换其他字段。

### 设置查找列

查找列（lookup column）引用另一个表中的行。在关系元数据可访问时，节点会把查找值转换为 Dataverse 所要求的导航属性绑定（navigation-property binding）。

| 查找类型                                                   | 要提供的值                                                                                                      |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 单一目标表，例如账户上的 `primarycontactid`                | 行 GUID，或 `/contacts(<contact-id>)` 这样的引用。                                                    |
| 多个目标表，例如 Customer 列                               | 显式引用，例如 `/accounts(<account-id>)` 或 `/contacts(<contact-id>)`。裸 GUID 会有歧义。 |
| Owner 列                                                   | `/systemusers(<user-id>)` 或 `/teams(<team-id>)`。裸 GUID 会有歧义。                                     |

请把尖括号占位符替换为你环境中的行 GUID。这些引用中的前导斜杠可以省略。

例如，要设置账户的主要联系人和负责人，请在 **Row Item (JSON)** 中包含以下字段：

```json
{
	"primarycontactid": "/contacts(<contact-id>)",
	"ownerid": "/systemusers(<user-id>)"
}
```

你也可以提供显式绑定，例如 `{"primarycontactid@odata.bind": "/contacts(<contact-id>)"}`。节点会原样传递显式绑定。请使用表元数据中确切、区分大小写的导航属性名称，它可能与列的逻辑名称不同。

要清空单目标查找，发送 `null`，例如 `{"primarycontactid": null}`。对于多表查找，请改为清空对应的导航属性——前提是 Dataverse 允许清空该关系。

## 创建或更新行

选择 **Create or Update**，即可使用以下任一 **Identifier Type** 取值来定位行：

* **Row ID (GUID)**：选择或输入 **Row ID**。如果该行不存在，Dataverse 会用这个 GUID 创建它。
* **Alternate Key**：输入 **Alternate Key Predicate**，例如 `accountnumber='ACC-001'`。使用之前需要先在 Dataverse 中为表配置好备用键。

只输入谓词本身，不要带表名或包裹的括号。字符串键要保留值两侧的单引号。节点会拒绝谓词中出现 URL 分隔符、路径分隔符和控制字符。

在 **Options** 下，用 **Behavior** 控制写入行为：

| Behavior                       | 结果                                                       |
| ------------------------------ | ------------------------------------------------------------ |
| **Create or Update**（默认）   | 行不存在则创建，存在则更新。 |
| **Update Only**                | 更新现有行。行不存在则失败。       |
| **Create Only**                | 创建新行。行已存在则失败。            |

例如，选择 `accounts` 表，选择 **Alternate Key**，输入 `accountnumber='ACC-001'`。在 **Row Item (JSON)** 中发送 `{"name": "Contoso"}`，即可创建或更新具有该账户编号的账户。

## 查询行

**Get** 操作在 **Options** 下支持 **Select Column Names or IDs** 和 **Expand Query**。**Get Many** 除了这些选项，还支持额外的过滤、排序和结果上限。

### 用 OData 获取多行

选择 **Get Many**，并配置以下参数：

| 参数                           | 默认值        | 说明                                                                                                        |
| ------------------------------ | ------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Return All**                 | Off           | 跟随 OData 分页链接，直到没有更多结果。                                                        |
| **Limit**                      | `50`          | **Return All** 关闭时最多返回的行数。最小 `1`。                                         |
| **Select Column Names or IDs** | 未选择        | 选择要检索的列。留空则使用 Dataverse 的默认投影。                                 |
| **Filter Rows**                | 空            | OData 过滤表达式，例如 `statecode eq 0`。不要包含 `$filter=` 前缀。                            |
| **Expand Query**               | 空            | 用于检索关联行的 OData 表达式，例如 `primarycontactid($select=fullname)`。                           |
| **Sort Column Name or ID**     | 未选择        | 排序所用的列。                                                                                                 |
| **Sort Direction**             | **Ascending** | 所选列的排序方向。                                                                            |
| **Sort By Override**           | 空            | 原始 OData 排序表达式，例如 `createdon desc, name asc`。仅在 **Sort Column Name or ID** 为空时使用。 |
| **Row Count ($Top)**           | 未设置        | 服务端结果上限。会覆盖由 **Limit** 推导出的 `$top` 值，并禁用服务端驱动分页。   |

例如，要检索名称以 `Contoso` 开头、最多 100 个的活动账户：

1. 把 **Table Name or ID** 设为 `accounts`。
2. 保持 **Return All** 关闭，并把 **Limit** 设为 `100`。
3. 在 **Options** 下的 **Select Column Names or IDs** 中选择 `name` 和 `accountnumber`。
4. 把 **Filter Rows** 设为 `statecode eq 0 and startswith(name,'Contoso')`。
5. 把 **Sort Column Name or ID** 设为 `name`，**Sort Direction** 设为 **Ascending**。

读取列的选择器会自动使用 `_primarycontactid_value` 这样的查找属性名。手写过滤或排序表达式时，查找 GUID 请使用这种属性形式。例如用 `_primarycontactid_value eq <contact-id>` 过滤，把 `<contact-id>` 替换为不带引号的 GUID。**Expand Query** 请使用导航属性名称。

### 分页与结果上限

对于 OData 查询，节点会跟随 `@odata.nextLink`，直到达到 **Limit** 或取回全部可用结果。

当 **Limit** 不超过 5,000 时，节点还会把它作为 `$top` 发送。更大的上限则不设置 `$top`，让 Dataverse 可以返回多页。显式的 **Row Count ($Top)** 优先级更高，即使 **Return All** 开启也会限制结果。

要检索超过 5,000 行，请保持 **Row Count ($Top)** 未设置，并开启 **Return All** 或把 **Limit** 设到 5,000 以上。这些分页规则只适用于 OData 查询，不适用于 FetchXML。

### 使用 FetchXML

在 **Options** > **FetchXML Query** 中设置 FetchXML 查询。它会取代 OData 的 select、filter、sort、expand 和 top 选项。保持 **Return All** 关闭并设置 **Limit**，以限制返回的行数。

例如，选择 `accounts` 表并输入以下查询，即可检索最多 50 个活动账户：

```xml
<fetch top="50">
	<entity name="account">
		<attribute name="name" />
		<attribute name="accountnumber" />
		<filter>
			<condition attribute="statecode" operator="eq" value="0" />
		</filter>
	</entity>
</fetch>
```

FetchXML 使用表的逻辑名称 `account`，而 **Table Name or ID** 用的是实体集名称 `accounts`。

:::caution
**FetchXML 分页**

Microsoft Dataverse 节点不支持 FetchXML 分页。**FetchXML Query** 搭配 **Return All** 会报错。关闭 **Return All** 可以避免该错误，但增大 **Limit** 也取不回更多的 FetchXML 页。需要自动分页请改用 OData 查询。
:::

## 使用弹性表

对于 **Get**、**Get Many** 和 **Delete**，当需要定位弹性表（elastic table）的分区时，请设置 **Options** > **Partition ID**。

**Create**、**Update** 和 **Create or Update** 不提供 **Partition ID** 选项。使用 **Create** 创建分区行时，请在行 JSON 中包含 `partitionid`。

要更新或 upsert 分区行，请使用 **Create or Update** 并把 **Identifier Type** 设为 **Alternate Key**。在 **Alternate Key Predicate** 中包含表的主键和 `partitionid`：

```
<primary-key-column>=<row-id>,partitionid='<partition-id>'
```

请把占位符替换为你表的主键列逻辑名称、行 GUID 和分区 ID。如果该行必须已存在，把 **Behavior** 设为 **Update Only**。表特定的行为和限制参见微软的[弹性表文档](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/use-elastic-tables)。

## 输出与元数据

* **Create**、**Update** 和 **Create or Update** 会在写入后请求该行，并返回 Dataverse 的响应。
* **Get** 返回单行。
* **Get Many** 把每行作为单独的 n8n 条目返回，而不是放在 `value` 字段里的集合。
* **Delete** 在删除成功后返回 `{"success": true, "id": "<row-id>"}`。

除 **Delete** 外的所有操作都提供 **Options** > **Return Full Metadata**，默认关闭。开启后会请求 OData 注解（annotation），包括 Dataverse 提供的格式化值。节点不会重命名列或简化注解。

## 常见问题

### 表或列选项无法加载

检查选择器中显示的 HTTP 状态码和 Dataverse 错误。验证环境 URL 和凭据的访问权限，包括对表元数据的访问。参见 [Microsoft Dataverse 凭据故障排查](/integrations/builtin/credentials/microsoftdataverse/#common-issues)。

如果你知道表的实体集名称，可以通过 **Table Name or ID** > **By ID** 手动输入。这不会绕过 Dataverse 的权限。

### 查找值被拒绝

不要把显示名称当作查找值。单目标查找请使用 GUID，或包含实体集名称和行 ID 的引用。Customer 和 Owner 列需要显式的目标表。示例参见[设置查找列](#设置查找列)。

### 查询返回的行数少于预期

检查 **Limit**，需要分页时移除 **Row Count ($Top)**，并确认查询是否使用 FetchXML。参见[分页与结果上限](#分页与结果上限)和[使用 FetchXML](#使用-fetchxml)。

## 相关资源

* [Microsoft Dataverse 凭据](/integrations/builtin/credentials/microsoftdataverse/)
* [Dataverse Web API 文档](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/overview)
* [使用 Web API 查询数据](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/query/overview)
* [配合 Web API 使用备用键](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/use-alternate-key-reference-record)
