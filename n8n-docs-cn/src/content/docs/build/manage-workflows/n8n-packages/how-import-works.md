---
title: "导入的工作方式"
description: "n8n 在写入包之前如何检查它、按什么顺序写入，以及如何解析凭据、变量、数据表、标签、文件夹和项目。"
---


n8n 在写入包之前如何检查它、按什么顺序写入，以及如何解析凭据、变量、数据表、标签、文件夹和项目。

:::note
**Preview 状态**

n8n 包目前处于 Preview 阶段。导入行为在未来版本中可能变动。
:::

本页介绍当你调用[导入](/build/manage-workflows/n8n-packages/import-a-package/)之后，n8n 会如何处理一个 [n8n 包](/build/manage-workflows/n8n-packages/)：它如何判断导入能否进行，以及如何解析每一种实体。

## 先检查一切，再写入

导入分两个阶段运行。第一阶段 n8n 进行规划：读取包，推算它将对每个实体做什么，并收集任何可能阻止导入的原因。然后它检查这些收集到的原因，连同许可证、权限和配额要求。只有没有任何阻碍时，才开始写入。

**所有问题一次性全部返回**。被拒绝的导入会在 `issues` 数组中把全部原因一起返回，而不是在第一个就停下。因此你可以一次性修完流水线，而不用每遇到一个新错误就重跑一次导入。

**被拒绝的导入不写入任何内容**。如果导入被阻止，就不会创建或修改任何工作流、文件夹、凭据、数据表、变量或标签。

:::caution
没有回滚机制。n8n 没有围绕导入的数据库事务，所以"被拒绝的导入不写入任何内容"这一承诺只覆盖它能预见到的问题，而非所有可能的失败。如果导入写入期间发生了意外状况（例如数据库连接中断），已写入的内容会留在实例上，事后也没有清理。先做检查能让这种情况变得罕见，但并非不可能。
:::

导入从不删除项目、数据表或标签。它只在 `--folder-conflict-policy=overwrite` 下移除工作流和文件夹，以及在你[导入项目包中选定的内容](/build/manage-workflows/n8n-packages/import-a-package/#从项目包中选择性导入-)时，移除你在 `--deleted-workflow-ids` 中点名的工作流。参见[文件夹与项目](#folders-and-projects)。在 `--data-table-schema-conflict-policy=overwrite` 下，它可以从数据表中删除列。参见[数据表](#data-tables)。

## 写入顺序

在同一个项目内，n8n 按固定顺序写入：

```
tags → folders → credentials → data tables → workflows → variables → publish
```

标签最先写入，因为给工作流挂标签是写工作流的一部分。变量最后写入，因为覆盖变量是唯一会改动既有数据的步骤，而且它之前的任何步骤都不会读取变量：`$vars` 是在运行时按名称解析的，不是在导入时。

发布是最后单独进行的一轮，在包里的每个项目都写完之后执行。必须如此，因为一个工作流调用的所有东西都存在之前，它是无法发布的。

工作流内容按 manifest 列出的顺序写入。发布这一轮则按子工作流图排序，叶子优先，因为发布一个子工作流尚未发布的工作流会失败。处于依赖环中的工作流最后发布。

对于项目包，n8n 会规划每个项目、检查整个包、创建项目壳，然后依次写入每个项目的内容，最后一次性发布全部。

## 改写引用

导入的工作流，其引用必须指向目标实例上的实体，而不是源实例。n8n 会边写边构建一张源 ID 到目标 ID 的映射，并通过它改写四样东西：

* 节点上的凭据 ID。
* **Execute Workflow**、**Call n8n Workflow Tool** 和 **Workflow Retriever** 节点上的子工作流 ID，但仅当该节点是从列表中选择工作流而不是通过表达式时。
* 工作流设置中的错误工作流。
* 工作流设置中的调用方白名单，逐元素改写。无法映射的 ID 保持原样。

有两样东西不会被改写。由表达式设置的引用保持原样，因为 n8n 无法知道它求值的结果。子工作流节点上显示的缓存显示名也不会更新，因此重新映射的子工作流在编辑器里可能显示过期名称，直到你重新打开该节点。

## 凭据 <a id="credentials"></a>

一个包最多只携带凭据的[表达式值](/build/manage-workflows/n8n-packages/export-a-package/#凭据值-)，绝不携带其密钥，所以每个凭据引用都必须针对目标实例来解析。n8n 按以下顺序解析每个引用：

1. 你为该凭据给出的显式[绑定](/build/manage-workflows/n8n-packages/import-a-package/#绑定-)（如有）。
2. 否则，`--credential-matching-mode` 规则。
3. 否则，由 `--credential-missing-mode` 决定：创建空的占位凭据、用包里的表达式值创建凭据，还是拒绝导入。

无论走哪条路，n8n 都会检查类型。类型不符的凭据会导致导入被拒绝，并告诉你节点需要的类型和凭据实际的类型。显式绑定同样适用这条规则。

### 哪些凭据是候选

n8n 只考虑你能读取且目标项目可用的凭据，外加全局凭据。你无权读取的凭据在任何模式下都不会成为候选，包括 `id-only`。当凭据 ID 明明匹配却没有被匹配到时，原因通常就在这里。

### 如何选定匹配

`id-only` 要么找到 ID，要么找不到。`name-and-type` 和 `type-only` 可能找出多个候选，所以 n8n 按严格的层级挑选：

1. 目标项目拥有的凭据。
2. 共享进目标项目的凭据。
3. 全局凭据。

层级是严格的，不是打分制。只要目标项目拥有候选，n8n 就完全不看共享或全局凭据。在胜出的层级内，最近更新的凭据胜出；如果两个凭据在同一时刻更新，则 ID 较小者胜出。

共享凭据是符合条件的。跳过它们会破坏常见的环境晋升场景，况且导入用户无论如何都需要对该凭据的读取权限。

### 占位凭据 <a id="placeholder-credentials"></a>

在默认的 `--credential-missing-mode=create-stub` 下，无法解析的引用会变成目标项目里一个空凭据，以包中该凭据的名字命名。工作流照常导入，n8n 会把该凭据报告在 `credentials.stubbed` 下，并返回新的绑定，方便你下次复用。

使用占位凭据的工作流永远不会被发布，无论发布策略如何。请先填好凭据，再发布工作流。

在 `--credential-missing-mode=create-with-values` 下，n8n 改为用包内打包的表达式值创建凭据。包没有携带值的凭据仍会变成空占位。当包确认它携带了源凭据的全部数据时，n8n 把该凭据列在 `credentials.seeded` 下。否则列在 `credentials.incomplete` 下，使用它的工作流在你填好之前不会被发布。

有些凭据问题即使在 `create-stub` 下也会拒绝导入，因为占位凭据帮不上忙：实例未安装该凭据类型、绑定指向了类型不符的凭据，以及包未声明的凭据的绑定。

### 既有凭据 <a id="existing-credentials"></a>

默认情况下，n8n 从不改动它匹配到的凭据。使用 `--credential-conflict-policy=overwrite` 时，它会把包里的名称和表达式值写入匹配到的凭据，同时保留所有其他存储值（例如密钥），并把该凭据列在 `credentials.updated` 下。使用 `fail` 时，当 `overwrite` 会改动某个凭据，n8n 就拒绝导入。

`overwrite` 只改动由导入所写入的项目拥有的凭据：目标项目，或项目包中的每个项目。其他任何匹配到的凭据（例如共享进项目的，或属于其他项目的）都按原样使用。托管凭据、按终端用户解析的凭据和实例级凭据永远不会被改动。

在 `overwrite` 和 `fail` 下，你需要对导入可能改动的每个匹配凭据都拥有更新权限，即使它的值并未变化，因为 n8n 会比较存储值。想在没有该权限的情况下复用这类凭据，请用 `keep-existing`。任何策略在包里的值与既有值一致时都不会动那个凭据。

## 变量

变量按名称匹配，从不按 ID，因为 `$vars.<name>` 是在运行时按名称解析的。n8n 先查找目标项目，再查找全局作用域，与正在运行的工作流的查找方式完全一致。没有可移植的 ID 可随包携带，所以包的需求记录里只有名称。

导出时，如果同一名称同时存在于项目和全局，项目里的值胜出。当一个名称在同一包内会解析到两个不同的变量时，导出会被拒绝。

导入时，解析不到的变量由 `--variable-missing-mode` 处理，解析到的变量由 `--variable-conflict-policy` 处理。当没有东西可改时，两条策略都不会碰已解析的变量，也就是说包没有携带它的值，或值本来就一致。

写入变量需要支持变量的许可证。创建变量还需要 create 作用域以及实例变量配额中的余量。覆盖变量需要 update 作用域，但不占用余量，因为该变量已经计入限额。限额统计实例上的每个变量，全局与项目作用域合在一起；如果新变量会超出限额，n8n 在写入任何内容之前就会拒绝导入。

既不创建也不覆盖变量的导入则两者都不需要。在默认的 `--variable-conflict-policy=keep-existing` 下，凡是变量名都能解析的导入都属于这种情况。

在 `--variable-conflict-policy=overwrite` 下，如果包里不同项目对它们都解析到的同一个变量持有不同的值，导入会被拒绝。一个变量不可能同时携带两个值，所以 n8n 不允许最后一次写入悄悄胜出。

## 数据表 <a id="data-tables"></a>

只有模式会迁移。数据行在任何方向都不会移动，因此导入创建的表一开始是空的。

表在目标项目内按 ID 匹配，从不按名称。新建的表沿用源 ID。

当匹配到的表的模式与包不一致时，由 `--data-table-schema-conflict-policy` 决定如何处理：

| 策略                        | 作用                                                                                                                                                                                            |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `keep-existing`（默认）   | 从不改动目标表。当包里的数据表列在目标上缺失或类型不同时，拒绝导入。目标上本就存在的多余列则没有问题 |
| `fail`                      | 与 `keep-existing` 相同，但当目标存在多余列时也拒绝导入                                                                                                          |
| `overwrite`                 | 修改目标表以匹配包。它会添加、重命名、删除（破坏性）、改变类型（破坏性）并重排列，同时重命名该表                                      |
| `overwrite-non-destructive` | 做出与 `overwrite` 相同的改动，但一旦涉及破坏性改动就停止导入并报告这些改动。不写入任何内容                                                          |

`keep-existing` 和 `fail` 都不会在目标表上添加或重命名列。目标上缺失的列会导致导入被拒绝，包括在源上被重命名的列。要应用重命名，请用 `overwrite` 或 `overwrite-non-destructive`。列顺序和表名不参与比较，列名的比较区分大小写。

破坏性改动指删除列或改变列的类型。这些列里的值会被移除，其他列的数据则保留。重命名列不是破坏性的：值会保留。在两种 `overwrite` 策略下，改动会作用于使用该表的每个工作流。

n8n 2.44.0 之前导出的包不携带列 ID。在这类包中，两种 `overwrite` 策略都会把被重命名的列视为删除后重建，这属于破坏性改动，也会被如实标记。

如果新表的 ID 已在实例的任何位置存在（包括其他项目），或其名称在目标项目中已被占用，创建表同样会失败。在 `overwrite` 策略下重命名表时，如果新名称在目标项目中已被占用，也会以同样的方式失败。

## 标签

标签在 n8n 中是全局的，其名称在整个实例上唯一。n8n 按源 ID 匹配标签，从不按名称，因为只有追踪一个稳定的 ID，才能把重命名与删除后重建区分开。新建的标签会接管源 ID。

冲突有两种：

* **重命名漂移（rename drift）**：ID 与目标上的某个标签匹配，但名称不同，说明有人在其中一侧实例上重命名了它。
* **名称冲突（name collision）**：ID 不在目标上，但另一个标签已经占用了该名称。这是成熟实例上的常见情况，标签各自独立创建，ID 互不相关。

`--tag-conflict-policy=rename` 能同时处理这两种：把漂移的标签重命名为包里的名称；对名称冲突，则把既有标签挪到包的 ID 上，保留它的名称以及所有已挂它的地方。它仍会拒绝的唯一情况是：漂移标签的新名称已被第三个标签占用。

当 n8n 更新一个工作流时，包里的标签列表会用该列表精确替换目标工作流的标签，空列表也不例外。完全不带标签列表的工作流则不会碰目标的标签。由于被丢弃的标签会在写入前被过滤掉，更新一个已挂标签、而包里的标签全被丢弃的工作流会清空它的标签。如果你不想动目标上的标签，请用 `--include-tags=false` 导出。

导入从不删除标签。如果目标实例关闭了标签功能，所有标签处理都会被静默跳过，并且永远不会导致导入失败。

## 文件夹与项目 <a id="folders-and-projects"></a>

`--folder-conflict-policy=merge` 会复用按 ID 匹配到的文件夹，并把包里的内容合并进去。既有文件夹保留自己的名称，所以合并不会重命名任何东西。注意，响应中报告的是包里该文件夹的名称，而不是它在目标上的名称。

有两种文件夹冲突无论策略如何都会拒绝导入，因为两者都意味着移动文件夹而不是合并进去：文件夹 ID 存在于另一个项目中；既有文件夹所处的父级与导入将要放置的位置不同。

`--folder-conflict-policy=overwrite` 会让每个项目都与包一致。n8n 会从项目根目录和包所定义的文件夹中，移除包既不包含也未作为子工作流引用的工作流。然后移除包未定义的文件夹，但仅在它们已空时才移除，因此只存在于目标上的文件夹里的工作流会留下来。默认情况下，n8n 会归档被移除的工作流，以便你恢复。使用 `--overwrite-deletion-policy=hard-delete` 时，它会永久删除该工作流及其执行。如果导入要移除的某样东西你无权删除，n8n 会拒绝导入，而不是只移除一部分。

对于项目包，n8n 先创建项目壳，再对每个项目运行一遍同样的机制。如果包里项目的 ID 与目标上的个人项目匹配，导入会以 `403` 被拒绝：这从来不是冲突策略可以合并的东西。

## 已归档的工作流

工作流会连同其归档状态一起迁移。包中标记为已归档的工作流，n8n 创建时就是已归档的。在 `--conflict-policy=new-version` 下，n8n 会归档或恢复既有工作流以与包一致，这需要对该工作流的删除权限。在 `skip` 下，既有工作流保持其状态。已归档的工作流永远不会被发布。

## 节点类型

n8n 从工作流本身推算包需要哪些节点类型，从不信任 manifest 里的 `requirements.nodeTypes` 列表。manifest 只能让导入更快，绝不会让它更准。

在默认的 `--missing-node-type-mode=fail` 下，包使用了实例没有的节点类型或节点版本时，会在写入任何内容之前拒绝导入，并列出每个缺失类型以及使用它的工作流。在 `import-anyway` 下，这些工作流会导入，但不会被发布。

## 发布结果 <a id="publishing-outcomes"></a>

响应中的每个工作流都带有一个 `publishing.state`：

| 状态          | 含义                                                                             |
| ------------- | ----------------------------------------------------------------------------------- |
| `published`   | 工作流已上线                                                                |
| `unpublished` | 工作流未上线，符合策略的意图                                     |
| `unchanged`   | 未尝试发布，或发布被跳过。既有的已上线版本继续运行 |
| `blocked`     | n8n 拒绝发布它。`blockedReason` 说明原因                                 |
| `failed`      | 已尝试发布但失败。`error` 说明原因                               |

`blockedReason` 取值为 `stub-credential`、`incomplete-credential` 或 `missing-node-type`。一个既因凭据、又因缺失节点类型而被阻止的工作流会报告 `missing-node-type`，因为后者意味着它在物理上无法运行。

`blocked` 意味着没有任何内容上线。如果该工作流原本已有已发布版本，而新版本无法发布，你会得到 `unchanged` 以及一个 `skippedPublishReason`，旧版本继续承载流量。所以"从未发布"指的是你刚导入的版本，而不是这个工作流本身。

发布失败永远不会导致导入失败。工作流照常导入，响应会告诉你它未上线。

### Webhook 路径冲突

两个工作流不能用同一个 HTTP 方法注册同一个 webhook 路径。如果包想发布两个都想要同一路径的工作流，第一个发布成功，第二个报告 `failed`，消息为 `There is a conflict with one of the webhooks.`。导入本身仍然成功。当路径已被实例上某个已发布的工作流占有时，也会发生同样的情况。

n8n 只比较它能按字面读取的路径：节点必须已启用，路径必须是普通值而非表达式，且其中不含路径参数。由表达式构建的路径、带参数的路径，以及 n8n 为每个工作流加前缀的 webhook，都不会发生这种冲突。同一路径配合不同 HTTP 方法没有问题。

## 导入被拒绝的原因 <a id="why-an-import-is-refused"></a>

导入可能被阻止的每种原因都会连同 `type` 出现在 `issues` 数组中，有些还带 `kind` 以进一步细分：

| 类型                          | 细分（kind）                                                                                            | 含义                                                                                                                                                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `workflow-conflict`           |                                                                                                          | 目标上已存在该工作流，且 `--conflict-policy` 为 `fail`                                                                                                                                                     |
| `workflow-lineage-conflict`   |                                                                                                          | 目标项目中有多个工作流来自同一个包工作流，n8n 无法判断该更新哪一个。如果其中只有一个未归档，n8n 会更新那一个                                  |
| `workflow-id-conflict`        |                                                                                                          | 某个新工作流的包 ID 已在实例上被占用，包括其他项目内，也包括已归档的工作流                                                                               |
| `workflow-archive-forbidden`  |                                                                                                          | 导入会归档或恢复一个既有工作流，而你没有删除它的权限                                                                                                                    |
| `workflow-removal-forbidden`  |                                                                                                          | `--folder-conflict-policy=overwrite` 或 `--deleted-workflow-ids` 会移除一个你无权删除的工作流                                                                                            |
| `workflow-removal-conflict`   |                                                                                                          | 在选择导入中，某个被选工作流的目标 ID 同时出现在 `--deleted-workflow-ids` 里                                                                                                                              |
| `folder-removal-forbidden`    |                                                                                                          | `--folder-conflict-policy=overwrite` 会移除一个你无权删除的文件夹                                                                                                                          |
| `workflow-folder-conflict`    |                                                                                                          | 既有工作流所在的文件夹与导入将要放置的位置不同，而 `--conflict-policy=new-version` 会更新它                                                                                  |
| `project-conflict`            | `fail-policy`                                                                                            | 项目已存在，且 `--project-conflict-policy` 为 `fail`                                                                                                                                                            |
| `folder-conflict`             | `parent-mismatch`, `id-in-other-project`, `fail-policy`                                                  | 前两种无论策略如何都会拒绝                                                                                                                                                                                |
| `credential-unresolved`       | `not_found`, `unknown_type`, `source_not_found`, `type_mismatch`                                         | 只有 `not_found` 能通过占位凭据解决                                                                                                                                                            |
| `credential-conflict`         | `differs`, `divergent`                                                                                   | `differs`：包会改动某个匹配到的凭据，且 `--credential-conflict-policy` 为 `fail`。`divergent`：在 `overwrite` 下，包里两个名称或值不同的凭据匹配到了同一个凭据 |
| `credential-update-forbidden` |                                                                                                          | 在 `--credential-conflict-policy=overwrite` 或 `fail` 下，你没有更新某个匹配凭据的权限                                                                                                      |
| `credential-policy-violation` |                                                                                                          | 实例策略拒绝导入将要创建或更新的某个凭据，例如实例不允许的凭据类型                                                                                         |
| `data-table-unresolved`       | `missing`, `id-conflict`, `name-conflict`, `schema-incompatible`, `module-disabled`, `permission-denied` | 在 `overwrite-non-destructive` 下，`schema-incompatible` 表示某个改动会删除或改变列的类型，并列出这些列                                                                                        |
| `tag-unresolved`              | `rename-drift`, `name-collision`, `invalid-name`, `invalid-id`, `permission-denied`                      |                                                                                                                                                                                                                         |
| `variable-unresolved`         |                                                                                                          | 被引用的变量解析不到，且 `--variable-missing-mode` 为 `must-preexist`                                                                                                                                  |
| `variable-conflict`           |                                                                                                          | 某个已解析变量的值不一致，且 `--variable-conflict-policy` 为 `fail`                                                                                                                                          |
| `variable-limit-exceeded`     |                                                                                                          | 新变量会超出实例的变量限额                                                                                                                                                            |
| `policy-violation`            |                                                                                                          | 实例策略拒绝包里的某个工作流。n8n 会拒绝整个导入而不是跳过该工作流，因为其他工作流可能引用它                                                          |
| `missing-node-type`           |                                                                                                          | 在 `--missing-node-type-mode=fail` 下，某个工作流使用了实例没有的节点类型或版本                                                                                                                 |

含智能体的导入还可能返回 `agent-conflict`、`agent-invalid`、`agent-dependency-unresolved` 和 `agent-policy-violation`。

HTTP 状态取决于问题类型。如果任一问题属于冲突性质：任何以 `-conflict` 结尾的类型、数据表 ID 或名称冲突、标签重命名漂移或名称冲突，响应就是 `409`。其余都是 `422`。混合集合中只要包含一个冲突，整个响应就返回 `409`。

有些失败会单独报告而不是与其余的合并在一起，因为它们在 n8n 完成规划之前就把它挡住了：缺少许可证功能、缺少 API key 作用域，以及包格式损坏。

如果你的角色不允许你创建标签，或创建、修改数据表，那不会是 `403`。它会作为 `permission-denied` 阻塞问题返回，并注明所需的权限。缺少 API key 作用域则始终是 `403`。

## 后续阅读

* [导入包](/build/manage-workflows/n8n-packages/import-a-package/)：本页提到的那些选项。
* [限制与权限](/build/manage-workflows/n8n-packages/limits-and-permissions/)：导入会检查的许可证功能、作用域和配额。
* [包格式](/build/manage-workflows/n8n-packages/package-format/)：n8n 读取的文件里有什么。

## 相关资源

* [n8n 包](/build/manage-workflows/n8n-packages/)
* [包格式](/build/manage-workflows/n8n-packages/package-format/)
* [导出包](/build/manage-workflows/n8n-packages/export-a-package/)
* [导入包](/build/manage-workflows/n8n-packages/import-a-package/)
* [限制与权限](/build/manage-workflows/n8n-packages/limits-and-permissions/)

