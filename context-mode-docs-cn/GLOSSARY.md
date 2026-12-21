# GLOSSARY — contextmode.ai 汉化术语表

源站：https://contextmode.ai/（Context Mode 商业官网：Gateway 托管服务 + Engine 免费插件）。
本表是全部翻译批次（子代理）的注入材料与终检 grep 清单。

## 一、排版铁律（每页适用）

- 中文全角标点：，。：；？！、（）""——
- 中英文 / 中文与数字之间一个半角空格；代码内保持半角
- 引号统一 ""（不用「」）；破折号——不带空格
- 粗体闭合 `**` 前不留全角标点（句读/括注移出粗体）
- 不译：代码块、命令、CLI 子命令、环境变量、配置键、API 方法名、路径、报错原文、邮箱地址、价格数字
- URL / 邮箱 / 代码 token 一律原样保留，不改写路径

## 二、产品与特性名（不译名单 + 首现附注）

| 英文 | 处理 |
|---|---|
| Context Mode | 不译（产品名） |
| Context Mode Gateway | 不译，首现可作「Context Mode Gateway（托管网关服务）」 |
| Context Mode Engine | 不译，首现可作「Context Mode Engine（免费插件）」 |
| Claude Code / Claude Desktop / Codex / Codex Desktop / T3 Code / OpenCode / Pi / Gemini CLI / Qwen Code / Copilot CLI / Kiro / ZCode / OMP / VS Code | 不译 |
| LiteLLM / Azure AI Gateway / Cloudflare / Workers / Durable Objects / workerd / Rivet / TAU3 / Clef / Slipstream | 不译（博客与对比页专有名词） |
| Standard（套餐档名） | 不译 |
| `/ctx-doctor` `/ctx-stats` `/ctx-upgrade`、`npx @context-mode/cli`、`context-mode setup` 等命令 | 不译 |
| `OPENAI_API_KEY`、`x-cm-device-key`、`~/.context-mode`、`context.db` | 不译 |
| llms.txt / llms-full.txt | 不译 |

## 三、核心术语（意译定稿）

| 英文 | 中文 |
|---|---|
| coding agent | 编码智能体 |
| agent | 智能体 |
| context window | 上下文窗口 |
| context saving | 上下文节省 |
| fold / folded | 折叠（工具输出在模型读取前先行折叠） |
| Code Mode | 代码模式 |
| Active Context | 活动上下文 |
| Recall | 召回 |
| Memory | 记忆 |
| Skills | 技能 |
| Search | 搜索 |
| Session resume | 会话续接 |
| Protect | 保护（Protect 规则 → 保护规则） |
| Instructions | 指令 |
| standing instructions | 常设指令 |
| sandbox | 沙箱 |
| index（SQLite 索引） | 索引 |
| compaction / compact | 压缩（上下文压缩） |
| gateway | 网关 |
| tool output | 工具输出 |
| tool call | 工具调用 |
| device key | 设备密钥 |
| base URL | base URL（不译） |
| endpoint | 端点 |
| policy | 策略 |
| rules | 规则 |
| thread | 线程 |
| facts | 事实 |
| two clocks | 双时钟 |
| token | token（不译） |
| usage | 用量 |
| spend | 开销 |
| plan | 套餐 |
| request | 请求 |
| prompt caching | 提示词缓存 |
| prompt cache | 提示词缓存 |
| paired runs | 配对运行 |
| going direct | 直连 |
| saving rate | 节省率 |
| median | 中位数 |
| pre-registered | 预登记 |
| heldout | 留出集 |
| benchmarks | 基准测试 |
| landscape | 生态格局 |
| agent firewall | 智能体防火墙 |
| hosted | 托管 |
| self-host / self-hosting | 自托管 |
| control plane | 控制面 |
| uptime | 在线率 |
| session | 会话 |
| journal | 日志 |
| resume | 续接 |
| compaction point | 压缩点 |
| guardrails | 防护栏 |
| visibility | 可见性 |
| use case | 用例 |
| onboarding | 上手 |
| workflow | 工作流 |
| pipeline | 流水线 |
| telemetry | 遥测 |
| source-available | 源码可得 |
| free tier / free plan | 免费档 |

## 四、全站 UI 文案定稿（导航/页脚/按钮——必须逐字一致）

| 英文 | 中文 |
|---|---|
| Products | 产品 |
| Solutions | 解决方案 |
| Resources | 资源 |
| Save | 节省 |
| Remember | 记忆 |
| Control | 控制 |
| By goal | 按目标 |
| By team | 按团队 |
| More products | 更多产品 |
| Open source | 开源 |
| Docs | 文档 |
| Pricing | 定价 |
| Blog | 博客 |
| Use cases | 用例 |
| Benchmarks | 基准测试 |
| Quick start | 快速开始 |
| Learn | 学习 |
| Evidence | 实证 |
| Community | 社区 |
| Sign in | 登录 |
| Get started free | 免费开始 |
| Get started | 开始使用 |
| Contact sales | 联系销售 |
| Partner program | 合作伙伴计划 |
| Status | 状态 |
| Menu | 菜单 |
| Learn more | 了解更多 |
| Read more | 阅读全文 |
| Browse 18 use cases | 浏览 18 个用例 |
| All solutions | 全部解决方案 |
| Free plugin resources | 免费插件资源 |
| Free plugin use cases | 免费插件用例 |
| The free plugin | 免费插件 |
| Context Saving | 上下文节省 |
| Active Context | 活动上下文 |
| Session resume | 会话续接 |
| Protect for teams | 团队版保护 |
| Headless CI | 无头 CI |
| For large teams | 大型团队 |
| Developers | 开发者 |
| Startups | 创业团队 |
| Platform teams | 平台团队 |
| Security teams | 安全团队 |
| Engineering leaders | 工程负责人 |

### 导航/页脚描述句（逐字定稿——模板层批量回填，见 tools/apply-chrome.mjs）

| 英文 | 中文 |
|---|---|
| Tool output folded before the model reads it | 工具输出在模型读取之前先行折叠 |
| A script reads the data, only the answer comes back | 由脚本读取数据，只有答案回到上下文 |
| 200K, 500K or 1M of history per thread | 每条线程 200K、500K 或 1M 历史 |
| Long sessions that keep every step | 保留每一步的长会话 |
| Facts your agent learned, kept with two clocks | 智能体学到的事实，以双时钟保管 |
| The right skill, loaded when the task needs it | 合适的技能，在任务需要时加载 |
| Every prompt, command and output, findable | 每条提示、命令与输出，皆可检索 |
| Pick up where you stopped, on another machine | 从停下的地方继续，换一台机器也行 |
| Rules for what your agents may read, run and reach | 约束智能体可读、可运行、可访问的规则 |
| Standing instructions you write once | 一次写定的常设指令 |
| One endpoint between your coding agents and the model platform | 编码智能体与模型平台之间的统一端点 |
| The free plugin: a sandbox and index on your machine, in eleven coding agents | 免费插件：在你机器上的沙箱与索引，支持十一个编码智能体 |
| Cut agent spend | 削减智能体开销 |
| Where a session's tokens go | 一次会话的 token 去向 |
| Agent guardrails | 智能体防护栏 |
| Rules that stop risky calls before they run | 在风险调用运行之前将其拦下的规则 |
| Long sessions | 长会话 |
| A full day in one session | 一整天装进一条会话 |
| Shared context | 共享上下文 |
| Your own memory, in every session and on every machine | 你自己的记忆，在每条会话、每台机器上都在 |
| Team standards | 团队规范 |
| Team Protect rules. Skills stay each developer's own | 团队保护规则。技能仍归各开发者自有的 |
| Agent visibility | 智能体可见性 |
| What agents ran, what was blocked, what it cost | 智能体运行了什么、拦下了什么、花了多少 |
| Your agent in CI, with two env lines | 你的智能体进 CI，只要两行环境变量 |
| An agent that remembers your project | 记得你项目的智能体 |
| One bill, one policy | 一张账单，一套策略 |
| One command per machine, checked from a script | 每台机器一条命令，用脚本核验 |
| One agent policy on the gateway, with a log | 网关上的一条智能体策略，附审计日志 |
| See and control agent spend across the team | 看见并掌控全团队的智能体开销 |
| A yearly contract above Standard | Standard 之上的年度合约 |
| One policy for every agent | 每个智能体同一套策略 |
| Connect your agents with one command | 一条命令接好你的智能体 |
| Every command and what it writes | 每条命令及其写入内容 |
| One agent problem per page, and its fix | 每页一个智能体问题，附解法 |
| How Context Mode is built and what changed | Context Mode 如何构建，改了什么 |
| Paired runs against Claude Code going direct | 与 Claude Code 直连的配对运行对比 |
| Where tokens go and what Context Mode folds | token 去了哪里，Context Mode 折叠了什么 |
| Context Mode next to gateways and agent firewalls | 网关与智能体防火墙格局中的 Context Mode |
| Context Mode Engine, issues and releases | Context Mode Engine、issue 与发布 |
| Sell Context Mode to teams, earn per deal | 向团队销售 Context Mode，按单分成 |
| Every page as Markdown, for AI agents | 每页皆有 Markdown 版，供 AI 智能体使用 |
| Live uptime of every component | 每个组件的实时在线率 |
| Guides, data, source and Discord | 指南、数据、源码与 Discord |
| Test logs, issue triage, docs research | 测试日志、issue 分诊、文档调研 |
| Runs in your agent, on your machine | 跑在你的智能体里、你的机器上 |

## 五、页面标题定稿（与导航/页脚一致，正文标题必须对齐）

| 英文 | 中文 |
|---|---|
| How saving works | 节省原理 |
| Landscape | 生态格局 |
| Benchmarks | 基准测试 |
| Quick start | 快速开始 |
| Session resume | 会话续接 |
| Active Context | 活动上下文 |
| Context Saving | 上下文节省 |
| Code Mode | 代码模式 |
| Protect | 保护 |
| Instructions | 指令 |
| Recall | 召回 |
| Memory | 记忆 |
| Skills | 技能 |
| Search | 搜索 |

## 六、高频技术词补充（终检一致性问题）

| 英文 | 中文 |
|---|---|
| system prompt | 系统提示词 |
| tool server | 工具服务器 |
| schema | schema（保留，中文技术文档惯用原词） |
| pre-registration | 预登记 |

## 七、待定与终检补充

（终检发现分歧时回写此处）
