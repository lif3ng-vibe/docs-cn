---
title: "节点 linter"
---


n8n 的节点 linter [`@n8n/eslint-plugin-community-nodes`](https://github.com/n8n-io/n8n/tree/master/packages/%40n8n/eslint-plugin-community-nodes) 会对社区包中 n8n 节点和凭据的源代码做静态分析（即"lint"）。它会发现问题并自动修复，帮助你遵循最佳实践。

`@n8n/eslint-plugin-community-nodes` 针对节点文件（`*.node.ts`）、凭据文件（`*.credentials.ts`）以及社区包的 `package.json` 提供了一套[规则集合](https://github.com/n8n-io/n8n/tree/master/packages/%40n8n/eslint-plugin-community-nodes#rules)。

## 配置 <a id="setup"></a>

如果使用 [n8n node starter](https://github.com/n8n-io/n8n-nodes-starter)：在起步项目中运行 `npm install` 安装全部依赖。安装完成后即可使用 linter。

如果使用 VS Code，请安装 [ESLint VS Code 扩展](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)。其他 IDE 请参考它们各自的 ESLint 集成方式。

:::note
**不要修改配置文件**

[`eslint.config.mjs`](https://github.com/n8n-io/n8n-nodes-starter/blob/master/eslint.config.mjs) 中包含由 [`@n8n/node-cli`](https://www.npmjs.com/package/@n8n/node-cli) 提供的 ESLint 配置。不要编辑这个文件。
:::

## 使用 <a id="usage"></a>

你可以在社区包或 n8n 主仓库中使用 linter。

### Lint 检查 <a id="linting"></a>

在社区包中，linter 会在安装依赖之后、把包发布到 npm 之前自动运行。在 [n8n 主仓库](https://github.com/n8n-io/n8n)中，每当你向 pull request 推送代码，linter 都会通过 GitHub Actions 自动运行。

两种情况下，你处理项目时 VS Code 都会在后台执行 lint。把鼠标悬停在发现的问题上，可以查看 lint 的完整描述和进一步信息的链接。

你也可以手动运行 linter：

* 运行 `npm run lint` 进行 lint 并在控制台查看发现的问题。
* 运行 `npm run lint:fix` 进行 lint 并自动修复问题。linter 会修复[被标记为可自动修复](https://github.com/n8n-io/n8n/tree/master/packages/%40n8n/eslint-plugin-community-nodes#rules)的规则违规。

这两个命令都可以在社区包的根目录，或主仓库的 `/packages/nodes-base/` 中运行。

### 例外 <a id="exceptions"></a>

除了修复规则违规，你也可以为它设置例外，让 linter 不再标记它。

在 VS Code 中设置 lint 例外：把鼠标悬停在问题上，点击 `Quick fix`（macOS 上是 `cmd+.`），然后选择 **Disable {rule} for this line**。只在确有充分理由时才对某一行禁用规则。如果你认为 linter 误报了问题，请[在 n8n 仓库中报告](https://github.com/n8n-io/n8n/issues)。

要为单个文件添加 lint 例外，可以添加代码注释。更多指引请参考 [ESLint 文档](https://eslint.org/docs/latest/use/configure/rules#disabling-rules)。

## 相关资源

* [测试你的节点](/connect/create-nodes/test-your-node/)
* [在本地运行你的节点](/connect/create-nodes/test-your-node/run-your-node-locally/)
* [故障排查](/connect/create-nodes/test-your-node/troubleshooting/)
