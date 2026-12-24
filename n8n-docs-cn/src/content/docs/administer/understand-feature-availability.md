---
title: "了解功能可用性"
description: "了解 n8n 功能的 Preview、Limited enterprise readiness、GA、deprecated 和 removed 各是什么意思，n8n 版本规则如何运作，以及套餐、平台与角色限制如何生效。"
---


了解 n8n 功能的 Preview、Limited enterprise readiness、GA、deprecated 和 removed 各是什么意思，n8n 版本规则如何运作，以及套餐、平台与角色限制如何生效。

你能否使用某个 n8n 功能，取决于你的**套餐**、**平台**和 **n8n 版本**。你能在多大程度上依赖它，则取决于它的成熟度状态（**Preview**、**GA**、**deprecated** 或 **removed**），以及在企业版部署中它是 **Enterprise ready** 还是有 **Limited enterprise readiness**。

本页解释：

* 平台限制和套餐限制如何生效
* 每种成熟度状态的含义，以及它在功能生命周期中的位置
* Limited enterprise readiness 是什么意思，它与 Preview 有什么区别
* Preview 与 Limited enterprise readiness 如何对应你协议中的 Beta Features
* n8n 版本规则如何运作

这些信息在 n8n 文档中各有自己的标签或提示，例如 **Feature availability** 提示、**Preview status** 提示或 **Limited enterprise readiness** 提示，因此无论在哪一页出现，你都能认出同一种信息。

## 按平台划分的功能可用性

n8n 提供两种主要部署方式：

* **n8n Cloud**：由 n8n 运营的实例上的托管部署。
* **自托管**：在你自己的机器或基础设施上，或在你选定的云平台上运行 n8n。

大多数功能在两个平台上都可用，只有少数功能只存在于其中一个平台。例如，[AI Transform](/integrations/builtin/core-nodes/n8n-nodes-base-aitransform/) 节点只在 n8n Cloud 上可用，而 [LangSmith tracing](/build/integrate-ai/langchain-in-n8n/#在自托管的-n8n-实例中使用-langsmith)只在自托管上可用。

### 文档中的平台限制

文档默认一个功能在两个平台上都可用。如果并非如此，该功能的页面会带有一条针对平台的 **Feature availability** 提示，例如：

:::note
**功能可用性**

**AI Transform** 可用于：

* **n8n Cloud**：所有套餐

它在自托管的 n8n 上不可用。
:::

### 产品中的平台限制

在你的平台上不可用的功能通常根本不会出现在你的 n8n 界面中，而不是以锁定状态显示。

## 按套餐划分的功能可用性

套餐（plan）或版本（edition）是你的[商业层级](https://n8n.io/pricing/)：

* n8n Cloud：**Starter**、**Pro** 或 **Enterprise**。
* 自托管：**Community**、**Registered Community**、**Business** 或 **Enterprise**。

例如，[日志流](/administer/observe-and-log/stream-logs-to-external-systems/)只在企业版可用。[团队项目](/administer/manage-users-and-access/organize-work-in-projects/)的数量则随套餐而不同。

### 文档中的套餐限制

文档默认一个功能在每个套餐和版本上都可用。如果并非如此，该功能的页面会带有一条针对套餐的 **Feature availability** 提示，列出每个平台上所需的套餐或版本。如果某个平台的所有套餐或版本都包含该功能，提示会明确说明。

:::note
**功能可用性**

凭据共享可用于：

* **n8n Cloud**：所有套餐
* **自托管**：Business、企业版
  :::

有关每个自托管版本包含什么的完整对照，参见 [比较套餐与版本](/deploy/host-n8n/community-edition-features/)。各套餐的当前功能列表以[定价页面](https://n8n.io/pricing/)为准，因为套餐内容可能变化。

### 产品中的套餐限制

需要更高套餐或版本的功能仍会出现在 n8n 界面中，但会被锁定，并附有说明所需套餐的提示。

![未包含企业版的实例上的 Environments 设置页面，提示该功能在 Enterprise 套餐中可用](/img/bmx5LnBuZw-n8n-enterprise-only.png)

## 功能成熟度：Preview、GA、deprecated 与 removed

每个 n8n 功能都有一个成熟度状态：

* **Preview**：n8n 仍可能对该功能做出破坏性变更，例如改变 API 结构、导出格式、节点参数或执行结果，甚至将其完全移除。请避免在生产工作流中依赖 Preview 功能。Preview 并不意味着存在 bug、缺少选项、UI 未完成或功能太新：GA 功能也可能有这些问题。
* **一般可用（GA）**：这不是 n8n 显示的标签，而是没有其他标签时的默认状态。GA 功能稳定且可用于生产环境，n8n 只会通过弃用流程对它做破坏性变更。
* **Deprecated（已弃用）**：功能仍然可用，但 n8n 计划移除它，并建议你改用其他方案。
* **Removed（已移除）**：该功能在当前版本中已不存在。移除总是发生在主版本（major version）。

具体到节点，请查看 [Deprecated and versioned nodes](/integrations/builtin/deprecated-nodes/) 获取当前自动更新的列表。

### 文档中的成熟度标记

文档对每种状态的标记方式不同：

* **Preview**：当整页都在介绍某个 Preview 功能时，页面标题会出现 **Preview** 标签。页面或小节还会带有一条 **Preview status** 提示，例如：

  <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>Preview status</strong></p><p>OpenTelemetry tracing 自 n8n 2.19.0 起处于 Preview 阶段，未来版本可能发生变化。请避免在生产工作流中依赖它。</p></div>
* **GA**：没有标记，因为它是默认状态。
* **Deprecated**：当整页介绍一个已弃用的功能时，页面标题和导航菜单中会出现 **Deprecated** 标签。页面、设置项或节点上的注释会说明它从哪个版本开始弃用，以及替代方案（如果有）。
* **Removed**：该版本破坏性变更页面（例如 [n8n 3.0 breaking changes](/changelog/v30-breaking-changes/)）会记录这次移除以及替代做法。该功能自己的页面可能已不存在。

### 产品中的成熟度标记

Preview 和 Deprecated 在 n8n 界面中显示为标签。Preview 标签出现在你接触到该功能的地方，例如它的页面标题、节点或面板，以及设置中它旁边。它们不会出现在主导航（例如侧边栏）中。Deprecated 标签出现在节点面板中该节点的旁边，以及它的设置里。没有任何标签的功能或节点就是 GA。

被移除的功能不会出现在界面中。如果某个工作流依赖它，请查看你所升级到的那个版本的破坏性变更页面。

## 企业版就绪度

与成熟度相互独立，一个功能还可以有 **Limited enterprise readiness**（企业版就绪度受限）。这个状态面向[企业版套餐](/choose-how-to-use-n8n/#decision-2-choose-a-plan-or-edition)的管理员，告诉他们某些企业版能力尚未覆盖该功能。完整清单参见 [企业能力](#企业能力)。

它有两种状态：

* **Enterprise ready（企业版就绪）**：适用于该功能的所有企业版要求都已满足。
* **Limited enterprise readiness（企业版就绪度受限）**：至少有一项适用的企业版要求尚未满足。

### Preview 与 Limited enterprise readiness 的区别

这两种状态相互独立。一个功能可以是 GA 且企业版就绪度受限，也可以处于 Preview 且完全企业版就绪——尽管后一种组合很少见。

|                         | Preview                                                                | Limited enterprise readiness                                                |
| ----------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| **它回答的问题** | n8n 是否可能对这个功能做破坏性变更，或移除它？         | 适用于该功能的所有企业版能力是否都能与它配合工作？ |
| **谁会看到它**         | 所有人                                                               | 企业版管理员                                                           |
| **存在差距意味着什么**    | n8n 不承诺稳定性或兼容性。                      | 该功能尚未能与你的企业版部署的某部分配合工作。            |
| **出现在哪里**    | 功能自身的界面、它的设置项、文档和 API 参考 | 管理员开关旁边，以及文档中                                        |
| **何时移除该状态**   | 当 n8n 不再计划破坏性变更或移除时                   | 当所有适用的企业版要求都得到满足时                         |

企业版就绪度存在差距并不意味着该功能是 Preview。例如，一个不支持队列模式和多主实例（multi-main）的功能并不处于 Preview，不运行这些模式的用户也不受影响。

### 企业能力

这是企业能力的完整清单。n8n 会逐项评估每个功能是否满足适用于它的能力：

* **SSO**
* **RBAC 与项目作用域**
* **数据驻留**
* **队列模式与多主实例**
* **环境与源码管理**
* **审计事件与日志流**
* **OpenTelemetry tracing**
* **外部密钥**
* **Public API**
* **企业级数据量**
* **对新节点、凭据与资源的策略覆盖**

### 文档中的企业版就绪度

对于企业版就绪的功能，文档不做任何标注，因此没有标签的功能就是企业版就绪。

如果某个功能的企业版就绪度受限，它的页面会带有一条 **Limited enterprise readiness** 提示。提示会写出该功能的名称，列出它支持的企业能力及其当前的就绪程度：**Full** 或 **Partial**，然后说明其他企业能力要么不适用于该功能、要么它尚不支持，并链接到完整清单。

:::note
**Limited enterprise readiness**

Example 功能的企业版就绪度受限。它支持以下企业能力：

* **SSO**：Full
* **External secrets**：Partial

其他企业能力要么不适用于 Example 功能，要么它尚不支持。企业能力的完整清单参见 [了解功能可用性](#企业能力)。
:::

某个在企业版上完全不可用的功能不会带这个标签。那属于套餐或平台限制，参见 [按套餐划分的功能可用性](#按套餐划分的功能可用性)。

### 产品中的企业版就绪度

对于企业版就绪的功能，n8n 界面同样不做任何标注。企业版就绪度受限的功能会在 n8n 界面中、在你接触到它的开关之处，带有一个 **Limited enterprise readiness** 标签。在企业版套餐中，处于 Preview 或企业版就绪度受限的功能应当默认关闭。管理员可以从设置页面开启它；在自托管实例上也可以用环境变量开启。Preview 和 Limited enterprise readiness 标签会显示在开关旁边，让你在启用该功能之前能够做出知情的选择。

## Preview 与 Limited enterprise readiness 如何对应你协议中的 Beta Features

你与 n8n 的协议提到了 "Beta Features"。标记为 **Preview** 或 **Limited enterprise readiness** 的功能就是 Beta Feature。n8n 按原样提供它，在 n8n 移除标签之前，你使用它的风险自担。在此之前，n8n 可能随时更改或停止提供该功能；标签移除之后，n8n 也可能开始对它收费。

"Beta Features" 与 n8n Cloud 的 Beta 发布通道是两回事，后者只决定你的工作区何时收到新版本。参见 [按 n8n 版本划分的功能可用性](#按-n8n-版本划分的功能可用性)。

## 按 n8n 版本划分的功能可用性

n8n 有两种版本号：

* **实例版本（Instance version）**：n8n 发布本身，采用三段式[语义化版本](https://semver.org/)，例如 n8n 2.30.0。MAJOR 号在可能需要用户操作的破坏性变更时递增，MINOR 用于向后兼容的新功能，PATCH 用于向后兼容的修复。环境变量、API、CLI 命令和 hook 都绑定到这个版本。
* **节点版本（Node version）**：单个节点自己的版本号，通常两段式，例如节点版本 4.7。一个节点可以独立于它随附的 n8n 发布获得新版本。

n8n Cloud 工作区选择的是发布通道和更新节奏，而不是你手动升级的某个固定版本。这两个设置是：

* **发布通道（Release track）**：**Beta** 会在新版本一就绪时立即交付。**Stable** 则运行一个更晚、经过更充分验证的补丁版本，它已先在 Beta 通道上运行过一段时间。对于关键业务负载，n8n 推荐 Stable。
* **更新节奏（Update cadence）**：**Security & stability** 大约每两周升级一次。**Every new release** 则在每次发布时都升级，平均大约一天一次。无论哪种方式，安全与稳定性修复都会自动应用。

你可以随时在工作区设置的 **Updates & maintenance** 中切换通道或节奏，参见 [更新你的版本](/deploy/use-n8n-cloud/update-your-version/)。自托管实例则按你自己的节奏更新，参见 [更新 n8n](/deploy/host-n8n/keep-n8n-running/update-n8n/)。

### 文档中的版本可用性

单个文档页面不会系统地记录功能出现的版本。对许多较新的功能，页面会带有一条基于版本的 **Feature availability** 提示，例如：

:::note
**功能可用性**

Canvas Groups 自 n8n 2.28.0 起可用。
:::

较旧的功能和较小的改动往往没有这样的提示，所以没有提示并不意味着该功能存在于所有版本中。

要了解某个版本中有哪些内容，可以根据你需要的详细程度选用以下方式：

* [更新日志](/changelog/readme/)：n8n 推出最重要功能时精心整理的叙述式摘要。
* [发布说明](/changelog/release-notes/)：每一次功能级更新，每个功能一行，最新在前，也提供 RSS 源。
* [GitHub releases](https://github.com/n8n-io/n8n/releases)：关联到 commit 的完整变更细节，包括前两者略去的 bug 修复和次要改动。

### 产品中的版本可用性

你的实例版本显示在 **Instance settings** 侧边栏底部。在 n8n Cloud 上，**Updates & maintenance** 也会显示你的工作区正在运行的版本。

![Settings 侧边栏，实例版本 n8n 2.45.3 以链接形式显示在底部](/img/2lvbi5wbmc-n8n-version.png)

比你的版本更新的功能，在你更新之前不会出现在你的 n8n 界面中。

功能出现在更新日志或发布说明中，并不能保证它已经抵达你的实例。有些功能需要你开启某个开关才会出现，另一些功能会在触达所有人之前，逐步向 n8n Cloud 或自托管实例推出。

## 影响功能可用性的其他因素

* **角色或权限**：即使你的套餐、平台和版本都包含某个功能，你的实例所有者或管理员也可以决定你的角色是否能看到或使用它。

这是一种由你自己的管理员设置的限制，而不是 n8n 设置的。角色与权限如何运作，参见 [了解实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)和 [设置权限与角色（RBAC）](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)。

## 相关资源

* [管理运维](/administer/readme/)
* [管理用户与访问权限](/administer/manage-users-and-access/)
* [使用源码管理与环境](/administer/use-source-control-and-environments/)
* [管理凭据](/administer/manage-credentials/)
* [观测与日志](/administer/observe-and-log/)
