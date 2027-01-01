# B1 锚点映射：mcp-install（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 `-`、去全角标点）。

```
MCP install guide - additional clients | MCP 安装指南：更多客户端 | （H1，仅 frontmatter title，无页内锚点）
Custom lifecycle bridges | 自定义生命周期桥 | 自定义生命周期桥
Hermes Agent | Hermes Agent | hermes-agent
Cline CLI | Cline CLI | cline-cli
FreeBuff | FreeBuff | freebuff
Claude Code | Claude Code | claude-code
Cursor | Cursor | cursor
GitHub Copilot CLI | GitHub Copilot CLI | github-copilot-cli
Factory Droid | Factory Droid | factory-droid
VS Code GitHub Copilot | VS Code GitHub Copilot | vs-code-github-copilot
Zed | Zed | zed
Muse Code | Muse Code | muse-code
DeepSeek Harness (DSH) | DeepSeek Harness（DSH）| deepseek-harnessdsh
Check that DSH runs the hooks | 检查 DSH 是否真的在跑钩子 | 检查-dsh-是否真的在跑钩子
Prime Agent | Prime Agent | prime-agent
Claude Desktop | Claude Desktop | claude-desktop
Gemini CLI | Gemini CLI | gemini-cli
Qwen Code | Qwen Code | qwen-code
Qoder | Qoder | qoder
MiniMax Code | MiniMax Code | minimax-code
Junie CLI | Junie CLI | junie-cli
WorkBuddy | WorkBuddy | workbuddy
Antigravity CLI (`agy`) | Antigravity CLI（`agy`）| antigravity-cliagy
Zero (Gitlawb/zero) | Zero（Gitlawb/zero）| zerogitlawbzero
ZCode (z.ai) | ZCode（z.ai）| zcodezai
Swival CLI | Swival CLI | swival-cli
Grok Build CLI | Grok Build CLI | grok-build-cli
Devin CLI | Devin CLI | devin-cli
Kimi Code | Kimi Code | kimi-code
Command Code | Command Code | command-code
IBM Bob | IBM Bob | ibm-bob
Kiro CLI | Kiro CLI | kiro-cli
OpenClaw | OpenClaw | openclaw
Oh My Pi / OMP | Oh My Pi / OMP | oh-my-pi--omp
Pi | Pi | pi
Schema dialects for strict upstreams | 严格上游的 schema 方言 | 严格上游的-schema-方言
Compact 12-tool MCP profile (`core`) | 紧凑 12 工具 MCP profile（`core`）| 紧凑-12-工具-mcp-profilecore
After registering MCP - verify it works | 注册 MCP 之后——验证它能用 | 注册-mcp-之后验证它能用
When does the auto-handoff actually work? | 自动交接什么时候真的工作？| 自动交接什么时候真的工作
```

备注：
- 页内自引 `#claude-code`（Claude Desktop 状态行）按上表 `claude-code` 解析。
- 跨页链接里引用的 install.md 章节锚（`#hermes-agent-nous-research`、`#marketplace-plugins`、`#factory-droid`、`#meta-muse-code`、`#antigravity-lifecycle-hooks`、`#clients-without-an-install-mcp-writer`）因 install 页尚未同步这些章节，译文统一降级为页级链接 `](/install/)`；install 页同步批次落地后可回填中文锚点。
- `auto-scope.md#the-session-less-bridges-launch-scope` 同理降级为 `](/auto-scope/)`；`agent-messaging.md#mid-session-notices-for-claude-code` 降级为 `](/agent-messaging/)`（新增页，锚点未定）。
