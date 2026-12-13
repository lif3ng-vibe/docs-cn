---
title: "设置参考"
description: "每个 Orca 设置窗格的完整参考：更新、外观、聊天、终端、智能体、MCP 服务器、浏览器、语音、SSH、插件与快捷键。"
source: "https://orca.dev/docs/settings"
---

设置按窗格分组。这里的一切都可以用 `Cmd-,` 再输入关键字搜索到。文档中的功能页面会直接链接到对应的窗格。

## General

- **Orca CLI**——为 shell 和智能体注册内置的命令行工具。
- **Update behavior**（更新行为）——在 **General → Orca Updates** 下选择 **Off**、**Check** 或 **Install**。既有安装默认为 Check；Install 会自动下载、安装并重新启动。Off 停止后台检查，但仍允许手动检查，且受团队策略约束。参见[安装 → 更新](/install#更新)。
- **Updates**——检查并安装更新。**Update Delay**（更新延迟）会在版本发布后等待 None（默认）、1、3、7、14 或 30 天再提供它。被延迟的更新在可用时仍会显示；选择 **Skip Delay Once** 可跳过一次等待、立即检查。设为 14 或 30 天延迟时，某个版本可能在其符合条件之前就退出更新源。在 **Check for Updates** 上配合修饰键点击：

| 修饰键 | 效果 |
| --- | --- |
| **Shift+点击** | 包含最新的 **RC** 预发布版 |
| **Cmd+点击**（macOS）/ **Ctrl+点击**（Windows/Linux） | 最新的 **perf** 标签预发布版 |
| **Option+点击**（仅 macOS） | 选择一个**已验证的本地 macOS 构建**（通过兼容性检查）。失败时显示 "Could Not Use Local Build"，并提供 **Choose Another Build**。 |

- **Open in menu**——选择 worktree 的 **Open in** 菜单中出现的应用。VS Code / Insiders、Cursor 和 Zed 会为 SSH worktree 启用 **Remote SSH** 打开；其他编辑器仍仅限本地路径。
- **UI zoom**——本安装级别的 UI 缩放。
- **工作区默认命名**——选择一个自定义前缀，或让 Orca 用海洋生物来命名。
- **Default host for new worktrees**（新 worktree 的默认主机）——选择 **Automatic** 或一个已保存的本地、SSH、WSL 或远程 Orca 服务器主机。当该项目已在主机上配置过，Orca 会在 **Run on** 中预选它；选择 **Automatic** 则继续保持为每个工作区选择主机。
- **Format on Save**（保存时格式化）——默认关闭。为每个项目启用并配置格式化工具与包含模式。参见 [Monaco 编辑器 → 保存时格式化](/editing/monaco#保存时格式化)。
- **Default Markdown view**（默认 Markdown 视图）——选择 Markdown 文件的打开方式。参见[富 Markdown 编辑器](/editing/markdown)。
- **Editor Word Wrap**——文件编辑器的默认换行（默认开启）。可从文件标签页的 **⋯** 菜单或用 `Alt+Z` 切换。与 **Diff Word Wrap** 相互独立。
- **Insert Final Newline**（插入末尾换行）——从代码编辑器保存非空文件时补上缺失的换行符；默认关闭。
- **End of Line**（行尾符）——新文件以及尚无换行符的文件使用的行尾：Auto（跟随运行该文件工作区的系统：Linux、macOS 和 WSL 为 LF，Windows 为 CRLF）、LF 或 CRLF。已有换行符的文件保留原样。
- **Reuse a preview tab when browsing files**（浏览文件时复用预览标签页）——默认开启。关闭后，单击的每个文件都在自己的标签页中打开，而不是替换当前的预览标签页。
- **Collapse Unchanged Regions**（折叠未变更区域）——在单文件 diff 中折叠较长的未变更区段，同时保留少量上下文可见。需要完整文件时展开该区段；**View all changes** 保留自己的折叠布局。

## Appearance

- 主题、强调色、密度。可按名称搜索主题选择器。已安装的插件可以为应用与终端主题选择器添加主题；应用主题也可能附带它的终端配色。
- UI 字体族；编辑器字体需显式设置（留空 = 跟随终端字体；设了值则仅覆盖文件编辑器和 diff）。
- 编辑器 minimap 开关。
- 状态栏开关，包括 **Resource Manager**（CPU/内存/会话、守护进程控制、工作区磁盘扫描；当你的项目位于已配对的 Orca 服务器上时，它会以该服务器的名字列出服务器上的进程）。
- **Usage percentages**——在状态栏名单上以**已用 %** 或**剩余 %** 显示提供商限额。除非你此前已做出选择，名单默认使用较精简的 **Compact** 视图；**Detailed** 仍可在同一个选择器中找到。
- App Icon——在 Classic、Watercolor 和 Blue 之间轮换 Dock 和窗口切换器中显示的图标。
- **Language**——界面语言的主控制。在 System（跟随操作系统）、English、中文（简体）、繁體中文（台灣）、한국어、日本語、Español、Français、Português (Brasil)、Русский、Türkçe 或 Deutsch 之间切换。设置搜索也能用 "language" 的本土词（语言 / 語言 / 언어 / 言語 / Idioma / Langue / Язык / Dil / Sprache）匹配，UI 还在英文时也能找到 Language。

## Chat

在本机上，通过 **Settings → Chat** 或 **Settings → Agents**（设置 → 智能体）选择智能体是否以聊天方式打开（[远程 Orca 服务器](/remote-servers)的设置页没有这一项）。**Open agents as** 把默认值设为 **Chat** 或 **Terminal**，**Installed** 列表中每个受支持智能体的行都有自己的 **Chat | CLI** 覆盖。既有用户保留先前的启动选择，既有会话也保持原有形态。参见 [Chat UI](/agents/native-chat)。

- **Behavior**（行为）——选择追问是否排队、发送时是否移动滚动位置、闲置的聊天智能体何时停止、工作中的会话是否在重启后恢复，以及达到用量限额的会话是否在限额重置后自动继续。新会话的权限默认值在 **Agents** 下设置；既有聊天保持自己的模式。
- **Agents**（智能体）——为每个受支持的智能体选择 Chat 或 CLI。选择作用于从本桌面端发起的启动，包括 CLI、编排以及从手机中继的启动。若 Antigravity 的聊天运行时尚未安装，其行会提供 **Install**；**Remove** 会停止它正在运行的聊天并移除运行时，但保留聊天历史。
- **Appearance**（外观）——选择聊天的 **Font family**（带预览和来自已安装字体的建议）、以像素为单位的 **Text size** 与 **Code text size**、**Line height**、**Width** 和 **Contrast**。打开 **Match terminal interface** 可让整个聊天使用终端的字体与颜色，并在之后更改终端主题时保持同步；开启时字体与字号控件会被禁用。**Reset chat appearance** 恢复默认值。
- **Inline visuals**（内联可视化）——允许智能体在回复内展示图表、示意图与模型草图。作用于新启动的聊天。
- **Chat naming**（聊天命名）——新聊天默认用它自己的智能体和账号来生成名称。可在 **Advanced** 下选择其他命名智能体；先前保存的命名命令与参数继续有效。

## Git

- 默认基准引用解析器。
- 提交签名选项。
- 外部 git 工具使用的编辑器。
- **Auto-Rename Branch From Work**——智能体开始工作后，重命名 Orca 生成的海洋生物分支。
- **GitHub API Budget**——来自本地 `gh` CLI 的 REST（core）、Search 和 GraphQL 剩余额度。当 PR 检查或 Tasks 停止刷新时有用；如果数字看起来正常但 GitHub 仍对实时调用限流，参见 [GitHub 错误排查](/github-errors)。

## Terminal

- 字体、主题、光标样式、内边距。
- **Bold text in bright colors**（亮色粗体文本）——位于 **Rendering** 下，关闭后粗体文本将以普通 ANSI 颜色绘制。默认开启。
- Ghostty 导入。
- Warp 主题导入——用 **Import themes from Warp** 引入你的 Warp YAML 主题（按操作系统自动发现 Warp 的主题文件夹），或用 **Import from YAML** 导入任意一个装着 Warp 格式主题文件的文件夹。
- macOS 日文键盘的 JIS Yen（¥）映射为反斜杠（\）。
- **Terminal shell / Default shell**（终端 shell / 默认 shell）——为新本地终端标签页选择默认 shell（留空 = 系统默认；Windows 上还提供 PowerShell、Command Prompt，以及可用时的 WSL）。要使用自定义 Unix shell，打开 **Advanced → Shell arguments / Custom args**，保留 **-l (default)** 或逐行输入替换参数（留空 = 无参数）。参见 [shell 启动文件与参数上限](/terminal#macos-与-linux-shell)。
- **Remote predictive local echo**（远程预测本地回显）——可选择在宿主机回显之前，先在远程终端上显示预测的输入。选择 Auto 或 Always，可按主机覆盖模式，并设置预测文本的样式。参见[远程终端的预测输入](/terminal#远程终端的预测输入)。
- **Running terminal limit**（运行中的终端上限）——在 **Advanced** 下为本机设置上限。默认为系统终端上限的一半，最高 4096；当 Orca 读不到系统上限时为 256。更改它不会关闭正在运行的终端。更新之后，打开一个新终端以使用新的终端宿主；较旧的远程服务器必须先更新才能更改其上限。
- **Allow TUI Clipboard Writes (OSC 52)**——**默认开启**。允许 Zellij、tmux、Neovim、fzf、Grok（及类似程序）通过 PTY 写系统剪贴板，SSH 场景下同样有效。偏好旧的锁定行为可关闭。

## Quick Commands

- 保存的终端命令和智能体提示词预设，范围为全局或项目。每行都有命令内容的复制控件。
- 用于审查和编辑命令列表的范围过滤器。同一列表会同步到[移动端伴侣应用](/mobile)。
- 在远程或多主机配置下，命令按拥有它的 Orca 主机分组（**Saved on**）。主机归属与 Global/Project 范围相互独立，也与命令实际在哪里运行无关——参见 [Terminal → Quick Commands](/terminal#快速命令)。

## Agents

- 已安装的智能体——启用或禁用检测到的 CLI，让启动菜单只显示你想用的那些。
- **Default agent**（默认智能体）——在 **New agents** 下，为所选主机上的新会话选择 Auto、Blank Terminal 或某个已安装的智能体。
- **Check for agent CLI updates**（检查智能体 CLI 更新）——独立于 Orca 更新控制是否定期检查智能体 CLI 更新。默认开启。
- **Per-agent launch defaults**（按智能体的启动默认值）——覆盖某个智能体的二进制路径或名称，并编辑其默认 **Command** 与 **Arguments**（以及环境变量）。结构化原生聊天使用同一套保存的命令与参数。这些启动设置在该工作区自己的主机上编辑，因此远程或 SSH 工作区使用运行它的机器上的设置。
- **Agent permissions**（智能体权限）——为新的终端与结构化聊天会话选择 **Manual**、**Auto** 或 **Yolo**。**Auto** 允许受支持的智能体（Claude、Claude Agent Teams 与 Codex）自行批准常规操作；选择它之后，可用 **Other agents** 为不支持 Auto 的智能体设置 Manual 或 Yolo。既有聊天保持当前模式，带有自定义启动参数的智能体在你用预设替换那些参数之前保持不变。
- **Folder trust**（文件夹信任）——默认开启，让你添加的仓库中的编码智能体直接启动，而不会停在各个智能体的文件夹信任提示上。可在此全局关闭，或在不受信任的仓库中启动智能体之前，在该仓库的设置里选择 **Let each agent ask**。参见 [Orca 中的 Codex](/agents/codex) 与[受支持的智能体](/agents/supported)。
- **Share Codex history across accounts**（跨账号共享 Codex 历史）——默认开启。切回系统默认时，Orca 托管账号的历史也会出现在 `~/.codex` 中。账号会在下次启动前迁移到共享的会话存储，这可能拖慢首次启动；繁忙的账号稍后迁移。关闭共享会保留共享历史，而在共享开启期间开始的长会话需要重新开启它才能恢复。较旧的 SSH 或 WSL 主机需要先更新才能使用此设置。
- **Run each Codex terminal on its own server**（每个 Codex 终端独占一个服务器）——**默认开启**。保证 Orca 对 Codex 标签页的状态与关闭行为正确；关闭后改用 Codex 的共享服务器及其智能体总览。只作用于新终端。当你自己启动的 Codex 共享了服务器时，还会出现配套的 **Warn when a Codex tab shares a server** 提示。参见 [Orca 中的 Codex](/agents/codex)。
- 每个智能体的启动钩子。
- **Agent status hooks**——在 Orca 中显示工作 / 等待 / 完成状态。切换无需重启应用即生效（包括 Windows 的 WSL 钩子 relay）。CLI：`orca agent hooks on|off|status`。
- **Keep computer awake**——**On**（持续保持唤醒）、**Agent**（智能体工作时保持唤醒）或 **Off**。桌面状态栏上的同一控件名为 **Caffeinate**（咖啡杯图标）。已配对的网页客户端上隐藏。
- **Skill freshness**——Agents 窗格和技能卡片仍显示完整状态。侧边栏导航只对需要操作的技能打徽标（**Update available**、**Needs attention** / 需要审查）；健康、加载中和可选未安装的行保持安静。用对话框中的 **Update** 在后台刷新全局技能（不占用终端）。进度显示在状态栏上；关闭对话框不会取消运行。参见 [Orca 技能](/cli/skills#保持技能最新)。

## MCP servers

- 每台主机一份 MCP 服务器清单：一次添加服务器、一次登录，然后选择哪些智能体和工作区使用它。变更作用于新会话。参见 [MCP 服务器](/agents/mcp-servers)。

## AI Provider Accounts

- 按提供商可选地保存账号（Claude、Codex、OpenCode、Devin、Antigravity 与 GLM Coding Plan）。一个都没有时，Orca 使用你既有的登录。在提供商账号列表中搜索并寻找活动徽标即可找到当前账号。在 Linux 上，未能加密保存的凭据会在这里以警告标出。
- **Claude** 与 **Codex**——**Add Account** 登录一个相互隔离的独立账号；切换作用于新会话。每个 Claude 账号保留自己的配置文件夹，当默认浏览器已登录另一个 Claude 邮箱时，添加账号会提供 **Copy sign-in link instead**。参见[热切换 Codex 账号](/agents/codex-hot-swap)。
- **Antigravity**——**Save current account** 记住当前的 `agy` 登录，**Select** 把这台机器共享的 `agy` 登录切换回它。这是切换，不是并行账号。Antigravity 聊天使用自己的登录；Antigravity 行还会显示其聊天运行时的安装状态，并允许你为该主机安装或移除运行时。参见 [Antigravity 账号](/agents/antigravity-accounts)。
- **Automatic account switching**（自动账号切换）——在 **Accounts** 下打开 **Switch accounts automatically** 并接受确认。当某个智能体确认触及用量限额时，Orca 会在该主机上选择下一个可用的已保存账号，并可以把符合条件的 Codex 终端和 worker 重启到它上面。参见[用量追踪](/agents/usage-tracking)。
- **OpenCode Go session cookie**——粘贴完整的 `opencode.ai` Cookie 头（包括 `__Host-console_session`）以显示 Go 限额。只有 `auth` cookie 是不够的。

## Browser

- 配置（参见[浏览器配置](/browser/profiles)）。
- **Password manager**（密码管理器）——启用保存的登录，管理或导入它们；参见[密码管理器](/browser/overview#密码管理器)。
- **Default Zoom**——应用到新打开浏览器标签页的缩放级别（Cmd-滚轮的逐标签页调整会单独记忆）。
- Design Mode 默认值。
- Devtools 开关。
- **Remote server workspaces**（远程服务器工作区）——选择 **This device** 让新打开的配对运行时浏览器页面在本桌面端渲染，或选择 **Server (streamed)** 让它们在服务器上渲染。流量始终经过远程服务器，且该选择只作用于新页面。参见[每 worktree 浏览器 → 远程工作区](/browser/overview#远程工作区)。
- **Browse through SSH workspace hosts**（经由 SSH 工作区主机浏览）——把浏览器流量与 DNS 经由各工作区的 SSH 主机发送。关闭后改为从本机浏览。
- **Link Routing**——在 Orca 的浏览器或系统浏览器中打开来自终端、markdown 和编辑器的 http(s) 链接。嵌套的 **Hold Shift…** 为单次点击反转该默认（`⇧⌘-click` / `Shift+Ctrl+click`）。参见[每 worktree 浏览器](/browser/overview#链接路由)。
- **Terminal URL clicks**（终端 URL 点击）——选择普通 URL 点击是打开操作菜单、直接打开，还是需要修饰键；中键点击 URL 的行为可单独配置。
- **Show terminal link actions**——**默认开启**。普通点击终端链接会打开一个紧凑的操作弹出框。关闭后需要 `⌘`-click / `Ctrl`-click。参见 [Terminal → Link actions](/terminal#链接操作)。
- **Default Search Engine**——在浏览器地址栏或[新标签页 omnibox](/model/quick-open#新标签页-omnibox) 中输入非 URL 文本时使用。

## Artifacts

- **Orca account**——登录（与 Orca Relay 同一账号体系）以发布和管理共享文件。
- **Allow publishing public artifact links**——**对新配置默认开启**；在此默认之前创建的配置保留其先前设置。设备级闸门：开启后，你、智能体和本机上的 `orca` CLI 可以上传最多 **10 MiB** 的 HTML/Markdown 并生成公开查看链接。关闭不会删除既有链接。
- **Show Artifacts** / 侧边栏快捷方式——打开 Artifacts 列表，搜索、预览、复制或删除账号拥有的链接。可用过滤器和可排序列表列查找 artifact，也可选中多个进行批量删除。
- **Ask Before Deleting Artifacts**——断开公开链接前的可选确认。
- 从打开的本地 HTML 页面或 Markdown 编辑器用 **Share as artifact** 分享，或经由 `orca artifacts …`。参见 [CLI 参考 → Artifacts](/cli/reference#artifacts)。

## Integrations

- GitHub——使用运行 Orca 的机器上的 `gh` CLI 登录（在[远程 Orca 服务器](/remote-servers)上，请在服务器上运行 `gh auth login`）；没有需要批准或撤销的 Orca OAuth 应用。需要 `repo`、`read:org` 与 `project` 作用域。参见 [GitHub 错误排查](/github-errors)。
- Linear API token。
- Jira——Cloud（邮箱 + API token）或自托管 Server/Data Center（PAT 或用户名/密码）。参见 [Jira 事项抽屉](/review/jira)。
- Bitbucket Cloud——用 **Email & API token**（默认）或 **Access token** 进行 **Connect**。Orca 会在保存前验证凭据。`ORCA_BITBUCKET_*` 环境变量优先，并会隐藏 Connect / Disconnect。保存的凭据留在本机——在[远程 Orca 服务器](/remote-servers)上，请改为在服务器上设置这些环境变量。参见[托管审查](/review/github)。
- MiniMax——粘贴 MiniMax 会话 cookie（来自 `platform.minimax.io/console/usage`），为 MiniMax CLI 启用本地用量和限流追踪。可选的 group ID 和用量模型字段会覆盖从 cookie 取到的默认值。

## Notifications

- 在设置的主机选择器中选择一台已配对的服务器，即可查看并修改它为其智能体和终端发送的通知，包括手机推送。较旧的服务器必须先更新才能编辑这些开关。本地声音与按机器的控制作用于本机。参见[通知与收件箱](/notifications#按机器)。
- 智能体完成：系统、声音、chip。
- 每个类别独立的自定义桌面通知声。
- **Machines**（机器）——选择哪些机器可以在本机上显示通知（本机、SSH 目标、已配对的 Orca 服务器）。已配对服务器的开关也覆盖经由它完成的工作；新添加的机器仍会通知。参见[通知与收件箱](/notifications#按机器)。
- PR 检查失败。
- 有可用更新。

## Voice

- **Enable Voice Dictation / Set up**（启用语音听写 / 设置）——需要麦克风权限（macOS 可能会打开"隐私与安全性"）。当没有可用的模型时，Voice 会为你的语言推荐一个端上模型；**Set up** 会选择并下载它、请求麦克风权限并启用听写。既有的本地模型下载可能需要更新；在依赖离线听写之前，请从 Voice 设置或听写胶囊启动一次。
- **Microphone**——选择听写使用的输入设备。默认为系统麦克风；不想用系统默认时选择具体设备（例如耳机）。所选麦克风被拔出或缺失时，Orca 会回退到系统默认并显示一条非阻塞提示。
- **Test**（测试）——录制并回放一段麦克风采样。语音模型就绪后，Orca 还会显示它的转录文本。
- **Stop After Silence**（静音后停止）——在 Voice → Input 下选择 30 秒、一分钟、两分钟或 Off。听写停止时，Orca 会保留已捕获的文本。
- **Dictation mode**——**Toggle**（按快捷键开始/停止）、**Hold**（按住快捷键说话）或 **Auto**（按住说话，点按切换）。
- **Dictation language**（听写语言）——选择 Whisper、SenseVoice 与 OpenAI 听写模型使用的语言。
- **Speech Model**——下载/选择端上模型，或粘贴 API key 后使用云端 OpenAI 模型：
  - **Parakeet TDT v3**（推荐）——多语言欧洲语言，离线。
  - **Parakeet TDT v2**——英语，更快。
  - **Parakeet Unified EN**——仅英语流式；在 Voice 设置中下载。
  - **Nemotron 3.5**——实时输出文字的流式转录。
  - **Zipformer** 系列——中英双语流式；流式 ZH；**Zipformer Streaming KO**（韩语）。**Zipformer Streaming EN** 不再提供；既有选择会转移到 Parakeet v2，你可能需要下载它。
  - **Paraformer Bilingual**——中文方言 + 英语。
  - **Parakeet TDT-CTC JA**——日语。
  - **SenseVoice**——中 / 英 / 日 / 韩 / 粤语，自动语言检测。
  - **Whisper Tiny**——90+ 种语言，精度较低。
  - **GPT Transcribe**——云端；需要同一窗格下填入 OpenAI key。已保存的 GPT-4o mini 或 GPT-4o Transcribe 选择会转移到它，因为 OpenAI 将于 2027-02-26 停用那两个模型。
- 你还可以配置 OpenAI 兼容的转录服务、选择端上模型是否使用 GPU、添加个人或仓库词表，以及移除填充词。
- 启用语音后，Orca 会在你第一次听写之前预载端上语音模型。用 **Unload Speech Model** 选择何时释放这部分内存。
- **AI cleanup**（AI 清理）为可选且默认关闭。它可以在插入前修正标点和口语化修改，并会在把听写文本、词表和指令发送给你所选的智能体之前先询问。如果清理失败或超时，Orca 会插入原始文字。
- 听写过程中，听写胶囊会显示已确认和待定的词语，并允许你完成或取消（toggle 模式下工具提示还会显示听写快捷键）。端上听写会在你停顿时逐短语插入。转录失败时可以重试这段录音。正在听写时按 Enter 或 Send 会等词语就绪后再发送。你也可以用 Toggle 或 Auto 模式向[浏览器](/browser/overview)中获得焦点的输入框听写；Hold 模式无法检测页面内的按键释放。

## SSH

- SSH worktree、目标、口令（passphrase）、默认身份文件，以及批量主机管理。选中多台主机即可一起 **Test** 或 **Remove**；从 OpenSSH 配置清单中移除的主机会保持移除状态，直到你选择 **Restore removed hosts…**。
- 高级：代理 / 跳板主机；**Reuse SSH connection for faster setup**（系统 OpenSSH 多路复用；默认开启）；**Reconnect on launch**；按主机的 **Allow this host's orca CLI to control Orca**。
- **Orca on your SSH hosts**（SSH 主机上的 Orca）——Orca 会在每台 SSH 主机上安装并运行自己的托管服务器并保持更新；可查看其版本与终端，对每一台执行 **Update**、**Roll back**、**Recover** 或 **Stop…** / **Forget…**。每台 SSH 主机都运行在这个托管服务器上——旧的 Runtime 选择器已移除，无法运行它的主机会显示原因且不会连接。参见 [SSH worktree](/ssh)。
- Kerberos 主机：OpenSSH 配置中的 `GSSAPIAuthentication` 驱动系统 OpenSSH 认证（参见 [SSH worktree](/ssh)）。

## Remote Orca Servers

- 在同一份服务器列表中配对并连接远程 Orca 运行时。用 **Add server** 粘贴访问链接、在 SSH 主机上安装，或配置 Cloud VM；每行显示其状态，并把较少用的操作收进 **⋯** 菜单。
- 在 **Share this computer** 下把本桌面应用宣告为服务器，并创建可撤销的访问链接。
- 为已配对的移动端主机设置本桌面端的 **Machine name**；留空则使用检测到的计算机名。参见[移动伴侣应用](/mobile#配对)。
- 在设置的主机选择器中选择一台已配对的服务器，然后打开 **Mobile**，为该服务器生成手机配对二维码并撤销其已配对的手机。relay 配对要求该服务器已登录 Orca；仅本地配对使用服务器的网络或 Tailscale 路径。
- 为服务器路由的项目、终端和提供商检查选择高级默认运行时（**New projects open on**）。

## Shortcuts

- 完整键位表——每个绑定都可重映射。
- Toggle Sleeping Workspaces 出厂未绑定；想给侧边栏的休眠 worktree 过滤器一个直接快捷键，可在此分配。
- **Toggle Child Workspaces** 出厂未绑定；在此分配后，可显示或隐藏父 worktree 嵌套的子项，与点击其 **N children** 徽标效果相同。它作用于悬停的 worktree，没有悬停时作用于活动的 worktree。
- **Toggle Workspace Board** 出厂未绑定；在此分配后，可用一个快捷键开关 Workspace Board。`workspace.openBoard` 的既有绑定继续有效。
- 关闭所有编辑器标签页，默认为 macOS 上的 `Cmd+Option+W` 和 Windows / Linux 上的 `Ctrl+Alt+W`。
- **标签页导航默认值（新安装）**：跨所有类型的下一个/上一个标签页为 `Cmd+Shift+]` / `Cmd+Shift+[`（Linux/Windows 上为 Ctrl）。同类型的下一个/上一个为 `Cmd+Option+]` / `Cmd+Option+[`。上一个最近标签页为 `Ctrl+Tab`。既有安装保留 `~/.orca/keybindings.json` 中的自定义覆盖。
- **Switch between Chat UI and terminal**（在 Chat UI 与终端之间切换）在受支持的智能体标签页中默认为 macOS 上的 `Cmd+Shift+J` 和 Windows / Linux 上的 `Ctrl+Shift+F11`。可在此重映射或移除其绑定。既有自定义快捷键保留其按键组合。在 Windows / Linux 上，当 **Search everything** 未占用 `Ctrl+Shift+J` 时它也可用于切换；在终端输入中则遵循终端优先的快捷键策略。
- **Add Review Note** 默认为 `Cmd+Shift+A`（macOS）/ `Ctrl+Shift+A`（Windows / Linux）；可重映射。
- **Send Review Notes to Agent** 出厂未绑定；在此分配后，无需鼠标即可为活动 worktree 的 diff 批注打开发送菜单。

## Repository

- 每仓库的基准引用和钩子。
- worktree 创建时自动运行的命令。
- 侧边栏的仓库图标：选择图标、可搜索的完整 emoji 选择器、上传图片、网站 favicon 或 GitHub 头像，再选预设或自定义的十六进制徽标色。
- 提交信息、PR 详情和分支名的 Source Control AI 覆盖。参见[按仓库定制的 AI 操作配方](/review/commit-push#按仓库定制的-ai-操作配方)。
- **MCP servers**——为本仓库逐个开启或关闭该主机的服务器，并查看仓库自己的 `.mcp.json` 定义的服务器。参见 [MCP 服务器 → 在仓库里与对 Bot](/agents/mcp-servers#在仓库里与对-bot)。
- **Worktree Shared Paths**——从主检出物化到每个新 worktree 的 gitignored 路径（macOS 上尽可能 APFS clone-copy，否则符号链接）。与检入仓库的 `orca.yaml` 中的 `worktree.sharedDirectories` 和 `.worktreeinclude` 互补（参见 [Worktree](/model/worktrees)）。

## Floating Workspace

- **Enable Floating Workspace**——用于**不**绑定仓库 worktree 的终端、浏览器和 markdown 标签页的全局界面。可以像在工作区中一样使用标签页行与分屏窗格。
- **Terminal Directory**——新浮动终端标签页的起始目录（`~` = 主目录）。
- **Toggle Button Location**——浮动工作区开关出现的位置；无论按钮放在哪里，键盘快捷键都有效。

## Plugins

- 打开 **Settings → Plugins**，使用状态栏的右键菜单，或在文本框之外按 `Cmd-Option-X`（macOS）/ `Ctrl-Shift-Y`（Windows / Linux）。浏览目录，按类别或安装状态过滤，启用或禁用已安装的插件。
- 插件可以添加主题、图标主题、语法高亮、自定义编辑器、面板、命令、语言包、VM 配方等能力。你也可以添加 git marketplace 源，并管理、更新或回滚已安装版本。
- 插件系统默认开启。安装插件——包括通过 `orca://plugins` 链接——会打开一个审查界面。会运行代码的插件需要在安装前征得你的同意；一旦批准，它们对你的计算机拥有完整访问权限。只安装你信任的插件。插件 worker 运行在本机；SSH 工作区上的操作仍经由 Orca 路由。

## Experimental

- [活动页](/activity)——Slack 风格的智能体事件 worktree 动态。
- 紧凑 worktree 卡片——在布局仍处实验阶段时，隐藏侧边栏中冗余的第二行。
- [智能体休眠](/agents/hibernation)——暂停闲置的后台智能体，重新打开时自动恢复。
- **Agent Dashboard**——不再提供给新用户；只有你已经开启过它时这里才会出现该开关。Needs You / Working / Done 智能体的看板（可选 Idle），外加搜索和项目/工作区/PR 过滤；窗口内打开或弹出打开。**Show idle agents** 位于仪表盘的看板设置控件上，不在这里。参见[智能体与会话](/model/agents-sessions#智能体仪表盘)。
- **Browser extensions**（浏览器扩展）——重启后允许在本地浏览器配置中使用 Chrome Web Store 扩展。参见[每 worktree 浏览器 → Chrome 扩展](/browser/overview#chrome-扩展)。
- **Cloud VM**——为仓库自有的按需环境（云沙箱、VM 或本地 Docker）显示安装控制和工作区 **Run on** 目标。安装指南和配方安装位于这个实验开关之下。参见 [Orca 的运行方式](/ways-to-run#4-云-vm每工作区环境)。
- 尚未稳定的功能——行为可能变化。
