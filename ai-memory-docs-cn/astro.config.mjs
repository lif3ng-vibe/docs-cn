// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// ai-memory 中文文档（非官方翻译）。源仓库：https://github.com/akitaonrails/ai-memory
// 上游无站点工程（Rust 项目，docs/ 目录 35 篇 md + 根 README），故用 Starlight 新建中文站。
// Starlight 单语言中文：defaultLocale 'root' + locales.root.lang 'zh-CN'，
// 写 'zh' 会强制 /zh/ URL 前缀导致 sidebar slug 失配。
export default defineConfig({
	site: undefined,
	// 日常 dev/build 不设 DOCS_BASE → base '/'；GitHub Pages CI 设 DOCS_BASE=/docs-cn/ai-memory/
	base: process.env.DOCS_BASE || '/',
	integrations: [
		starlight({
			title: 'ai-memory 中文文档',
			description: '给 AI 编码智能体的长期记忆——跨 CLI 共享、git 版本化的 markdown wiki。非官方中文文档。',
			defaultLocale: 'root',
			locales: {
				root: { label: '简体中文', lang: 'zh-CN' },
			},
			social: [
				{
					icon: 'github',
					label: 'GitHub',
					href: 'https://github.com/akitaonrails/ai-memory',
				},
			],
			customCss: ['./src/styles/theme.css'],
			sidebar: [
				{
					label: '开始',
					items: [
						{ label: 'ai-memory 是什么？', slug: 'index' },
						{ label: '安装指南', slug: 'install' },
						{ label: 'MCP 安装：更多客户端', slug: 'mcp-install' },
						{ label: '日常使用', slug: 'usage' },
						{ label: '跨项目智能体消息（收件箱/队列）', slug: 'agent-messaging' },
						{ label: '功能与开启方式', slug: 'features' },
						{ label: '使用食谱（cookbook）', slug: 'cookbook' },
						{ label: '使用场景', slug: 'use-cases' },
					],
				},
				{
					label: '平台',
					items: [
						{ label: 'macOS 支持', slug: 'macos' },
						{ label: 'Windows 支持', slug: 'windows' },
						{ label: 'Shell 补全', slug: 'shell-completions' },
					],
				},
				{
					label: '部署与运维',
					items: [
						{ label: '部署到家庭实验室', slug: 'deploy' },
						{ label: '通过反向代理上 HTTPS', slug: 'https-via-proxy' },
						{ label: '生命周期操作', slug: 'lifecycle-ops' },
						{ label: '多用户归因', slug: 'users' },
						{ label: '自助密钥（self-service MCP API key）', slug: 'self-service-keys' },
						{ label: '自助会话管理', slug: 'session-management' },
						{ label: 'SSO / 企业身份', slug: 'sso' },
						{ label: '管理控制台（management console）', slug: 'management-ui' },
						{ label: '备份与远程 git 镜像', slug: 'backup' },
						{ label: 'LLM 提供方', slug: 'llm-providers' },
						{ label: 'LLM 提供方对比：本地 Ollama vs 托管 OpenRouter', slug: 'llm-provider-comparison' },
						{ label: '向量后端策略', slug: 'vector-backend-policy' },
						{ label: '离线／气隙（air-gapped）安装', slug: 'airgapped-install' },
						{ label: '诊断报告呈现', slug: 'diagnostics' },
						{ label: '升级到 3.0', slug: 'upgrading-to-30' },
						{ label: '升级到 2.0（迁移指南）', slug: 'migration-20' },
						{ label: '备份示例：远程 git 镜像', slug: 'example-backup' },
						{ label: '本地嵌入', slug: 'local-embeddings' },
						{ label: 'JEV 重排器适配器', slug: 'jev-reranker-adapter' },
					],
				},
				{
					label: '安全',
					items: [
						{ label: '安全', slug: 'security' },
						{ label: '安全与隔离边界', slug: 'security-boundaries' },
						{ label: '代码签名政策', slug: 'code-signing-policy' },
					],
				},
				{
					label: '对比',
					items: [
						{ label: 'ai-memory 与同类工具的对比', slug: 'comparison' },
						{ label: '竞争对位与迁移价值', slug: 'competitive-parity' },
						{ label: '支持矩阵', slug: 'support-matrix' },
						{ label: '基准测试（benchmarks）', slug: 'benchmarks' },
					],
				},
				{
					label: '桌面端',
					items: [
						{ label: '桌面端全景', slug: 'desktop/desktop-landscape' },
						{ label: '安装器与 CLI 共存', slug: 'desktop/installer-and-coexistence' },
						{ label: '无钩子捕获与去重', slug: 'desktop/capture-and-dedup' },
						{ label: '分阶段计划', slug: 'desktop/plan' },
						{ label: 'Claude Desktop（研究笔记）', slug: 'desktop/claude-desktop' },
						{ label: 'Codex 桌面端（研究笔记）', slug: 'desktop/codex-desktop' },
						{ label: 'ChatGPT 桌面端（研究笔记）', slug: 'desktop/chatgpt-desktop' },
						{ label: 'Cursor 桌面端（研究笔记）', slug: 'desktop/cursor' },
						{ label: 'Antigravity 桌面端（研究笔记）', slug: 'desktop/antigravity' },
						{ label: 'Grok 桌面端（研究笔记）', slug: 'desktop/grok-desktop' },
						{ label: 'Zed 桌面端（研究笔记）', slug: 'desktop/zed' },
						{ label: '扩展与插件面', slug: 'desktop/extensions' },
						{ label: '2026-10 验证报告', slug: 'desktop/verification-2026-10' },
					],
				},
				{
					label: '开发与质量',
					items: [
						{ label: '开发', slug: 'development' },
						{ label: '发布与维护', slug: 'releasing' },
						{ label: '测试仪表盘', slug: 'testing-dashboard' },
						{ label: '界面语言', slug: 'localization' },
					],
				},
				{
					label: '架构与设计',
					items: [
						{ label: '架构', slug: 'architecture' },
						{ label: '设计决策（综合）', slug: 'design-decisions' },
						{ label: '可选伴随 crate 与项目', slug: 'companion-crates' },
						{ label: '标记文件：.ai-memory.toml', slug: 'marker-file' },
						{ label: '准入 webhook：持久化前 HTTP 钩子', slug: 'admission-webhooks' },
						{ label: '[auto_scope] 隔离模式', slug: 'auto-scope' },
						{ label: 'Wiki 结构迁移', slug: 'wiki-migrations' },
						{ label: '前端集成：/api/v1', slug: 'frontend-api' },
						{ label: '类型化关系边（typed edges）', slug: 'typed-edges' },
						{ label: '时间有效性（bi-temporal-lite）', slug: 'temporal' },
						{ label: 'OKF 一致性（2.0）', slug: 'okf' },
						{ label: '跨项目画像（profile）', slug: 'cross-project-profile' },
					],
				},
				{
					label: '设计提案',
					items: [
						{ label: '分层 L0/L1/L2 SessionStart 简报', slug: 'design-tiered-session-brief' },
						{ label: '市场插件（#1166）', slug: 'design-marketplace-plugins' },
						{ label: '客户端 SDK（#1165）', slug: 'design-client-sdk' },
						{ label: '整编提示词的逐字残留（#1215）', slug: 'design-verbatim-residue' },
						{ label: '文件路径索引（#1843）', slug: 'design-file-path-index' },
						{ label: '更安全的 --yolo 与 ai-jail', slug: 'design-yolo-safety-ai-jail' },
						{ label: '记忆老化', slug: 'design-memory-aging' },
						{ label: 'Windows 快速测试回路', slug: 'design-windows-ci' },
						{ label: '消息上的决策请求与回复（#1281）', slug: 'design-message-decisions' },
						{ label: '按项目授权（#708）', slug: 'design-per-project-authz' },
						{ label: '跨项目画像设计', slug: 'design-cross-project-profile' },
						{ label: '启动时回填', slug: 'design-boot-backfill' },
						{ label: '借鉴 Hindsight 研究的要点', slug: 'design-hindsight-borrowings' },
						{ label: 'OpenCode V2 profile 捕获（#2122）', slug: 'design-opencode-v2-profile-capture' },
						{ label: '会话启动时提供而不认领（#959）', slug: 'design-handoff-offer-not-claim' },
						{ label: '页面粒度摄取窗口与 as_of（#656）', slug: 'design-page-ingestion-windows' },
						{ label: 'AI 智能体资产的备份与恢复', slug: 'design-backup-agent-assets' },
						{ label: '记忆提升为 AGENTS.md 规则', slug: 'design-rules-promotion' },
						{ label: '记忆投毒的来源出处与信任类别', slug: 'design-memory-poisoning-provenance' },
						{ label: 'Hermes 记忆提供方插件', slug: 'design-hermes-memory-provider-plugin' },
						{ label: 'CI 中为 Windows 发行签名', slug: 'design-windows-code-signing' },
						{ label: '托管会话绑定启动项目（#2620）', slug: 'design-managed-launch-binding' },
					],
				},
				{
					label: 'Web UI',
					items: [
						{ label: 'Web UI 设计系统', slug: 'ui-design-system' },
						{ label: 'Web UI 重设计审计', slug: 'ui-redesign-audit' },
						{ label: 'Web UI 重设计实施', slug: 'ui-redesign-implementation' },
					],
				},
				{
					label: '托管工作流',
					items: [
						{ label: '托管跨外壳工作流', slug: 'managed-workstreams' },
						{ label: '新增托管外壳', slug: 'managed-harness-contributions' },
					],
				},
				{
					label: '自动改进（实验性）',
					items: [
						{ label: '自动改进循环调研', slug: 'auto-improvement-loop' },
						{ label: '自动改进评审门（Eval Gates）', slug: 'auto-improve-eval-gates' },
						{ label: '自动改进示例评分器', slug: 'auto-improve-eval' },
					],
				},
				{
					label: '先前技术调研',
					items: [
						{ label: '先前技术实现发现', slug: 'prior-art-implementation-findings' },
						{ label: 'Karpathy 的「LLM wiki」调研报告', slug: 'research-karpathy-llm-wiki' },
						{ label: 'agentmemory 调研报告', slug: 'research-agentmemory' },
						{ label: 'agentmemory 问题与 PR 痛点', slug: 'issues-agentmemory' },
						{ label: 'basic-memory 调研报告', slug: 'research-basic-memory' },
						{ label: 'basic-memory 问题与 PR 痛点', slug: 'issues-basic-memory' },
						{ label: 'cognee 调研报告', slug: 'research-cognee' },
						{ label: 'cognee 问题与 PR 痛点', slug: 'issues-cognee' },
						{ label: 'MemPalace 问题与架构综合', slug: 'issues-mempalace' },
						{ label: '2026 智能体记忆全景调研', slug: 'research-2026-landscape' },
						{ label: 'Anthropic「智能体记忆的组成要素」调研报告', slug: 'research-anthropic-agent-memory' },
						{ label: 'Hindsight（Vectorize）调研报告', slug: 'research-hindsight' },
						{ label: 'codebase-memory-mcp 调研报告', slug: 'research-codebase-memory-mcp' },
						{ label: 'ECC 调研报告', slug: 'research-ecc' },
					],
				},
			],
		}),
	],
});
