---
title: "导出包"
description: "把工作流、智能体、文件夹或整个项目导出成 .n8np 包，并控制 n8n 如何处理它们的依赖。"
---


把工作流、智能体、文件夹或整个项目导出成 .n8np 包，并控制 n8n 如何处理它们的依赖。

:::note
**Preview 状态**

n8n 包目前处于 Preview 阶段。导出选项在未来版本中可能变动。
:::

导出会生成一个 [n8n 包](/build/manage-workflows/n8n-packages/)，即一个 [.n8np 归档](/build/manage-workflows/n8n-packages/package-format/)，其中包含你指定的内容，以及这些工作流在目标实例上所需的一切引用。导出不会修改源实例。

使用 [n8n CLI](/connect/n8n-cli/)：

```bash
n8n-cli package export --workflow-id=<workflow-id> --output=triage.n8np
```

或直接调用端点：

```bash
curl -X POST 'https://n8n.example.com/api/v1/n8n-packages/export' \
	-H "X-N8N-API-KEY: <your-api-key>" \
	-H 'Content-Type: application/json' \
	-d '{"workflowIds": ["<workflow-id>"]}' \
	-o triage.n8np
```

完整的请求与响应模式请参见[端点参考](/connect/n8n-api/api-reference/)中的 `N8nPackage` 部分。

## 选择要导出的内容 <a id="choose-what-to-export"></a>

至少传入一个 ID。要指定多个就重复该参数：没有逗号分隔的写法。

```bash
# Two workflows
n8n-cli package export --workflow-id=wf7Kq2 --workflow-id=wf9Zx1 --output=triage.n8np

# A folder, and everything nested inside it
n8n-cli package export --folder-id=fdInProg --output=in-progress.n8np

# A workflow and a folder together
n8n-cli package export --workflow-id=wf7Kq2 --folder-id=fdInProg --output=mixed.n8np

# A workflow and an agent together
n8n-cli package export --workflow-id=wf7Kq2 --agent-id=agSup01 --output=support.n8np

# Two whole projects
n8n-cli package export --project-id=prTeam9 --project-id=prOps3 --output=teams.n8np
```

工作流、智能体和文件夹 ID 可以组合。项目 ID 不能与它们中的任何一个组合，因为项目包的形态不同。混用这两组会返回 `400`。

文件夹总会连带其嵌套的文件夹及其中的工作流。文件夹导出和项目导出会略过已归档的工作流，除非你设置 `--include-archived-workflows=true`。按 ID 指定的工作流总会被导出，即使它已归档。如果你指定的工作流同时也在你指定的文件夹里，它只会被导出一次，位于该文件夹内。

n8n 把每组 ID 的数量上限设为 300。这是按组计算的，所以一次导出可以指定 300 个工作流、300 个智能体和 300 个文件夹。超过上限会返回 `400`，且 CLI 在发送请求前不会拦截。

空项目导出后只包含项目元数据，manifest 中没有 `workflows` 列表。

## 导出参数

| 参数                           | 说明                                                                                                                                                                                                                                                          |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--workflow-id`, `-w`          | 要包含的工作流 ID。重复使用可导出多个。                                                                                                                                                                                                             |
| `--agent-id`                   | 要包含的智能体 ID。重复使用可导出多个。                                                                                                                                                                                                                |
| `--folder-id`                  | 要包含的文件夹 ID，连同其内部嵌套的所有内容。重复使用可导出多个。                                                                                                                                                                             |
| `--project-id`, `-p`           | 要包含的项目 ID。重复使用可导出多个。不能与 `--workflow-id`、`--agent-id` 或 `--folder-id` 组合。                                                                                                                                                    |
| `--output`, `-o`               | 写入包的目标文件。默认为当前目录下的 `export.n8np`。                                                                                                                                                                                          |
| `--version-policy`             | `latest`（默认）、`published-strict`、`prefer-published` 或 `ignore-unpublished`。决定 n8n 导出每个工作流和智能体的哪个版本。见[工作流版本](#工作流版本)。                                                                       |
| `--include-variable-values`    | `true`（默认）或 `false`。是否打包变量的值。见[变量值](#变量值)。                                                                                                                                                  |
| `--include-tags`               | `true`（默认）或 `false`。是否打包导出工作流上的标签。                                                                                                                                                                                          |
| `--include-archived-workflows` | `false`（默认）或 `true`。文件夹导出和项目导出是否包含其中的已归档工作流。                                                                                                                                                             |
| `--credential-export-policy`   | `expression-values-only`（默认）或 `no-values`。是否打包由表达式设置的凭据字段。见[凭据值](#credential-values)。                                                                                                   |
| `--dependency-policy`          | `fail`（默认）、`include-in-package` 或 `reference-only`。决定 n8n 如何处理包所依赖但你未指定的工作流或智能体，例如子工作流、错误工作流或子智能体。见[工作流依赖](#工作流依赖)。 |

:::note
这里的 `n8n-cli package export` 参数以 kebab-case 形式展示。`--help` 会输出等价的 camelCase 名称（`--workflowId`、`--includeTags`、`--dependencyPolicy`），错误消息里也用这种写法。两种拼写都可用。
:::

`--output` 会直接覆盖已存在的文件而不发出警告。导出失败时 n8n 不会写入任何内容，因此失败的运行不会动到原来的文件。

## 工作流依赖

如果一个工作流调用了子工作流，或指定了错误工作流，那它就是这个包的依赖。当依赖不在你指定的 ID 集合里时，`--dependency-policy` 决定 n8n 的处理方式。

该策略只作用于工作流和智能体。不影响它们使用的凭据、数据表、变量或标签。智能体的子智能体以及它作为工具使用的工作流也算依赖。

| 取值                 | 作用                                                                                                                           |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `fail`（默认）     | 中止导出并列出缺失项，最多 20 个 ID                                                                                  |
| `include-in-package` | 遍历依赖图，把缺失的工作流和智能体加入包                                                                                      |
| `reference-only`     | 不包含它们，而是在 `requirements.workflows` 或 `requirements.agents` 中记录为目标实例必须已具备的实体 |

**`fail` 和 `include-in-package` 会跟随整条依赖链**。如果工作流 A 调用 B，B 又调用 C，那么导出 A 和 B 仍会因 C 而失败。只有 `reference-only` 止步于直接引用，其假设是：被引用的工作流连同它自己的依赖已在目标实例上共同存在。

**错误工作流也算依赖**。一个在 **Settings > Error workflow** 下配置了错误工作流的工作流，在默认导出下会失败，除非你把那个工作流也包含进来。例外是字面值 `DEFAULT` 以及任何由表达式设置的错误工作流，n8n 会忽略它们。

n8n 从不把由表达式设置的引用当作依赖，也绝不会在导入时改写这类引用。只有静态引用才算数。

日常的环境晋升场景有两种写法：

```bash
# Name the dependency yourself
n8n-cli package export --workflow-id=wf7Kq2 --workflow-id=wf9Zx1 --output=triage.n8np

# Or let n8n work it out
n8n-cli package export --workflow-id=wf7Kq2 \
	--dependency-policy=include-in-package \
	--output=triage.n8np
```

:::caution
在项目导出中，`include-in-package` 可能把你没指定的项目也拉进来。一个属于其他项目的依赖会把该项目的壳及其文件夹链一并带进归档。CLI 的摘要统计的是你指定的项目数而不是归档里的项目数，所以发生这种情况时会少报。想看清实际得到了什么，请解压归档或读取 manifest。
:::

## 工作流版本

`--version-policy` 决定每个工作流随包携带的是哪个版本：

| 取值                 | 作用                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| `latest`（默认）   | 导出当前草稿                                                                         |
| `published-strict`   | 导出已发布版本。如果某工作流没有已发布版本，则中止导出，最多列出 20 个此类工作流 |
| `prefer-published`   | 导出已发布版本；未发布的工作流则导出其草稿                   |
| `ignore-unpublished` | 导出已发布版本，并略过未发布的工作流                      |

对工作流而言，该策略只决定节点和连线；其名称、设置和标签始终来自当前草稿。该策略同样适用于智能体。

已归档的工作流没有已发布版本，因此无论策略如何，它总是导出草稿。

被 `ignore-unpublished` 略过的依赖按缺失处理。在 `--dependency-policy=fail` 或 `include-in-package` 下，导出中止。在 `reference-only` 下，n8n 把它记录到 manifest 的 `requirements` 中。

## 变量值

默认情况下，被导出工作流引用的变量会连同它的值一起随包携带。使用 `--include-variable-values=false` 时，变量仍然随包携带，也仍会出现在 manifest 和 `requirements.variables` 中，但它的 `value` 字段会被省略。

关闭值会影响导入时的行为：目标实例创建的变量是空值，而不是自动填好。这并不阻止变量本身随包迁移。

打包变量值需要 `variable:list` API key 作用域，但仅当导出的工作流引用了至少一个变量时才需要。缺少它时，导出会返回 `403`，提示你添加该作用域或设置 `--include-variable-values=false`。凡是能创建 API key 的角色都可以授予 `variable:list`，所以这里的 `403` 意味着你使用的 key 创建时没有带上它。

n8n 通过扫描节点参数和工作流设置中的 `$vars.NAME`、`$vars['NAME']` 和 `$vars["NAME"]` 来发现变量引用。

当同一个变量名在同一包内会解析到两个不同的变量时，导出会被阻止，因为包只能携带其中之一。

## 凭据值 <a id="credential-values"></a>

默认情况下，打包的凭据会携带那些值为 n8n 表达式的字段，例如 `={{ $secrets.apiKey }}`。它还会携带这些字段所依赖的设置。例如，CA 证书字段只有在启用 SSL 时才会出现在凭据表单中，所以如果它保存的是表达式，SSL 设置也会随包携带。出于安全原因，你手动输入的其他值（例如主机地址或密码）从不随包迁移，OAuth 令牌也一样。使用 `--credential-export-policy=no-values` 时，每个凭据文件只保存凭据的 ID、名称和类型。

表达式值让目标实例能够创建一个可用的凭据，从它自己的密钥存储读取密钥。要使用它们，请在导入时加 `--credential-missing-mode=create-with-values`。参见 [凭据](/build/manage-workflows/n8n-packages/how-import-works/#凭据-)。

## 标签

使用 `--include-tags=false` 时，没有任何标签数据随包迁移：导出的工作流不带标签引用，归档里也没有 `tags/` 目录。

这一点在导入时的影响比看起来更大。携带标签列表的工作流（即使是空列表）会用该列表精确覆盖目标工作流的标签。完全不带标签列表的工作流则不会碰目标的标签。所以 `--include-tags=false` 才是保留目标上既有标签的选项。

如果源实例设置了 `N8N_WORKFLOW_TAGS_DISABLED=true`，那么无论此参数如何，所有导出都会略过标签，且没有任何警告。

## 响应包含哪些信息

成功的导出会以 `application/gzip` 返回归档，并附带 `X-N8n-Export-Counts` 请求头，携带各类实体的真实数量：

```
X-N8n-Export-Counts: {"agents":0,"workflows":2,"folders":0,"credentials":1,"dataTables":1,"variables":1,"tags":1}
```

这些是文件夹内容以及任何自动加入的子工作流和子智能体计入后、最终进入归档的内容数量，因此不一定与你请求的 ID 数量一致。该请求头没有 `projects` 键。CLI 会根据它打印一份摘要。

`credentials` 统计的是打包的凭据文件数，所以一个你无权读取的凭据会被记录为需求项而不计入数量。`variables` 统计的是打包的变量文件数，而不是被引用的变量名。

下载文件名始终是 `export.n8np`，无论你导出了什么。CLI 则写入 `--output` 指定的文件。

## 权限

导出需要一个具备以下作用域的 API key：

* 指定工作流或文件夹 ID 时需要 `workflow:export`。文件夹使用工作流作用域。
* 指定智能体 ID 时需要 `agent:export`。
* 指定项目 ID 时需要 `project:export`，包括这些项目中的智能体。
* 打包变量值且工作流引用了至少一个变量时需要 `variable:list`。

除了 API key 之外，你只能导出自己能读取的内容：n8n 在构建包的过程中会逐一检查你对每个工作流、智能体、文件夹、项目和凭据的访问权限。你无权读取的凭据会被记录为需求项，而不是打包进来。

导出不需要任何许可证功能。完整矩阵参见[限制与权限](/build/manage-workflows/n8n-packages/limits-and-permissions/)。

## 错误

| 状态   | 原因                                                                                                                                                                                                                                            |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `400`  | 请求的工作流、智能体、文件夹或项目不存在，或你无法访问它。也包括混用 ID 组、未传 ID、某组超过 300 个 ID，或导出被 `--dependency-policy` 或 `--version-policy=published-strict` 阻止 |
| `403`  | API key 缺少所需的作用域                                                                                                                                                                                                          |

实体不存在和无法访问返回的是同一个 `400` 和同样的消息，所以你无法借导出来探测某个 ID 是否存在。导出永远不会返回 `404`。

错误响应体只带一个 `message`。

## 事件 <a id="events"></a>

每次导出都会在日志流和遥测两条路径上发出事件，方便你审计实例中移出了什么。

| 事件                                   | 触发时机         |
| -------------------------------------- | -------------------- |
| `n8n.audit.n8n-package.export.success` | 导出成功 |
| `n8n.audit.n8n-package.export.failed`  | 导出失败    |

成功事件携带用户，以及实际进入包里的 `workflowIds`、`agentIds`、`folderIds` 和 `projectIds`，因此它反映的是文件夹内容和自动加入的依赖，而不是你请求的内容。每个列表仅在非空时才会出现。

失败事件携带用户、请求的 ID，以及 `reason`：`access-denied`、`entity-not-found`、`blocked` 或 `validation`。

日志流事件携带 ID。遥测事件只发出数量以保持数据匿名。

## 后续阅读

* [导入包](/build/manage-workflows/n8n-packages/import-a-package/)：把文件迁移到另一个实例。
* [包格式](/build/manage-workflows/n8n-packages/package-format/)：归档里能找到什么。
* [限制与权限](/build/manage-workflows/n8n-packages/limits-and-permissions/)：大小上限和完整的作用域矩阵。

## 相关资源

* [n8n 包](/build/manage-workflows/n8n-packages/)
* [包格式](/build/manage-workflows/n8n-packages/package-format/)
* [导入包](/build/manage-workflows/n8n-packages/import-a-package/)
* [导入的工作方式](/build/manage-workflows/n8n-packages/how-import-works/)
* [限制与权限](/build/manage-workflows/n8n-packages/limits-and-permissions/)

