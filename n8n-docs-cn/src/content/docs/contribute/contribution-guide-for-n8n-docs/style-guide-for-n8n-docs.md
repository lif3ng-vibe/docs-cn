---
title: "n8n 文档文体指南"
---


## 写作风格

n8n 采用 [Microsoft Writing Style Guide](https://docs.microsoft.com/en-us/style-guide/welcome/)。本页重点列出对 n8n 文档最重要的要素，并补充我们自己的风格约定。

### 你面向的读者

为使用、运维或基于 n8n 进行开发的用户写作，而不是为 n8n 自己的内部工程师写作。

写清读者会做什么、看到什么：控件、设置、字段、错误消息、限制，以及影响其已搭建成果的行为。

只有当读者需要某个实现细节才能行动、在选项之间做选择或排查问题时，才把它写进去。例如，执行数据（execution data）如何存储，在自托管页面上很重要，在节点参考页面上则不然。其余情况一律省略。

工单、PR 和设计文档是事实来源，不是页面的模板。留下读者需要的，其余舍弃。

### 平实语言

* 清楚解释你正在记录的流程的每一步。
* 使用现在时态。
* 行文尽量简洁。两个免费的浏览器应用可以帮忙：
  * [Hemingway](https://hemingwayapp.com/) 测量语言的复杂度。没有硬性规定要达到哪个阅读等级，但等级越低越好。
  * [Lexi](https://rebilly.github.io/lexi/) 测量 Markdown 文本的写作复杂度，把多项指标合成为一个可读性得分。目标 60 分或更高，大多数页面都应高于这个分数。

注意这些常见写法，改用更平实的版本：

| 避免使用 | 改用 |
| ------------------------------------------- | ---------------------- |
| utilize, leverage                           | use                    |
| in order to                                 | to                     |
| functionality, capabilities                 | features, what it does |
| It's important to note that X               | X                      |
| n8n provides a powerful, seamless way to... | n8n lets you...        |

几条经验法则：

* **删掉填充词**。去掉 "It's important to note that" 或 "Simply" 这类开场白。
* **避免营销腔**。不用 "powerful"、"robust"、"seamless"，直接说明功能做什么。
* **删掉模糊限定词**。去掉 "very"、"quite"、"several"，或者给出具体数字。
* **句子要短**。每句不超过 30 个词、只讲一个意思。凡是靠分号或第二个 "and" 连起来的句子都拆开。
* **动作打头，不要用 "There is"**。写 "To schedule a workflow, add a Schedule Trigger"，不写 "There is a node that can schedule workflows"。

### 语气与人称

写作时要像直接对读者说话。

* **用主动语态**。写 "n8n sends the request"，不写 "the request is sent by n8n"。例外：功能可用性声明沿用固定句式 "X is deprecated from n8n Y" 和 "X is removed from n8n Y"（见[功能可用性](#功能可用性)）。
* **用 "you" 称呼读者**。写 "You can add a node"，不写 "Users can add a node"。
* **避免第一人称**。用 n8n 指代，不用 "I"、"we"、"our"。写 "n8n recommends"，不写 "we recommend"。
* **使用缩写形式**。用 "Don't" 和 "you'll"，不用 "do not" 和 "you will"。

### 包容性语言

为所有人写作。

* **指代不特定的人时用 "they"**。写 "Every user can configure their settings"，不写 "his settings"。
* **选用性别中立的词**。用 "Chair" 不用 "chairman"；用 "Main" 不用 "master"。

### 术语与命名

同一个概念在全站用同一个词，优先用官方产品术语而不是看似合理的同义词（例如写 "publish a workflow"，不写 "activate a workflow"）。正文行文用句首大写（sentence case）；字面引用 UI 标签或节点名时用加粗，并保留产品的原始大小写。产品名一律写作小写的 "n8n"，即使在句首。

应使用与应避免的完整术语清单见[术语与命名](/contribute/contribution-guide-for-n8n-docs/terminology/)。

### 文本格式

* 标题：句首大写（sentence case）（[更多信息](https://docs.microsoft.com/en-us/style-guide/scannable-content/headings#formatting-headings)）
* UI 元素：加粗（[更多信息](https://docs.microsoft.com/en-us/style-guide/procedures-instructions/formatting-text-in-instructions)）
* 用户输入：代码格式。占位符写成尖括号内的连字符词组，默认小写，或按环境变量等惯例用大写。例如 `<your-root-directory>` 或 `<YOUR-API-KEY>`。
* 文件名、目录名和路径：代码格式。
* 品牌名的拼写必须精确。例如写 "GitHub"，不写 "Github"。

### 数字、日期与时间

零到九用单词拼写，10 及以上用数字。

明显的例外：

* **小数**：一律用数字，10 以下也一样（例如 3.5，而不是 three point five）
* **百分比**：用数字（例如 5%，而不是 five percent）
* **版本号及其他技术字符串**：用数字（例如 n8n 2.1、step 3）
* **计量单位**：用数字（例如 5px、3MB）

**日期和时间**

* 月份拼写完整，不用序数词：写 "July 31, 2016"，不写 "31/07/2016" 或 "July 31st"。
* "AM"/"PM" 前加空格：写 "9 AM"，不写 "9am"。

**区间**

* 正文里用 "from X to Y" 或 "X through Y"：例如 "from 5 to 10 nodes"。
* 表格或标签里的数字区间用 en dash（–），不用连字符：例如 "5–10"。
* 时间段用 "to"：写 "9 AM to 5 PM"，不写 "9 AM–5 PM"。

[更多信息](https://docs.microsoft.com/en-us/style-guide/numbers)

### 标点与空格

* **句子之间一个空格**，不要两个。
* **标点放在引号里面**。写 "Select Save,"，不写 "Select Save"。
* **使用牛津逗号**。写 "triggers, nodes, and credentials"。
* **避免 em dash（—）**。改用逗号或另起一句。写 "Add a node, then save"，不写 "Add a node — then save"。
* **避免省略号（…）**。写 "Configure the settings, then continue"，不写 "Configure the settings..."。

## 页面长度与粒度

把内容拆分成聚焦的页面，每页覆盖一个概念、一项任务或一类参考内容，介于单个巨页和零散碎片之间的中间地带。自成一体、以标题组织结构的页面对人类读者和 AI 工具都效果最好（原因见[面向智能体的文档](/contribute/contribution-guide-for-n8n-docs/agent-friendly-docs/)）。

### 篇幅

* **健康区间**：约 1,500 到 20,000 个字符（250 到 3,000 个词）：人能快速浏览，AI 工具能检索。
* **少于 \~1,500 个字符就合并**，太小了检索效果差。把占位短页并入父页面或同级页面。
* **超过 \~25,000 个字符就拆分**；页面混杂多种内容类型（概念、操作指南、参考混在一起），或某个小节无限膨胀（例如逐个客户举例的列表）时也要拆分。
* **绝不超过 \~50,000 个字符**。智能体（AI agent）会截断超过这个上限的内容。

### 如何拆分

* 按**类型或任务**边界拆分（概念、操作指南、参考、示例），不要单凭长度随意切。这符合读者的浏览方式，也让每块内容只讲一件事。
* 相关事实放在**同一页**（某一类别的全部环境变量、某个节点的全部参数）。AI 搜索会把相邻内容视为一体，位置接近才能保住上下文。

### 让每个小节自成一体

每个小节都要写到：读者单独落到这一节、没有相邻小节提供上下文时，也能读懂（原因见[面向智能体的文档](/contribute/contribution-guide-for-n8n-docs/agent-friendly-docs/)）：

* **标题要有描述性、句首大写**。标题是 AI 检索的基本单位，经常脱离页面其余部分被单独取出，所以要用完整的说法点明小节主题：写 "Configure the Schedule Trigger"，不写 "Configuration"。
* **每节内容要能独立理解**。把关键上下文复述出来，而不是指回别处：避免 "as mentioned above"、"as described in the previous section" 和 "see below"，智能体乱序检索这一节、或读者从搜索结果进来时，这些指代都会失效。
* **复述要点，不要整段复制**。只重复该节需要的一两条事实，不要照搬整段。如果两个小节需要同一段冗长解释，说明它们应该合并到同一个标题之下。复述要短，保持页面精炼（见[平实语言](#平实语言)）。

### 开头给出单句答案

在 H1 之后、任何现有简介、提示块或 include 之前，直接加一句平实语言的话：具体回答这个页面是讲什么的（原因见[面向智能体的文档](/contribute/contribution-guide-for-n8n-docs/agent-friendly-docs/)）。

* 说明页面或节点能让读者做什么，点出实际的产品、节点或技术名，而不是 "it lets you do things" 这种空话。
* 一句话；确实需要简短限定时才允许两句。
* 如果现有简介已经以类似句子开头，就跳过。

例如："The Code node lets you run your own JavaScript or Python inside a workflow, so you can transform data or add logic the built-in nodes don't cover."

### 链接相关页面、前置条件与后续步骤

把同一主题的页面互相连接起来（见[面向智能体的文档](/contribute/contribution-guide-for-n8n-docs/agent-friendly-docs/)）。

**以下规则不适用于 `docs/integrations/`（"Nodes"）页面**，这类页面采用不同的结构。

* **始终链接前置条件和下一步**。
* **小节落地页**（landing page）要向下链接子页。子页两个及以上：在 "In this section" 标题下用列表项列出（链接 + 一句简短说明）。只有一个：不做列表，改为在首次提及时行内链接。
* **子页在页尾的 "Related resources" 小节里向上、向同级链接**。父页一个裸链接，每个直接同级页各一个，不带说明。页面与父页的 `README.md` 同在一个文件夹时，用 `./` 链接父页；页面本身是低一级的小节落地页时，用 `../`（见[父页面](#父页面)）。其他确实相关的页面自行酌情添加。
* **同级页超过 10 个就放弃同级清单**。只链接父页（它的 "In this section" 已有完整列表）。
* **本身就是父页的页面两种都做**。既有面向子页的 "In this section"，页尾又有面向自己父页和同级页的 "Related resources"：只向上一级和同级，绝不链到祖父页。
* **扁平的参考合集跳过同级链接**——这类合集中每页都遵循同一条事实模板（例如每种表达式数据类型一页）。只在 "Related resources" 里链接父页。
* 争取同一主题下形成**五个及以上互链页面**的页面群。
* **正文中只在首次有意义提及时加链接**，锚文本要有描述性、点名目标（例如 [Configure the Schedule Trigger](https://github.com/n8n-io/n8n-docs/tree/main/docs/contribute/contribution-guide-for-n8n-docs/configure-schedule-trigger.md)，而不是 "click here"），并复用已有的主题提法，不要为放链接专门加一句。链接替代不了小节所需的上下文；需要时就复述关键事实（见[让每个小节自成一体](#让每个小节自成一体)）。

## 功能可用性

一个功能的可用性和成熟度可以从四个方面受限：

* **套餐或平台**：属于哪个 n8n Cloud 套餐或哪种自托管版本。
* **版本**：由哪个 n8n 版本引入、弃用或移除。
* **Preview 状态**：功能是否处于 Preview。
* **企业版就绪**：功能是否达到企业版就绪（Enterprise ready）。

[套餐/平台和版本限制](#套餐平台和版本限制)共用同一套文档体系。[Preview 状态](#preview-状态)和[企业版就绪](#企业版就绪)的机制不同，总是单独记录。各自的含义见[了解功能可用性](/administer/understand-feature-availability/)。

### 套餐、平台和版本限制

按三种粒度之一来记录：

* **页面或小节**：一个标题为 **Feature availability** 的 `info` 提示块（hint），放在页面标题或相关标题之下。见[功能可用性提示](#功能可用性提示)。
* **行内或顺带提及**：放在小选项、字段、角色或行为旁边的简短说明；或正文里提到、没有自己标题的整个功能或节点——把限制并入句子。见[行内与顺带提及](#行内与顺带提及)。
* **表格行**：多行表格中的一行；把限制写进说明列，多行不同时用专门一列。带加粗标签的列表项（例如节点选项列表中的选项）遵循同样的规则。见[表格行](#表格行)。

#### 功能可用性提示

示例：

**同时有套餐和版本限制**：

```
:::note
**Feature availability**

Environments are available on:

- **n8n Cloud:** Pro, Enterprise
- **Self-hosted:** Enterprise

Available from n8n 2.30.0.
:::
```

**仅限版本**：主体可以是某个功能或节点：

```
:::note
**Feature availability**

Canvas Groups are available from n8n 2.28.0.
:::
```

**弃用或移除**用 `warning`，不用 `info`。移除时换用相应措辞（例如 "`N8N_RUNNERS_ENABLED` removed from n8n 3.0"）。这里的主体是一个设置项：

```
:::caution
**Feature availability**

`N8N_RUNNERS_ENABLED` is deprecated from n8n 2.0.
:::
```

如果整页都在讲一个已弃用或已移除的功能，还要加一个 primary 的 `deprecated` 标签（见 Frontmatter 一节下的[标签](#标签)）。不要加 `status:` 字段，因为 `deprecated` 不是它的合法取值：

```
---
tags:
  - tag: deprecated
    primary: true
---
```

该标签需要在 space 的 `.gitbook/tags.yaml` 中定义 label "Deprecated" 和红色。

规则：

* **提示块样式**：弃用或移除用 `warning`（读者必须采取行动）；其余情况用 `info`。合并的提示块用 `warning`。
* **在正文里点出主体**，不要只靠标题：提示块标题不说明是什么东西可用，也不要依赖外部标题。让 "available from n8n X.Y.Z" 保持完整不断开。仅版本限制的主体可以说明它取代了什么，例如 "The Chat Trigger node is available from n8n 1.24.0, replacing the Manual Chat Trigger node."
* **平台列表项**：以 " \<is/are> available on:" 开头。两个平台都要点名。两个都有：各列一条。只有一个：列出该条，其下再加一行缺失说明（"It isn't available on n8n Cloud."/"...self-hosted."）。其他平台仅在特定条件下可用（例如需申请）：用一行注意事项代替缺失说明（例如 "On n8n Cloud Enterprise, contact n8n to enable it."）。
* **套餐档位**：从低到高。平台列表项内用逗号分隔，绝不用 "and"。Cloud：Starter、Pro、Enterprise。自托管：Community、Registered Community、Business、Enterprise。使用精确的大写名称；"Registered Community" 要拼写完整。
* **写 "n8n Cloud"，绝不能只写 "Cloud"**。
* **覆盖整个平台**：写 `All plans`/`All editions`，不要逐档罗列。"All plans" 包含免费试用（与 Pro 一致）；绝不单独列出试用档，只在试用页面上讲。例外：功能在免费试用期间表现不同时，在列表项下方加一行注意事项（例如 "It isn't available on the free trial."）。
* **列表项下方的顺序**：（1）缺失/注意事项，（2）版本句，（3）其他与该功能相关的注意事项。
* **无套餐限制**（仅版本、弃用、移除）：只有标题和一句话，不带列表项。
* **不要链接 Compare plans and editions 或发布说明**。把事实写进句子，读者需要时自行搜索。例外：弃用或移除（`warning`）提示块可以链接对应的迁移指南或破坏性变更条目，让读者在升级之前知道该做什么。

#### 行内与顺带提及

较大功能中的小控件、选项、字段或角色，或者正文里提到、没有自己标题的整个功能/节点，用行内表述。页面级或小节级的限制不适用（改用提示块）。

* 点名具体对象，不要写 "this feature" 或 "this option"：脱离上下文也必须能看懂说的是什么。
* **带标签的列表项和表格行的例外**：当限制写在某个条目的说明里，而该条目的加粗标签或第一列已经点名了对象时，不要重复点名。直接写 "Available from n8n 2.50.0."。标签和说明是一个整体，读者和搜索工具都不会只见其一。只有当句子讲的是标签以外的事情时，才点出主体。见[表格行](#表格行)。
* 每个条目一句话。套餐/平台和版本同时适用时，先说套餐/平台再说版本，放在同一句里（"Environments are available on n8n Cloud Enterprise and self-hosted Enterprise from n8n 2.47.0."）。只有一句话难以读通时才拆成两句。
* 档位按平台分组，同一平台内的档位用 "and" 连接："n8n Cloud Pro and Enterprise, and self-hosted Business and Enterprise"。
* 两个平台都相关时就都提及；绝不靠省略来暗示不可用。
* 版本、弃用、移除直白陈述（"available from n8n X"、"deprecated from n8n X"）。正文行文中写成完整句子，例如 " is available from n8n X"，不要写成 "Available from n8n X" 这种裸片段。
* 超过两句，或需要两个平台列表项时：升级为限定范围的提示块。

对控件、选项、字段或角色：

```
The **Scopes** option is available on n8n Cloud Pro and Enterprise, and self-hosted Enterprise.
```

```
The **Legacy format** field is deprecated from n8n 2.30.0.
```

对没有自己标题的整个功能或节点，把限制并入句子：

```
The Data table node (available from n8n 2.17.0) stores data between executions.
```

```
The environments feature (n8n Cloud Enterprise, self-hosted Enterprise) lets you promote workflows between instances.
```

#### 表格行

多行表格中的一行：用与行内文字相同的措辞和顺序，把限制写进说明列：

| 变量 | 类型 | 默认值 | 说明 |
| ---------------------------------- | ------- | ------- | ---------------------------------------------------------------------------------------- |
| `N8N_RUNNERS_ENABLED` (deprecated) | Boolean | `false` | 是否启用任务运行器（task runner）。自 n8n 2.0 起弃用；无需再设置它。 |

第一列已经写明变量名，所以说明列不重复它。带加粗标签的列表项同理，例如节点选项列表中的选项：标签写明选项名，说明列只写 "Available from n8n X"，不重复名称：

```
- **Load Rows With COPY**: Whether to send all rows in one `COPY` statement. It's off by default. Available from n8n 2.50.0.
```

如果多行不同，就加一个专门的列：

| 变量 | 可用于 | 说明 |
| ------------------ | -------------------------------- | ---------------------------------------- |
| `N8N_LDAP_ENABLED` | Self-hosted Business, Enterprise | 是否启用 LDAP 登录。 |
| `N8N_SMTP_HOST` | All editions | 用于外发邮件的 SMTP 服务器主机名。 |

### 已弃用与已移除的节点

当更新的节点取代某个节点、或其外部服务关停时，n8n 会弃用它，并通常在之后的大版本中将其移除。节点的状态决定其参考页面的处置：

| 节点状态 | 参考页面 | 侧边栏 |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 已弃用 | 保留。添加弃用提示块和 primary 的 `deprecated` 标签。见[功能可用性提示](#功能可用性提示)。 | 保留。 |
| 已移除 | 保留到下一个大版本。修改提示块，写明移除的版本。 | 在 [frontmatter](#frontmatter) 中设置 `hidden: true` 将其隐藏。 |
| 在更早的大版本中已被移除，或其服务已关停（节点已移除） | 删除页面，并申请重定向。 | 移除。 |

把提示块加在页面标题下方。写明版本，并指出应改用的节点：

```
:::caution
**Feature availability**

The Function node is deprecated from n8n 0.198.0. Use the Code node instead.
:::
```

当 n8n 移除该节点时，把提示块改为 "The Function node is removed from n8n 3.0."。

不要手动编辑[已弃用节点](/integrations/builtin/deprecated-nodes/)与 Versioned nodes 表格，它们由自动化流程更新。已移除的节点要手动加入 Removed nodes 表格。

### 版本表述

#### 两种版本号

n8n 有两套互相独立的版本号。绝不要让读者去猜说的是哪个。

* **实例版本**：n8n 本体的发布版本，三段式 semver（例如 2.30.0）。用于功能、环境变量、API、CLI 命令、hooks。
* **节点版本**：某个节点的版本号，通常是两段式（例如 4.7）。只用于节点自身相关的事实。

正文里的裸数字要加限定词：写 "n8n 2.30.0" 或 "node version 4.7"，不写 "version 2"。

#### 版本号的写法

遵循[数字写法](#数字日期与时间)，另外对 n8n 实例版本：

* **产品名 + 数字**：n8n 2.30.0。
* **不加 `v` 前缀**：不写 "n8n v2.30.0"。
* **"n8n" 后不写 "version"**：不写 "n8n version 2.30.0"。
* **正文叙述中不用行内代码格式**：写 n8n 2.30.0，不写 n8n `2.30.0`。只有版本号出现在实际的代码片段、命令或文件路径中时才用代码格式，例如 `n8n@2.30.0`、Docker 标签或 `package.json` 的值。

### Preview 状态

Preview 功能可能发生破坏性变化，包括 API 形状、导出内容、节点参数或执行结果，n8n 也可能将其移除。不要在生产工作流中依赖它。完整的生命周期见[了解功能可用性](/administer/understand-feature-availability/#功能成熟度previewgadeprecated-与-removed)。

作为成熟度标签时 "Preview" 首字母大写（"is in Preview"、"a Preview feature"、"In Preview from n8n 2.20.0"）。用 "Preview"，不用 "beta"。与成熟度无关的含义（链接预览、UI 预览操作）保持小写。Frontmatter 和标签取值作为字面标识符而非行文，保持小写（`status: preview`、`tag: preview`）。

**页面或小节**：提示块标题用 `**Preview status**`，不用 `**Feature availability**`。稳定性和可用性是两个不同的问题，因此各自使用自己的提示块，而不是用可用性提示块的标题再做一个。在提示块下方的句子里点出节点或功能名，标题里不写（提示块会被独立浏览，不依赖周围的标题）：

```
:::note
**Preview status**

The Data table node is in Preview and may change in future releases. Avoid relying on it in production workflows.
:::
```

如果整页都在讲某个 Preview 功能，还要设置 `status: preview` 并添加 primary 的 `preview` 标签（见 Frontmatter 一节下的[标签](#标签)）：

```
---
status: preview
tags:
  - tag: preview
    primary: true
---
```

可用的实际示例见[构建和管理智能体](/build/build-and-manage-agents/)。

**行内或顺带提及**：对小控件，或正文里提到、没有自己标题的整个功能或节点：

```
The **Streaming response** option is in Preview and may change in future releases.
```

```
The Data table node is in Preview and may change in future releases.
```

* **有帮助时关联版本**："In Preview from n8n 2.20.0"。
* **与功能可用性分开**。两者都适用时并列堆叠（提示块 + 提示块，或句子 + 句子），不要合并成一条。
* **行内说明超过一句**：改为页面级或小节级提示块。

### 企业版就绪

企业版就绪（Enterprise ready）和受限的企业版就绪（Limited enterprise readiness）是什么意思、与 Preview 有何不同，见[了解功能可用性](/administer/understand-feature-availability/#企业版就绪度)。

满足其适用的全部企业版要求的功能写 "Enterprise ready"；不满足的写 "Limited enterprise readiness"（"enterprise" 小写——这是 n8n 界面中的字面标签）。企业版就绪的功能在文档中不带任何标记，所以不要为它加提示块。在企业版上完全不可用的功能不加这个标签——那属于套餐或平台限制，应改用 **Feature availability** 提示块。

**页面或小节**：提示块标题用 `**Limited enterprise readiness**`，不用 `**Feature availability**` 或 `**Preview status**`。

* 在第一句点出功能名。
* 用列表项列出该功能支持的企业版能力（Enterprise capabilities），名称取自[企业能力](/administer/understand-feature-availability/#企业能力)清单。
* 如果列出的能力就绪程度相同，在句子里说明（"partially supports the following Enterprise capabilities"），列表只写名称，如同 n8n Assistant 页面的做法。如果程度不同，在每个名称后面加 **Full** 或 **Partial**，如下例所示。
* 以一句话收尾：其他企业版能力要么与本功能无关，要么它尚不支持；后面接 "See [Understand feature availability](https://github.com/n8n-io/n8n-docs/tree/main/docs/contribute/contribution-guide-for-n8n-docs/link/README.md) for the full list of Enterprise capabilities."。不要列出不支持或无关的能力，也不要说 n8n 是否计划补齐差距。

```
:::note
**Limited enterprise readiness**

The Example feature has Limited enterprise readiness. It supports the following Enterprise capabilities:

- **SSO:** Full
- **External secrets:** Partial

Other Enterprise capabilities either don't apply to the Example feature or it doesn't support them yet. Refer to [Understand feature availability](https://app.gitbook.com/s/wMJrGrimpx3PxCJpUswm/understand-feature-availability#enterprise-capabilities) for the full list of Enterprise capabilities.
:::
```

**行内或顺带提及**：页面顺带提到该功能时（例如某教程用到了它），用一句话点名功能，然后链接到带完整提示块的页面：

```
n8n Assistant has Limited enterprise readiness. Refer to [n8n Assistant](link) for the Enterprise capabilities it supports.
```

* **与 Preview 状态和功能可用性分开**。多项适用时并列堆叠提示块（或句子），不要互相合并。
* **不用视觉标签或 frontmatter**。受限的企业版就绪不是三种允许的视觉标签之一（见 Frontmatter 一节下的[标签](#标签)），也没有对应的 `status:` 取值，即使整页都在讲该功能。

## Vale 校验

n8n 用 [Vale](https://vale.sh/) 按本指南的规则对文档做 lint 校验。

这套配置包含：

* 仓库根目录下的 `.vale.ini` 文件，包含配置。
* `styles` 目录，包含样式定义。其中既有现成的样式库，也有 n8n 专属样式。
* 一个 GitHub Action，在每个 PR 上运行 Vale，并直接在 PR 上报告违规项。

可以在本地机器上按如下方式运行 Vale：

1. 按 Vale 文档的说明[安装 Vale CLI](https://vale.sh/docs/install)。
2. 选择是从命令行运行校验，还是安装文本编辑器插件：
   1. 运行 `vale docs/` 会校验 `docs` 目录下的所有 Markdown 文件
   2. 或者安装插件，在文本编辑器里自动查看问题。使用 VS Code 的话，安装 ChrisChinchilla 的 [vale-vscode](https://github.com/ChrisChinchilla/vale-vscode)。

## Frontmatter

Frontmatter 位于页面顶部，必须是合法的 YAML。n8n Docs 使用以下 frontmatter 字段：

* `description`：页面内容的简短摘要。n8n 可能在搜索结果和链接预览中展示它。
* `hidden`：设为 `true` 时，页面从站点侧边菜单中移除。页面应出现在菜单中时（大多数页面如此）省略该字段。
* `layout.description.visible`：设为 `false` 时，在渲染后的页面上隐藏 frontmatter 描述。始终包含该字段并设为 `false`。
* `generated`：设为 `true` 时，标记页面完全由自动化管理。不要手动更新这些页面。

Frontmatter 示例：

```
---
description: Learn how to merge data streams in your n8n workflows.
layout:
  description:
    visible: false
---
```

:::note
在现有的 n8n Docs 页面上你可能还会看到其他 frontmatter 字段，例如 `contentType`、`nodeTitle`、`originalFilePath`、`originalUrl` 和 `url`。它们用于存量页面的迁移管理。不要加到新页面上。
:::

### 标签

**视觉标签**（visual tag）在页面上渲染为一个标签，若设置 `primary: true`，侧边菜单里也会渲染。只有在 space 的 `.gitbook/tags.yaml` 中定义过（label 和颜色）的标签才会渲染。把它作为对象加进 `tags` 数组：

```
---
tags:
  - release
  - tag: preview
    primary: true
---
```

在这个示例里，只有 `tag: preview` 是视觉标签。`release` 是普通字符串，在 `.gitbook/tags.yaml` 中没有对应条目，所以不会渲染任何东西。`tags` 数组可以在真正的视觉标签旁边携带这种惰性字符串；它们是另一回事，不是第二个视觉标签。

* 视觉标签必须先在 space 的 `.gitbook/tags.yaml` 中定义，然后才能使用：先确认它存在，缺失就补上。
* 视觉标签只是一个标记。它不能替代页面上的说明性提示块。状态是什么意思要在提示块里解释；标签只是在 UI 里做标记。
* 文档当前允许的视觉标签集合是：**Deprecated**（整页讲某个已弃用功能）、**Preview**（整页讲某个处于 [Preview](#preview-状态) 的功能）和 **Archived**（不再更新的页面）。除这三个之外，不要创建或使用任何视觉标签。

## 页面导航

每个 space 在根目录有一个 `SUMMARY.md` 文件，定义侧边栏：哪些页面出现、按什么顺序、如何嵌套。GitBook 根据这个文件构建导航，所以新页面要加进 `SUMMARY.md` 之后才会出现在侧边栏。只创建 `.md` 文件是不够的。

`SUMMARY.md` 是一个嵌套的 Markdown 列表。每个条目用相对 space 根目录（`SUMMARY.md` 所在文件夹）的路径链接到页面，带 `.md` 扩展名。`README.md` 是 space 或小节的落地页，缩进将页面嵌套在它下面：

```
# Summary

* [Administer](README.md)
* [Manage credentials](manage-credentials/README.md)
  * [Share credentials securely](manage-credentials/share-credentials-securely.md)
  * [Credential overwrites](manage-credentials/credential-overwrites.md)
```

添加页面时：

* 在正确的 `SUMMARY.md` 中、按你希望它出现的位置为它加一行。
* 用页面标题作为链接文字。不必与页面的标题行完全一致，但要接近。
* 缩进到父小节之下以形成嵌套。条目的顺序决定侧边栏中的顺序。

移动、重命名或删除页面时，同步更新其 `SUMMARY.md` 条目。

## Markdown 与 GitBook 块

本站点由 [GitBook](/img/Lw-image.png) 生成。页面用 [Markdown](https://commonmark.org/) 编写，外加 GitBook 特有的组件——**块**（block，即 callout、标签页和其他结构化页面元素）。以下小节介绍常见的块。

:::note
每种可用块类型的 Markdown 表示法见 [GitBook 文档](https://gitbook.com/docs/creating-content/blocks)。
:::

### 标题

标题用普通 Markdown 书写（`## Heading text`），句首大写。GitBook 会根据标题文字自动生成可点击的锚点，所以不要自己添加锚点标记。

在现有页面上你会看到显式锚点标签，例如：

```
## Heading text <a id="heading-text"></a>
```

这些标签固定一个稳定的锚点，即使标题文字日后改动，指向该标题的链接仍然有效。改写标题文字时，保留它的锚点标签，现有链接就不会断。

### 链接

#### 外部链接

使用标准 Markdown 链接语法：

```
[commits](https://github.com/n8n-io/n8n/compare/n8n@0.176.0...n8n@0.177.0)
```

外部链接会自动在新标签页中打开。

#### 内部链接

链接方式取决于目标页面在**同一个 space** 还是**不同的 space**。`docs/` 下的每个顶级文件夹（例如 `build/`、`deploy/`、`administer/`）都是一个独立的 GitBook space（空间）。

**在同一个 space 内**，使用标准 Markdown 链接语法，链接到目标文件的相对路径，带 `.md` 扩展名。要链接目标文件，而不是手写原始路径——页面移动或重命名时，这些引用会自动保持最新。

相对路径取决于目标相对于你正在编辑的页面的位置。下面的示例都假设你在编辑这棵文件树中的 `current-page.md`：

```
docs/                                     # docs root
├── build/                                # current space
│   ├── README.md                         # space landing page
│   ├── understand-workflows/             # subfolder (section) in the space
│   │   ├── README.md                     # section landing page (parent of current-page.md)
│   │   ├── current-page.md               # <- you're editing this page
│   │   └── another-page.md               # sibling page, same level
│   └── manage-workflows/                 # another subfolder in the same space
│       ├── README.md                     # section landing page
│       └── export-import.md              # page in a different subfolder
├── deploy/                               # another space
│   ├── README.md                         # space landing page
│   └── hosting/                          # subfolder in another space
│       ├── environment-variables.md      # page in a different space
│       └── configure.md                  # another page in that subfolder
└── administer/                           # another space
```

| 目标位置 | 链接语法 |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 同一 space 的同一子目录 | `[link text](another-page.md)` |
| 父页面，父页面是一个 `README.md` | `[link to a parent page](./)` |
| 父页面，父页面是具名页面（该文件夹中没有 `README.md`，例如 `connect-to-n8n-mcp-server.md`） | `[link to a parent page](connect-to-n8n-mcp-server.md)`，直接链接到文件，而不是 `./` |
| 父页面，当前页面本身是小节落地页（一个 `README.md`） | `[link to a parent page](../)`，因为 `./` 会指向自己而不是父页面 |
| 同一 space 的不同子目录 | `[link to a page](../manage-workflows/export-import.md)` |
| 不同 space | `[link to a page](https://app.gitbook.com/s/<spaceId>/<page-path>)` |

#### 父页面

`./` 和 `../` 是裸目录引用，无论相对深度如何，GitBook 原生都会把它们解析到该文件夹自己的 `README.md`。`./` 指向当前文件夹的落地页，只有当前页面作为子页位于该文件夹内时，它才是父页面。如果当前页面本身是小节落地页（一个 `README.md`），`./` 会指向它自己，这时要用 `../` 上跳一级，才能到达真正的父页面。

#### 链接到另一个 space 的页面

相对文件路径只在 space 内部有效。GitBook 把跨 space 的链接解析为页面引用而不是文件路径，所以指向其他 space 的 `../../` 路径行不通。应改为链接目标页面的 GitBook URL：

```
https://app.gitbook.com/s/<spaceId>/<page-path>
```

这个 URL 由两部分构成：

* `<spaceId>`：目标页面所在 space 的 ID。在 [`SPACE_INDEX.md`](https://github.com/n8n-io/n8n-docs/blob/main/SPACE_INDEX.md) 中查找。
* `<page-path>`：目标页面在其 space 文件夹内的路径，去掉 `.md` 扩展名。`README.md` 变成其所在文件夹的路径（例如 `host-n8n/configure-n8n/README.md` 就是 `host-n8n/configure-n8n`）。

例如，要从 `administer` space 的一个页面链接到 `deploy` space 的 `docs/deploy/host-n8n/configure-n8n/user-management.md`：

```
[link to a page](https://app.gitbook.com/s/jm0ZYRpZIPWge2ZSiDYO/host-n8n/configure-n8n/user-management)
```

这种形式只用于*不同* space 的页面。你正在编辑的 space 里的页面，改用相对 `.md` 链接。两种形式 GitBook 都能渲染，但 space URL 会脱离 GitBook 的重命名跟踪，目标页面一旦被移动，链接就会断开。它还会绕开 GitBook 预览中的修订版本，按已发布内容而不是你的改动来解析。`internal-links` CI 检查会把这类链接报告为 `same-space-absolute`。

`docs/` 下的每个顶级文件夹都是一个独立的 space。目标 space 的 ID 见仓库根目录的 [`SPACE_INDEX.md`](https://github.com/n8n-io/n8n-docs/blob/main/SPACE_INDEX.md)，它每天根据每个 space 的 GitBook Git Sync 设置生成。

不想手动拼 URL 的话，在 GitBook 中打开目标页面并复制它的链接。没有 GitBook 权限时，改用该页面已发布的 `https://docs.n8n.io/...` 地址。

### 图片

图片是文字的补充；它们自己绝不承载信息（原因见[面向智能体的文档](/contribute/contribution-guide-for-n8n-docs/agent-friendly-docs/)）。读者必须做或必须知道的内容都写进正文：

* **每条操作指令都写成文字**。截图能展示屏幕的样子，但步骤（"Select **Add trigger**, then choose **On schedule**"）必须写出来。绝不能把某个设置、取值、菜单路径或点击目标的唯一一份内容留在图片里。
* **不要给文字截图**。代码、命令、错误消息和配置值放进代码块或表格，读者才能复制、智能体才能读取。不要贴终端或代码编辑器的截图。
* **把截图当确认手段，不当指令**。用它们帮读者定位或确认位置正确，与文字步骤并用，而不是取而代之。

每个 space 有一个存放其全部图片的单一文件夹，位于该 space 根目录的 `.gitbook/assets/`：

```
docs/                                     # docs root
├── build/                                # space root
│   ├── .gitbook/
│   │   └── assets/                       # all images for this space live here
│   │       └── workflow-overview.png
│   ├── understand-workflows/
│   │   └── current-page.md
│   └── manage-workflows/
│       └── export-import.md
└── deploy/                               # another space
    ├── .gitbook/
    │   └── assets/                       # all images for this space live here
    │       └── hosting-diagram.png
```

图片必须存放在使用它的那个 space 的 `.gitbook/assets/` 文件夹里。不能引用其他 space 的 assets 文件夹里的图片。

用相对你正在编辑页面的路径引用图片。从 space 内的任何页面出发，先上跳到 space 根目录，再进入 `.gitbook/assets/`：

**深一级的页面**（例如 `build-workflows/manage-workflows/export-import.md`）：

​ `![Alt text](../.gitbook/assets/workflow-overview.png) ​`

**深两级的页面**（例如 `build-workflows/understand-workflows/current-page.md`）：

​ `![Alt text](../../.gitbook/assets/workflow-overview.png) ​`

**替代文本**（alt text）

替代文本必须写成描述性的。它支持无障碍访问，并在图片加载失败时显示。

* 描述图片展示了什么，而不是它是什么。写 "Workflow canvas with a Schedule Trigger connected to an HTTP Request node"，不写 "screenshot"。
* 长度保持在 125 个字符以内。
* 不要以 "Image of" 或 "Screenshot of" 开头。

**图片文件**

* 截图和图表用 PNG。
* 有条件时，图标和简单插图用 SVG。
* 控制文件大小：提交前压缩 PNG。[Squoosh](https://squoosh.app/) 是免费的浏览器工具。
* 文件名用小写加连字符：`workflow-overview.png`，不用 `WorkflowOverview.PNG`。

**行内图标**

当某个 UI 元素只以图标形式出现（例如没有可见文字标签的菜单）时，用 HTML `<img>` 标签加 `data-size="line"` 行内嵌入，让它按文字高度渲染，而不是作为块级图片：

```
select **Workflow menu** <img src="../.gitbook/assets/three-dots-horizontal.png" alt="Workflow menu icon" data-size="line">
```

* 术语加粗；`<img>` 标签不加粗。
* 替代文本设为 `"<Name> icon"`，与加粗的术语对应。
* 哪个图标文件对应哪个命名元素，见[术语与命名](/contribute/contribution-guide-for-n8n-docs/terminology/)。

### 视频

不要把视频文件存进 n8n-docs 仓库。视频托管在外部，例如 YouTube、Loom 或其他[受支持的域名](https://iframely.com/domains)，然后嵌入页面。

嵌入视频时，把 URL 粘贴进 embed 标签，如下：

```
[▶ Embedded video / content](https://www.youtube.com/embed/your-video-id)
```

### 代码示例

用制表符（tab），不用空格。这一点很重要，因为 n8n 节点 linter 强制执行这个约定。"Creating nodes" 小节中的代码示例可能被复制进用户的节点，如果用了空格就会导致 lint 失败。

使用带语言标识符的围栏代码块以获得语法高亮：

````
```typescript
// Your code here
```
````

```typescript
// Your code here
```

GitBook 支持[可选的代码块设置](https://gitbook.com/docs/creating-content/blocks/code-block)。对读者有帮助时，添加标题、自动换行或行号：

````

**MyNode.node.ts**

```typescript
// Your code here
```
````

**MyNode.node.ts**


```typescript
// Your code here
```


### 为每个功能给出可运行的示例

凡是有代码、表达式或配置层面的内容，都要给出可运行的完整示例。读者和编码智能体对示例的依赖超过对正文的依赖。

* **先覆盖常见情形，再覆盖会出错的情形**。先展示顺利路径，再展示边界情况（空输入、分页、速率限制）和失败场景（读者会看到的错误，以及修复方法）。
* **重多样性，不重数量**。三个各有所示的示例胜过六个几乎一样的。不要凑数；要有变化。
* **用行内注释说明意图**。讲清每个示例做什么、为什么这样做，避免被误当成另一条指令。
* **给每个占位符加标签**。用尖括号里的连字符词组，与[文本格式](#文本格式)一致：`<your-api-key>` 或 `<YOUR-API-KEY>`，不用 `YOUR_KEY` 或真实取值。
* **把约束结构化，不要叙述**。参数、默认值和限制放进表格或 schema 块，不要写成段落。

如果展示错误示例，要在旁边配上正确示例。孤立留下的坏代码片段会被复制走。

### 提示块

提示块（hint，也叫 admonition 或 callout）把读者的注意力引向特定的重要信息。提示块有四种样式：`info`、`warning`、`danger` 和 `success`。用法如下：

* `info`：一般性注释、需要突出的信息，以及功能限制说明框（功能限于特定平台或套餐档位）。
* `warning`：某事物有风险或行为出乎意料时。
* `danger`：安全风险高（例如打开通往本地 n8n 实例的隧道），或具有破坏性（操作不当会让用户永久丢失数据）时。
* `success`：正面确认或小技巧。尽量少用。

**不要滥用提示块**。用得太多就失去了效果。

使用以下[提示块语法](https://gitbook.com/docs/creating-content/blocks/hint)：

```
:::note
Some hint content.
:::
```

:::note
一些提示块内容。
:::

如果要给提示块加一个 header 块（即标题），把 header 块作为提示块的第一行：

```
:::note
## This is the hint title/heading

Some hint content.

:::
```

:::note

### 这是提示块标题

一些提示块内容。
:::

### 可折叠内容

与提示块类似，但默认折叠，用户点击后展开。用于那些否则会让页面变乱的补充细节。

可折叠内容由标准 HTML `<details>` 块渲染：

```
<details>

<summary>Summary text the user clicks</summary>

Some collapsible content. Standard Markdown works inside the block.

</details>
```

<details>

<summary>用户点击的摘要文字</summary>

一些可折叠内容。块内支持标准 Markdown。

</details>

### 标签页内容

当某块内容因外部因素（平台、编程语言等）而不同时，用标签页把它分开**可能有**帮助，让用户只看到与自己相关的内容。标签页小节要节制使用，因为可能影响可发现性。

标签页只用于**短的**并列变体（原因见[面向智能体的文档](/contribute/contribution-guide-for-n8n-docs/agent-friendly-docs/)）。整个标签页块控制在约一屏以内（合计 \~3,000 字符）。变体超出这个规模（各自是完整流程，或有四个及以上不简单的变体）时，弃用标签页，在页面上给每个变体自己的标题，让每个变体成为干净、自成一体的小节。只有合并后的页面会超出[页面长度指南](#页面长度与粒度)、或变体集合是开放式的时候，才拆成每变体一页。共享的设置和说明放在标签页块之外，避免在变体之间重复。

标签页内容这样写：

```

**First tab**

The content is rendered following the normal Markdown syntax. To add a list:

* Item one
* Another item
* Still more items


**Second tab**

1. Content for the second tab.
2. No indentation is required.

```

**第一个标签页**

内容按常规 Markdown 语法渲染。要添加一个列表：

* 条目一
* 另一个条目
* 还有更多条目


**第二个标签页**


1. 第二个标签页的内容。
2. 无需缩进。


### 嵌入工作流

可以在页面中嵌入 n8n 工作流，让读者直接在文档里查看并与之交互。通过模板 API URL 引用已发布的模板：

```

**可导入的工作流模板**：[在 n8n 模板库查看](https://api.n8n.io/workflows/templates/1747)


```

取已发布模板的 ID，拼接到 `https://api.n8n.io/workflows/templates/` 后面，就得到模板 API URL。

## 相关资源

* [n8n 文档贡献指南](/contribute/contribution-guide-for-n8n-docs/)
* [术语与命名](/contribute/contribution-guide-for-n8n-docs/terminology/)
* [面向智能体的文档](/contribute/contribution-guide-for-n8n-docs/agent-friendly-docs/)

