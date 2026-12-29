---
title: "v3.0 破坏性变更"
description: "n8n 3.0 的破坏性变更，以及从 n8n 2.x 升级时需要采取的措施"
---


n8n 3.0 的破坏性变更，以及从 n8n 2.x 升级时需要采取的措施

n8n 3.0 包含一些重要变更。本页列出这些破坏性变更（breaking changes）以及从 n8n 2.x 升级时需要采取的措施。这些更新提升了安全性、简化了配置，并移除了旧版功能。

:::note
**功能可用性**

n8n 3.0 是在 2026 年 11 月 26 日发布的 n8n 3.4.1 基础上形成的稳定版本。更早的 3.x 版本均为 beta 版。
:::

在从 n8n 2.x 升级之前，请在你的 2.x 实例上使用 [n8n 3.0 迁移工具](/changelog/v30-migration-tool/)，入口为 **Settings > Migration Report**（设置 > 迁移报告）。从 n8n 3.5.0 起，n8n 3.x 实例不再显示迁移报告。该工具会列出你的实例上需要关注的工作流和实例设置，因此你不必逐条手动核对本页的每一项变更。

## 部署 <a id="deployment"></a>

### 自托管 n8n 必须使用基于 Docker 的部署 <a id="docker-based-deployment-required-for-self-hosted-n8n"></a>

自托管的 n8n 必须采用基于 Docker 的部署。n8n 3.0 不再支持使用 `npm` 或 `npx n8n` 运行的安装方式，也不再向 npm 发布可运行的 `n8n` 包。

**该怎么做**：如果你目前使用 [npm](/deploy/host-n8n/install-options/install-with-npm/) 或 `npx n8n` 运行 n8n，请在升级到 n8n 3.0 之前迁移到基于 Docker 的部署。最快的路径是[一行命令安装](/deploy/host-n8n/install-options/one-line-setup/)：只需一条命令，它就会检查 Docker、写入配置文件并启动新的 n8n 实例：

```bash
curl -fsSL https://get.n8n.io | sh
```

如果你已经在使用自己的 Docker Compose 文件，则无需切换。对于团队或生产实例，[使用 Docker Compose 安装](/deploy/host-n8n/install-options/install-using-docker-compose/)介绍了如何搭配 Postgres（而非内置的 SQLite 数据库）运行 n8n。

## 社区节点开发

### `defaults.color` 已从节点描述中移除

n8n 3.0 从节点描述（node description）类型中移除了已弃用的 `defaults.color` 属性。它只对 Font Awesome 图标（`icon: 'fa:...'`）起染色作用。仍设置该属性的社区节点可以继续工作，但编辑器会以中性颜色显示 Font Awesome 图标。使用文件图标（`icon: 'file:...'`）的节点不受影响，因为 n8n 从不染色文件图标。

**该怎么做**：移除 `defaults.color`。如果你的节点使用 Font Awesome 图标，请按[标准参数](/connect/create-nodes/build-your-node/reference/base-files/standard-parameters/#icon)参考文档的建议，改用 SVG 或 PNG 文件图标。

其余变更只影响 [`n8n-node dev`](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/) 的测试流程。`n8n-node build`、`n8n-node lint`、`n8n-node release` 和 `npm create @n8n/node` 均保持不变。

### n8n-node dev 需要 Docker 或 Podman

`n8n-node dev` 过去通过 `npx n8n@latest` 启动 n8n。由于 n8n 3.0 不再向 npm 发布可运行的 `n8n` 包，该命令现在改为在容器中运行官方镜像。

**该怎么做**：使用默认的容器路径时，请安装 Docker 或 Podman。若要改用由你自己运行的实例，请执行 `n8n-node dev --external-n8n`，并以 `N8N_DEV_RELOAD=true` 启动该实例。若要在容器路径上固定版本，请传入镜像标签：`n8n-node dev --n8n-image docker.n8n.io/n8nio/n8n:<n8n-version>`。热重载只对提供 `POST /rest/dev/reload` 的镜像有效，因此较旧的标签虽然能加载你的节点，但需要重启才能应用变更。

### n8n-node dev 测试数据移至按镜像独立的容器卷

测试节点时创建的工作流和凭据现在保存在 `n8n-node-cli-data-<image>` 容器卷中，而不是 `~/.n8n-node-cli/.n8n`。每个 `--n8n-image` 都有自己独立的卷，因为 n8n 的数据库只支持向前迁移。切换镜像会得到一个空实例，而不是一个旧版 n8n 无法读取的数据库。

:::caution
**早期版本的测试数据不会自动延续**

升级 CLI 或更换镜像之前，请先导出你想保留的测试工作流。
:::

**该怎么做**：导出你想保留的测试工作流。要列出和重置这些卷，可使用 `docker volume ls --filter name=n8n-node-cli-data` 和 `docker volume rm <volume>`，或使用 `podman` 的对应命令。

### `--custom-user-folder` 仅在与 `--external-n8n` 搭配时生效

这个标志过去用于设置 CLI 把你的节点链接到哪里。现在它指定你自行运行的实例的 `N8N_USER_FOLDER`，在容器模式下不起作用。

**该怎么做**：如果你传入了 `--custom-user-folder`，请加上 `--external-n8n`，并使用相同的 `N8N_USER_FOLDER` 启动该实例。

## 移除的节点与辅助方法 <a id="removed-nodes-and-helpers"></a>

n8n 3.0 移除了已被更新模式取代的旧节点、旧模式和辅助方法。

### 已移除的节点 <a id="removed-nodes"></a>

使用已移除节点的工作流在运行时会失败。如果这类工作流已发布，它在 n8n 3.0 启动时不会被激活，其触发器也会停止触发。升级之前，**Settings > Migration Report** 会列出你的实例上受影响的工作流，[Deprecated and versioned nodes](/integrations/builtin/deprecated-nodes/) 页面则记录了这里列出的每个节点的最终版本。

* **Function** 节点（旧版）
* **Function Item** 节点（旧版）
* **Item Lists** 节点（旧版）
* **LangChain Code** 节点（旧版）
* **Cron** 和 **Interval** 节点
* **HTML Extract** 节点
* **iCalendar** 节点
* **Convert to/from binary data** 节点
* **Read Binary File**、**Read Binary Files** 和 **Write Binary File** 节点
* **Read PDF** 节点
* **Workflow Trigger** 节点
* **Orbit** 节点
* **OpenAI** 节点（旧版）。AI 板块中当前的 **OpenAI** 节点保留不变。
* **OpenAI Assistant** 和 **OpenAI Model** 节点
* **HTTP Request Tool** 节点（旧版）。把 **HTTP Request** 节点用作工具的用法保留不变。
* **SerpApi (Google Search)** 节点
* **Manual Chat Trigger** 节点
* **Chat Messages Retriever** 节点
* **Motorhead** 和 **Zep** 记忆节点
* **Binary Input Loader**、**JSON Input Loader** 和 **GitHub Document Loader** 节点
* **In Memory Vector Store Insert**、**In Memory Vector Store Load**、**Pinecone: Insert**、**Pinecone: Load**、**Supabase: Insert**、**Supabase: Load**、**Zep Vector Store**、**Zep Vector Store: Insert** 和 **Zep Vector Store: Load** 节点
* **AI Transform** 节点：你无法再添加或运行 **AI Transform** 节点。为了让现有节点继续工作，请在 **Settings > Migration Report** 中把它们迁移为 [Code](/integrations/builtin/core-nodes/n8n-nodes-base-code/) 节点。迁移会保留已生成的 JavaScript，因此工作流仍运行同样的代码。n8n 不会在升级时自动迁移这些节点。如果某个 **AI Transform** 节点从未生成过代码，报告就无法迁移它，此时请手动用 **Code** 节点替换。
* **该怎么做**：升级前，请把受影响的工作流迁移到当前推荐的替代方案：
  * 用 [Code](/integrations/builtin/core-nodes/n8n-nodes-base-code/) 节点替换 **Function** 和 **Function Item** 节点。用 **Run Once for All Items**（为所有条目运行一次）模式替代 **Function**，用 **Run Once for Each Item**（为每个条目运行一次）模式替代 **Function Item**。
  * 根据你使用的操作，用对应的节点替换 **Item Lists** 节点：[Split Out](/integrations/builtin/core-nodes/n8n-nodes-base-splitout/)、[Aggregate](/integrations/builtin/core-nodes/n8n-nodes-base-aggregate/)、[Sort](/integrations/builtin/core-nodes/n8n-nodes-base-sort/)、[Limit](/integrations/builtin/core-nodes/n8n-nodes-base-limit/)、[Remove Duplicates](/integrations/builtin/core-nodes/n8n-nodes-base-removeduplicates/) 或 [Summarize](/integrations/builtin/core-nodes/n8n-nodes-base-summarize/)。
  * 用 [Schedule Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-scheduletrigger/) 节点替换 **Cron** 和 **Interval**。
  * 用 [HTML](/integrations/builtin/core-nodes/n8n-nodes-base-html/) 节点的 **Extract HTML Content**（提取 HTML 内容）操作替换 **HTML Extract**。
  * 用 [Convert to File](/integrations/builtin/core-nodes/n8n-nodes-base-converttofile/) 节点的 **Convert to ICS**（转换为 ICS）操作替换 **iCalendar**。
  * 用 [Convert to File](/integrations/builtin/core-nodes/n8n-nodes-base-converttofile/) 或 [Extract from File](/integrations/builtin/core-nodes/n8n-nodes-base-extractfromfile/) 节点替换 **Convert to/from binary data**。
  * 用 [Read/Write Files from Disk](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/) 节点替换 **Read Binary File**、**Read Binary Files** 和 **Write Binary File**。
  * 用 [Extract from File](/integrations/builtin/core-nodes/n8n-nodes-base-extractfromfile/) 节点的 **Extract From PDF**（从 PDF 中提取）操作替换 **Read PDF**。
  * 用 [n8n Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-n8ntrigger/) 节点替换 **Workflow Trigger**。
  * 用 [OpenAI](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/) 节点替换旧版 **OpenAI** 节点和 **OpenAI Assistant** 节点。对于助手场景，请使用其 **Assistant** 资源。
  * 用 [OpenAI Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatopenai/) 节点替换 **OpenAI Model**。
  * 用连接到 **AI Agent**（智能体）节点 **Tool** 输入的 **HTTP Request** 节点，替换旧版 **HTTP Request Tool**。
  * 用 [Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/) 节点替换 **Manual Chat Trigger**。
  * 用 [Chat Memory Manager](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorymanager/) 节点替换 **Chat Messages Retriever**，或在 **Chat Trigger** 节点中加载之前的会话。
  * 用 [Default Data Loader](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-documentdefaultdataloader/) 节点替换 **Binary Input Loader**、**JSON Input Loader** 和 **GitHub Document Loader**。对于 GitHub 内容，请先用 **GitHub** 节点获取。
  * 用对应存储的单一节点替换 **Insert** 和 **Load** 向量存储节点：[Simple Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoreinmemory/)、[Pinecone Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstorepinecone/) 或 [Supabase Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoresupabase/)。在节点中选择具体操作：**Insert Documents**（插入文档）、**Get Many**（获取多项）或 **Retrieve Documents**（检索文档）。
  * [**LangChain Code**](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-code/) 没有直接替代品。
  * **Motorhead**、**Zep** 和 **Zep Vector Store** 节点没有直接替代品。请改用其他受支持的[记忆](/integrations/builtin/cluster-nodes/sub-nodes/)或[向量存储](/integrations/builtin/cluster-nodes/root-nodes/)节点。
  * **SerpApi (Google Search)** 没有直接替代品。可以把 **HTTP Request** 节点作为工具连接来调用 SerpApi REST API，或使用已验证的[社区节点](/integrations/community-nodes/installation-and-management/)。
  * **Orbit** 没有替代品。Orbit 服务已停运。

### 已移除的表达式辅助方法 <a id="removed-expression-helpers"></a>

n8n 3.0 移除了已弃用的 `$getPairedItem` 表达式辅助方法。仍在调用它的表达式会在节点运行时失败。

**该怎么做**：改用 n8n 标准的[条目链接](/build/work-with-data/reference-data/link-data-items/how-items-link-through-workflows/)机制。以下三种写法可以替代 `$getPairedItem`：

* `$('<node-name>').item` 返回 `<node-name>` 中与当前条目建立链接的条目。
* `$('<node-name>').itemMatching(<item-index>)` 返回 `<node-name>` 中与 `<item-index>` 位置上的输入条目建立链接的条目。
* `$('<node-name>').pairedItem(<item-index>)` 直接返回 `<item-index>` 对应的配对条目。

### Execute Sub-workflow 节点：Local File 和 URL 来源已移除

n8n 3.0 从 [Execute Sub-workflow](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/) 节点的 **Source**（来源）参数中移除了 **Local File** 和 **URL** 选项。只有节点版本 1.1 及更早版本提供这些选项。仍在使用这两种来源之一的节点会报错。

**该怎么做**：把子工作流导入你的实例，并用 **Database** 来源选中它；或者用 **Define Below** 来源粘贴其 JSON（节点版本 1.1 及更早版本中为 **Parameter**）。升级之前，请前往 **Settings > Migration Report** 确认受影响的节点。

### `$evaluateExpression()` 已从 Code 节点中移除

n8n 3.0 从 [Code](/integrations/builtin/core-nodes/n8n-nodes-base-code/) 节点（JavaScript）中移除了 `$evaluateExpression()` 便捷方法。只有处于不安全模式（`N8N_RUNNERS_INSECURE_MODE=true`）的[任务运行器](/deploy/host-n8n/configure-n8n/set-up-task-runners/)受影响。自 n8n 2.0 起默认采用的安全模式运行器本就会让这个调用失败。

**该怎么做**：改为在节点字段中求出表达式的值，例如在 **Code** 节点之前的 [Edit Fields (Set)](/integrations/builtin/core-nodes/n8n-nodes-base-set/) 节点中求值，然后从输入条目中读取结果。`$evaluateExpression()` 在 `{{ }}` 表达式字段中仍可使用。

### AI Agent 节点：旧的智能体模式已移除 <a id="ai-agent-node-older-agent-modes-removed"></a>

**AI Agent** 节点版本 1 支持多种智能体类型模式，包括 **SQL Agent**、**Conversational Agent**、**OpenAI Functions Agent**、**Plan and Execute Agent** 和 **ReAct Agent**。n8n 3.0 移除了该节点的版本 1，这些模式也随之移除。

**该怎么做**：把所有使用 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 节点版本 1 的工作流和模板更新到最新版本。最新版本用 **Tools Agent** 取代了所有被移除的模式，而已经设置为 **Tools Agent** 的工作流在更新后行为保持不变。对于 **SQL Agent** 场景，请用一个 [Postgres](/integrations/builtin/app-nodes/n8n-nodes-base-postgres/) 或 [MySQL](/integrations/builtin/app-nodes/n8n-nodes-base-mysql/) 工具子节点搭配较新的 **AI Agent** 节点来替代。

### Edit Image 节点：节点版本 1 和 1.1 已移除

n8n 3.0 移除了对 [Edit Image](/integrations/builtin/core-nodes/n8n-nodes-base-editimage/) 节点已弃用的版本 1 和 1.1 的支持。仍在使用这些版本的工作流会报错，直到你升级该节点为止。

节点版本 2 使用不同的图像处理库，因此图像输出可能发生变化。迁移会转换模糊设置，但会移除 **Sigma**。文本位置可能发生变化。**Get Information**（获取信息）返回的结果经过归一化。PNG 和 TIFF 输出会忽略 **Quality**（质量）设置。尺寸为零或负数的缩放操作会失败。

**该怎么做**：升级之前，请前往 **Settings > Migration Report** 确认受影响的工作流。从报告中迁移它们，或者手动把每个 **Edit Image** 节点更新到节点版本 2。然后测试输出结果，尤其是涉及模糊或缩放图像、添加文本、读取图像信息或设置 PNG/TIFF 质量的工作流。

## 行为变更

n8n 3.0 改变了部分节点和凭据的行为。这些节点仍然可用，但现有工作流可能产生不同的结果。

### 多输出节点上的 Always Output Data

开启 [**Always Output Data**（始终输出数据）](/build/understand-workflows/workflow-components/work-with-nodes/)后，具有多个输出的节点（例如 [If](/integrations/builtin/core-nodes/n8n-nodes-base-if/) 和 [Switch](/integrations/builtin/core-nodes/n8n-nodes-base-switch/)）现在只有在所有输出都为空时才会添加一个空条目。以前，每个空输出都会得到一个空条目，导致本不该运行的分支也运行了。

**该怎么做**：升级之前，请前往 **Settings > Migration Report** 确认此变更影响的节点。逐一检查这些节点，并按你的实际意图调整设置。

### Gmail Trigger 节点：旧版本按版本 1.4 运行

n8n 3.0 移除了 **Gmail Trigger** 节点版本 1 到 1.3 的独立行为。使用这些版本的工作流仍能正常加载，但节点会按版本 1.4 的行为运行：

* **Max Emails per Poll**（每次轮询的最大邮件数）适用于每次轮询。默认值为 10 封邮件，最多可设置为 50。节点会在后续轮询中收取剩余邮件。
* 除非你开启 **Include Drafts**（包含草稿）过滤器，否则节点会跳过草稿。版本 1 和 1.1 默认包含草稿。
* 不在收件箱中的已发送邮件，以及定时发送的邮件，不再触发工作流。

**该怎么做**：检查使用低于版本 1.4 的 **Gmail Trigger** 节点的工作流。升级之前，请前往 **Settings > Migration Report** 确认受影响的节点。如果工作流依赖草稿，请开启 **Include Drafts**。如果工作流依赖已发送或定时发送的邮件，请把触发器替换为 [Schedule Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-scheduletrigger/) 节点，后面接 [Gmail](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/) 节点的 **Get Many** 消息操作。

### Webflow OAuth2 凭据：Legacy 开关默认关闭

[Webflow OAuth2 API](/integrations/builtin/credentials/webflow/) 凭据上的 **Legacy**（旧版）开关默认关闭。新凭据会请求 Webflow v2 API 的权限范围（`cms:read cms:write sites:read forms:read`）。从未保存过显式 **Legacy** 值的现有凭据，会在你下次重新连接时请求这些权限范围。已连接的凭据继续正常工作。n8n 不会改动已存储的令牌，令牌刷新时也不会发送权限范围。

**该怎么做**：如果你仍在使用已弃用的 Webflow v1 Data API，例如通过旧版 Webflow OAuth 应用或版本 1 的 [Webflow](/integrations/builtin/app-nodes/n8n-nodes-base-webflow/) 节点，请在重新连接之前开启凭据上的 **Legacy**。如果你的应用未配置所请求的权限范围，Webflow 会拒绝连接。

### Chat Trigger 节点：WebSocket 消息为 JSON 帧

[Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/) 节点在 **Using Response Nodes**（使用响应节点）响应模式下使用的聊天 WebSocket 端点（由 **Chat** 节点发送回复）现在会把每一帧都作为带有 `type` 字段的 JSON 对象发送：`heartbeat`、`continue`、`error`、`message` 或 `with-buttons`。以前，控制帧和纯文本回复是原始字符串。文本回复现在是 `{ "type": "message", "text": "..." }`。客户端用 `{ "type": "heartbeat-ack" }` 确认心跳，而非 JSON 的传入帧会被 n8n 忽略。

n8n 聊天小组件（`@n8n/chat`）从 1.31.0 版起同时支持两种格式，托管的聊天页面始终会加载最新版本的小组件。

**该怎么做**：如果你自建了直接与聊天 WebSocket 通信的自定义聊天客户端，请把每一帧都按 JSON 解析，并根据 `type` 分支处理。如果你自行嵌入 `@n8n/chat`，请在升级 n8n 之前把它更新到 1.31.0 或更高版本。

## 安全 <a id="security"></a>

安全默认值正在加强，让 n8n 在默认情况下更加安全。这些变更可能影响现有的工作流或凭据。

### 默认开启加密密钥轮换

n8n 3.0 默认开启[加密密钥轮换](/deploy/host-n8n/configure-n8n/security/rotate-encryption-keys/)。以前，自托管实例必须手动选择启用该功能。开启后，n8n 会保存一个数据加密密钥，你可以在 **Settings > Data Encryption Keys**（设置 > 数据加密密钥）中轮换它。升级前加密的凭据和其他数据仍可读取，n8n 会在你下次更新某条记录时把它重新加密为当前密钥。

过去一旦开启该功能就无法关闭。从 n8n 2.40.3 起，你可以重新关闭它。

**该怎么做**：无需任何操作。与任何升级一样，请先备份你的数据库。

### Slack API 凭据要求签名密钥

n8n 3.0 要求 **Slack API** 凭据提供签名密钥（signing secret）。[Slack Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-slacktrigger/) 节点会用它来验证传入请求。当带有 **Slack Trigger** 节点的工作流发布或 n8n 启动时，n8n 会检查该凭据，如果缺少密钥则停止激活。

你需要采取行动的时点取决于凭据的使用方式：

* **带 Slack Trigger 节点的工作流**：升级前先添加密钥。在此之前，该工作流无法发布。已发布的工作流在升级后不会被激活，并停止接收事件。
* **其他所有 Slack 工作流**：下次编辑凭据时添加密钥即可。

:::caution
**升级前先添加密钥**

在 **Slack API** 凭据配置签名密钥之前，带有 **Slack Trigger** 节点的工作流会停止接收事件。
:::

**该怎么做**：

1. 在你的 Slack 应用设置中，打开 **Basic Information**（基本信息），复制 **Signing Secret**（签名密钥）。
2. 把它粘贴到 n8n 中 **Slack API** [凭据](/integrations/builtin/credentials/slack/)的 **Signature Secret** 字段。
3. 重新发布工作流。

### 默认 SSRF 屏蔽列表扩大

当 `N8N_SSRF_PROTECTION_ENABLED` 为 `true` 且 `N8N_SSRF_BLOCKED_IP_RANGES` 包含 `default` 时，n8n 3.0 会向内置默认列表添加四个网段：

| 网段            | 说明                                     |
| --------------- | ---------------------------------------- |
| `::/128`        | IPv6 未指定地址                          |
| `100.64.0.0/10` | 共享地址空间（运营商级 NAT）             |
| `2002::/16`     | 6to4                                     |
| `64:ff9b::/96`  | NAT64 熟知前缀                           |

对这些网段内主机的请求会失败。

**该怎么做**：如果你的工作流会调用这些网段内的主机，请把它们的 IP 网段添加到 `N8N_SSRF_ALLOWED_IP_RANGES`，或把主机名添加到 `N8N_SSRF_ALLOWED_HOSTNAMES`。请保留 `N8N_SSRF_BLOCKED_IP_RANGES` 中的 `default`：它是整个内置列表的关键字，涵盖 localhost、私有网络和云元数据端点。如果用具体网段替换它，你必须自行列出当前内置列表中的每一个网段。参见[启用 SSRF 防护](/deploy/host-n8n/configure-n8n/security/enable-ssrf-protection/)和 [SSRF 防护环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/ssrf-protection/)。

### Compression 节点解压上限降低

`N8N_COMPRESSION_NODE_MAX_DECOMPRESSED_SIZE_BYTES` 的默认值从 2 GiB 降至 256 MiB，`N8N_COMPRESSION_NODE_MAX_ZIP_ENTRIES` 的默认值从 5,000 降至 1,000。超过任一上限的压缩包会让 [Compression](/integrations/builtin/core-nodes/n8n-nodes-base-compression/) 节点失败。

**该怎么做**：如果你的工作流需要解压超过 256 MiB 或包含超过 1,000 个条目的压缩包，请在升级到 n8n 3.0 之前，把这些变量显式设置为原有值（2147483648 和 5000）。参见[节点环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes/)参考。

### 默认强制实施内容安全策略（CSP）

n8n 3.0 默认强制实施内容安全策略（Content Security Policy，CSP）。默认策略为 `script-src <nonce> 'strict-dynamic' 'unsafe-eval'; object-src 'none'; base-uri 'none'`。

* `N8N_CONTENT_SECURITY_POLICY` 从未设置变为默认策略。
* `N8N_CONTENT_SECURITY_POLICY_REPORT_ONLY` 从默认策略变为未设置。

现有实例升级后即开始强制实施该策略，除非你已经设置过 `N8N_CONTENT_SECURITY_POLICY`。

默认策略会阻止没有 n8n nonce 的内联脚本，以及所有内联事件处理器（例如 `onclick`）。它还会阻止由代理或 CDN 注入的脚本，例如 NGINX `sub_filter` 或 Cloudflare Rocket Loader。如果你的反向代理添加了自己的 `Content-Security-Policy` 头，浏览器会同时强制实施两份策略。编辑器、Webhook、表单和 iframe 嵌入均不受影响，可继续使用。

**该怎么做**：升级之前，请移除代理注入的脚本以及与代理冲突的 `Content-Security-Policy` 头。要关闭强制实施，可把 `N8N_CONTENT_SECURITY_POLICY` 设为 `{}`，或设为你自己的策略。要先测试某个策略，可把 `N8N_CONTENT_SECURITY_POLICY` 设为 `{}`，并把 `N8N_CONTENT_SECURITY_POLICY_REPORT_ONLY` 设为该策略。参见[安全环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/security/)。

## 配置变更

n8n 3.0 更改了一些默认值，并移除了一些只为保留旧行为而存在的设置。当你的实例受影响时，n8n 会在 2.x 启动时为其中每一项记录一条弃用警告。

### 移除 N8N\_PRE\_EXECUTE\_ERROR\_CREATES\_EXECUTION

n8n 3.0 移除了 `N8N_PRE_EXECUTE_ERROR_CREATES_EXECUTION` 环境变量。如果 `workflow.preExecute` [外部钩子](/deploy/host-n8n/configure-n8n/external-hooks/)抛出异常，n8n 不会创建执行记录。这次运行根本不会开始，因此不计入洞察（Insights）或许可证用量。没有办法保留旧行为。

**该怎么做**：如果你设置 `N8N_PRE_EXECUTE_ERROR_CREATES_EXECUTION=true` 是为了在钩子抛出异常时仍创建一条失败的执行记录，请在升级到 n8n 3.0 之前移除该变量。升级后，n8n 会忽略该变量。如果你依赖这些失败执行记录做告警，请把告警逻辑移到外部钩子本身。升级之前，**Settings > Migration Report** 会显示该实例是否设置了此变量。

### 存储目录更名

首次启动时，n8n 3.0 会把 `~/.n8n/binaryData` 重命名为 `~/.n8n/storage`，并移除 `N8N_MIGRATE_FS_STORAGE_PATH`。

:::caution
**两个目录同时存在时 n8n 无法启动**

如果 `~/.n8n/binaryData` 和 `~/.n8n/storage` 同时存在，n8n 3.0 会报错停止，而不会猜测该使用哪一个。
:::

**该怎么做**：如果你把卷挂载在 `~/.n8n/binaryData`，请改为挂载到 `~/.n8n/storage`，或者把 `N8N_STORAGE_PATH` 设置为旧路径以保持不变。如果两个目录同时存在，请把 `~/.n8n/binaryData` 的内容移动到 `~/.n8n/storage`，删除 `~/.n8n/binaryData`，然后重新启动 n8n。如果你使用默认路径且没有挂载卷，则无需任何操作。参见[处理二进制数据](/deploy/host-n8n/configure-n8n/scaling/handle-binary-data/)。

### 移除内存中的二进制数据模式

`N8N_DEFAULT_BINARY_DATA_MODE=default` 不再是有效值。仍在使用该值的实例会在升级时切换到 `filesystem`。

**该怎么做**：把 `N8N_DEFAULT_BINARY_DATA_MODE` 设置为 `filesystem`、`s3`、`azure` 或 `database`，并确认容器挂载的磁盘有足够空间存放二进制数据。参见[二进制数据环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/binary-data/)参考。

### 默认值变更与移除的变量

* **未验证社区包默认关闭**。`N8N_UNVERIFIED_PACKAGES_ENABLED` 的默认值从 `true` 变为 `false`。升级后，你无法再从 npm 安装未验证的社区节点，已安装的节点也会停止加载。
  * **该怎么做**：设置 `N8N_UNVERIFIED_PACKAGES_ENABLED=true` 以继续从 npm 安装未验证的社区节点，或改用[已验证社区节点](/integrations/community-nodes/installation-and-management/install-verified-community-nodes/)。
* **任务运行器超时时间缩短**。`N8N_RUNNERS_TASK_TIMEOUT` 的默认值从 `300`（5 分钟）降至 `60`（1 分钟）。运行时间更长的 Code 节点任务会失败。
  * **该怎么做**：如果你的任务需要超过一分钟，请显式设置 `N8N_RUNNERS_TASK_TIMEOUT`。参见[任务运行器环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/task-runners/)。
* **队列模式下手动执行始终在 worker 上运行**。`OFFLOAD_MANUAL_EXECUTIONS_TO_WORKERS` 已被移除。
  * **该怎么做**：移除该变量。检查分配给 worker 的内存，它们现在还要处理手动执行。参见[启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)。
* **`N8N_DB_PING_TIMEOUT` 已移除**。n8n 不再回退到该变量。
  * **该怎么做**：改用 `DB_PING_TIMEOUT_MS`。参见[数据库环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/database/)。
* **`N8N_WORKFLOW_TAGS_DISABLED` 已移除**。工作流标签始终开启，n8n 会忽略该变量。标签关闭期间 n8n 一直保留着你的标签数据，因此升级后现有标签会重新出现在编辑器和 API 中。
  * **该怎么做**：从你的配置中移除该变量。

## 已停用的功能 <a id="retired-capabilities"></a>

n8n 3.0 停用了一些旧版或使用率较低的产品功能。凡是存在迁移路径或替代方案的地方，n8n 都会提供相应指引。

* **Chat Hub**：n8n 3.0 默认关闭 [Chat Hub](/build/ways-of-building-workflows/chat-hub/) 模块。导航中的 **Chat** 板块消失，Chat Hub 端点停止响应。你的聊天会话、智能体和消息仍保留在数据库中。n8n 4.0 将彻底移除该功能。
  * **该怎么做**：如果你仍需要 Chat Hub，请把 `chat-hub` 加入 `N8N_ENABLED_MODULES` 环境变量。该变量是一个逗号分隔的列表，因此请保留你已启用的模块，例如 `N8N_ENABLED_MODULES=agents,chat-hub`。这只在 n8n 3.x 系列中让 Chat Hub 保持可用，且 n8n 会在启动时打印一条弃用警告。升级之前，请前往 **Settings > Migration Report**，查看此变更对每个使用 Chat Hub 的实例有何影响。
* **编辑器中从 URL 导入工作流**：n8n 3.0 移除了此功能。编辑器 UI 菜单中的 **Import from URL** 选项消失。
  * **该怎么做**：改用其他[导入方式](/build/manage-workflows/export-and-import/)：复制粘贴、编辑器 UI 菜单中的 **Import JSON**、CLI 或 n8n API。如果你通过 URL 自动导入，请用 **HTTP Request** 节点获取工作流 JSON，然后通过 n8n API 创建工作流。
* **为项目角色启用外部密钥的设置**：n8n 3.0 移除了此设置。项目编辑者和管理员现在默认在其项目中拥有外部密钥访问权限。这仅适用于提供外部密钥功能的 n8n 企业版（Enterprise）。
  * **该怎么做**：如果你曾用此设置限制哪些项目角色可以访问外部密钥，请在升级之前创建具有所需访问权限的[自定义项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/)。否则，升级后每个项目编辑者和管理员都会获得外部密钥访问权限。
* **Code 节点中的 Ask AI 标签页**：n8n 3.0 从 [Code](/integrations/builtin/core-nodes/n8n-nodes-base-code/) 节点中移除了 **Ask AI** 标签页。你之前用它生成的代码仍保留在节点中并继续运行。
  * **该怎么做**：直接在 **Code** 标签页中编写 JavaScript 或 Python。
