---
title: "Azure Cosmos DB"
---


了解如何在 n8n 中使用 Azure Cosmos DB 节点。参考技术文档，把 Azure Cosmos DB 节点集成到你的工作流中。

用 Azure Cosmos DB 节点自动化 Azure Cosmos DB 中的工作，并把 Azure Cosmos DB 与其他应用集成。n8n 内置支持丰富的 Azure Cosmos DB 功能，包括创建、获取、更新和删除容器（container）与条目（item）。

本页列出 Azure Cosmos DB 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

此节点的身份验证信息参见 [Azure Cosmos DB 凭据文档](/integrations/builtin/credentials/azurecosmosdb/)。
:::

## 操作 <a id="operations"></a>

* **Container**:
  * **Create**
  * **Delete**
  * **Get**
  * **Get Many**
* **Item**:
  * **Create**
  * **Delete**
  * **Get**
  * **Get Many**
  * **Execute Query**
  * **Update**

## Item：Execute Query <a id="item-execute-query"></a>

对容器执行 NoSQL SQL 查询，并返回匹配的条目。

### 参数 <a id="parameters"></a>

| 参数          | 必填 | 说明                                                                                                                                                                                                                                                                                              |
| ------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Container** | 是       | 要对其执行查询的容器。可从列表中选择，或直接输入容器 ID。                                                                                                                                                                                                                                         |
| **Query**     | 是       | 要执行的 SQL 查询。使用 `$1`、`$2`、`$3` 等作为查询参数的位置占位符。n8n 会在向 Azure Cosmos DB 发送请求前把它们自动转换为 `@Param1`、`@Param2`、`@Param3`。例如：`SELECT * FROM c WHERE c.status = $1 AND c.startDate = $2`。 |
| **Simplify**  | 否       | 启用时（默认），会从返回的条目中剥离 Cosmos DB 的内部元数据字段（以 `_` 开头的字段）。禁用则接收完整的原始 API 响应。                                                                                                                                                                              |

### 选项 <a id="options"></a>

展开 **Options** 以配置查询参数。

| 选项                        | 说明                                                                                                                                                                                                                                                                                    |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Query Parameters**        | 以逗号分隔的字符串值列表，按位置映射到查询中的 `$1`、`$2` 等。**所有值始终以字符串形式发送**。适用于名称、状态值等简单文本过滤。例如：`active,2024`。                                                                                                                                   |
| **Query Parameters (JSON)** | 以 JSON 数组给出的值列表，按位置映射到查询中的 `$1`、`$2` 等。保留原生类型：数字、布尔值、`null`，以及带前导零的字符串。当类型精度很重要时，用它代替 **Query Parameters**。例如：`[1737062400000, "01234", true, null]`。 |

:::note
**在 Query Parameters 与 Query Parameters (JSON) 之间选择**

Azure Cosmos DB 的比较对类型敏感。如果 `startDate` 在数据库中以数字存储，而参数以字符串传入，那么 `WHERE c.startDate = $1` 这样的过滤条件不会返回任何结果。

* 当所有过滤值都是文本（名称、状态、标识符）时，使用 **Query Parameters**。
* 当需要按数字、布尔值、`null`，或以数字开头且必须保持为字符串的字符串（例如 `"01234"` 这样的邮政编码）过滤时，使用 **Query Parameters (JSON)**。

**限制**：JavaScript 的 JSON 解析器无法以完整精度表示大于 `Number.MAX_SAFE_INTEGER`（`9007199254740991`）的整数。超出此限制的值在使用 **Query Parameters (JSON)** 时可能丢失精度。
:::

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Azure Cosmos DB 节点的集成模板](https://n8n.io/integrations/azure-cosmos-db)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Azure Cosmos DB 的文档](https://learn.microsoft.com/en-us/rest/api/cosmos-db/)。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
