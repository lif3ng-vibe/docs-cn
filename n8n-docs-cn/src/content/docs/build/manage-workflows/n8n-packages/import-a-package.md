---
title: "导入包"
description: "把 .n8np 包导入 n8n 实例，控制其内容的落点，以及 n8n 如何解析它们依赖的东西。"
---


把 .n8np 包导入 n8n 实例，控制其内容的落点，以及 n8n 如何解析它们依赖的东西。

:::note
**Preview 状态**

n8n 包目前处于 Preview 阶段。导入选项在未来版本中可能变动。
:::

导入会读取一个 [n8n 包](/build/manage-workflows/n8n-packages/)，即一个 [.n8np 归档](/build/manage-workflows/n8n-packages/package-format/)，并把其内容写入目标实例。n8n 会先检查整个包：如果有任何会阻碍导入的东西，它什么也不写，并一次性返回全部问题。细节参见[导入的工作方式](/build/manage-workflows/n8n-packages/how-import-works/)。

使用 [n8n CLI](/connect/n8n-cli/)：

```bash
n8n-cli package import --file=triage.n8np --project-id=<target-project-id>
```

或直接调用端点。归档放在名为 `package` 的 multipart 字段中，每个选项各占一个文本字段：

```bash
curl -X POST 'https://n8n.example.com/api/v1/n8n-packages/import' \
	-H "X-N8N-API-KEY: <your-api-key>" \
	-F 'package=@triage.n8np' \
	-F 'conflictPolicy=new-version' \
	-F 'projectId=<target-project-id>'
```

完整的请求与响应模式请参见[端点参考](/connect/n8n-api/api-reference/)中的 `N8nPackage` 部分。

:::note
如果你不通过 CLI 而是直接调用端点，请求必须是 `multipart/form-data`。其他任何内容类型都会返回 `415`。`conflictPolicy` 是必填字段，尽管 CLI 会替你填上。

n8n 把空值视作未提供并使用默认值。例外是 `conflictPolicy`：空值会被以 `400` 拒绝。
:::

## 内容落在哪里

对于工作流包或文件夹包，由你选择目的地：

| 参数                 | 说明                                                                             |
| -------------------- | --------------------------------------------------------------------------------------- |
| `--file`             | `.n8np` 文件的路径。必填。没有短别名，因为 `-f` 是 `--format`。         |
| `--project-id`, `-p` | 目标项目 ID。默认为你的个人项目。别名：`--project`。             |
| `--folder-id`        | 项目内的目标文件夹 ID。默认为项目根目录。别名：`--folder`。 |

:::caution
对于项目包，`--project-id` 和 `--folder-id` 会被忽略且没有任何警告。项目包自带项目，每个项目的内容都进入该项目自己的根目录。项目已存在时会发生什么，请用 `--project-conflict-policy` 控制。
:::

:::note
本页所有参数均以 kebab-case 形式展示。`n8n-cli package import --help` 会输出等价的 camelCase 名称（`--projectId`、`--conflictPolicy`、`--tagConflictPolicy`），错误消息里也用这种写法。两种拼写都可用。

没有 `--force`，也没有 `--dry-run`。
:::

## 工作流与智能体选项

| 参数                       | 取值                                                                                 | 说明                                                                                                                                                                                                                                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--conflict-policy`        | `new-version`（默认）、`fail`、`skip`                                              | 当工作流或智能体在目标上已存在时怎么做。`new-version` 为既有工作流保存一个新版本，或更新既有智能体；`fail` 拒绝整个导入；`skip` 不动它并继续。`new-version` 还会归档或恢复工作流以与包一致。 |
| `--id-policy`              | `source`（默认且唯一取值）                                                    | 新工作流或智能体沿用包里的 ID。如果一个不匹配的工作流或智能体已在实例上任何地方占用了该 ID，n8n 会拒绝导入。匹配到的工作流或智能体在目标上保留其 ID。                                                                                      |
| `--publishing-policy`      | `preserve-published-state`（默认）、`match-source`、`publish-all`、`unpublish-all` | 导入的工作流和智能体最终是否发布。见[发布](#publishing)。                                                                                                                                                                                                                        |
| `--missing-node-type-mode` | `fail`（默认）、`import-anyway`                                                    | 当工作流或智能体的节点工具使用了目标实例没有的节点类型或节点版本时怎么做。`fail` 在写入任何内容之前拒绝，并列出每个缺失类型及使用它的工作流和智能体。`import-anyway` 会导入它们，但它们永远不会被发布。                |

n8n 通过目标上记录的源工作流 ID 把包里的工作流匹配到既有工作流，若失败则回退到 ID 与包 ID 相同的目标工作流。这正是重复晋升能够收敛的原因：第二次导入更新的是同一个工作流，而不是产生重复项。

### 发布 <a id="publishing"></a>

n8n 总是先把导入的工作流写成未发布状态，然后在导入的最后、所有内容都就位之后，统一执行一遍发布策略。

| 取值                                 | 作用                                                                                                                                   |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `preserve-published-state`（默认） | 新工作流保持草稿状态。已更新的工作流只有在它原本已发布、且包里的工作流也是已发布时才会重新发布。 |
| `match-source`                       | 跟随该工作流在包里是否为已发布。                                                                                      |
| `publish-all`                        | 发布每个导入的工作流。需要对目标项目的 `workflow:publish` 权限。                                                               |
| `unpublish-all`                      | 新工作流保持草稿状态，已更新的工作流被取消发布。                                                                              |

有两种情况会凌驾于策略之上。使用占位或不完整凭据的工作流永远不会被发布，使用实例所没有的节点类型的工作流同样不会。n8n 会把它们报告为 `blocked` 并给出原因。已归档的工作流也不会被发布。

智能体遵循同一策略，而且仍需完成设置（setup）的渠道也会阻止智能体发布。

发布也可能在不导致导入失败的情况下失败，最常见的是两个工作流想要同一个 webhook 路径。参见[发布结果](/build/manage-workflows/n8n-packages/how-import-works/#发布结果-)。

## 文件夹与项目选项

| 参数                          | 取值                                   | 说明                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--folder-conflict-policy`    | `merge`, `fail`, `overwrite`           | 当包里的文件夹在目标项目中已存在时怎么做。默认取 `--project-conflict-policy` 的值；对工作流包和文件夹包则默认为 `merge`。`merge` 复用既有文件夹并把包里的内容合并进去，名称保持不变。`fail` 拒绝导入。`overwrite` 还会移除包不包含的内容。参见[文件夹与项目](/build/manage-workflows/n8n-packages/how-import-works/#文件夹与项目-)。 |
| `--project-conflict-policy`   | `merge`（默认）、`fail`、`overwrite` | 仅限项目包。当包里的项目已存在时怎么做。`merge` 不动项目的详情，只添加包里的内容。`overwrite` 还会替换其名称、描述和图标，包未携带的属性保持原样。由于 `--folder-conflict-policy` 默认取本参数的值，`overwrite` 也会移除包不包含的工作流，除非你设置 `--folder-conflict-policy=merge`。`fail` 拒绝导入。                             |
| `--overwrite-deletion-policy` | `archive`（默认）、`hard-delete`     | `--folder-conflict-policy=overwrite` 如何移除工作流。`archive` 归档它，你可以恢复。`hard-delete` 永久删除它及其执行。                                                                                                                                                                                                                                                                                                                                            |

`--project-conflict-policy` 在工作流包和文件夹包下会被忽略。`--folder-conflict-policy=overwrite` 只在项目包上生效，且必须与 `--project-conflict-policy=overwrite` 搭配。

有两种文件夹冲突即使在 `merge` 下也会拒绝导入：文件夹 ID 存在于另一个项目中；既有文件夹所处的父级与导入将要放置的位置不同。两者都不是策略能解决的，因为都意味着移动文件夹。

导入在真正创建或移除文件夹时，或包本身是文件夹包时，需要支持文件夹的许可证。

## 凭据选项

| 参数                           | 取值                                                           | 说明                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------ | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--credential-matching-mode`   | `id-only`（默认）、`name-and-type`、`type-only`              | n8n 如何为包里的引用找到目标凭据。                                                                                                                                                                                                                                                                                                                                              |
| `--credential-missing-mode`    | `create-stub`（默认）、`create-with-values`、`must-preexist` | 引用解析不到时怎么做。`create-stub` 在目标项目创建一个空的占位凭据，工作流可以导入但无法发布。`create-with-values` 用包里打包的[表达式值](/build/manage-workflows/n8n-packages/export-a-package/#凭据值-)创建凭据。`must-preexist` 拒绝导入。 |
| `--credential-conflict-policy` | `keep-existing`（默认）、`overwrite`、`fail`                 | 当引用匹配到既有凭据、且包里记录的名称或值与之不同时怎么做。`keep-existing` 不动该凭据。`overwrite` 把包里的名称和表达式值写入它。`fail` 拒绝导入。参见[既有凭据](/build/manage-workflows/n8n-packages/how-import-works/#既有凭据-)。             |

在每种模式下，n8n 只考虑你能读取且目标项目可用的凭据，外加全局凭据。你无权读取的凭据永远不是候选，包括在 `id-only` 下，这也是 ID 明明相同却匹配不上的常见原因。

排序规则和完整的解析顺序参见[凭据](/build/manage-workflows/n8n-packages/how-import-works/#凭据-)。

## 数据表选项

| 参数                                  | 取值                                                                        | 说明                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--data-table-matching-mode`          | `by-id`（默认且唯一取值）                                            | 按 ID 匹配目标项目中同 ID 的表。从不回退到按名称匹配。                                                                                                                                                                                                                                                        |
| `--data-table-missing-mode`           | `create`（默认）、`must-preexist`、`do-nothing`                           | 被引用的表不在目标项目中时怎么做。`create` 按包的模式创建它，沿用源 ID，不含数据行。`must-preexist` 拒绝导入。`do-nothing` 跳过创建。                                                                                                                            |
| `--data-table-schema-conflict-policy` | `keep-existing`（默认）、`fail`、`overwrite`、`overwrite-non-destructive` | 匹配到的表的模式与包不一致时怎么做。`keep-existing` 容忍目标表本就有的多余列。`fail` 连这些也拒绝。`overwrite` 修改目标表以匹配包。`overwrite-non-destructive` 同样如此，但当某个改动会删除列或改变列类型时拒绝导入。 |

在 `keep-existing` 和 `fail` 下，包里的每一列都必须存在于匹配到的目标表上，且名称与类型一致。缺失的列或类型不匹配会拒绝导入，在源上被重命名的列按缺失处理。这两种策略都不改动目标表，所以包里的列永远不会被加进去。

`overwrite` 会添加、删除、重命名、改变类型并重排列，同时重命名表。数据行和其他列保留。删除列或改变列类型会移除该列中的值。重命名列保留其值。这些改动会作用于使用该表的每个工作流。

`overwrite-non-destructive` 做出同样的改动，但当某个改动会删除列或改变列类型时停止导入。不写入任何内容。目标表有而包里没有的列按被删除处理。

各策略的更多信息参见[数据表](/build/manage-workflows/n8n-packages/how-import-works/#数据表-)。

即使设了 `--data-table-missing-mode=do-nothing`，匹配到的表也会做模式检查。该选项管的是"缺失"，不是"比较"。

## 变量选项

| 参数                         | 取值                                                                        | 说明                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--variable-missing-mode`    | `create-with-value`（默认）、`create-stub`、`must-preexist`、`do-nothing` | 被引用的变量在目标项目和全局作用域都不存在时怎么做。`create-with-value` 用包里的值创建它，包没有值时回退为空变量。`create-stub` 一律创建为空。`must-preexist` 拒绝导入。`do-nothing` 照常导入并报告未解析的名称，工作流会在运行时失败。 |
| `--variable-conflict-policy` | `keep-existing`（默认）、`overwrite`、`fail`                              | 被引用的变量已能解析、但包携带了不同值时怎么做。`keep-existing` 不动目标值。`overwrite` 替换它。`fail` 拒绝导入。                                                                                                                                                                                                     |
| `--variable-parent-policy`   | `project`（省略时的行为）、`global`                             | 新创建的变量放在哪里。对项目包会以 `400` 拒绝，因为包的布局已经决定了落点。                                                                                                                                                                                                                                                                                  |

n8n 按名称匹配变量，从不按 ID，与 `$vars.<name>` 在运行时的解析方式一致：先目标项目，再全局作用域。

:::caution
`--variable-conflict-policy=overwrite` 会写入该变量被解析到的那个作用域。如果名称解析到全局变量，其他读取该变量的项目都会看到新值。没有任何警告。
:::

创建或覆盖变量需要支持变量的许可证，加上对应的 API key 作用域，并且实例变量限额里要有余量。变量全部能解析的导入本来就不写任何变量，因此这些都不需要。

## 标签选项

| 参数                    | 取值                               | 说明                                                                                                                                                                                                                                                                                     |
| ----------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--tag-missing-mode`    | `create`（默认）、`do-nothing`   | 包引用的标签不在目标实例上时怎么做。`create` 用其源 ID 和名称在全局创建它。`do-nothing` 导入工作流但不带这些标签，并把它们列为跳过。                                                                           |
| `--tag-conflict-policy` | `skip`（默认）、`fail`、`rename` | 标签冲突时怎么做。`skip` 丢弃该标签并列为跳过。`fail` 拒绝导入。`rename` 重命名名称漂移的目标标签，并通过把既有标签挪到包的 ID 上来解决名称冲突，保留其名称及所有已挂它的地方。 |

标签按源 ID 匹配，从不按名称，因为只有对照稳定的 ID 才能检测出重命名。

冲突有两种。重命名漂移指目标上有同 ID 但不同名的标签，说明有人在其中一侧实例上重命名了它。名称冲突指 ID 不在目标上，但另一个标签已经占用了该名称，这在各自独立创建过标签的成熟实例上最为常见。

:::caution
丢弃标签可能会把标签从既有工作流上移除。当 n8n 更新工作流时，包里的标签列表会完全替换目标工作流的标签。被丢弃的标签会先从该列表中过滤掉，因此更新一个已挂标签、而包里的标签全被丢弃的工作流，会清空它当前拥有的标签。

想不动既有标签，请用 `--include-tags=false` 导出，这样会省略标签列表而不是发送一个空列表。
:::

如果目标实例设置了 `N8N_WORKFLOW_TAGS_DISABLED=true`，所有标签处理都会被静默跳过，并且永远不会导致导入失败。

## 绑定 <a id="bindings"></a>

绑定（binding）把包里的一个实体直接映射到你实例上的一个具体实体，跳过匹配规则。传入一个以实体类型为键的 JSON 对象。目前只接受 `credentials`：

```bash
n8n-cli package import --file=triage.n8np \
	--bindings='{"credentials":{"crLin44":"crProd8"}}'
```

这会把包里的 `crLin44` 凭据映射到目标上的 `crProd8`，于是每个使用 `crLin44` 的工作流都会改用 `crProd8`。n8n 会在 `--credential-matching-mode` 运行之前应用绑定，并且仍会检查类型是否匹配：绑定到类型不符的凭据会拒绝导入。

n8n 会以 `400` 拒绝 `credentials` 以外的任何键，而不是忽略它。

绑定后仍解析不到的凭据始终拒绝导入，即使在默认的 `create-stub` 下也是如此。只有你未绑定的引用才会得到占位凭据。

n8n 会在响应中返回它使用的绑定。请保存 `credentials` 映射，并在之后的导入中通过 `--bindings='{"credentials":{...}}'` 传回，以保持映射稳定。响应还带一个 `workflows` 映射，但它仅作参考：把它传回会被以 `400` 拒绝。

## 从项目包中选择性导入 <a id="import-a-selection-from-a-project-package"></a>

`import-selection` 从包里的一个项目中导入选定的工作流，并可在同一次调用中从目标项目移除工作流。它只接受[项目包](/build/manage-workflows/n8n-packages/package-format/#项目包-)（即用 `--project-id` 导出得到的那种），并拒绝含智能体的包。

```bash
# Import two workflows from the project
n8n-cli package import-selection --file=team-ligo.n8np \
	--selected-project-id=prTeam9 \
	--selected-workflow-ids=wf7Kq2,wf9Zx1

# Import one workflow and remove another
n8n-cli package import-selection --file=team-ligo.n8np \
	--selected-project-id=prTeam9 \
	--selected-workflow-ids=wf7Kq2 \
	--deleted-workflow-ids=wfOld01
```

或以 multipart 表单调用 `POST /api/v1/n8n-packages/import-selection`，归档放在 `package` 中。它只接受下列参数对应的字段，其余 `/import` 字段一律以 `400` 拒绝。`selectedWorkflowIds` 和 `deletedWorkflowIds` 以 JSON 数组形式放在文本字段里发送，例如 `["wf7Kq2","wf9Zx1"]`。

一个项目包可以装多个项目，所以 `--selected-project-id` 指定从哪个项目取工作流。n8n 会把它们写入目标上同 ID 的项目，该项目不存在时则创建。两个列表之外的工作流和其他项目保持原样。

| 参数                          | 说明                                                                                      |
| ----------------------------- | ------------------------------------------------------------------------------------------------ |
| `--selected-project-id`       | 包中要取出工作流的项目。必填。                                     |
| `--selected-workflow-ids`     | 包中要导入的工作流 ID。逗号分隔，或重复该参数。                  |
| `--deleted-workflow-ids`      | 目标项目中要移除的工作流 ID。n8n 会忽略不在该项目里的 ID。      |
| `--conflict-policy`           | `new-version`（默认）、`fail` 或 `skip`。作用与完整导入时相同。                           |
| `--overwrite-deletion-policy` | `archive`（默认）或 `hard-delete`。n8n 如何移除 `--deleted-workflow-ids` 中的工作流。 |

其余选项为固定值：

* **文件夹**：n8n 只创建或合并承载了所选工作流的文件夹及其上级文件夹。其他文件夹保持原样。
* **凭据与变量**：它们必须已存在于目标上（凭据要求 ID 相同），n8n 不会改动它们。
* **数据表**：n8n 按 ID 匹配并创建缺失的表。任何模式差异都会拒绝导入。
* **标签**：n8n 创建缺失的标签并跳过冲突的标签。
* **发布**：n8n 遵循 `match-source`。

响应的形状与完整导入相同，被移除的工作流在 `removedWorkflows` 中。

它所需的作用域参见[限制与权限](/build/manage-workflows/n8n-packages/limits-and-permissions/#导入-)。

## 导入响应

成功的导入返回 `200`，并附一份所做操作的摘要：

```json
{
	"package": {
		"sourceN8nVersion": "2.34.0",
		"sourceId": "f9e1e962bba26edf357042c12f367dab17f4c63ec368e1f39cbf7ce43c8b9f8b"
	},
	"agents": [],
	"counts": { "agents": { "created": 0, "updated": 0, "skipped": 0 } },
	"workflows": [
		{ "sourceWorkflowId": "wf9Zx1", "localId": "wf9Zx1", "name": "Send email",
			"projectId": "prProd4", "parentFolderId": null,
			"activeVersionId": null, "isArchived": false, "publishing": { "state": "unchanged" }, "status": "created" },
		{ "sourceWorkflowId": "wf7Kq2", "localId": "wf7Kq2", "name": "Triage inbound",
			"projectId": "prProd4", "parentFolderId": null,
			"activeVersionId": null, "isArchived": false, "publishing": { "state": "unchanged" }, "status": "created" }
	],
	"removedWorkflows": [],
	"removedFolders": [],
	"folders": [],
	"projects": [],
	"bindings": {
		"agents": {},
		"workflows": { "wf7Kq2": "wf7Kq2", "wf9Zx1": "wf9Zx1" },
		"credentials": { "crLin44": "crLin44" }
	},
	"credentials": { "matched": ["crLin44"], "stubbed": [], "seeded": [], "incomplete": [], "updated": [] },
	"dataTables": { "matched": 0, "created": 1, "updated": 0 },
	"variables": { "matched": [], "missing": [], "created": ["slackChannelId"], "stubbed": [], "updated": [] },
	"tags": { "matched": [], "created": ["prod"], "renamed": [], "reconciled": [], "skipped": [] }
}
```

| 键                 | 内容                                                                                                                                                                                                   |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package`          | 源实例的 n8n 版本和实例 ID，从 manifest 复制而来                                                                                                                                     |
| `agents`           | 每个智能体一行。不含智能体的包为空。                                                                                                                                                          |
| `counts`           | 智能体被 `created`、`updated` 和 `skipped` 的数量                                                                                                                                                        |
| `workflows`        | 每个工作流一行，带其 `status`（`created`、`updated` 或 `skipped`）、是否归档，以及 `publishing` 结果                                                                              |
| `removedWorkflows` | 在 `--folder-conflict-policy=overwrite` 或 `--deleted-workflow-ids` 下被导入移除的工作流，每个带 `deletion`（`archived` 或 `deleted`）。n8n 尚未完成的 `hard-delete` 会报告为 `archived` |
| `removedFolders`   | 被 `--folder-conflict-policy=overwrite` 移除的文件夹                                                                                                                                                       |
| `folders`          | 每个文件夹一行，带 `status`（`created` 或 `skipped`）                                                                                                                                                   |
| `projects`         | 每个项目一行，带 `status`（`created`、`updated` 或 `skipped`）。工作流包和文件夹包为空                                                                                              |
| `bindings`         | 工作流、智能体和凭据的源 ID 到目标 ID 映射。只有 `credentials` 映射可以在之后的导入中传回                                                                             |
| `credentials`      | 源凭据 ID，分为 `matched`、`stubbed`、`seeded`、`incomplete` 和 `updated`                                                                                                                   |
| `dataTables`       | 数据表被 `matched`、`created` 和 `updated` 的数量。`updated` 统计在 `overwrite` 或 `overwrite-non-destructive` 下被修改的表                                                                 |
| `variables`        | 变量名，分为 `matched`、`missing`、`created`、`stubbed` 和 `updated`。值绝不会出现                                                                                                       |
| `tags`             | 标签名，分为 `matched`、`created`、`renamed`、`reconciled` 和 `skipped`                                                                                                                              |

工作流的 `localId` 是它在目标实例上的 ID：新工作流是包里的 ID，被更新或跳过的工作流则是既有工作流的 ID。

`publishing.state` 取值为 `published`、`unpublished`、`unchanged`、`blocked` 或 `failed`。各自的含义参见[发布结果](/build/manage-workflows/n8n-packages/how-import-works/#发布结果-)。

示例中的两个工作流都是新的，而默认的 `preserve-published-state` 从不发布新工作流，所以两者都报告 `unchanged`。想让新工作流导入即发布，请用 `--publishing-policy=publish-all`；或者当包里把它们标记为 `published` 时用 `match-source`。

## 错误

被拒绝的导入会返回它发现的全部问题，而不只是第一个：

```json
{
	"message": "Import blocked: 2 issue(s) must be resolved before the package can be imported.",
	"issues": [
		{ "type": "missing-node-type", "nodeType": "@acme/cool-node", "typeVersion": 3,
			"usedBy": [{ "kind": "workflow", "id": "wf7Kq2" }] },
		{ "type": "credential-unresolved", "kind": "not_found", "sourceId": "crLin44",
			"usedBy": [{ "kind": "workflow", "id": "wf7Kq2" }] }
	]
}
```

没有写入任何内容。CLI 以非零状态退出并打印该列表。

| 状态   | 含义                                                                                                                        |
| ------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `400`  | 请求或包格式损坏。也包括在项目包上使用 `--variable-parent-policy`，或 `--bindings` 值有误     |
| `403`  | 缺少 API key 作用域、无权访问目标项目，或许可证不覆盖文件夹、变量或团队项目 |
| `404`  | 你传入的项目 ID 不存在，或你没有个人项目                                                       |
| `409`  | 导入因冲突被拒绝                                                                                           |
| `413`  | 上传内容超过实例允许的大小                                                                                  |
| `415`  | 请求不是 `multipart/form-data`                                                                                       |
| `422`  | 导入因其他原因被拒绝，例如凭据解析不到或缺失节点类型                             |

导入被拒绝的全部原因以及各自返回的状态，参见[导入被拒绝的原因](/build/manage-workflows/n8n-packages/how-import-works/#导入被拒绝的原因-)。

## 事件 <a id="events"></a>

每次导入都会在日志流和遥测两条路径上发出事件，方便你审计实例上到达了什么。

| 事件                                   | 触发时机         |
| -------------------------------------- | -------------------- |
| `n8n.audit.n8n-package.import.success` | 导入成功 |
| `n8n.audit.n8n-package.import.failed`  | 导入失败    |

成功事件携带用户、内容落入的项目和文件夹、被写入的工作流和智能体、导入运行时使用的每个选项、来自包的源实例 ID 和格式版本，以及按匹配、创建、更新分组的凭据 ID。被跳过的工作流和智能体不会出现。装着多个项目的包也只发出一个事件。

失败事件携带用户、`reason`（`access-denied`、`entity-not-found`、`blocked` 或 `validation`），如果导入进行到了足以解析它们的程度，还包括目标项目和文件夹。它不携带工作流 ID，因为许多失败发生在 n8n 读取包之前。

被拒绝的导入不会发出成功事件。日志流事件带 ID 但不带数量，遥测事件带数量但不带 ID。

## 后续阅读

* [导入的工作方式](/build/manage-workflows/n8n-packages/how-import-works/)：n8n 的写入顺序以及如何解析每种实体。
* [导出包](/build/manage-workflows/n8n-packages/export-a-package/)：最初塑造这个包的那些选项。
* [限制与权限](/build/manage-workflows/n8n-packages/limits-and-permissions/)：上传上限和完整的作用域矩阵。

## 相关资源

* [n8n 包](/build/manage-workflows/n8n-packages/)
* [包格式](/build/manage-workflows/n8n-packages/package-format/)
* [导出包](/build/manage-workflows/n8n-packages/export-a-package/)
* [导入的工作方式](/build/manage-workflows/n8n-packages/how-import-works/)
* [限制与权限](/build/manage-workflows/n8n-packages/limits-and-permissions/)

