---
title: "验证指南"
---


:::note
**你想让 n8n 验证你的节点吗**？

如果你想把节点提交给 n8n 进行验证，请在构建节点时遵循以下指南。任何启用了已验证社区节点的用户，都可以在所有部署类型（自托管与 n8n Cloud）中从 n8n 的节点面板发现并安装已验证的节点。
:::

:::note
**即将到来的变更**

从 2026 年 5 月 1 日起，你必须使用 GitHub action 发布**所有**社区节点，并附上[来源声明（provenance statement）](https://docs.npmjs.com/generating-provenance-statements)
:::

## 使用 n8n-node 工具 <a id="use-the-n8n-node-tool"></a>

所有已验证社区节点的作者都应使用 [`n8n-node` 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)来创建并检查自己的包。这有助于 n8n 通过以下方式保证质量与一致性：

* 生成预期的包文件结构
* 向 `package.json` 文件添加所需的元数据和配置
* 让你能够轻松地依据 n8n 的标准对代码进行 lint 检查
* 让你能够在本地 n8n 实例中加载节点进行测试

## 节点类型 <a id="node-types"></a>

* 节点**不得**是已有节点的重复品。如果你的节点是现有节点的迭代版本，请改为提交 pull request。
* n8n 目前不接受逻辑（Logic）或流程控制（Flow control）类节点。
* 每个包应集成一个第三方服务。大多数包装了多个不相关 API、或充当多个服务代理层的包都不符合验证条件。请将每个服务作为独立的包分别提交。
* 你可以在主节点之外附带同一服务的触发器节点。触发器节点请用程序化（programmatic）风格构建，因为[声明式（declarative）风格](/connect/create-nodes/plan-your-node/choose-a-node-building-style/)不支持触发器。一个包可以混合两种风格，因此声明式风格的操作节点和程序化风格的触发器节点可以共存于同一个包中。

## 包来源验证 <a id="package-source-verification"></a>

* 核实你的 npm 包仓库 URL 与预期的 GitHub 仓库一致。
* 确认 npm 与仓库之间的包作者/维护者一致。
* 确认 npm 中的 git 链接有效，且仓库是公开的。
* 确保你的包有完善的文档（README、使用示例等）。
* 确保你的包采用 MIT 许可证。
* 包应从 GitHub action 发布，并附上[来源声明](https://docs.npmjs.com/generating-provenance-statements)

## 不依赖外部依赖 <a id="no-external-dependencies"></a>

* 确保你的包**不**包含任何外部依赖，以保持轻量且易于维护。

## 完善的文档 <a id="proper-documentation"></a>

* 提供清晰的文档，可以是 GitHub 上的 **README**，也可以是指向相关 **API 文档**的链接。
* 包含使用说明、示例工作流，以及任何必要的身份验证细节。

## 不访问环境变量或文件系统 <a id="no-access-to-environment-variables-or-file-system"></a>

* 代码**不得**与环境变量交互，也不得尝试读写文件。
* 所有必要的数据都通过节点参数传递。

## 遵循 n8n 最佳实践 <a id="follow-n8n-best-practices"></a>

* 保持清晰、一致的编码风格。
* 使用 **TypeScript**，并遵循 n8n 的[**节点开发指南**](/connect/create-nodes/overview/)。
* 确保妥善处理错误并进行校验。
* 确保 linter 通过（也就是说，确保运行 `npx @n8n/scan-community-package n8n-nodes-PACKAGE` 能通过）。

## 仅使用英文 <a id="use-english-language-only"></a>

* 节点界面和所有文档都必须**只用英文**。
* 这包括参数名称、描述、帮助文本、错误消息以及 **README** 内容。

## 官方节点与集成页面

官方节点（official node）是由所集成服务的所属公司自行构建并发布的社区节点。n8n 批准官方节点后，它会在 [n8n.io/integrations](https://n8n.io/integrations) 上获得一个页面，还可以访问 Verified Node Marketing Hub，你可以在这里申请与 n8n 合作开展营销活动。n8n 仍会验证非官方节点，但它们不会获得集成页面或 Hub 访问权限。

要提交官方节点，请在 [n8n Creator Portal](https://creators.n8n.io/nodes) 提交包时勾选 **I am an official representative of this integration** 复选框。随后 n8n 会综合考察以下证据，以确认节点确实来自该服务背后的公司：

* **邮箱域名**：与节点关联的邮箱地址使用该服务的域名。可以是你的 Creator Portal 账户邮箱、包作者的邮箱，或 npm 维护者的邮箱，它们不必属于同一个人。例如，服务域名是 `acme.com`，则邮箱为 `you@acme.com`。个人地址（如 Gmail 地址）无法作为与服务存在关联的证据。
* **npm scope**：你在该服务的官方 npm organization 下发布包，例如 `@acme/n8n-nodes-acme`。任何人都可以发布 `n8n-nodes-acme` 这类不带 scope 的包，因此不带 scope 的名称无法体现归属。
* **GitHub organization**：包的来源声明中的仓库属于该服务的官方 GitHub organization，例如 `github.com/acme/n8n-nodes-acme`，而不是 `github.com/<your-username>/n8n-nodes-acme` 这样的个人账户。
* **服务方主动收录**： 该服务在自己的网站或文档中列出了你的节点。例如 `acme.com` 上的集成页面链接到了你的包。

你不需要每一条都满足，但满足得越多，n8n 就越容易确认你的节点是官方的。

## 相关资源

* [节点构建参考](/connect/create-nodes/build-your-node/reference/)
