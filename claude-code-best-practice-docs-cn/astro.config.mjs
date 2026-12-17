// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// claude-code-best-practice 中文文档（非官方翻译）。上游：https://github.com/shanraisshan/claude-code-best-practice
// 快照 cee187ab（v2.1.348，2026-12-16）。上游纯 Markdown 仓库，无站点工程 → Astro Starlight 自建。
// 设计方向 M「手绘速写本」：默认标准可读字体（用户要求避免手写字体可读性差），
// 头部「字体：标准/手写」按钮切换 Long Cang 手写点缀（data-font="hand"，localStorage 持久化）。
// Starlight 单语言中文：defaultLocale 'root' + locales.root.lang 'zh-CN'；
// 写 'zh' 会强制 /zh/ URL 前缀导致 sidebar slug 失配。
export default defineConfig({
	site: undefined,
	// 日常 dev/build 不设 DOCS_BASE → base '/'；GitHub Pages CI 设 DOCS_BASE=/docs-cn/claude-code-best-practice/
	base: process.env.DOCS_BASE || '/',
	integrations: [
		starlight({
			title: 'Claude Code 最佳实践',
			description:
				'claude-code-best-practice 中文版——从 vibe coding 到 agentic engineering：子代理、命令、技能、钩子的全部原语与真实工作流。非官方翻译。',
			defaultLocale: 'root',
			locales: {
				root: { label: '简体中文', lang: 'zh-CN' },
			},
			social: [
				{
					icon: 'github',
					label: 'GitHub',
					href: 'https://github.com/shanraisshan/claude-code-best-practice',
				},
			],
			customCss: ['./src/styles/custom.css'],
			components: {
				SiteTitle: './src/components/SiteTitle.astro',
			},
			sidebar: [
				{
					label: '开始',
					items: [
						{ label: '项目介绍（README）', slug: 'readme' },
						{ label: '仓库导读（CLAUDE.md）', slug: 'claude-md' },
					],
				},
				{
					label: '新手教程',
					items: [
						{ label: 'Day 0 · 安装 Claude Code', slug: 'tutorial/day0' },
						{ label: 'Day 0 · Linux 安装', slug: 'tutorial/day0/linux' },
						{ label: 'Day 0 · macOS 安装', slug: 'tutorial/day0/mac' },
						{ label: 'Day 0 · Windows 安装', slug: 'tutorial/day0/windows' },
						{ label: 'Day 1 · 第一次对话', slug: 'tutorial/day1' },
					],
				},
				{
					label: '最佳实践',
					items: [
						{ label: '子代理（Sub-agents）', slug: 'best-practice/claude-subagents' },
						{ label: '命令（Commands）', slug: 'best-practice/claude-commands' },
						{ label: '技能（Skills）', slug: 'best-practice/claude-skills' },
						{ label: '设置（Settings）', slug: 'best-practice/claude-settings' },
						{ label: 'MCP 服务器', slug: 'best-practice/claude-mcp' },
						{ label: '记忆（Memory）', slug: 'best-practice/claude-memory' },
						{ label: 'CLI 启动参数', slug: 'best-practice/claude-cli-startup-flags' },
						{ label: 'Power-ups（强化教学）', slug: 'best-practice/claude-power-ups' },
					],
				},
				{
					label: '技巧与窍门',
					items: [
						{ label: 'Boris 的 13 条使用心得（2026-01-03）', slug: 'tips/claude-boris-13-tips-03-jan-26' },
						{ label: 'Claude Code 团队的 10 条技巧（2026-02-01）', slug: 'tips/claude-boris-10-tips-01-feb-26' },
						{ label: 'Boris 的 12 种自定义技巧（2026-02-12）', slug: 'tips/claude-boris-12-tips-12-feb-26' },
						{ label: '代码评审与测试时计算（2026-03-10）', slug: 'tips/claude-boris-2-tips-10-mar-26' },
						{ label: 'Squash 合并与 PR 体量分布（2026-03-25）', slug: 'tips/claude-boris-2-tips-25-mar-26' },
						{ label: 'Boris 的 15 个隐藏功能（2026-03-30）', slug: 'tips/claude-boris-15-tips-30-mar-26' },
						{ label: '用好 Opus 4.7 的 6 条技巧（2026-04-16）', slug: 'tips/claude-boris-6-tips-16-apr-26' },
						{ label: 'Thariq：我们如何使用技能（2026-03-17）', slug: 'tips/claude-thariq-tips-17-mar-26' },
						{ label: 'Thariq：会话管理与 1M 上下文（2026-04-16）', slug: 'tips/claude-thariq-tips-16-apr-26' },
					],
				},
				{
					label: '工作流',
					items: [
						{ label: '编排工作流（天气示例）', slug: 'orchestration-workflow/orchestration-workflow' },
						{ label: '天气卡片输出示例', slug: 'orchestration-workflow/output' },
						{ label: '跨模型工作流（Claude Code + Codex）', slug: 'development-workflows/cross-model-workflow/cross-model-workflow' },
						{ label: 'RPI 工作流', slug: 'development-workflows/rpi/rpi-workflow' },
						{ label: '智能体团队提示词', slug: 'agent-teams/agent-teams-prompt' },
						{ label: '智能体团队输出示例', slug: 'agent-teams/output/output' },
						{ label: '视频工作间引擎', slug: 'video-studio/engine' },
						{ label: '视频脚本：周额度触顶的两条技巧', slug: 'video-studio/2026-11-11-weekly-limit-reset-tip/script' },
					],
				},
				{
					label: '实现示例',
					items: [
						{ label: '子代理实现示例', slug: 'implementation/claude-subagents-implementation' },
						{ label: '命令实现示例', slug: 'implementation/claude-commands-implementation' },
						{ label: '技能实现示例', slug: 'implementation/claude-skills-implementation' },
						{ label: '/goal 实现示例', slug: 'implementation/claude-goal-implementation' },
						{ label: '定时任务实现示例', slug: 'implementation/claude-scheduled-tasks-implementation' },
						{ label: '智能体团队实现示例', slug: 'implementation/claude-agent-teams-implementation' },
					],
				},
				{
					label: '研究报告',
					items: [
						{ label: '智能体 vs 命令 vs 技能：如何选型', slug: 'reports/claude-agent-command-skill' },
						{ label: '高级工具使用模式', slug: 'reports/claude-advanced-tool-use' },
						{ label: 'Agent Memory frontmatter 解析', slug: 'reports/claude-agent-memory' },
						{ label: 'Agent SDK vs CLI：系统提示词与输出一致性', slug: 'reports/claude-agent-sdk-vs-cli-system-prompts' },
						{ label: '全局 vs 项目级功能', slug: 'reports/claude-global-vs-project-settings' },
						{ label: '浏览器自动化 MCP 对比报告', slug: 'reports/claude-in-chrome-v-chrome-devtools-mcp' },
						{ label: '大型 Monorepo 中的技能发现机制', slug: 'reports/claude-skills-for-larger-mono-repos' },
						{ label: '加载动画（Spinner）解析', slug: 'reports/claude-spinner-verbs-and-tips' },
						{ label: '用量、速率限制与用量积分', slug: 'reports/claude-usage-and-rate-limits' },
						{ label: '学习历程：天气播报员重设计', slug: 'reports/learning-journey-weather-reporter-redesign' },
						{ label: 'LLM 日常退化：迷思与现实', slug: 'reports/llm-day-to-day-degradation' },
						{ label: '为什么 Harness（执行框架）很重要', slug: 'reports/why-harness-is-important' },
					],
				},
				{
					label: '参考资料（英文原文收录）',
					collapsed: true,
					items: [
						{ label: '变更日志 · agent-collections', slug: 'changelog/agent-collections' },
						{ label: '变更日志 · best-practice/commands', slug: 'changelog/best-practice/claude-commands' },
						{ label: '变更日志 · best-practice/settings', slug: 'changelog/best-practice/claude-settings' },
						{ label: 'settings 验证清单', slug: 'changelog/best-practice/claude-settings/verification-checklist' },
						{ label: '变更日志 · best-practice/skills', slug: 'changelog/best-practice/claude-skills' },
						{ label: '变更日志 · best-practice/subagents', slug: 'changelog/best-practice/claude-subagents' },
						{ label: 'subagents 验证清单', slug: 'changelog/best-practice/claude-subagents/verification-checklist' },
						{ label: '变更日志 · best-practice/concepts', slug: 'changelog/best-practice/concepts' },
						{ label: 'concepts 验证清单', slug: 'changelog/best-practice/concepts/verification-checklist' },
						{ label: '变更日志 · cross-model-workflows', slug: 'changelog/cross-model-workflows' },
						{ label: '变更日志 · development-workflows', slug: 'changelog/development-workflows' },
						{ label: '变更日志 · skill-collections', slug: 'changelog/skill-collections' },
						{ label: '逐字稿 · Lenny\'s Podcast（2026-02-19）', slug: 'videos/claude-boris-lennys-podcast-19-feb-26' },
						{ label: '逐字稿 · Pragmatic Engineer（2026-03-04）', slug: 'videos/claude-boris-pragmatic-engineer-04-mar-26' },
						{ label: '逐字稿 · Ryan Peterman（2025-12-15）', slug: 'videos/claude-boris-ryan-peterman-15-dec-25' },
						{ label: '逐字稿 · Y Combinator（2026-02-17）', slug: 'videos/claude-boris-y-combinator-17-feb-26' },
						{ label: '逐字稿 · Cat Every（2025-10-29）', slug: 'videos/claude-cat-every-29-oct-25' },
						{ label: '逐字稿 · Dex Horthy（2026-03-24）', slug: 'videos/claude-dex-mlops-community-24-mar-26' },
						{ label: '逐字稿 · Karpathy（2026-05-02）', slug: 'videos/claude-karpathy-ai-engineer-02-may-26' },
						{ label: '逐字稿 · Matt Pocock（2026-04-24）', slug: 'videos/claude-matt-pocock-24-apr-26' },
						{ label: '演示逐字稿 · 视频工作流', slug: 'presentation/1-video-workflow' },
					],
				},
				{
					label: '附录（工具配置原样收录）',
					collapsed: true,
					items: [{ autogenerate: { directory: 'appendix' } }],
				},
			],
		}),
	],
});
