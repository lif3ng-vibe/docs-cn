---
title: "术语与命名"
description: "应当使用的 n8n 官方术语，以及应避免的非官方说法。"
---


应当使用的 n8n 官方术语，以及应避免的非官方说法。

本页是[风格指南](/contribute/contribution-guide-for-n8n-docs/style-guide-for-n8n-docs/)的配套页：风格指南涵盖写作风格、排版和结构，本页则是产品术语的权威来源。

n8n Docs 致力于在每一页对同一概念使用同一个术语，并优先采用官方产品术语，而不是貌似合理的同义词。一致的术语能帮助读者，也直接改善 AI 工具（搜索、文档助手和编码智能体）查找和使用文档的效果。

## 大小写

* **行文使用句首大写**（sentence case）："Add a trigger node"、"create a sub-workflow"。
* **逐字引用 UI 标签或节点名时，用加粗并保留产品的原始大小写**："Select **Add trigger**"、"the **HTTP Request** node"。与界面显示保持一致。
* **产品名一律写作 `n8n`**，始终小写，即使出现在句首。

## 核心概念

| 应使用 | 避免使用 |
| --- | --- |
| workflow | flow, automation（指代整体时的名词用法）, scenario, pipeline, zap |
| node | step, block, action, module |
| execution（工作流的一次运行） | run（作名词时）, job, invocation |

## 工作流生命周期

| 应使用 | 避免使用 |
| --- | --- |
| publish, unpublish a workflow; published workflow | activate, deactivate, enable, disable, turn on, go live, deploy |
| run, execute a workflow（作动词） | kick off, fire |
| pin data; pinned data | mock data, freeze data, lock data, sample data |

## 节点

| 应使用 | 避免使用 |
| --- | --- |
| app node | integration node, service node |
| core node | system node |
| cluster node; root node; sub-node | parent node, child node, super node |
| community node（可安装、由社区发布的节点） | custom node, third-party node, plugin, add-on |
| Execute Sub-workflow Trigger node; Execute Sub-workflow node | Execute Workflow Trigger node, Execute Workflow node（已弃用名称） |
| AI Agent node | Agent node（不带 AI 的裸称） |

## 凭据与连线

| 应使用 | 避免使用 |
| --- | --- |
| credential（存储某个服务的身份验证信息） | connection（作为 credential 的同义词时） |
| connection（画布上两个节点之间的连线） | wire, link |

n8n 自己的界面有时会把凭据的认证链接标记为"connection"（例如私有凭据的共享提示消息）。在文档中要把这两个概念区分开：**凭据**（credential）负责向服务进行身份验证；**连线**（connection）负责在画布上连接节点。

## 画布与编辑器

两条大小写规则：仅当术语是选择/点击/打开操作的直接对象时才**加粗**，仅仅指明位置时不要加粗。已定义元素的名称只**将首词大写**（例如"Workflow menu"，而不是"Workflow Menu"）。

| 应使用 | 避免使用 |
| --- | --- |
| canvas | editor board, diagram, workspace, graph |
| sticky note | comment, annotation, label, memo |
| sub-workflow | subworkflow, sub workflow, subflow, child workflow, nested workflow |
| left menu（应用级左侧导航，包含 Overview、Projects、Favorites 等） | sidebar, left sidebar, navigation menu, main menu |
| Canvas header（画布顶栏，包含项目/工作流名称、Workflow menu、编辑器/执行/评估切换开关以及 Publish） | top navigation bar, top menu |
| Workflow menu（水平 ⋯ 图标），位于 Canvas header 中 | three dots icon, the three dots, Options（该词保留给垂直图标） |
| Options menu（垂直 ⋮ 图标；针对单行/单条目的菜单，而非画布元素） | three-dot menu（方向含义不明确）, three dots menu |
| Nodes panel（从画布的 **+** 按钮打开） | Node Panel（大写单数形式）, add node menu, "What happens next?" panel |
| Node details view（双击节点打开） | node editor view, NDV（未先定义时不要使用） |
| input panel; output panel（Node details view 的侧边面板） | Input panel/Output panel（大写形式）, INPUT/OUTPUT pane |
| Logs panel（画布底部） | bottom panel, bottom menu, canvas footer |

+Workflow 菜单的图标文件是 `three-dots-horizontal.png`；Options 菜单的图标文件是 `three-dot-options-menu.png`。提到这些菜单时，请内联使用相应图标。内联图标的格式参见[风格指南](/contribute/contribution-guide-for-n8n-docs/style-guide-for-n8n-docs/#图片)。

## AI 与智能体

| 应使用 | 避免使用 |
| --- | --- |
| sub-agent | subagent, child agent |

n8n 有多个用于构建工作流的 AI 驱动功能。每一个都是特定的 n8n 产品名，而不是泛泛的描述，因此不要把它们混用：

| 应使用 | 避免使用 |
| --- | --- |
| n8n Assistant（基于对话的智能体：创建、编辑、测试并发布工作流和智能体） | assistant, the AI, chatbot, AI Assistant |
| AI Workflow Builder（旧版功能，根据提示词生成并打磨单个工作流） | workflow builder, builder |
| Ask n8n AI（旧版帮助助手，已不再积极开发，应引导读者使用 AI Assistant） | AI assistant（作为它的同义词时）, help assistant |

## 功能成熟度

| 应使用 | 避免使用 |
| --- | --- |
| Preview（功能的成熟度标签，首字母大写） | beta, alpha, early access |

## 平台与部署

| 应使用 | 避免使用 |
| --- | --- |
| self-hosted | self hosted, on-premise, on-premises, on-prem |
| n8n Cloud | Cloud, hosted version, SaaS, the cloud, managed n8n |
| instance（一个运行中的 n8n 系统） | server, box, deployment（作为名词指运行中的系统时） |
| Enterprise（套餐） | enterprise edition, premium, paid tier |
| Cloud console（app.n8n.cloud 上的 n8n Cloud 网页应用，实例所有者在这里管理自己的实例、套餐、账单和额度） | admin dashboard, admin panel, Cloud dashboard, Cloud admin dashboard |

"Deployment"并没有被一刀切地禁用：表示部署这个动作时（"deployment methods"、"the deployment finishes"），以及指 Kubernetes 的 `Deployment` 资源时，它都是正确的。只有当它作为名词指运行中的 n8n 系统本身时，才改用"instance"。

在页面内首次提及时写作"n8n Cloud console"，以便与 Google Cloud Console 等其他厂商的控制台区分开，之后再写"Cloud console"。把所有者在其中管理的 n8n Cloud 系统称为"instance"，而不是"workspace"。n8n 编辑器左侧菜单中指向 Cloud console 的链接标签是 **Admin Panel**：只有在指示读者选择它的操作步骤中，才使用这个确切标签。

### 套餐与版本

请按从低到高的顺序使用这些确切的、首字母大写的套餐名。不要为它们另造名称（例如"professional plan"或"team tier"）：

* **n8n Cloud**：Starter, Pro, Enterprise
* **自托管**：Community, Registered Community, Business, Enterprise

要同时指代所有版本时，写"All plans"或"All editions"，而不是逐一列举。

## 功能

| 应使用 | 避免使用 |
| --- | --- |
| project | workspace, team space |
| folder | directory（在应用内）, group |
| environment variable | env（作名词时）, config var |
| data table | database table, datatable, the table feature |
| Environments（该功能）；Environments (Classic)（较早的源码管理功能） | Environments v2, promotions（作为该功能的名称时）, Git connections |
| environment（发布流程中的一个环节，连同运行它的实例） | promotion target, stage（指环境时） |
| promote to, apply from（针对环境时） | promote from, apply to, 以及 push、pull、deploy 或 sync（不要把它们用作 promote 和 apply 的名称） |
| provider（把 n8n 连接并认证到 Git 托管平台） | Git connection, connection（指 provider 时） |
| promotion review（n8n 的审批环节） | merge request or pull request（命名 Git 托管平台上的对象时除外） |
| Git-based promotion | Git sync |

运行中的 n8n 系统一律用"instance"称呼。这些动作只与环境搭配使用：promote to 一个环境、apply from 一个环境。涉及实例时，写"the instance that promotes"（执行 promote 的实例，即源实例）和"the instance that applies"（执行 apply 的实例，即目标实例），而不是"the instance you promote from"或"the instance you apply to"。

## 产品与品牌名称

| 应使用 | 避免使用 |
| --- | --- |
| n8n（始终小写） | N8n, N8N, n8N |
| GitHub, npm, JavaScript, OAuth2 | Github, NPM, Javascript, oAuth |

## 相关资源

* [n8n Docs 贡献指南](/contribute/contribution-guide-for-n8n-docs/)
* [n8n Docs 风格指南](/contribute/contribution-guide-for-n8n-docs/style-guide-for-n8n-docs/)
* [对智能体友好的文档](/contribute/contribution-guide-for-n8n-docs/agent-friendly-docs/)
