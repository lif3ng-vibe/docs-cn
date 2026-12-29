---
title: "限制与权限"
description: "导出或导入包时的大小限制、许可证功能、API key 作用域，以及 n8n 发出的事件。"
---


导出或导入包时的大小限制、许可证功能、API key 作用域，以及 n8n 发出的事件。

:::note
**Preview 状态**

n8n 包目前处于 Preview 阶段。这些限制和要求在未来版本中可能变动。
:::

本页是[包](/build/manage-workflows/n8n-packages/)导出与导入所受约束的参考：大小上限、许可证功能、API key 作用域和可观测性。

## 包大小限制

四个环境变量限制一次导入能接受的内容。它们保护实例免受"小归档解压成庞然大物"的伤害：

| 变量                                | 默认值                | 限制的对象                                                                         |
| ----------------------------------- | --------------------- | ------------------------------------------------------------------------------------ |
| `N8N_IMPORT_MAX_UNCOMPRESSED_BYTES` | `314572800`（300 MiB） | 归档中所有文件解压后的总大小，在读取归档时检查 |
| `N8N_IMPORT_MAX_ENTRY_BYTES`        | `5242880`（5 MiB）     | 单个文件解压后的大小                                                 |
| `N8N_IMPORT_MAX_ENTRIES`            | `5000`                | 归档中的条目数，目录也计入                               |
| `N8N_IMPORT_MAX_PATH_LENGTH`        | `1024`                | 任何条目路径的长度，以字符计                                              |

超出其中任何一个都会返回 `400`，并注明触发了哪条限制。

:::caution
上传本身另有一条独立的限制：[`N8N_PAYLOAD_SIZE_MAX`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/endpoints/)，默认 16 MiB，且并非针对包。这条限制作用于压缩后的文件，所以通常是你先碰到的那个：包只有在压缩后小于 16 MiB 时，解压后才能达到 300 MiB。

如果你要导入大包，请先调高 `N8N_PAYLOAD_SIZE_MAX`。只调高导入限制不会有任何变化。超过上限的上传会返回 `413`。
:::

还有一些限制作用于导入请求本身且不可配置：每次请求只能有一个文件，每个选项字段最多 64 KB——这也是 `--bindings` 值的实际上限。

导出把每组 ID 限制在 300 个，工作流、智能体、文件夹和项目 ID 分别计数。参见[选择要导出的内容](/build/manage-workflows/n8n-packages/export-a-package/#选择要导出的内容-)。

## 归档校验

除大小限制之外，n8n 还会拒绝任何不像包的归档，每种情况都返回 `400`：

* `manifest.json` 必须是归档中的第一个文件。
* 条目路径只能使用字母、数字、`.`、`_`、`/` 和 `-`，因此包含非 ASCII 路径的归档会被拒绝。
* 路径必须是相对路径，不能逃出包根目录，且必须唯一。
* 条目必须是文件或目录。符号链接和硬链接会被拒绝。
* `packageFormatVersion` 必须精确匹配。参见[版本兼容性](/build/manage-workflows/n8n-packages/package-format/#版本兼容性-)。

manifest 未引用的文件会被忽略，但它们仍计入大小和条目数限制。

## 许可证功能

包功能本身没有对应的许可证功能。该功能在 n8n Cloud 和自托管 n8n 上的所有套餐和版本都可用，导出更是完全不需要任何许可证功能。

导入会检查两项许可证功能，且只针对它真正要做的事：

* **文件夹**，当导入真正创建或移除文件夹时。文件夹包始终需要它，即使其文件夹在目标上早已存在。
* **变量**，仅当导入真正创建或覆盖变量时。变量在目标上全部能解析的包一个变量都不写，因此既不需要许可证也不需要变量作用域。

导入项目包还需要支持团队项目的许可证。

缺少许可证功能会返回 `403`，并注明缺少的功能。

包只能通过 [n8n API](/connect/n8n-api/) 访问，所以实例上必须启用 API。要阻止包进出某个实例，可以[禁用公共 API](/deploy/host-n8n/configure-n8n/security/disable-the-public-api/)，或者不要签发带有 `workflow:export`、`agent:export`、`project:export`、`workflow:import` 和 `agent:import` 作用域的 API key。

## API key 作用域

包端点使用 API key 做身份验证，导入操作会计入该 key 所属用户名下。

### 导出 <a id="export"></a>

| 作用域            | 需要它的时机                                                                   |
| ----------------- | ----------------------------------------------------------------------------- |
| `workflow:export` | 你指定了工作流或文件夹 ID。文件夹使用工作流作用域               |
| `agent:export`    | 你指定了智能体 ID                                                            |
| `project:export`  | 你指定了项目 ID，包括这些项目中的智能体              |
| `variable:list`   | 打包变量值，且工作流引用了至少一个变量 |

### 导入 <a id="import"></a>

| 作用域                              | 需要它的时机                                                                                                                                                            |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `workflow:import`                   | 包里包含工作流                                                                                                                                         |
| `folder:create` 和 `folder:update` | 包是文件夹包。项目包只需要 `folder:create`，且仅在导入真正创建文件夹时                                      |
| `workflow:delete`                   | 导入会归档或恢复既有工作流、文件夹冲突策略 `overwrite` 真正移除了某个工作流，或 `--deleted-workflow-ids` 指定了某个工作流 |
| `folder:delete`                     | 文件夹冲突策略 `overwrite`（直接设置或通过 `--project-conflict-policy=overwrite` 间接设置）真正移除了某个文件夹                                       |
| `workflow:activate`                 | 导入计划发布某个工作流，包括默认 `--publishing-policy=preserve-published-state` 下的重新发布                                         |
| `workflow:deactivate`               | 导入计划在 `--publishing-policy=match-source` 或 `unpublish-all` 下取消发布某个工作流                                                                   |
| `project:create`                    | 导入真正创建了项目                                                                                                                                  |
| `project:update`                    | 导入在 `--project-conflict-policy=overwrite` 下真正修改了项目详情                                                                            |
| `credential:create`                 | 导入在 `--credential-missing-mode=create-with-values` 下真正创建了凭据                                                                          |
| `credential:update`                 | 导入在 `--credential-conflict-policy=overwrite` 下真正修改了凭据                                                                                |
| `dataTable:create`                  | 包引用了数据表，且 `--data-table-missing-mode` 为 `create`                                                                                         |
| `dataTable:update`                  | 导入在 `--data-table-schema-conflict-policy=overwrite` 或 `overwrite-non-destructive` 下真正修改了数据表                                          |
| `variable:create`                   | 导入真正创建了变量                                                                                                                                 |
| `variable:update`                   | 导入真正覆盖了变量                                                                                                                              |
| `tag:create`                        | 导入真正创建了标签                                                                                                                                  |
| `tag:update`                        | 导入真正重命名或调和（reconcile）了标签                                                                                                                        |

含智能体的导入还需要智能体和技能作用域，取决于它创建、更新和发布了什么。

[从项目包中选择性导入](/build/manage-workflows/n8n-packages/import-a-package/#从项目包中选择性导入-)时适用同样的作用域。

大多数作用域根据导入真正会写入的内容来判定，所以一个标签或变量在目标上全部已经匹配的包，不需要标签或变量作用域。例外是 `workflow:import`、针对 `--deleted-workflow-ids` 的 `workflow:delete`、文件夹包所需的文件夹作用域，以及工作流包和文件夹包所需的 `dataTable:create`。这些根据包声明的内容和你传入的选项判定，所以工作流包或文件夹包即使引用的表全都已存在，也需要 `dataTable:create`。

成员（member）角色的 API key 无法导入会创建项目或修改项目详情的项目包，因为 `project:create` 和 `project:update` 是 owner 和 admin 作用域。成员可以持有这些表中其余的全部作用域。

API key 作用域是在你自身权限之外额外检查的，而不是取而代之。导出时你只能带走自己能读取的内容，所以 n8n 会检查你对每个工作流、文件夹、项目和凭据的访问权限。导入时它检查你是否对目标项目有写入权限。你无权读取的凭据会被记录为需求项而不是打包进来，因此对实例的不完整可见性会产生一个明确写出"目标需要补齐什么"的包。

如果你的角色不允许你创建标签，或创建、修改数据表，n8n 会报告一个阻塞问题而不是 `403`。缺少 API key 作用域才是 `403`。参见[导入被拒绝的原因](/build/manage-workflows/n8n-packages/how-import-works/#导入被拒绝的原因-)。

## 变量限额

实例对能容纳的变量数量有上限，全局与项目作用域变量合并计算。如果新变量会让你超出限额，n8n 在写入任何内容之前就会拒绝导入。该问题会告诉你限额是多少、剩余余量、导入想要多少个，以及具体是哪些变量。

只有新变量计入限额。覆盖既有变量不占用余量，因为那个变量本来就已经计入。n8n 统计的也是导入真正会创建的数量，所以一个被包里多个项目共同需要的全局变量只计一次。

## 事件

两种操作都会在日志流和遥测路径上发出事件，方便你审计谁移动了什么。

| 事件                                   | 触发时机       |
| -------------------------------------- | ------------------ |
| `n8n.audit.n8n-package.export.success` | 导出成功 |
| `n8n.audit.n8n-package.export.failed`  | 导出失败    |
| `n8n.audit.n8n-package.import.success` | 导入成功 |
| `n8n.audit.n8n-package.import.failed`  | 导入失败    |

给日志流目的地订阅全部四个事件，即可追踪进出实例的每一个包。日志流事件携带实体 ID，对应的遥测事件则携带按实体统计的数量。失败事件会把原因归类为 `access-denied`、`entity-not-found`、`blocked` 或 `validation`。

每个事件的载荷包含什么，请参见导出页的[事件](/build/manage-workflows/n8n-packages/export-a-package/#事件-)和导入页的[事件](/build/manage-workflows/n8n-packages/import-a-package/#事件-)。

## 后续阅读

* [导出包](/build/manage-workflows/n8n-packages/export-a-package/)和[导入包](/build/manage-workflows/n8n-packages/import-a-package/)：这些限制所作用的选项。
* [导入的工作方式](/build/manage-workflows/n8n-packages/how-import-works/)：许可证和作用域检查在导入中的位置。

## 相关资源

* [n8n 包](/build/manage-workflows/n8n-packages/)
* [包格式](/build/manage-workflows/n8n-packages/package-format/)
* [导出包](/build/manage-workflows/n8n-packages/export-a-package/)
* [导入包](/build/manage-workflows/n8n-packages/import-a-package/)
* [导入的工作方式](/build/manage-workflows/n8n-packages/how-import-works/)

