# shannon-docs-cn 术语表

两列表：英文 → 中文。含「不译」名单。并行译者必须遵守；终检按此 grep 抽查。

## 不译名单

| 原样保留 | 说明 |
|---|---|
| Shannon / Shannon Lite | 产品名 |
| Keygraph / Keygraph Pro / Keygraph Enterprise | 公司与商业版名 |
| Claude / Claude Code / ChatGPT / OpenAI / Anthropic / xAI / Grok | 模型/厂商名 |
| MCP / CVE / SARIF / SBOM / SAST / SCA / RCE / XSS / SSRF / IDOR / SQLi | 技术缩写 |
| GitHub / GitLab / Bitbucket / Jira / Slack / Discord / LinkedIn / YouTube | 平台名 |
| Docker / Kubernetes / WSL2 / macOS / Windows / Linux / Homebrew / brew | 系统与工具 |
| Ollama / LM Studio / vLLM / Bedrock / Pi | 运行时/框架名 |
| npx shannon / shannon <subcommand> 等 | 命令与 CLI 原文 |
| `SHANNON_*` / 环境变量 / 配置键 | 代码身份 |
| OWASP Juice Shop / crAPI / vulnerable-dam / php2shell | 靶场/实验名 |
| XBOW / Aikido / Semgrep / SonarQube / GitHub Advanced Security | 竞品名 |
| AGPL-3.0 | 许可证 |
| cal.com / cal.com/team/keygraph/keygraph-technical-demo | 预约链接 |

## 术语对照

| 英文 | 中文 |
|---|---|
| pentest / pentesting | 渗透测试 |
| pentester | 渗透测试工具（指 Shannon 这类工具时） |
| continuous pentesting | 持续渗透测试 |
| agentic | 智能体（品牌语境「Agentic SAST」译「智能体 SAST」） |
| whitebox / white-box | 白盒 |
| blackbox / black-box | 黑盒 |
| exploit（名词） | 漏洞利用（PoC）；「working exploit」= 可运行的漏洞利用 |
| exploit（动词） | 利用 |
| finding | 发现项 |
| false positive | 误报 |
| validated | 已验证的 |
| scan / scanning | 扫描 |
| coverage | 覆盖面 |
| rules of engagement | 交战规则（测试授权边界） |
| authenticated testing | 认证测试 |
| logged-in state | 登录态 |
| source build | 源码构建 |
| workspace | 工作区 |
| resuming / resume | 恢复（扫描） |
| model key | 模型密钥 |
| AI provider | AI 提供方 |
| LLM gateway | LLM 网关 |
| internal registry | 内部制品仓库 |
| rate limit | 速率限制 |
| edition | 版本（产品版本） |
| Community Program | 社区计划 |
| Trust Center | 信任中心 |
| Code Security Posture | 代码安全态势 |
| Subprocessors | 子处理者 |
| DPA | 数据处理协议（DPA） |
| findings report | 发现项报告 |
| report | 报告 |
| target | 目标（被测应用） |
| production | 生产环境 |
| authorization | 授权 |
| mutative | 有改动性的（会写数据） |
| non-production | 非生产环境 |
| air-gapped | 物理隔离（air-gapped） |
| self-hosted | 自托管 |
| ticketing | 工单 |
| fix pull request | 修复 PR |
| retest | 复测 |
| repro | 复现 |
| proof-of-concept | 概念验证（PoC） |
| dependency | 依赖 |
| secrets scanning | 敏感信息扫描 |
| secrets | 敏感信息（密钥/凭据） |
| quick start | 快速开始 |
| how-to guide | 操作指南 |
| tutorial | 教程 |
| explanation | 原理说明 |
| reference | 参考 |

## 风格约定

- 全角标点，中英文/数字之间一个半角空格；引号用 “”（不用「」）
- 产品名后不加「工具/平台」字样时保持原名（如 “Shannon OSS” 译 “Shannon 开源版”）
- 按钮类短句动词开头：「预约技术演示」「联系销售」「开始使用」
- 「免费试用」类营销语气保持克制直译，不添加原文没有的承诺
