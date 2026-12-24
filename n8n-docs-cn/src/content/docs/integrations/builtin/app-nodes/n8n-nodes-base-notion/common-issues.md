---
title: "Common issues"
---


自动化工作流平台 n8n 中 Notion 节点常见问题与疑问的文档。包含问题的详情和对应的解决建议。

以下是 [Notion 节点](/integrations/builtin/app-nodes/n8n-nodes-base-notion/)的一些常见错误和问题，以及解决或排查步骤。

## Relation 属性不显示 <a id="relation-property-not-displaying"></a>

Notion 节点只支持显示[双向关联（two-way relations）](https://www.notion.com/help/relations-and-rollups)的数据 relation 属性。当你用双向关系连接两个 Notion 数据库时，就可以在 Notion 节点的 **Database Page** 资源中按 relation 属性进行选择或过滤。

要启用双向关联，请在 Notion 中编辑 relation 属性，并开启 **Show on \[name of related database]** 选项来创建反向关联。再为新语境中的关联选择一个名称。此后在 n8n 中过滤或选择时就能访问这个关联。

如果你需要处理单向关系的 Notion 数据库，可以配合已有的 Notion 凭据使用 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)。例如，要更新单向关系，可以向以下 URL 发送 `PATCH` 请求：

```
https://api.notion.com/v1/pages/<page_id>
```

启用 **Send Body**，把 **Body Content Type** 设为 **JSON**，并把 **Specify Body** 设为 **Using JSON**。之后，你就可以在 **JSON** 字段中输入类似下面这样的 JSON 对象：

```json
{
	"properties": {
		"Account": {
			"relation": [
				{
					"id": "<your_relation_ID>"
				}
			]
		}
	}
}
```

## 创建可折叠标题 <a id="create-toggle-heading"></a>

在向 **Page**、**Database Page** 或 **Block** 资源添加块时，Notion 节点支持创建标题和折叠块。但 Notion 节点本身还不支持创建可折叠的标题（toggleable heading）。

你可以先创建普通标题，再修改它来启用 [`is_toggleable` 属性](https://developers.notion.com/reference/block#headings)：

1. 用 Notion 节点添加一个标题。
2. 选择要添加标题的资源：
   * 要创建带标题的新页面，选择 **Page** 或 **Database Page** 资源并使用 **Create** 操作。
   * 要在已有页面中添加标题，选择 **Block** 资源并使用 **Append After** 操作。
3. 选择 **Add Block**，并把 **Type Name or ID** 设为 **Heading 1**、**Heading 2** 或 **Heading 3**。
4. 添加一个连接到 Notion 节点的 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点，方法选择 `GET`。
5. 把 **URL** 设为 `https://api.notion.com/v1/blocks/<block_ID>`。例如，如果标题是添加到已有页面中的，可以使用这样的 URL：`https://api.notion.com/v1/blocks/{{ $json.results[0].id }}`。如果你创建的是新页面而不是追加块，则可能需要先查询页面内容来找到块 ID。
6. 选择 **Predefined Credential Type**，并连接你已有的 Notion 凭据。
7. 在 HTTP Request 节点后面添加一个 [Edit Fields (Set)](/integrations/builtin/core-nodes/n8n-nodes-base-set/) 节点。
8. 添加 `heading_1.is_toggleable` 作为新的 **Boolean** 字段，值设为 `true`。如有必要，把 `heading_1` 换成对应的标题层级编号。
9. 在 Edit Fields (Set) 节点后面添加第二个 HTTP Request 节点。
10. 把 **Method** 设为 `PATCH`，**URL** 值使用 `https://api.notion.com/v1/blocks/{{ $json.id }}`。
11. 选择 **Predefined Credential Type**，并连接你已有的 Notion 凭据。
12. 启用 **Send Body** 并添加一个参数。
13. 把参数 **Name** 设为 `heading_1`（把 `heading_1` 替换成你实际使用的标题层级）。
14. 把参数 **Value** 设为 `{{ $json.heading_1 }}`（把 `heading_1` 替换成你实际使用的标题层级）。

以上流程会创建一个普通标题块，然后查询这个新建的标题，添加 `is_toggleable` 属性，最后更新标题块。

## 处理 null 和空值 <a id="handle-null-and-empty-values"></a>

如果你提交的字段值为空或为 null，使用 Notion 节点时可能会收到验证错误。只要从前序节点填充字段时数据缺失，就可能出现这种情况。

要绕过这个问题，可以在发送到 Notion 之前检查字段数据是否存在，或者使用默认值。

要在 Notion 节点执行前检查数据，可以用 [If](/integrations/builtin/core-nodes/n8n-nodes-base-if/) 节点检查字段是否未设置。这样你就可以用 [Edit Fields (Set)](/integrations/builtin/core-nodes/n8n-nodes-base-set/) 节点在字段没有有效值时按条件移除它。

另一种做法是：如果传入的数据没有提供值，就设置一个默认值。
