# B5 锚点映射——cookbook.md（B5 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/cookbook.md（933 行）：H1 `ai-memory cookbook` 落进 frontmatter title「ai-memory 使用食谱（cookbook）」，H1 不在正文重复。中文成品 443 行，24 个 ## 节 + 2 个 ### 节、1 张 9 行表、21 个代码块（内含 CLI 清单与 bash 函数，`#` 注释已译、命令与 YAML 正文保留英文）、4 处 recipe 引言块引（上游 mock 引例 2 行合译为 1 行，无跳段；规范化逐节块计数 27 节全部对齐）。标题保留上游行内代码写法（`--yolo`、`--jail`），slugger 去反引号后与上表锚点一致。
链接处理：既有页 slug 直连——`/architecture/`、`/install/`（含 `#macos-菜单栏应用`）、`/usage/`（含 `#压缩后重载上下文`，实测 usage.md `### 压缩后重载上下文`）、`/auto-improvement-loop/#用户纠正`、`/agent-messaging/`（含 `#操作者决策靠-subject-与-body`，取自 B5 agent-messaging.map.md）、`/marker-file/#把捕获路由到另一台服务器server`（取自 B2 marker-file.map.md）、`/companion-crates/`、`/users/`、`/macos/`。本同步未落地但清单内页 slug 直连（不带锚点，落地后无需改）：`/programmatic-memory/`、`/external-lifecycle/`、`/cross-project-profile/`、`/diagnostics/`、`/design-yolo-safety-ai-jail/`（design 系）。清单外目标一律上游 GitHub 绝对链接：`managed-workstreams.md`（blob，含 `#degraded-offline-launches`）、`companions/ai-memory-importer|ai-memory-wikisync`（tree）、wikisync README 行尾符小节（blob + `#preserve-page-line-endings-in-git`）、`ai-jail` 仓库；页内自链 `#coming-from-agentmemory` 重算为 `#来自-agentmemory`。

## What ai-memory is, in one paragraph | 一段话说清 ai-memory 是什么 | 一段话说清-ai-memory-是什么
## Recipe: use ai-memory as your tool's memory | 食谱：把 ai-memory 用作你工具的记忆 | 食谱把-ai-memory-用作你工具的记忆
## Everyday tasks (through your agent, over MCP) | 日常任务（经你的智能体、走 MCP） | 日常任务经你的智能体走-mcp
## Recipe: keep a rule a project must follow | 食谱：让项目守住一条必须遵守的规则 | 食谱让项目守住一条必须遵守的规则
## Recipe: stop the agent repeating something you rejected | 食谱：别让智能体重复你否决过的做法 | 食谱别让智能体重复你否决过的做法
## Recipe: notice when a page's code has changed | 食谱：发现某页对应的代码已经变了 | 食谱发现某页对应的代码已经变了
## Recipe: stop re-explaining your habits in every new project | 食谱：不必在每个新项目里重新解释你的习惯 | 食谱不必在每个新项目里重新解释你的习惯
## Recipe: have a project read a specific document before implementing | 食谱：让项目在实现前先读指定的文档 | 食谱让项目在实现前先读指定的文档
## Recipe: import an existing knowledge base (e.g. OKF norms/laws/specs) | 食谱：导入既有知识库（如 OKF 规范/法规/规格） | 食谱导入既有知识库如-okf-规范法规规格
## Recipe: bootstrap many repositories at once | 食谱：一次引导多个仓库 | 食谱一次引导多个仓库
## Coming from agentmemory | 来自 agentmemory | 来自-agentmemory
## Recipe: mirror a team wiki into the repository (team wiki sync) | 食谱：把团队 wiki 镜像进仓库（团队 wiki 同步） | 食谱把团队-wiki-镜像进仓库团队-wiki-同步
### Keep it in step after merges and in CI | 合并与 CI 之后保持同步 | 合并与-ci-之后保持同步
## Recipe: control what gets kept, aged, or consolidated | 食谱：控制什么被保留、老化或整编 | 食谱控制什么被保留老化或整编
## Recipe: long sessions on a small context window | 食谱：小上下文窗口上的长会话 | 食谱小上下文窗口上的长会话
## Recipe: two agents / two repos working together | 食谱：两个智能体／两个仓库协同 | 食谱两个智能体两个仓库协同
## Recipe: ask an operator to decide | 食谱：请运维来做决定 | 食谱请运维来做决定
## Recipe: several accounts or an external launcher | 食谱：多个账号或外部启动器 | 食谱多个账号或外部启动器
## Recipe: run an unsupervised agent safely (`--yolo` + ai-jail) | 食谱：安全运行无人监督的智能体（`--yolo` + ai-jail） | 食谱安全运行无人监督的智能体--yolo--ai-jail
### Issuing a least-privilege token for `--jail` on a solo server | 在单人服务器上为 `--jail` 签发最小权限 token | 在单人服务器上为---jail-签发最小权限-token
## Recipe: capture only some repositories | 食谱：只捕获部分仓库 | 食谱只捕获部分仓库
## Recipe: skip hook capture on automated runs | 食谱：自动化运行跳过钩子捕获 | 食谱自动化运行跳过钩子捕获
## Recipe: send different repositories to different servers | 食谱：不同仓库发往不同服务器 | 食谱不同仓库发往不同服务器
## Recipe: run the server on a Mac | 食谱：在 Mac 上运行服务器 | 食谱在-mac-上运行服务器
## From the terminal (CLI) | 从终端（CLI） | 从终端cli
## When it isn't doing what you expect | 当它不符合你的预期时 | 当它不符合你的预期时
