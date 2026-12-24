---
title: "构建社区节点"
---


社区节点是托管在 npm registry 中的 npm 包。

构建要提交到社区节点仓库的节点时，使用以下资源确保你的节点设置正确：

* n8n 推荐使用 [`n8n-node` CLI 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)来构建和测试你的节点。如果你计划[提交节点进行验证](/connect/create-nodes/deploy-your-node/submit-community-nodes/#submit-your-node-for-verification-by-n8n)，这一点尤为重要。这能确保你的节点结构正确、符合社区节点要求，还能简化 lint 与测试。
* 查看 [n8n 自身的节点](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes)，作为你可以在节点中使用的模式示例。
* 参阅[构建你自己的节点](/connect/create-nodes/overview/)文档。
* 确保你的节点符合以下社区节点标准。

### 标准 <a id="standards"></a>

使用 [`n8n-node` 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)开发，可以确保你的节点遵循以下标准——这是让节点进入 n8n 社区节点仓库的必要条件：

* 确保包名以 `n8n-nodes-` 或 `@<scope>/n8n-nodes-` 开头。例如 `n8n-nodes-weather` 或 `@weatherPlugins/n8n-nodes-weather`。
* 在包的 keywords 中包含 `n8n-community-node-package`。
* 确保把你的节点和凭据添加到 `package.json` 文件的 `n8n` 属性中。
* 用 linter 检查节点（`npm run lint`），并在本地测试（`npm run dev`），确保它能正常工作。
* 把包发布到 npm。如果你计划通过 [n8n Creator Portal](https://creators.n8n.io/nodes) 提交节点进行验证，必须使用带[出处声明](https://docs.npmjs.com/generating-provenance-statements)（provenance statement）的 GitHub Actions 工作流发布。参见下文"发布到 npm"。

### 发布到 npm <a id="publishing-to-npm"></a>

:::note
**Creator Portal 验证的必填要求**

自 2026 年 5 月 1 日起，提交验证的节点必须使用带[出处声明](https://docs.npmjs.com/generating-provenance-statements)的 GitHub Actions 发布。n8n 不接受从本地机器直接发布的验证节点。
:::

要通过 n8n Creator Portal 提交节点进行验证，请使用带出处声明的 GitHub Actions 工作流发布。出处声明让任何人都能以密码学方式验证包是由某个特定工作流、从特定仓库的特定 commit 构建的。GitHub Actions 使用其 OIDC 基础设施为出处声明签名。

#### 新节点 <a id="new-nodes"></a>

如果你用 `npm create @n8n/node` 搭建节点脚手架，生成的脚手架包含一个开箱即用的 `publish.yml` 工作流。在本地运行 `npm run release` 即可提升版本号、提交、打标签并推送。这会触发该工作流发布到 npm。

#### 现有节点 <a id="existing-nodes"></a>

把 [n8n-nodes-starter 的发布工作流](https://github.com/n8n-io/n8n-nodes-starter/blob/master/.github/workflows/publish.yml)添加到你仓库的 `.github/workflows/publish.yml`。

同时确保项目中把 `@n8n/node-cli` 版本 `0.23.0` 或更高版本作为 `devDependency`，因为更早的版本不支持该工作流使用的 provenance 标志：

```sh
npm list @n8n/node-cli
```

#### 一次性设置 <a id="one-time-setup"></a>

配置 npm 信任你仓库的 GitHub Actions 工作流，让它能代表你发布。无需长期有效的 token：

1. 登录 [npmjs.com](https://www.npmjs.com/) 并打开你的包设置。
2. 在 **Publish access > Trusted Publishers** 下，点击 **Add a publisher**。
3. 选择 **GitHub Actions** 并填写：
   * **Repository owner**：你的 GitHub 用户名或组织名
   * **Repository name**：你的仓库名
   * **Workflow name**：`publish.yml`（文件名，不是工作流的 `name:` 字段）

如果改用 token，请在 npmjs.com 上创建 Granular Access Token，并把它作为 `NPM_TOKEN` 存入你仓库的 Actions secrets。细节参见工作流文件中的注释。

### 提交节点交由 n8n 验证 <a id="submit-your-node-for-verification-by-n8n"></a>

n8n 会对验证社区节点（verified community nodes）进行审核。用户可以在 n8n 的节点面板中发现并安装验证社区节点。这些节点需要遵循一定的技术与 UX 标准和约束。

:::note
**验证要求通过 GitHub Actions 发布**

自 2026 年 5 月 1 日起，通过 [n8n Creator Portal](https://creators.n8n.io/nodes) 提交验证的节点必须使用带出处声明的 GitHub Actions 发布。设置说明参见"发布到 npm"。
:::

把节点提交给 n8n 审核之前，你必须：

* 从 [`n8n-node` 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)生成的脚手架开始。虽然这不是硬性要求，但 n8n 强烈建议对任何计划提交验证的社区节点使用 `n8n-node` CLI 工具。使用该工具能确保节点遵循预期的约定并符合社区节点要求。
* 确保节点遵循[验证社区节点的技术指南](/connect/create-nodes/build-your-node/reference/verification-guidelines/)，并且所有自动化检查都通过。特别要注意：验证社区节点不允许使用任何运行时依赖。
* 确保节点遵循 [UX 指南](/connect/create-nodes/build-your-node/reference/ux-guidelines/)。
* 确保节点有适当的文档，形式为 [npm 包](https://docs.npmjs.com/about-package-readme-files)的 README 或相关公开仓库中的文档。
* 按"发布到 npm"所述，使用带出处声明的 GitHub Actions 工作流把节点发布到 npm。n8n 会从那里获取节点做最终审核。

### 准备好提交了吗？ <a id="ready-to-submit"></a>

如果你的节点满足上述全部要求，请注册或登录 [n8n Creator Portal](https://creators.n8n.io/nodes)，提交节点进行验证。

审核最多可能需要四周。随着提交在审核流程中推进，n8n 会通过邮件通知你。

注意，n8n 保留拒绝与 n8n 任何付费功能（尤其是企业版功能）构成竞争的节点的权利。
