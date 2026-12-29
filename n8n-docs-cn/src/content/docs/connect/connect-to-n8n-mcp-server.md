---
title: "连接 n8n MCP 服务器"
description: "连接、验证并集成 MCP 客户端，以编程方式构建和执行 n8n 工作流"
---


连接、验证并集成 MCP 客户端，以编程方式构建和执行 n8n 工作流

n8n 内置的 MCP 服务器允许受支持的客户端（例如 Lovable 或 Claude Desktop）安全地连接到你的 n8n 实例。连接后，这些客户端可以：

* 搜索你的工作流
* 与被标记为"在 MCP 中可用"的工作流交互
* 触发并测试已开放的工作流
* 创建并编辑工作流和数据表

## 本节内容

* [MCP 客户端连接示例](/connect/connect-to-n8n-mcp-server/mcp-client-examples/)：特定 MCP 客户端的确切命令与配置。
* [MCP 服务器工具参考](/connect/connect-to-n8n-mcp-server/mcp-server-tools-reference/)：可用工具及其参数的完整列表。

:::note
**要连接 Claude Desktop 这类聊天客户端**？

1. 在你的实例上[启用 MCP 访问](#enabling-mcp-access)。
2. 从 **实例设置 > 实例级 MCP > 连接客户端** 复制**服务器 URL**（Server URL）。它以 `/mcp-server/http` 结尾。
3. 将其粘贴到你的客户端中。各客户端的具体步骤请参阅 [MCP 客户端连接示例](/connect/connect-to-n8n-mcp-server/mcp-client-examples/)。

本页其余部分介绍这些步骤背后的设置、权限与故障排查。
:::

## 实例级 MCP 访问与 MCP Server Trigger 节点的区别 <a id="difference-between-instance-level-mcp-access-and-mcp-server-trigger-node"></a>

实例级 MCP 访问允许你为每个 n8n 实例创建一条连接、使用集中式身份验证，并自行选择为哪些工作流启用访问权限。已启用的工作流易于查找和运行，无需对每个工作流做额外配置。

相比之下，MCP Server Trigger 节点是在单个工作流内配置的。该节点只开放这一个工作流中的工具，适合想在单个工作流内打造特定 MCP 服务器行为的场景。

### 使用实例级 MCP 访问时的关键注意事项 <a id="key-considerations-when-using-instance-level-mcp-access"></a>

* MCP 支持两类工作流交互：用工作流执行工具运行现有工作流，以及构建或编辑工作流（n8n 2.13.0 起可用）。
* 它不会把实例中的所有工作流一股脑开放出去。你必须先在实例级别启用 MCP，再逐个工作流启用。唯一的例外是 `search_workflows`，它可以访问当前用户有权查看的每个工作流，但只返回预览，不含完整工作流数据。
* 它不按 MCP 客户端划分作用域。你连接的所有客户端（例如 Claude Desktop 和 ChatGPT）都能看到你为 MCP 访问启用的全部工作流，无法把特定工作流限制给特定客户端。但在用户层面，可见性仍按用户划分：用户只能看到自己有权访问的已启用 MCP 的工作流。
* 大多数 MCP 工具作用于未发布的工作流。例外是 `execute_workflow`，它默认以生产模式运行工作流的已发布版本，同时支持 `manual` 执行模式来运行当前（未发布）版本。

## 启用 MCP 访问 <a id="enabling-mcp-access"></a>

:::note
**功能可用性**

下文描述的设置布局（**连接详情**、**访问权限**、**已连接的客户端**）、**连接客户端** 对话框以及 **允许的回调 URL** 均从 n8n 2.33.0 起可用。它们取代了此前单页式的 MCP 设置界面。在更旧的版本上，此页面只显示一个更简单的布局，没有按客户端配置的步骤。
:::

### 针对 Cloud 与自托管实例 <a id="for-cloud-and-self-hosted-instances"></a>

1. 进入 **实例设置 > 实例级 MCP**。
2. 选择 **启用 MCP 访问**（需要实例所有者或管理员权限）。

![启用 MCP 访问之前的实例级 MCP 页面，显示"启用 MCP 访问"按钮](/img/mVlbi5wbmc-mcp-enable-screen.png)

启用后，页面的设置分为三个部分：

* **连接详情**：显示 **MCP 状态** 和一个 **连接** 按钮，点击可打开 MCP 客户端的配置步骤。
* **访问权限**：显示有多少个工作流（如果实例具备智能体功能，还包括多少个智能体）已开放给 MCP 客户端，参见[向 MCP 客户端开放工作流](#exposing-workflows-to-mcp-clients)和[向 MCP 客户端开放智能体](#exposing-agents-to-mcp-clients)。实例所有者和管理员还会在这里看到 **允许的回调 URL**，参见[限制 OAuth 回调 URL](#restricting-oauth-callback-urls)。
* **已连接的客户端**：最多预览你自己的 3 个已连接客户端及其权限，并显示当前有多少客户端拥有访问权限。选择某个客户端可打开其详情，或选择 **撤销访问权限** 将其断开。选择 **查看全部** 可[查看或撤销单个客户端的访问权限](#revoking-client-access)。

![启用 MCP 访问之后的实例级 MCP 页面，显示连接详情、访问权限与已连接的客户端](/img/JlZW4ucG5n-mcp-enabled-screen.png)

**如需禁用**：在**连接详情**中，选择 **MCP 状态** 控件并选择 **禁用**。n8n 会要求你确认，因为禁用会断开所有已连接的客户端并撤销其访问权限。之后你仍可重新开启 MCP 访问。

:::note
**环境变量（仅限自托管）**

在自托管实例上，你还可以通过环境变量管理 MCP 设置。参见[使用环境变量管理实例设置](/deploy/host-n8n/configure-n8n/manage-settings-using-environment-variables/#mcp)。
:::

### 针对自托管：彻底禁用 <a id="for-self-hosted-complete-disablement"></a>

要彻底移除该功能，请设置环境变量：

`N8N_DISABLED_MODULES=mcp`

此操作会移除 MCP 端点并隐藏所有相关的 UI 元素。

## 连接 MCP 客户端 <a id="setting-up-mcp-authentication"></a>

:::note
**功能可用性**

按客户端提供连接配置步骤从 n8n 2.33.0 起可用。更早的版本不显示这些步骤。请改用 [MCP 客户端连接示例](/connect/connect-to-n8n-mcp-server/mcp-client-examples/)中的手动说明来配置你的客户端。
:::

在**连接详情**中选择 **连接**，打开 **连接客户端** 对话框，然后选择一种身份验证方式：[OAuth（推荐）](#using-oauth2)或 [API 密钥](#using-access-token)。

### 使用 OAuth（推荐） <a id="using-oauth2"></a>

1. 进入 **实例设置 > 实例级 MCP**。
2. 在**连接详情**中选择 **连接**，打开 **连接客户端** 对话框。
3. 确认你当前位于 **OAuth（推荐）** 标签页。
4. 在 **你的客户端** 下拉框中选择你的 AI 助手、IDE 或 CLI。n8n 将客户端分为 **CLI**（Claude Code、Codex、Gemini CLI）、**Web**（Claude.ai、ChatGPT、Mistral Vibe）和 **IDE**（Cursor、VS Code、Windsurf），并显示针对你所选客户端定制的配置步骤。
5. 按你的客户端类型执行对应步骤：
   * **Web 客户端**：选择 **一键配置** 直接将 n8n 添加到客户端，或自行复制 **服务器 URL** 并粘贴到客户端自己的连接器设置中。
   * **CLI 客户端**：运行显示的安装命令，或将手动配置代码段添加到客户端的配置文件中。无论哪种方式，最后都要完成 **身份验证**（Authenticate）步骤以完成 OAuth 登录（确切命令参见 [Claude Code](/connect/connect-to-n8n-mcp-server/mcp-client-examples/#connecting-claude-code-to-n8n-mcp-server) 和 [Codex](/connect/connect-to-n8n-mcp-server/mcp-client-examples/#connecting-codex-cli-to-n8n-mcp-server) 示例）。
   * **IDE 客户端**：选择一键安装链接（若编辑器支持），或自行复制 **服务器 URL** 并将手动配置代码段添加到编辑器中。
6. 当客户端跳转到 n8n 时，批准访问即可完成连接。

#### 查看与撤销客户端访问权限 <a id="revoking-client-access"></a>

每个已连接的客户端只拥有它在连接时被授予的权限，例如可以读取工作流但不能创建或运行它们。要查看或撤销某个客户端的访问权限：

1. 进入 **实例设置 > 实例级 MCP**。
2. 在**已连接的客户端**中，选择一个预览中的客户端打开其详情，或选择 **撤销访问权限** 将其断开。未被预览的客户端请选择 **查看全部**。要查看其他用户的客户端，切换到全部用户视图。这里会以表格列出已连接的 OAuth 客户端、它们的访问级别以及连接时间。使用 API 密钥的客户端不会出现在这里，因为它们使用 Bearer 令牌而非 OAuth 连接进行身份验证。
3. 选择客户端所在行可打开其详情并查看你授予它的每一项权限，也可以直接在该行选择 **撤销访问权限**，跳过查看直接撤销。
4. 确认撤销。n8n 会立即断开该客户端；它必须重新连接并重新登录才能恢复访问。

### 使用 API 密钥 <a id="using-access-token"></a>

1. 进入 **实例设置 > 实例级 MCP**。
2. 在**连接详情**中选择 **连接**，打开 **连接客户端** 对话框。
3. 切换到 **API 密钥** 标签页。首次打开时，n8n 会自动生成一个与你用户账户绑定的个人访问令牌。
4. 复制你需要的部分：**配置 JSON** 代码块（已填好你的服务器 URL 以及携带令牌的 `Authorization: Bearer` 请求头），或者在客户端不使用这种 JSON 格式时（例如 Codex 的 TOML 配置），分别复制 **服务器 URL** 和访问令牌值。离开此标签页后，n8n 只会显示脱敏后的令牌值，除非你[轮换令牌](#rotating-your-token)，否则无法再次复制它。
5. 将复制的内容粘贴到 MCP 客户端的配置中：接受 `mcpServers` JSON 代码段的客户端可以直接放入 **配置 JSON**；需要其他格式的客户端则分别使用 **服务器 URL** 和令牌。此标签页不针对特定客户端，因此无论你配置哪个客户端，用的都是同一组值（各客户端的具体格式参见 [MCP 客户端连接示例](/connect/connect-to-n8n-mcp-server/mcp-client-examples/)）。

#### 轮换访问令牌 <a id="rotating-your-token"></a>

如果丢失令牌或需要轮换令牌：

1. 进入 **实例设置 > 实例级 MCP**。
2. 在**连接详情**中选择 **连接**，打开 **连接客户端** 对话框。
3. 切换到 **API 密钥** 标签页。
4. 使用脱敏值旁边的按钮生成新令牌。

   生成新令牌时，n8n 会撤销之前的令牌。
5. 用新值更新所有已连接的 MCP 客户端。

## 向 MCP 客户端开放工作流 <a id="exposing-workflows-to-mcp-clients"></a>

MCP 客户端可以通过 `search_workflows` 发现当前用户有权访问的所有工作流的预览。除非你为某个工作流显式启用 MCP 访问，否则客户端无法获取完整工作流数据，也无法执行或修改该工作流。

### 为单个工作流启用访问权限 <a id="enabling-access-for-individual-workflows"></a>

#### 方式 1：从"已启用的工作流"页面 <a id="option-1-from-mcp-settings-page-available-from-n8n-v220"></a>

在 **已启用的工作流** 页面（n8n 2.2.0 起可用；n8n 2.42.0 中由 **Workflows exposed** 更名而来），你可以为单个工作流启用访问权限：

1. 进入 **实例设置 > 实例级 MCP**。
2. 选择 **已启用的工作流**。
3. 点击 **启用工作流** 按钮（位于工作流表格表头或表格的空状态中）。
4. 搜索目标工作流（按名称或描述），并从列表中选中它。
5. 点击 **启用** 确认。

#### 方式 2：从工作流编辑器 <a id="option-2-from-the-workflow-editor"></a>

1. 打开该工作流。
2. 点击右上角的主 **工作流菜单**（`...`）。
3. 选择 **设置**。
4. 打开 **在 MCP 中可用** 开关。

#### 方式 3：从工作流列表 <a id="option-3-from-the-workflows-list"></a>

1. 前往 **工作流**。
2. 打开工作流卡片上的菜单。
3. 选择 **启用 MCP 访问**。

### 为项目/文件夹启用访问权限 <a id="enabling-access-for-projectsfolders"></a>

:::note
**功能可用性**

项目和文件夹级别的 MCP 访问控制从 n8n 2.24.0 起可用。
:::

你可以使用工作流列表中的 **选项** 菜单 <img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="选项菜单" data-size="line">，一键切换当前项目或文件夹中所有工作流的 MCP 访问权限：

1. 进入目标项目，从顶部菜单选择 **工作流**，需要时再进入子文件夹。
2. 选择项目或文件夹名称旁边的 **选项** 菜单 <img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="选项图标" data-size="line">。
3. 选择 **管理 MCP 访问**，然后选择 **启用 MCP** 或 **禁用 MCP**。

![选项菜单展开"管理 MCP 访问"，显示启用 MCP 访问与禁用 MCP 访问](/img/dnbGUucG5n-mcp_bulk_toggle.png)

:::note
**注释**

此操作会切换所选项目或文件夹中**当前**所有工作流的 MCP 访问权限（已处于目标状态的工作流会被跳过）。若想在不逐个切换的情况下开放之后新建的工作流，请使用[自动开放新工作流](#auto-exposing-new-workflows)。
:::

### 自动开放新工作流 <a id="auto-exposing-new-workflows"></a>

:::note
**功能可用性**

自动开放新工作流从 n8n 2.36.0 起逐步推出。该设置可能尚未在所有实例上可见。
:::

你可以不逐个工作流启用 MCP 访问，而是自动开放所有新建的工作流：

1. 进入 **实例设置 > 实例级 MCP**。
2. 开启 **自动开放新工作流**。

此设置默认关闭。开启后只影响之后新建的工作流，已存在的工作流保持其当前设置，因此请使用[为单个工作流启用访问权限](#enabling-access-for-individual-workflows)或[为项目/文件夹启用访问权限](#enabling-access-for-projectsfolders)来开放它们。

只有实例所有者和管理员可以更改此设置。在通过环境变量管理 MCP 访问的实例上，此设置为只读。

:::note
**注释**

在实例的 MCP 访问处于禁用状态时，开启此设置不会开放任何内容。
:::

### 管理访问权限 <a id="managing-access"></a>

**已启用的工作流** 页面（**访问权限 > 已启用的工作流**）列出了 MCP 客户端可访问和操作的每个工作流。在此列表中你可以：

* 直接打开某个工作流、其所属项目或父文件夹
* 通过操作菜单撤销访问权限（或使用工作流卡片菜单中的 **禁用 MCP 访问**）
* 通过操作菜单更新工作流描述（或使用工作流编辑器中的菜单）
* 使用 **启用工作流** 按钮为更多工作流启用访问权限（n8n 2.2.0 起可用）

### 工作流描述 <a id="workflow-descriptions"></a>

为帮助 MCP 客户端识别工作流，你可以按以下方式添加自由文本描述：

1. 方式 1：从 **已启用的工作流** 页面
   1. 进入 **实例设置 > 实例级 MCP**。
   2. 选择 **已启用的工作流**。
   3. 在目标工作流所在行使用操作菜单，选择 **编辑描述** 操作。
   4. 也可以直接点击描述文本打开编辑对话框。
2. 方式 2：从工作流编辑器

   1. 打开该工作流。
   2. 点击右上角的主 **工作流菜单**（`...`）。
   3. 选择 **编辑描述**。

   ![工作流主菜单展开，高亮"编辑描述"](/img/Rpb24ucG5n-mcp_workflow_description.png)

## 向 MCP 客户端开放智能体 <a id="exposing-agents-to-mcp-clients"></a>

:::note
**功能可用性**

智能体（agent）是与工作流相互独立的功能。详情参见[构建和管理智能体](/build/build-and-manage-agents/)。MCP 客户端从 n8n 2.34.0 起可以管理智能体。在 n8n Cloud 上，最新稳定版本的账户默认启用智能体。在自托管环境，本节仅在你启用了 `agents` 模块时适用。
:::

:::note
**预览状态**

智能体处于预览（Preview）阶段，后续版本可能变化。请避免在生产工作流中依赖它们。
:::

如果你的实例具备智能体功能，**访问权限** 部分还会显示 **已开放的智能体**。与工作流一样，除非你为某个智能体显式启用 MCP 访问，否则 MCP 客户端无法读取或管理它。

### 为单个智能体启用访问权限 <a id="enabling-access-for-individual-agents"></a>

#### 方式 1：从 MCP 设置页面 <a id="option-1-from-the-mcp-settings-page-agents"></a>

1. 进入 **实例设置 > 实例级 MCP**。
2. 选择 **已开放的智能体**。
3. 选择 **启用智能体**。
4. 按名称搜索目标智能体，并从列表中选中它。
5. 选择 **启用** 确认。

#### 方式 2：从智能体构建器 <a id="option-2-from-the-agent-builder"></a>

1. 在智能体构建器中打开该智能体。
2. 打开其 MCP 设置。
3. 打开 **在 MCP 中可用** 开关。

### 管理智能体访问权限 <a id="managing-agent-access"></a>

**已开放的智能体** 页面列出了所有已开放给 MCP 客户端访问的智能体，并显示其名称以及所在的项目或文件夹位置。在此列表中你可以：

* 直接打开某个智能体或其项目。
* 在单个智能体所在行移除其访问权限，也可以选中多个智能体一次性移除全部访问权限。
* 使用 **启用智能体** 按钮为更多智能体启用访问权限。

## 限制 OAuth 回调 URL <a id="restricting-oauth-callback-urls"></a>

实例所有者和管理员可以限制 OAuth 客户端登录后允许重定向到哪些 URL。默认情况下，n8n 允许任意回调 URL，安全性较低。

1. 进入 **实例设置 > 实例级 MCP**。
2. 在 **访问权限** 中选择 **允许的回调 URL**。
3. 选择一种模式：
   * **所有回调 URL**：任意 URL 都能完成 OAuth 登录。
   * **仅受信任的 URL**：只有你列出的 URL 才能完成 OAuth 登录。
4. 如果你选择了 **仅受信任的 URL**，请逐个添加你信任的 URL，然后选择 **保存**。

## 工具与资源 <a id="tools-and-resources"></a>

:::note
建议用编码智能体（例如 Claude Code 或 Google ADK 智能体）而非聊天客户端来充当你的 MCP 客户端。编码智能体擅长生成和验证 TypeScript 代码，非常适合以编程方式构建工作流。
:::

n8n MCP 服务器开放了用于工作流管理、工作流构建、智能体管理、用户偏好和数据表的工具。可用工具及其参数的完整列表请参阅 [MCP 服务器工具参考](/connect/connect-to-n8n-mcp-server/mcp-server-tools-reference/)。

## 面向编码智能体的 n8n Skills

将编码智能体连接到 n8n MCP 服务器后，它可以构建和编辑工作流，但它并不会自动了解 n8n 在表达式、节点配置、错误处理等方面的约定。n8n Skills 为智能体补上这些知识，让它第一次就把工作流写对。

n8n Skills 是发布在 [n8n-io/skills](https://github.com/n8n-io/skills) 仓库中的一组能力模块。它们与实例级 MCP 服务器配套使用，包含：

* **13 个能力 Skill**：覆盖工作流最佳实践，包括子工作流、表达式、循环、AI 智能体、错误处理、凭据、数据表和调试。
* **50 多份参考文档与示例**：包含逐节点指引、决策树和可直接复制粘贴的工作流片段。
* **Hooks**：自动加载相应的指引，让智能体在发起高影响的 MCP 调用之前先阅读相关 Skill。

另有第 14 个元 Skill `using-n8n-skills-official`，它会按任务把智能体路由到匹配的能力 Skill。

### 为什么使用 Skills <a id="why-use-skills"></a>

Skills 会在智能体需要的那一刻加载指引，而不是依赖模型的通用知识。这有助于智能体：

* 在处理某个节点或功能时遵循 n8n 最佳实践。
* 避免常见错误，例如表达式语法错误或缺少错误处理。
* 生成的工作流无需反复返工修改。

这些 Skill 都是纯 Markdown，你可以阅读、fork 并按自己的约定修改它们。

### 安装 Skills <a id="installing-skills"></a>

[n8n-io/skills](https://github.com/n8n-io/skills) 仓库提供面向 Claude Code、Codex 和其他编码智能体的最新安装说明。请按照仓库 README 中的步骤把 Skills 添加到你的智能体。

## 示例 <a id="examples"></a>

连接 Lovable、Claude Desktop、Claude Code、Codex、Gemini CLI、Cursor、VS Code、Windsurf 以及 Google ADK 智能体等特定客户端所需的确切命令与配置，请参阅 [MCP 客户端连接示例](/connect/connect-to-n8n-mcp-server/mcp-client-examples/)。

## 故障排查 <a id="troubleshooting"></a>

如果在将 MCP 客户端连接到 n8n 实例时遇到问题，请检查以下几点：

* 如果你使用基于云的 MCP 客户端，请确保你的 n8n 实例可从公网访问。
* 确认 n8n 设置中已启用 MCP 访问。
* 检查你要执行或修改的工作流是否已标记为 **在 MCP 中可用**。
* 确认身份验证方式（OAuth 或 API 密钥）已在你的 MCP 客户端中正确配置。
* 如果你的实例运行在反向代理、负载均衡器或 Web 应用防火墙之后，请确保它们不会剥离 MCP 请求头。参见 [MCP 请求头](#mcp-request-headers)。
* 检查 n8n 服务器日志中是否有与 MCP 连接相关的错误信息。

### 授权客户端时权限不足 <a id="insufficient-permissions-when-authorizing-a-client"></a>

客户端把你带到 n8n 以批准访问，你却看到一个写着 **You do not have sufficient permissions to authorize this request** 的页面。

对于实例 MCP 服务器，这意味着你的实例没有开启 MCP 访问。报错信息没有明说，但原因只有这一个。服务器运行期间，任何已登录用户都能批准客户端；而它关闭时，n8n 会拒绝所有人。

请让实例所有者或管理员开启它（参见[启用 MCP 访问](#enabling-mcp-access)），然后重新连接客户端。

### ChatGPT 找不到 MCP 工具

当你在 n8n 中禁用或移除某个工具后，ChatGPT 可能仍保留过期的工具列表。例如，如果你关闭了[用户偏好](/connect/connect-to-n8n-mcp-server/mcp-server-tools-reference/#用户偏好)，ChatGPT 仍可能调用 `get_user_preferences`。你可能会看到 `-32602 Tool get_user_preferences not found` 或 `INVALID_ARGUMENT`。ChatGPT 可能仍能读取工作流，但无法创建或更新它们。

**直连方式**：如果你[将自定义应用连接到了 ChatGPT](https://developers.openai.com/plugins/deploy/connect-chatgpt) 并且有权管理它：

1. 在 ChatGPT 网页版中，打开 **Settings > Plugins** 并选择你已连接的 n8n 应用。
2. 在 **Manage app** 下选择 **Refresh tools**。仅重新加载页面是不够的。
3. 重试你的请求。必要时开启一个新对话。

**已发布的工作区应用（ChatGPT Business、Enterprise 或 Edu）**：请让管理员[在工作区应用设置中刷新工具](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)。他们需要有管理该应用的权限，并且该应用须有有效连接。请让他们按需审查并发布更新，然后重试你的请求。

管理员可以开启 **Use dynamic tools**，让每个新连接自行发现各自的工具。否则，在管理员审查并发布更新之前，ChatGPT 会一直使用共享快照。

刷新列表不会改变权限，也不会恢复不可用的工具。你无需重新开启已禁用的工具。如果 ChatGPT 仍在调用某个缺失的工具，请检查你的指令（instructions）中是否引用了它。

### MCP 请求头 <a id="mcp-request-headers"></a>

:::note
**功能可用性**

n8n 从 2.36.0 起在其 CORS 策略中允许这些路由请求头。
:::

MCP 客户端会向 n8n MCP 端点发送以下请求头：

* `MCP-Protocol-Version`
* `Mcp-Method`
* `Mcp-Name`

如果你把 n8n 部署在会移除未知请求头或只转发白名单请求头的反向代理、负载均衡器或 Web 应用防火墙之后，请将这三个请求头加入白名单。否则客户端可能连接失败，或退回较旧的协议版本。

## 相关资源

* [Connect](/connect/readme/)
* [n8n API](/connect/n8n-api/)
* [n8n CLI](/connect/n8n-cli/)
* [连接 n8n 文档 MCP 服务器](/connect/connect-to-n8n-docs-mcp-server/)
* [创建节点](/connect/create-nodes/)

