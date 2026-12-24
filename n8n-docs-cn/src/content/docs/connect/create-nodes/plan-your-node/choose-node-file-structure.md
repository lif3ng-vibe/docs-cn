---
title: "选择节点文件结构"
---


在节点结构中遵循最佳实践和标准，能让你的节点更易于维护。如果其他人需要接手你的代码，这也会很有帮助。

节点的文件和目录结构取决于：

* 节点的复杂程度。
* 是否使用节点版本管理。
* npm 包中包含多少个节点。

n8n 推荐使用 [`n8n-node` 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)来创建预期的节点文件结构。如有更复杂的需求，你可以按需自定义生成的脚手架。

## 必需的文件和目录 <a id="required-files-and-directories"></a>

你的节点必须包含：

* 项目根目录下的一个 `package.json` 文件。每个 npm 模块都需要它。
* 一个 `nodes` 目录，包含节点的代码：
  * 该目录必须包含[基础文件](/connect/create-nodes/build-your-node/reference/base-files/)，文件名格式为 `<node-name>.node.ts`。例如 `MyNode.node.ts`。
  * n8n 建议包含一个 [codex 文件](/connect/create-nodes/build-your-node/reference/codex-files/)，用于存放节点的元数据。codex 文件名必须与节点基础文件名一致。例如，节点基础文件名为 `MyNode.node.ts` 时，codex 文件名是 `MyNode.node.json`。
  * `nodes` 目录还可以包含其他文件和子目录，包括版本目录，以及把节点代码拆分到多个文件而形成的模块化结构。
* 一个 `credentials` 目录，包含你的凭据代码。这些代码放在一个单独的[凭据文件](/connect/create-nodes/build-your-node/reference/credentials-files/)中，文件名格式为 `<node-name>.credentials.ts`。例如 `MyNode.credentials.ts`。

## 模块化结构 <a id="modular-structure"></a>

你可以选择把节点的全部功能放在一个文件里，也可以把它拆分为基础文件和其他模块，由基础文件导入这些模块。除非你的节点非常简单，否则拆分是最佳实践。

一种基本模式是按操作分离。参考 [GithubIssues starter node](https://github.com/n8n-io/n8n-nodes-starter/tree/master/nodes/GithubIssues) 中的示例。

对于更复杂的节点，n8n 推荐使用目录结构。可以参考 [Airtable node](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/Airtable) 或 [Microsoft Outlook node](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/Microsoft/Outlook) 作为示例。

* `actions`：一个目录，包含代表各个 resource 的子目录。
  * 每个子目录应包含两类文件：
    * 一个带 resource 描述的 index 文件（命名为 `<resourceName>.resource.ts` 或 `index.ts`）
    * 操作文件 `<operationName>.operation.ts`。这些文件应有两个导出：操作的 `description`，以及一个 `execute` 函数。
* `methods`：可选目录，存放动态参数的函数。
* `transport`：包含通信实现的目录。

## 版本管理 <a id="versioning"></a>

如果你的节点有多个版本，并且使用完整版本管理，文件结构会变得更复杂。你需要为每个版本建一个目录，外加一个设置默认版本的基础文件。关于处理版本的更多信息（包括版本管理的类型），请参考[节点版本管理](/connect/create-nodes/build-your-node/reference/versioning/)。

## 决定一个包里包含多少个节点 <a id="decide-how-many-nodes-to-include-in-a-package"></a>

构建节点时有两种可能的组织方式：

* 一个 npm 包一个节点。
* 单个 npm 包包含多个节点。

n8n 两种都支持。如果包含多个节点，每个节点应在 `nodes` 目录中拥有自己的子目录。

## 程序化节点的最佳实践示例 <a id="a-best-practice-example-for-programmatic-nodes"></a>

n8n 内置的 [Airtable node](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/Airtable) 按照推荐模式实现了模块化结构和版本管理。

## 相关资源

* [规划你的节点](/connect/create-nodes/plan-your-node/)
* [选择节点类型](/connect/create-nodes/plan-your-node/choose-a-node-type/)
* [选择节点构建风格](/connect/create-nodes/plan-your-node/choose-a-node-building-style/)
* [节点 UI 设计](/connect/create-nodes/plan-your-node/node-ui-design/)
