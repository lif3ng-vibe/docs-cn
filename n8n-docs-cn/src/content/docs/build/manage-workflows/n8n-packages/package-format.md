---
title: "包格式"
description: ".n8np 文件里有什么：三种包形态、目录布局和 manifest。"
---


.n8np 文件里有什么：三种包形态、目录布局和 manifest。

:::note
**Preview 状态**

n8n 包目前处于 Preview 阶段。包格式在未来版本中可能变动。
:::

[n8n 包](/build/manage-workflows/n8n-packages/)是一个 gzip 压缩的 tar 归档。标准工具就能读它，所以无需 n8n 也能检查一个包：

```bash
tar -tzf triage.n8np    # list what's inside
tar -xzf triage.n8np    # extract it
```

`.n8np` 扩展名只是命名约定。n8n 在导入时不检查文件名，并且接受具有相同布局的未压缩 tar。

在归档内部，每个实体都是自己目录下的一个小 JSON 文件，根目录的一个 `manifest.json` 为整体建立索引。`manifest.json` 必须是归档中的第一个文件，这样 n8n 才能在读取其余内容之前校验包。

## 三种包形态

形态取决于你导出的内容。三种形态携带的文件种类相同，只是排列方式不同。

### 工作流包

按工作流 ID 导出得到的是松散的工作流，它们依赖的一切都在顶层：

```
triage.n8np
├── manifest.json
├── workflows/
│   ├── triage-inbound-wf7Kq2/
│   │   ├── workflow.json
│   │   └── workflow-metadata.json
│   └── send-email-wf9Zx1/
│       ├── workflow.json
│       └── workflow-metadata.json
├── credentials/
│   └── linear-api-crLin44/
│       └── credential.json
├── variables/
│   └── slackchannelid-vaSl03/
│       └── variable.json
├── data-tables/
│   └── countries-dtCn12/
│       └── data-table.json
└── tags/
    └── prod-tgPr01/
        └── tag.json
```

每个工作流目录包含两个文件：

* `workflow.json`：工作流本身。
* `workflow-metadata.json`：被导出版本的 ID，以及源上已发布版本的 ID（如有）。导入用它来应用[发布策略](/build/manage-workflows/n8n-packages/import-a-package/#发布-)。

### 文件夹包

按文件夹 ID 导出会保留文件夹树。文件夹的工作流放在该文件夹内的 `workflows/` 目录中，嵌套文件夹直接放在父文件夹里，没有重复的 `folders/` 层级。凭据、变量、数据表和标签留在顶层：

```
in-progress.n8np
├── manifest.json
├── folders/
│   ├── to-production-fdToProd/
│   │   └── folder.json            # an empty folder is just the shell
│   └── in-progress-fdInProg/
│       ├── folder.json
│       ├── workflows/
│       │   └── triage-inbound-wf7Kq2/
│       │       ├── workflow.json
│       │       └── workflow-metadata.json
│       └── nested-fdNest01/
│           ├── folder.json
│           └── workflows/
│               └── playground-wfPlay1/
│                   ├── workflow.json
│                   └── workflow-metadata.json
├── credentials/
│   └── linear-api-crLin44/
│       └── credential.json
└── tags/
    └── prod-tgPr01/
        └── tag.json
```

### 项目包 <a id="project-package"></a>

按项目 ID 导出会多出一层命名空间。一个包可以携带多个项目。被导出项目拥有的凭据、变量和数据表嵌套在该项目之下。任何全局的东西，或属于包外项目的东西，都留在顶层。标签始终在顶层，因为标签在 n8n 中是全局的：

```
team-ligo.n8np
├── manifest.json
├── projects/
│   └── team-ligo-prTeam9/
│       ├── project.json
│       ├── workflows/                    # workflows at the project root
│       │   └── triage-inbound-wf7Kq2/
│       │       ├── workflow.json
│       │       └── workflow-metadata.json
│       ├── folders/
│       │   └── in-progress-fdInProg/
│       │       ├── folder.json
│       │       └── workflows/
│       │           └── send-email-wf9Zx1/
│       │               ├── workflow.json
│       │               └── workflow-metadata.json
│       ├── credentials/                  # owned by this project
│       │   └── linear-api-crLin44/
│       │       └── credential.json
│       ├── variables/                    # scoped to this project
│       │   └── slackchannelid-vaSl03/
│       │       └── variable.json
│       └── data-tables/
│           └── countries-dtCn12/
│               └── data-table.json
├── credentials/                          # a global credential
│   └── shared-smtp-crSmtp1/
│       └── credential.json
├── variables/                            # a global variable
│   └── region-vaRg02/
│       └── variable.json
└── tags/                                 # always global
    └── prod-tgPr01/
        └── tag.json
```

:::note
在项目包中，变量所在的位置决定它被创建在哪里。位于 `projects/<project-directory>/variables/` 下的变量会在该项目中创建。位于顶层的变量则在全局创建。这正是 `--variable-parent-policy` 对项目包被拒绝的原因：布局已经决定了。
:::

## 智能体与技能

[智能体](/build/build-and-manage-agents/)与工作流并列存放。在工作流包或文件夹包中，每个智能体在顶层 `agents/` 下有自己的目录。在项目包中，智能体位于其项目之下，即 `projects/<project-directory>/agents/`。每个智能体目录包含两个文件：

* `agent.json`：智能体的定义，包括其自定义工具和定时。
* `agent-metadata.json`：被导出版本的 ID，以及源上已发布版本的 ID（如有）。导入用它来应用[发布策略](/build/manage-workflows/n8n-packages/import-a-package/#发布-)。

被导出智能体使用的每个技能都有自己的目录和一个 `skill.json`，保存技能内容，以及它是项目技能还是实例技能。当项目在包里时，项目技能位于其项目之下。其他所有技能都放在顶层 `skills/` 中：

```
support.n8np
├── manifest.json
├── agents/
│   └── support-triage-agSup01/
│       ├── agent.json
│       └── agent-metadata.json
├── skills/
│   └── refund-policy-skRf01/
│       └── skill.json
└── credentials/
    └── openai-account-crOai01/
        └── credential.json
```

## 目录命名

每个实体都有一个名为 `<slug>-<id>` 的目录：名称的 slug，加一个连字符，再加它在源实例上的 ID。slug 化会把名称转为小写，丢弃所有不属于字母 a 到 z、数字、空白符或连字符的字符，把连续的空白符和重复的连字符合并为单个连字符，并修剪两端的连字符：

| 实体名称      | ID       | 目录               |
| ---------------- | -------- | ----------------------- |
| `Triage inbound` | `wf7Kq2` | `triage-inbound-wf7Kq2` |
| `slackChannelId` | `vaSl03` | `slackchannelid-vaSl03` |
| `Q4 报告`          | `wfQ4r1` | `q4-wfQ4r1`             |
| `報告`             | `wfBg02` | `workflow-wfBg02`       |

最后一行展示的是回退行为：当 slug 化后什么都没剩下时，n8n 用实体类型充当 slug（`workflow`、`agent`、`skill`、`folder`、`project`、`credential`、`variable`、`data-table` 或 `tag`）。由于 ID 是目录名的一部分，两个同名的实体仍会得到不同的目录。

目录名是给阅读归档的人看的。n8n 靠 manifest 和 JSON 文件中的 ID 识别实体，从不靠目录名。

## `manifest.json`

manifest 是一份索引。它告诉 n8n 包里有什么、目标实例需要补齐什么，因此导入可以快速失败而不必读取每个文件。

以下三个字段始终存在：

* `packageFormatVersion`：包格式的版本，目前是字符串 `"1"`。
* `sourceN8nVersion`：创建该包的 n8n 版本。
* `sourceId`：创建该包的实例的标识符。

接下来是条目列表，每种存在的实体类型各一份：`workflows`、`agents`、`skills`、`folders`、`projects`、`credentials`、`dataTables`、`variables` 和 `tags`。列表为空时会被整体省略。每个条目都有同样的三个字段：

* `id`：实体在源实例上的 ID。
* `name`：实体的名称。
* `target`：存放该实体 JSON 文件的目录，相对于包根目录。

工作流条目还带 `isArchived`，即该工作流在源上是否已归档。

最后是 `requirements`，列出工作流和智能体在目标实例上运行所需的东西。它最多有七个部分。每个条目都带 `usedBy`，即需要它的工作流和智能体，形式为 `{ "kind": "workflow", "id": "<id>" }` 或 `{ "kind": "agent", "id": "<id>" }`：

| 部分          | 条目形状                        | 备注                                                                                                                                                                                                                                                  |
| ------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `credentials` | `{ id, name, type, usedBy }`    | 打包的凭据最多只带其[表达式值](/build/manage-workflows/n8n-packages/export-a-package/#凭据值-)，所以目标必须补齐该凭据，除非导入用这些值创建它 |
| `dataTables`  | `{ id, name, usedBy }`          | 模式本身在打包的 `data-table.json` 里                                                                                                                                                                                                  |
| `workflows`   | `{ id, name, usedBy }`          | 子工作流和错误工作流引用，以及智能体作为工具使用的工作流。`name` 是可选的，因为被引用的工作流可能不是导出用户可见的工作流                                                                          |
| `agents`      | `{ id, name, usedBy }`          | 智能体使用的子智能体。只有当子智能体在包里时才有 `name`                                                                                                                                                                  |
| `variables`   | `{ name, usedBy }`              | 只有名称。没有 ID，因为 `$vars.<name>` 是在运行时按名称解析的                                                                                                                                                                           |
| `tags`        | `{ id, name, usedBy }`          | 只有工作流使用标签                                                                                                                                                                                                                                |
| `nodeTypes`   | `{ type, typeVersion, usedBy }` | 工作流和智能体的节点工具使用的全部节点类型及版本。读它可判断目标实例能否导入该包，因为它需要装齐所有这些。n8n 在导入时会重新推导同一份列表，而不是信任这一份     |

:::caution
`requirements` 列出的是工作流和智能体需要什么，这不等于包里装了什么。`requirements.workflows` 列出每个静态工作流引用，包括已经打包在包里的子工作流。导出用户无权读取的凭据会出现在 `requirements.credentials` 中，却没有对应的文件。不要把 `requirements` 当作归档的清单；想知道归档里有什么，去读条目列表。
:::

一个包含两个工作流的工作流包的完整 manifest：

```json
{
	"packageFormatVersion": "1",
	"sourceN8nVersion": "2.34.0",
	"sourceId": "f9e1e962bba26edf357042c12f367dab17f4c63ec368e1f39cbf7ce43c8b9f8b",

	"workflows": [
		{ "id": "wf7Kq2", "name": "Triage inbound", "target": "workflows/triage-inbound-wf7Kq2", "isArchived": false },
		{ "id": "wf9Zx1", "name": "Send email", "target": "workflows/send-email-wf9Zx1", "isArchived": false }
	],
	"credentials": [
		{ "id": "crLin44", "name": "Linear api", "target": "credentials/linear-api-crLin44" }
	],
	"dataTables": [
		{ "id": "dtCn12", "name": "countries", "target": "data-tables/countries-dtCn12" }
	],
	"variables": [
		{ "id": "vaSl03", "name": "slackChannelId", "target": "variables/slackchannelid-vaSl03" }
	],
	"tags": [
		{ "id": "tgPr01", "name": "prod", "target": "tags/prod-tgPr01" }
	],

	"requirements": {
		"credentials": [
			{ "id": "crLin44", "name": "Linear api", "type": "linearApi", "usedBy": [{ "kind": "workflow", "id": "wf7Kq2" }] }
		],
		"dataTables": [
			{ "id": "dtCn12", "name": "countries", "usedBy": [{ "kind": "workflow", "id": "wf7Kq2" }] }
		],
		"workflows": [
			{ "id": "wf9Zx1", "name": "Send email", "usedBy": [{ "kind": "workflow", "id": "wf7Kq2" }] }
		],
		"variables": [
			{ "name": "slackChannelId", "usedBy": [{ "kind": "workflow", "id": "wf7Kq2" }] }
		],
		"tags": [
			{ "id": "tgPr01", "name": "prod", "usedBy": [{ "kind": "workflow", "id": "wf7Kq2" }] }
		],
		"nodeTypes": [
			{ "type": "n8n-nodes-base.formTrigger", "typeVersion": 2.5, "usedBy": [{ "kind": "workflow", "id": "wf7Kq2" }] },
			{ "type": "n8n-nodes-base.linear", "typeVersion": 1, "usedBy": [{ "kind": "workflow", "id": "wf7Kq2" }] },
			{ "type": "n8n-nodes-base.executeWorkflow", "typeVersion": 1.2, "usedBy": [{ "kind": "workflow", "id": "wf7Kq2" }] },
			{ "type": "n8n-nodes-base.dataTable", "typeVersion": 1, "usedBy": [{ "kind": "workflow", "id": "wf7Kq2" }] },
			{ "type": "n8n-nodes-base.emailSend", "typeVersion": 2.1, "usedBy": [{ "kind": "workflow", "id": "wf9Zx1" }] }
		]
	}
}
```

## `data-table.json`

每个数据表文件保存该表的模式。数据行永不迁移。

```json
{
	"id": "dtCn12",
	"name": "countries",
	"columns": [
		{ "id": "dcNm01", "name": "name", "type": "string", "index": 0 },
		{ "id": "dcCd02", "name": "code", "type": "string", "index": 1 }
	]
}
```

| 字段           | 说明                                                                                  |
| -------------- | -------------------------------------------------------------------------------------------- |
| `id`           | 表在源实例上的 ID。导入创建的表会保留它                   |
| `name`         | 表的名称                                                                             |
| `columns`      | 每列一条，带其 `id`、`name`、`type` 和 `index`（它在表中的位置） |
| `columns[].id` | 列在源实例上的 ID。n8n 2.44.0 之前导出的包中没有       |

列 ID 让导入能识别出被重命名的列，从而保留该列的值。n8n 2.44.0 之前导出的包不携带列 ID，所以 n8n 按名称配对这些包的列，被重命名的列会被视为破坏性改动。参见[数据表](/build/manage-workflows/n8n-packages/how-import-works/#数据表-)。

## 版本兼容性 <a id="version-compatibility"></a>

`packageFormatVersion` 目前是 `"1"`。n8n 实例只在版本精确匹配时才导入包。没有兼容窗口，也没有迁移路径：声明了任何其他版本的包会在写入任何内容之前被以 `400` 拒绝。

`sourceN8nVersion` 仅作记录参考。没有任何环节会拿它与目标实例比较，所以只要格式版本匹配、且目标实例装有工作流使用的节点类型，包就能在运行不同 n8n 版本的实例之间自由迁移。

例外是数据表列 ID。从 n8n 2.44.0 起，导出的数据表会携带列 ID，而较旧的实例会以 `400` 拒绝带列 ID 的包。请先升级执行导入的实例。

## 在流水线中比较包

归档是确定性的：文件时间戳固定为 Unix 纪元，权限固定，gzip 以可移植模式运行。在同一实例和同一 n8n 版本上对相同内容做的两次导出，产出的字节完全一致，因此你可以在流水线里对包做校验和来检测变化。

## 后续阅读

* [导出包](/build/manage-workflows/n8n-packages/export-a-package/)：如何产出这三种形态。
* [导入包](/build/manage-workflows/n8n-packages/import-a-package/)：控制内容落点的那些选项。
* [导入的工作方式](/build/manage-workflows/n8n-packages/how-import-works/)：n8n 如何处理每个实体文件。

## 相关资源

* [n8n 包](/build/manage-workflows/n8n-packages/)
* [导出包](/build/manage-workflows/n8n-packages/export-a-package/)
* [导入包](/build/manage-workflows/n8n-packages/import-a-package/)
* [导入的工作方式](/build/manage-workflows/n8n-packages/how-import-works/)
* [限制与权限](/build/manage-workflows/n8n-packages/limits-and-permissions/)

