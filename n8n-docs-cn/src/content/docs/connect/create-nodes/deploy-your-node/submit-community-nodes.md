---
title: "提交社区节点"
---


社区节点是托管在 npm registry 中的 npm 包。

在构建要提交到社区节点仓库的节点时，请参考以下资源，确保节点设置正确：

* n8n 推荐使用 [`n8n-node` CLI 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)来构建和测试你的节点。如果你计划[把节点提交给 n8n 验证](/connect/create-nodes/deploy-your-node/submit-community-nodes/#submit-your-node-for-verification-by-n8n)，这一点尤为重要。它能确保你的节点结构正确、符合社区节点要求，还能简化 lint 和测试。
* 查看 [n8n 自身的节点](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes)，作为你节点中可借鉴模式的示例。
* 参考[构建自己的节点](/connect/create-nodes/overview/)相关文档。
* 确保你的节点遵守以下社区节点标准。

### 标准 <a id="standards"></a>

使用 [`n8n-node` 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)进行开发，可以确保你的节点符合让节点进入 n8n 社区节点仓库所需的标准：

* 确保包名以 `n8n-nodes-` 或 `@<scope>/n8n-nodes-` 开头。例如 `n8n-nodes-weather` 或 `@weatherPlugins/n8n-nodes-weather`。
* 在包的 keywords 中包含 `n8n-community-node-package`。
* 确保你在 `package.json` 文件的 `n8n` 属性内添加了节点和凭据。
* 用 linter（`npm run lint`）检查节点，并在本地测试（`npm run dev`），确保它能正常工作。
* 把包发布到 npm。如果你计划通过 [n8n Creator Portal](https://creators.n8n.io/nodes) 提交节点进行验证，则必须使用带[来源声明](https://docs.npmjs.com/generating-provenance-statements)的 GitHub Actions workflow 发布。参见下文 **Publishing to npm**。

### 发布到 npm <a id="publishing-to-npm"></a>

:::note
**Creator Portal 验证的必要条件**

从 2026 年 5 月 1 日起，提交验证的节点必须使用带[来源声明](https://docs.npmjs.com/generating-provenance-statements)的 GitHub Actions 发布。n8n 不接受直接从本地机器发布的已验证节点。
:::

要通过 n8n Creator Portal 提交节点进行验证，请使用带来源声明的 GitHub Actions workflow 发布。来源声明（provenance）让任何人都能以密码学方式验证：这个包确实是由某个特定 workflow、在特定仓库和特定 commit 上构建的。GitHub Actions 使用其 OIDC 基础设施对来源声明进行签名。

#### 新节点 <a id="new-nodes"></a>

如果你用 `npm create @n8n/node` 搭建节点，脚手架中已包含一个开箱即用的 `publish.yml` workflow。在本地运行 `npm run release` 来升级版本号、提交、打标签并推送。这会触发该 workflow 发布到 npm。

#### 已有节点 <a id="existing-nodes"></a>

把 [n8n-nodes-starter 中的发布 workflow](https://github.com/n8n-io/n8n-nodes-starter/blob/master/.github/workflows/publish.yml) 添加到你的仓库的 `.github/workflows/publish.yml`。

同时确保你的项目把 `@n8n/node-cli` 版本 `0.23.0` 或更高版本作为 `devDependency`，因为更早的版本不支持该 workflow 所用的 provenance 标志：

```sh
npm list @n8n/node-cli
```

#### 一次性设置 <a id="one-time-setup"></a>

配置 npm 信任你仓库的 GitHub Actions workflow，让它可以代表你发布。无需长期令牌：

1. 登录 [npmjs.com](https://www.npmjs.com/)，打开你的包的设置。
2. 在 **Publish access > Trusted Publishers** 下，点击 **Add a publisher**。
3. 选择 **GitHub Actions** 并填写：
   * **Repository owner**：你的 GitHub 用户名或组织
   * **Repository name**：你的仓库名
   * **Workflow name**：`publish.yml`（文件名，不是 workflow 的 `name:` 字段）

如果改用令牌，请在 npmjs.com 上创建一个 Granular Access Token，并以 `NPM_TOKEN` 为名存入你仓库的 Actions secrets。详情见 workflow 文件中的注释。

### 把节点提交给 n8n 验证 <a id="submit-your-node-for-verification-by-n8n"></a>

n8n 会对已验证社区节点进行审核。用户可以在 n8n 的节点面板中发现并安装已验证的社区节点。这些节点需要遵守一定的技术和 UX 标准与约束。

:::note
**验证要求使用 GitHub Actions 发布**

从 2026 年 5 月 1 日起，通过 [n8n Creator Portal](https://creators.n8n.io/nodes) 提交验证的节点必须使用带来源声明的 GitHub Actions 发布。设置说明见 Publishing to npm。
:::

在把节点提交给 n8n 审核之前，你必须：

* 从 [`n8n-node` 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)生成的脚手架起步。虽然这并非硬性要求，但 n8n 强烈建议对任何计划提交验证的社区节点都使用 `n8n-node` CLI 工具。使用该工具能确保你的节点遵循预期的约定，并符合社区节点要求。
* 确保你的节点遵循[已验证社区节点的技术准则](/connect/create-nodes/build-your-node/reference/verification-guidelines/)，并且所有自动化检查都通过。特别要注意：已验证社区节点不允许使用任何运行时依赖。
* 确保你的节点遵循 [UX 准则](/connect/create-nodes/build-your-node/reference/ux-guidelines/)。
* 确保节点有适当的文档，形式可以是 [npm 包](https://docs.npmjs.com/about-package-readme-files)中的 README，或相关公开仓库中的 README。
* 使用带 provenance 的 GitHub Actions workflow 把节点发布到 npm，如 **Publishing to npm** 所述。n8n 会从那里拉取包做最终审核。

### 准备好提交了吗？ <a id="ready-to-submit"></a>

如果你的节点满足以上全部要求，请注册或登录 [n8n Creator Portal](https://creators.n8n.io/nodes)，然后提交你的节点进行验证。

审核最长可能需要四周。提交在审核流程中推进时，n8n 会通过邮件通知你。

请注意，n8n 保留拒绝与 n8n 任何付费功能（尤其是企业版功能）构成竞争的节点的权利。

## 相关资源

* [部署你的节点](/connect/create-nodes/deploy-your-node/)
* [安装私有节点](/connect/create-nodes/deploy-your-node/install-private-nodes/)
