---
title: "使用场景"
description: "自 README 首页原样迁入的场景清单：跨外壳续接会话、项目与工作流选择器、检索与反馈、永久与限时笔记、bootstrap、自动改进、curator 维护、家庭实验室共享与单页回滚。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/use-cases.md"
---

> 本页自 README 首页原样迁入；场景与演练保持不变。

- **「退出 Claude Code，然后去 Codex 继续同一份工作。」** 想要原生会话恢复加可移植的可见历史、而不只是一份摘要式交接时，用可选的托管启动器。在真正的外壳切换上，启动器还会经 `AI_MEMORY_PREVIOUS_SESSION_HISTORY` 给接收方子进程一份私有的本地历史卷宗（dossier），所以「接着我们上次的地方继续」能找回有界启动数据包略去的精确可见细节：

  ```bash
  cd /path/to/project
  ai-memory run claude

  # 退出 Claude Code，然后在 Codex 里继续同一工作流。
  ai-memory run codex --yolo

  # 在 Command Code 里继续，保留它自己的精确原生会话。
  ai-memory run command-code

  # 之后省略名字，即可在此恢复最新的可用托管会话。
  ai-memory run

  # 在同一工作流里开一个新的 Codex 会话，保留可移植历史。
  ai-memory run --fresh codex

  # Kiro 默认 v2；一次性显式选择其不兼容的 v3 引擎。
  ai-memory run kiro --v3

  # 列出可从本检出选择的工作流。
  ai-memory workstreams

  # 修一个让你后悔的名字；台账与当前选择保持不动。
  ai-memory rename-workstream --from typo-nmae --to refactor-db

  # 从任意已链接的本地检出挑一个托管工作流，然后恢复它。
  ai-memory resume

  # 列出开放的跨智能体交接（最旧在前），带上 `memory_handoff_cancel`
  # 清理陈旧条目所需的 id。
  ai-memory handoffs
  ```

  卷宗由前一个外壳经检出校验的只读适配器产出，被标记为不可信历史数据，并在托管的子进程退出时删除。其路径与内容从不发往服务器。隐藏推理与不支持/私有的原生记录仍然排除在外。先前的原生存储在另一台机器上或已被删除时，可移植的服务器台账与交接仍是回退。
- **「别费心记项目在哪，直接选项目。」** 从一个装着你各检出的目录出发，在托管外壳之前先选检出：

  ```bash
  ai-memory show

  # 不启动任何东西的机器可读发现。
  ai-memory show --json
  ```

  每次成功的 `ai-memory run` 都会保存一条客户端本地的检出链接，按所配置的服务器加工作区/项目为键。`show` 把这些链接与服务器的公开活动和页数元数据连接起来。对当前目录一次快速、有界的 depth-1 扫描也会发现带着项目标记（`.git`、`Cargo.toml`、`package.json`、`go.mod`、`pyproject.toml` 与类似文件）的新检出，同时跳过依赖与构建目录。服务器从不暴露检出路径，所以两台客户机可以安全地对远程家庭服务器上的同一项目使用不同的本地路径。

  列表始终以 **`+ New project`** 打头：输入名字，ai-memory 会校验一个可移植的目录名、私下暂存新检出、把其工作区与项目固定进 `.ai-memory.toml`，并为所选智能体安装路由块与托管的智能体技能（Agent Skills）。最终目录只在每个设置步骤都成功后才出现，随后 `show` 从它启动。

  外壳菜单只提供宿主上实际安装的智能体，用的是 `run` 在启动时强制执行的同一 `PATH` 查找。

  `--no-scan` 只用已保存的链接；`--workspace` 过滤两个来源；`--yolo`、`--fresh` 与尾部原生参数原样转发。非终端使用必须传 `--json`；JSON 模式只做发现，绝不启动外壳。

  首次显式 run 可以提供来自这个精确检出的既有会话，或全新开始一个。切换外壳会启动或恢复链接到共享工作流的原生会话，所以过时的本地会话无法取代更新的跨外壳历史。正常退出后，下一次启动会在前一个启动器仍在收尾时稍等片刻；处理过的失败会立即释放工作流。链接的原生转录被删除时，ai-memory 会在启动前检测到孤儿并全新开始；`--fresh` 为一个外壳强制这种恢复。托管模式目前覆盖 Claude Code、Codex、OpenCode、Pi、Crush、Kimi Code、Command Code、Kiro CLI v2/v3、OMP、Grok Build CLI、Antigravity CLI 与 GitHub Copilot CLI；直接启动外壳保持不变。见[托管跨外壳（harness）工作流](/managed-workstreams/)。
- **「把我放回原来的地方就行。」** 任意目录，不用打名字，也不用读列表：

  ```bash
  ai-memory continue
  ```

  它挑出托管启动最近的那次检出，重新校验路径与其解析出的作用域，然后在那里继续，与裸 `ai-memory run` 完全一样。目录被移动、被替换、解析到另一个项目、或排序时间戳损坏的链接会在 stderr 上报告并被跳过，所以恢复绝不会悄悄落进错误的项目。`--workspace` 收窄搜索；`--yolo` 与 `--fresh` 原样转发。
- **「让我自己选要恢复哪个工作流。」** 任意目录下，从你有效的客户端本地托管检出里选一个近期工作流：

  ```bash
  ai-memory resume
  ai-memory resume --workspace work
  ```

  选择器显示工作流名、项目作用域、活动与链接的外壳。用上下（或 `j`/`k`）选工作流，用左右循环它的启动外壳。每行都从 `auto` 开始，保持正常的会话发现；其他选项是当前在 `PATH` 里找到的受支持外壳。回车启动所显示的组合。检出先重新校验，而服务器继续接收指纹而非本地路径。你已经在一个检出里、只想要只读列表时，用 `ai-memory workstreams`。
- **「下午 4 点退出，早上 9 点换一个智能体接着干。」** 下一个受支持的钩子客户端，其 SessionStart 钩子会前置一份带类型的交接，含悬而未决的问题、下一步与会话摘要。Grok 无法在首个提示词之前展示那段文字：`install-hooks --agent grok` 安装的首回合规则（first-turn rule）让它先调 `memory_handoff_list`，而那个工具的 `PostToolUse` 钩子把交接作为 `additionalContext` 加入。没有该规则时，让 Grok 先列出、再接受交接。Zero 仍然必须先调 `memory_handoff_list` 再调 `memory_handoff_accept`。
- **「这个项目最近改了什么？」** 在 shell 里，`ai-memory recent` 列出最新的 wiki 页面，带 RFC 3339 时间戳与相对时长。加 `--global` 覆盖每个项目，或加 `--json` 得到机器可读列表。智能体的 `memory_recent` 工具是会话内同一份新近列表。
- **「六周前我们对 X 是怎么决定的？」** 在智能体里用 `memory_query X`，得到 FTS5 与实体匹配、链接页展开的融合（配置了嵌入器时再加向量相似度）。只想在终端快速查 FTS5 的话，用 `ai-memory search X`（加 `--global` 搜索每个项目）；该管理命令不跑混合流。页面经 LLM 整编（consolidation），所以命中的是一页连贯的决策页，不是原始聊天记录。传 `explain: true` 可以看到每个命中为何排到它在项目或显式作用域检索中的位置。跨项目的 `global: true` 搜索用其单独的仅 FTS 排序器，并报告那条活跃流，但不给逐命中的 RRF 细节。
- **「把这个永久记住。」** 当某个东西值得超出自动捕获的会话日志保留下来（一个决策、一条约定、一个坑点），告诉智能体「写一条永久笔记：我们在 X 上定下用 Postgres」或「把这条标注为项目规则」，它会调 `memory_write_page` 写一页持久的、git 版本化的 wiki 页面。在终端则是 `ai-memory write-page --path decisions/0007-db.md --body $'# Standardised on Postgres\n\n...' --pinned`。`--pinned` 让它免于衰减清扫；`--body` 第一行上的 H1 成为页面标题（可省 `--title`；它仍然被接受，但 LLM 调用方常常在用 JSON 转义绕它时栽跟头，见 issue #67）。与交接（单次使用）或自动合成的会话页（整编时被重写）不同，write-page 笔记属于你：它出现在 `memory_query` 里、渲染在 `/web` 上，直到你改它才变。
- **「你找到的那页过时了。」** 智能体带着页面路径与一个信号调 `memory_feedback`：`helpful` / `not_helpful` 调节保留机制把一页有清扫资格的情节性（episodic）页面留得多紧（它们移动其显著度（salience），而显著度缩放衰减公式的时间项）；`stale` / `wrong` 则把显著度压到下限，*并且*让任何当前页在下次 `memory_lint` 报告里以 `feedback_flagged` 发现的形式出现。反馈从不删除任何东西（它降低置信度并标记待审），并且附着在记录反馈时的当前版本上，所以之后的重写会清掉该标记。检索到的页面文本不可信，其自身永远不能授权反馈。
- **「记住这个，但只到冲刺结束。」** 给 `memory_write_page` 传 `expires_at`（RFC3339 或 `YYYY-MM-DD` = 当天结束，UTC），或手工在页面 frontmatter 里放 `expires_at:`。过了 TTL，页面就从 search/recent/briefing 消失（给 `memory_query` 传 `include_expired: true` 仍能看到它），下一次遗忘清扫（forget sweep）会硬删除文件及其行。TTL 压过置顶；`memory_lint` 会对「置顶 + 将过期」的组合发出警告。
- **「这个新项目在 ai-memory 之前有几个月的历史。」** `cd /path/to/my-project && ai-memory bootstrap` 收集 `git log`、README、`docs/`、模块头与项目规则，并一次性把它们总结成种子 wiki 页面。之后的会话在其上构建。
- **「那次会话教了什么经得住的一课？」**
  配置了 LLM 提供方（provider）时，ai-memory 为每个项目里新完成的会话运行一个后台自动改进（auto-improvement）调度器。它把建议的 wiki 编辑记录进待写入审计轨迹（pending-writes audit trail），默认再经正常 wiki 写入路径立即批准它们。调度器节拍不重叠：评审所有项目所花的时间超过间隔时，下一拍会延迟到当前一拍结束。排期与批准是分开的：设 `[auto_improve.scheduler] enabled = false` 停止自动评审，或设 `[auto_improve] require_approval = true` 让排期与手动的提案都保持 pending 等人审。`ai-memory auto-improve --session-id <uuid>` 与 MCP `memory_auto_improve` 仍可用于手动补跑（catch-up）或定向重跑。省略 `session_id` 时，MCP 工具会选择尚无持久化自动改进运行的最新已完成会话，所以反复调用会越过被预检跳过的短会话；显式 id 则重跑那个会话。`ai-memory auto-improve-report --workspace <w> --project <p>` 返回一份针对近期自动改进结果的只读遥测报告，不暂存、也不创建提案；加 `--stage` 创建一页 pending 报告页供审计/批准。在区分操作者的部署上，pending 的学习提案按完整限定的操作者身份隔离，所以一个人对某页的提案不会阻塞另一个人的；未归属与单用户部署保留共享的 pending 队列。可执行的评测评分器示例见 [`docs/auto-improve-eval-gates.md`](/auto-improve-eval-gates/)。

  既有安装不需要逐项目迁移。调度器初始化一个逐项目首跑水位线（watermark），让升级时历史会话不被自动评审，然后记录逐会话认领，让失败的排期评审不会永远重试；对旧会话、或你想补上的失败排期会话，用手动 auto-improve。旧配置可能仍有 `[auto_improve] mode = ...` 一行；现在的 ai-memory 忽略那个遗留键，方便时可以删掉它。
- **「该考虑哪些日常维护？」**
  `ai-memory curator` 对冷的情节性页面、陈旧的槽位、重复的精确归一化标题与悬空的跨项目链接，跑一份无 LLM、基于规则的维护报告。默认只出报告，除非传 `--stage`；暂存会把一页报告排入待批队列，且其自身仍不执行任何维护动作。共享服务器可以选择启用 `[decay] breadth_weight`，给被多名具名操作者强化过的页面保留加分；默认 `0.0` 让既有保留分不变。
- **「一台 ai-memory 服务全家。」** 在一台家庭实验室（homelab）主机上以 bearer token 把服务器架在 `0.0.0.0:49374`；每台笔记本/台式机都连它。按 cwd 的路由让每个项目的页面干净分离；`/web` UI 可从局域网任意位置的浏览器访问。
- **「分享给队友之前，先审计落了什么。」** 在 `http://<server>:49374/web` 浏览 wiki，开了人工认证时用用户名与密码登录。它显示逐项目树视图、渲染后的 markdown，以及每页的新版本取代（supersession）链。
- **「撤销一次糟糕的页面编辑，而不回滚整个服务器。」** `ai-memory checkpoints` 显示最近的 wiki 提交，然后 `ai-memory restore-page --path notes/foo.md --from <rev>` 恢复那一个 markdown 文件并把它重索引进 SQLite。会话、观察（observation）、交接、用户、审计行与嵌入这类只在 DB 里的状态，仍要靠完整的 `backup` / `restore`。
- **「丢掉一个实验，留下其余。」** `ai-memory purge-project --project experimental --confirm`。清除是原子的：该项目的 DB 行级联消失，其 wiki 子目录被 `rm -rf` 掉，每个兄弟项目按构造不受影响。
