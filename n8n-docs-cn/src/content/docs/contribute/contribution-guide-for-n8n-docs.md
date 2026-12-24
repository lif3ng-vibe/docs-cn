---
title: "n8n 文档贡献指南"
---


n8n Docs 欢迎所有人的贡献。本指南涵盖贡献流程以及需要遵循的各项规范。

## 简介

n8n Docs 是 [n8n](https://n8n.io) 的官方文档，内容涵盖从入门到高级工作流自动化的方方面面。它由 n8n 团队维护，但社区贡献可以帮助改进讲解、更新内容、修复错误等。

所有贡献都必须遵守我们的[行为准则](https://github.com/n8n-io/n8n-docs/blob/main/CODE_OF_CONDUCT.md)，并遵循本贡献指南以及风格指南中规定的标准。这能确保 n8n Docs 的质量与一致性。

n8n Docs 的内容托管在我们的 [GitHub](https://github.com/n8n-io/n8n-docs) 仓库中。站点由 [GitBook](/img/Lw-image.png) 生成。页面使用 [Markdown](https://commonmark.org/) 编写，并带有 callouts、tabs 和结构化页面元素等 GitBook 专属组件。

## 本节内容

* [n8n Docs 风格指南](/contribute/contribution-guide-for-n8n-docs/style-guide-for-n8n-docs/)：需要遵循的写作风格、排版格式和结构规则。
* [术语与命名](/contribute/contribution-guide-for-n8n-docs/terminology/)：应当使用的 n8n 官方术语，以及应避免的非官方说法。
* [对智能体友好的文档](/contribute/contribution-guide-for-n8n-docs/agent-friendly-docs/)：n8n Docs 所说的"对智能体友好"的文档是什么，以及它与风格指南的关系。

## 贡献类型

以下是参与贡献的主要方式：

**修正错别字和小错误** 更正错别字、失效链接或细微的不准确之处。

**改进现有页面** 如果某处讲解不清晰、内容已过时，或页面缺少重要信息，你可以提出修改和补充建议。

**提议新页面** 如果你认为文档完全缺失了某部分内容，请告诉我们。在动笔之前，先提交一个 issue 来描述所需的内容。这样团队可以确认该内容在范围内，也避免与正在进行的工作重复。如果你希望在获批后亲自撰写这些内容，请务必在 issue 中说明。

**随代码变更一起更新文档** 如果你要在 [n8n 主仓库](https://github.com/n8n-io/n8n)上提交 PR——例如添加节点、修改配置选项，或修复一个影响已记载行为的 bug——请同时提交一个文档 PR 来反映该变更。

**报告问题** 也许你发现了文档中的问题，但无法自行修复。可以提交一个 issue 描述问题所在，n8n Docs 团队会处理。

## 不予受理的提交

我们不接受以下类型的贡献：

* 对**完全生成的页面**的修改。这类页面由 n8n 工作流自动生成并保持更新。如果发现问题，请提交 issue，而不要直接编辑页面。可以通过页面 frontmatter 中的 `generated: true` 字段识别完全生成的页面。
* 任何形式的**推广或商业内容**，包括把某个提供方或工具添加到兼容选项精选列表中。文档中的这类列表通常只涵盖最常用的选项，并不是详尽无遗的目录——我们力求保持供应商中立，只有在有明确理由时才会扩充这些列表。
* **个人偏好类修改**——用你偏好的措辞或风格，去替换已符合风格指南的内容。
* **无视这些规范的贡献**。如果提交内容明显没有做出任何遵循风格指南或贡献规范的尝试，我们可能不经审核直接关闭。

## 写作指南

n8n Docs 遵循 [Microsoft Writing Style Guide](https://learn.microsoft.com/en-us/style-guide/welcome/)，使用平实、直接的语言，采用第二人称（"you"）、现在时态和主动语态。句子要简短、避免行话，并使用缩略形式。

完整细节请参阅 n8n 风格指南。

## 内容类型

n8n Docs 使用几种不同的页面类型。了解自己在处理哪种类型，有助于你采用正确的结构并使用合适的模板。每种类型在 [`document-templates/`](https://github.com/n8n-io/n8n-docs/tree/main/document-templates/README.md) 文件夹中都有一个模板：

* **集成节点**：某个节点的参考文档。使用与节点类型匹配的模板——[app](https://github.com/n8n-io/n8n-docs/blob/main/document-templates/app-nodes.md)、[core](https://github.com/n8n-io/n8n-docs/blob/main/document-templates/core-nodes.md)、[trigger](https://github.com/n8n-io/n8n-docs/blob/main/document-templates/trigger-nodes.md) 或 [cluster](https://github.com/n8n-io/n8n-docs/blob/main/document-templates/cluster-nodes.md) 节点。
* **凭据**：如何为集成做身份验证（[模板](https://github.com/n8n-io/n8n-docs/blob/main/document-templates/credentials.md)）。
* **常见问题**：某个节点的已知问题与解决方法（[模板](https://github.com/n8n-io/n8n-docs/blob/main/document-templates/common-issues.md)）。
* **功能**：n8n 某项功能的操作指南与参考文档（[模板](https://github.com/n8n-io/n8n-docs/blob/main/document-templates/feature.md)）。
* **教程**：分步讲解如何构建某样东西的指南（[模板](https://github.com/n8n-io/n8n-docs/blob/main/document-templates/tutorial.md)）。

## 使用 AI 起草贡献

使用 AI 工具帮助起草或改进贡献是允许且受欢迎的。

我们建议在你选定的 AI 工具之外，同时使用 [`skills/n8n-docs-author/SKILL.md`](https://github.com/n8n-io/n8n-docs/tree/main/skills/n8n-docs-author/README.md) 处的 n8n Docs skill 文件。它是我们风格指南的精炼版，为智能体提供关于 n8n 风格与文档惯例的上下文。这能让输出从一开始就更好，并减少后续的编辑工作。

**工作原理**

如果你在 n8n Docs GitHub 仓库的本地 fork 中使用 AI 编码智能体，skill 可以自动加载。例如，仓库根目录下的 `CLAUDE.md` 文件会让 Claude Code 找到这个 skill，因此你无需任何额外操作。

如果你没有 fork 仓库，或者使用的工具不会自动加载 skill，也依然可以使用它。将 [`SKILL.md`](https://github.com/n8n-io/n8n-docs/blob/main/skills/n8n-docs-author/SKILL.md)、[reference.md](https://github.com/n8n-io/n8n-docs/blob/main/skills/n8n-docs-author/reference.md) 和风格指南的内容复制到你的智能体上下文中，然后让它在你撰写或审阅文档贡献时遵循这些指引。

**如何使用**

像平时一样让智能体撰写或审阅文档即可。若想明确指定模式：

* **撰写**："为 X 编写一个触发器节点页面。"
* **编辑**："编辑此页面，修复违反风格指南的地方。"
* **审阅**："按照风格指南审阅此页面。"

如果是审阅，智能体会返回一张按严重程度分组的问题表格，并附上修复建议。

## 贡献方式

你可以通过多种不同的方式进行贡献：

### 在浏览器中编辑页面

这种方式最适合对单个页面做快速编辑。GitHub 会引导你完成修改并创建 pull request（也叫 PR，即把你的修改加入文档的正式提议）。

**前提条件**：一个 [GitHub](https://github.com/) 账号。

1. 在任意 n8n Docs 页面顶部打开 **Copy** 下拉菜单，选择 **Edit on GitHub**。这会带你前往 [n8n Docs GitHub 仓库](https://github.com/n8n-io/n8n-docs)中的该页面。
2. 点击铅笔图标编辑页面。

如果你是外部贡献者，GitHub 会在你修改之前提示你 fork 该仓库。点击 **Fork this repository**，GitHub 会自动为你创建一个 fork。

3. 在文本编辑器中进行修改，然后点击 **Commit changes** > **Propose changes**。

GitHub 会为你准备好一个 [pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests)。

4. 检查 pull request 的标题和描述，必要时进行编辑。确认无误后，点击 **Create pull request**。

请确保你已遵循通用清单，如有遗漏，对 PR 做必要的修改。n8n Docs 团队会审核你的 pull request，如果通过，就会将其合并（发布你建议的修改）。

### 在本地 fork 仓库

这种方式适用于较大的改动、新页面，或涉及多个文件的工作。

**前提条件**：一个 [GitHub 账号](https://github.com/)、[Git](https://git-scm.com/)，以及本地安装的文本编辑器或 IDE。

1. 在 GitHub 上 [fork n8n Docs 仓库](https://github.com/n8n-io/n8n-docs/fork)，并[将其克隆到本地](https://docs.github.com/en/repositories/creating-and-managing-repositories/cloning-a-repository)。
2. 为你的修改创建一个新分支。
3. 在相关页面中进行修改。如果新增页面，请把它添加到所属 space 的 `SUMMARY.md` 文件中，使其出现在导航里。具体参见风格指南中的 Page navigation 部分。
4. 用 [Vale](https://vale.sh) 对文字做 lint。先安装（macOS 上用 `brew install vale`——其他系统参见 [Vale 安装指南](https://vale.sh/docs/install)），然后在仓库根目录运行：

   ```bash
   vale docs/                 # 对一个目录做 lint
   vale docs/path/to/file.md  # 对单个文件做 lint
   ```

   Vale 的风格规则随仓库一起提供，因此无需额外配置。继续之前请先修复所有错误和警告。
5. 提交你的分支并将其推送到 GitHub。
6. 从你的 fork 向 `main` 分支发起一个 [pull request](https://github.com/n8n-io/n8n-docs/pulls)。

请确保你已遵循通用清单，如有遗漏，对 PR 做必要的修改。n8n Docs 团队会审核你的 pull request，如果通过就会合并。

**预览你的修改**

当你创建 pull request 时，GitBook 会自动为你的修改构建预览，并在 PR 中附上链接。在 PR 的 **Conversation** 标签页中，找到底部的 checks 区域，点击你所编辑 space 对应的 **Check the live preview on your docs site**：

![PR 上的 GitBook 预览链接](/img/Gluay5wbmc-gitbook-preview-link.png)

然后你就可以查看你的修改在文档站点上的渲染效果。

预览构建完成后，机器人还会在你的 PR 上发布一条 **GitBook page previews** 评论，附上你所改每个页面的直接链接，省得你去导航里逐个寻找。该评论会在每次推送时更新。

![PR 上的 GitBook page previews 评论](/img/WVudC5wbmc-gitbook-preview-links-comment.png)

无法在本地构建站点。

### 提交 issue

如果你发现了问题但不想自己修改内容，或者想在动笔之前先提议新内容，可以改为提交 GitHub issue。

1. 前往 [n8n Docs issues 页面](https://github.com/n8n-io/n8n-docs/issues)。
2. 在创建新 issue 之前，先搜索已开启的 issue，确认它是否已存在。
3. 点击 **New issue**，并选择最相关的 issue 类型。
4. 填写标题和描述。尽量提供详细信息——页面 URL、哪里有问题或缺了什么，以及你的任何建议。
5. 点击 **Submit new issue**。

n8n Docs 团队会对你的 issue 进行分类处理，如果需要更多信息会跟进。

## 通用清单

在提交用于修改 n8n Docs 的 pull request 之前，请确保你的贡献满足以下各项：

* 已包含所有必要的文件和图片。
* 所有新页面都已添加到所属 space 的 `SUMMARY.md` 中，以便出现在导航里。
* 所有排版格式都符合风格指南。
* 你的修改通过 [Vale](https://vale.sh) 文字 lint 且无错误（如果你是本地贡献——参见"在本地 fork 仓库"）。
* 所有链接均可正常访问并指向正确位置。
* PR 说明了你所做的修改，以及这些修改为什么必要。
* 你没有提交不予受理的提交类型
* 你已阅读并接受[行为准则](https://github.com/n8n-io/n8n-docs/blob/main/CODE_OF_CONDUCT.md)和[贡献者许可协议](https://github.com/n8n-io/n8n-docs/blob/main/CONTRIBUTOR_LICENSE_AGREEMENT.md)。

## 审核流程

创建 pull request 后，n8n Docs 团队会对其进行审核，可能合并、要求修改或关闭。大致流程如下：

**时间安排** 团队会尽快审核 pull request。复杂或大型的贡献可能需要更长时间。与主代码库 PR 相关联的贡献，要等主 PR 合并后才会审核。

**标签** 团队使用标签来传达你 PR 的状态：

| 标签                        | 含义                                                                                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `action:awaiting-author`    | 团队已留下反馈，正在等待你回复或进行修改                                                                              |
| `action:needs-review`       | 你的 PR 已进入队列，正在等待技术作者审核                                                                                 |
| `action:needs-sme`          | 你的 PR 需要领域专家审核后才能合并                                                                            |
| `status:pending-dev`        | 你的 PR 关联着一个尚未合并的代码变更，待其合并后会进行审核                                                                      |
| `status:awaiting-release`   | 关联的代码变更已合并，但尚未发布。你的 PR 很快就会审核                                                          |
| `status:dev-cancelled`      | 你的 PR 所关联的代码变更已取消——该文档 PR 将被关闭                                                                   |
| `status:duplicate`          | 你的 PR 与现有 PR 或 issue 内容重复——该 PR 将被关闭                                                                       |
| `status:outdated`           | 你的 PR 已被文档后续的变更取代——该 PR 将被关闭                                                                    |
| `quality:low-effort-usable` | 你的 PR 勉强可用——建议在审核前加以改进                                                                        |
| `quality:unusable`          | 你的 PR 不符合贡献规范，将被关闭。如果你多次提交被打上此标签的贡献，你将被封禁。 |
| `quality:disruptive`        | 你的 PR 引入了会切实损害文档的变更。你将被立即禁止继续贡献。                      |

完整标签集参见[我们的 GitHub 仓库](https://github.com/n8n-io/n8n-docs/labels)。

**PR 可能被关闭的原因** 如果内容超出范围、与现有文档重复、不符合风格或贡献规范，或者在被要求修改后没有更新，PR 可能不经合并直接关闭。如果你认为某个 PR 被误关，欢迎评论并要求说明。

创建 pull request 即表示你同意"许可证"一节所述的条款。

## 许可证

n8n 采用 fair-code 许可。向 n8n Docs 贡献即表示你的贡献同样基于该许可证发布。更多信息请参阅许可证文档。

## 获取帮助

如果你对贡献有疑问，可以通过以下几个途径获取帮助：

* [**社区论坛**](https://community.n8n.io/)：在 documentation 分类中发帖，咨询内容、风格或贡献流程相关的问题。
* [**Discord**](https://discord.gg/n8n)：加入 `#docs` 频道，进行更随意的提问或获取快速反馈。

若要专门引起文档团队的注意，请在你的 pull request 或 issue 中标记 `@n8n-io/docs`。

## 相关资源

* [参与 n8n 贡献](/contribute/contribute-to-n8n/)
* [在哪里获取帮助](/contribute/where-to-get-help/)
