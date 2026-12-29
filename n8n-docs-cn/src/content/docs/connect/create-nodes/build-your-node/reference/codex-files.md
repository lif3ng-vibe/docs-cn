---
title: "Codex 文件"
---


codex 文件包含关于你节点的元数据。这个文件是位于节点根目录的 JSON 文件。例如 n8n starter 中的 [`GithubIssues.node.json`](https://github.com/n8n-io/n8n-nodes-starter/blob/master/nodes/GithubIssues/GithubIssues.node.json) 文件。

codex 文件名必须与节点基础文件名一致。例如，节点基础文件名为 `GithubIssues.node.ts` 时，codex 应命名为 `GithubIssues.node.json`。

| 字段            | 必填 | 说明                                                                                  |
| --------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `node`          | 是      | 标识节点，格式为 `<package-name>.<node-name>`。参见[节点标识符](#节点标识符)。                                  |
| `nodeVersion`   | 是      | 你的节点版本，例如 `"1.0"`。参见[节点版本](#节点版本)。                                                          |
| `codexVersion`  | 是      | codex 文件的版本。当前版本为 `"1.0"`。                                                                                    |
| `resources`     | 是      | 指向你的节点文档的链接。参见[文档链接](#文档链接)。                                                         |
| `categories`    | 否       | n8n 在节点面板中把你的节点归入的类别。参见[节点类别](#node-categories)。                                          |
| `subcategories` | 否       | 你的节点在某个类别下的子类别。参见 [AI 子类别](#ai-子类别)。                                               |
| `alias`         | 否       | 一组额外的搜索词，用于在节点面板中找到你的节点，例如 GitHub Issues 节点的 `["issues", "bug tracker"]`。 |

## codex 文件示例

下面的 codex 文件属于 n8n starter 中的 GitHub Issues 节点，节点名为 `githubIssues`，发布在名为 `n8n-nodes-github` 的包中：

```json
{
	"node": "n8n-nodes-github.githubIssues",
	"nodeVersion": "1.0",
	"codexVersion": "1.0",
	"categories": ["Development"],
	"alias": ["issues", "bug tracker"],
	"resources": {
		"primaryDocumentation": [
			{
				"url": "https://github.com/<your-org>/n8n-nodes-github#readme"
			}
		],
		"credentialDocumentation": [
			{
				"url": "https://github.com/<your-org>/n8n-nodes-github#credentials"
			}
		]
	}
}
```

## 节点标识符

`node` 字段标识你的节点，格式为 `<package-name>.<node-name>`：

* `<package-name>` 是 `package.json` 中的 `name`，以 `n8n-nodes-` 或 `@<scope>/n8n-nodes-` 开头。
* `<node-name>` 是主节点文件中的 `name`。

例如，如果你把 GitHub Issues 节点发布在名为 `n8n-nodes-github` 的包中，`GithubIssues.node.ts` 中的 `name` 是 `githubIssues`，那么 `node` 就是 `n8n-nodes-github.githubIssues`。

一个包可以包含多个节点，例如一个动作节点及其触发器。`<node-name>` 部分用于区分它们，因此每个节点的 codex 文件取值不同，例如 `n8n-nodes-github.githubIssues` 和 `n8n-nodes-github.githubIssuesTrigger`。n8n 的内置节点也使用相同的格式，例如 `n8n-nodes-base.github` 和 `n8n-nodes-base.githubTrigger`。

## 节点版本

`nodeVersion` 字段应与主节点文件中的 `version` 参数取值相同，写成带小数的字符串，例如 `"1.0"` 或 `"2.1"`。它是你的节点的版本，而不是 `package.json` 里的 `version`。

如果你的节点有多个版本，请使用它的 `defaultVersion`。如果没有设置，则使用最高的版本。例如，对于 `version: [1, 2]` 的节点，应设置 `"nodeVersion": "2.0"`。

## 文档链接

`resources` 对象保存指向你的节点文档的链接：

| 字段                      | 说明                                                                                                                                                                         |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `primaryDocumentation`    | 你的节点的文档。除非节点的 description 设置了以 `http` 开头的 `documentationUrl`，否则 n8n 会把第一个链接用作该节点在 GUI 中的帮助链接。 |
| `credentialDocumentation` | 你的节点凭据的文档。n8n 不会在 GUI 中显示这个链接。要为凭据提供帮助链接，请在凭据文件中设置 `documentationUrl`。         |

每个字段都是一个包含 `url` 的对象数组，例如 `[{ "url": "https://github.com/<your-org>/n8n-nodes-github#readme" }]`。

:::caution
即使你的节点还没有文档，也要始终在 codex 文件中包含 `resources` 对象。如果缺少它，n8n 会忽略整个 codex 文件，你的节点也会因此丢失类别、子类别和搜索词。
:::

## 节点类别 <a id="node-categories"></a>

你可以在 codex 文件中定义一个或多个类别。这有助于 n8n 在节点面板中把节点归入正确的类别。

请从以下类别中选择：

* Data & Storage
* Finance & Accounting
* Marketing & Content
* Productivity
* Miscellaneous
* Sales
* Development
* Analytics
* Communication
* Utility
* AI

你必须完全匹配语法。例如应写 `Data & Storage`，而不是 `data and storage`。

### AI 子类别

`subcategories` 字段是一个对象，以类别名为键，以子类别数组为值。社区节点将它用于 `AI` 类别。如果你的节点属于 `AI` 类别，请把 `subcategories.AI` 设置为以下子类别中的一个或多个：

| 子类别                    | 用途                                                                               |
| ------------------------ | ---------------------------------------------------------------------------------------- |
| `Agents`                 | 能够交互并做出决策的自主节点。                                       |
| `Chains`                 | 面向特定任务的结构化组合。                                                |
| `Language Models`        | 能理解并生成语言的 AI 模型。                                         |
| `Memory`                 | 在执行过程中存储和检索信息。                                     |
| `Output Parsers`         | 确保输出遵循预定义的格式。                                         |
| `Tools`                  | 为智能体（AI agent）提供额外能力的实用组件。                                |
| `Vector Stores`          | 在 Supabase、Pinecone、MongoDB 等服务中存储和访问向量数据。      |
| `Retrievers`             | 从数据源获取相关信息。                                             |
| `Rerankers`              | 按相关性对检索到的文档重新排序，例如向量存储的结果。 |
| `Embeddings`             | 把文本转换为向量表示。                                                        |
| `Document Loaders`       | 加载文档以供处理。                                                        |
| `Text Splitters`         | 把文本拆分成更小的部分。                                                        |
| `Root Nodes`             | 在主工作流中运行、而非作为子节点运行的 AI 节点。                        |
| `Model Context Protocol` | 添加来自外部 MCP 服务器的一组工具。                                       |
| `Human in the Loop`      | 在调用工具之前，通过 Slack、Telegram 等服务请求批准。   |
| `Evaluation`             | 对 AI 工作流的输出进行测试和评分。                                          |
| `Miscellaneous`          | 其他与 AI 相关的节点。                                                                  |

与类别一样，你必须完全匹配语法。在主工作流中运行、而非作为另一个节点的子节点运行的 AI 节点，还需要 `Root Nodes` 才能出现在常规节点面板的搜索中。例如：

```json
{
	"categories": ["AI"],
	"subcategories": {
		"AI": ["Agents", "Root Nodes"]
	}
}
```

## 相关资源

* [节点构建参考](/connect/create-nodes/build-your-node/reference/)
