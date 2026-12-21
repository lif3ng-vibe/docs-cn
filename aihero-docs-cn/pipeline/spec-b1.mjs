#!/usr/bin/env node
// spec-b1.cjs — 生成 B1 批翻译 spec：家具块（侧栏/页脚）× 13 个 sandcastle 页 + 索引页内容
// 产物 /tmp/spec-b1.json → node pipeline/merge-tr.cjs /tmp/spec-b1.json
import fs from 'node:fs';

// ---------- 家具块：文档页侧栏 + 全站页脚（值照抄既有表，保持口径一致） ----------
const furniture = {
  // sandcastle 文档侧栏（新结构）
  'Start Here': '从这里开始',
  'Getting started': '入门',
  'How it works': '工作原理',
  'Core concepts': '核心概念',
  'Concepts': '概念',
  'Sandbox providers': '沙箱提供商（sandbox provider）',
  'Custom sandbox providers': '自定义沙箱提供商',
  'Branch strategies': '分支策略',
  'Agent providers': '智能体提供商',
  'Agent sessions': '智能体会话',
  'Running': '运行',
  'Prompts': '提示词',
  'Iterations': '迭代',
  'Structured output': '结构化输出',
  'Hooks': 'hook',
  'Run logs': '运行日志',
  'Init': 'Init',
  'Reference': '参考',
  'run() and createSandbox()': 'run() 与 createSandbox()',
  'CLI commands': 'CLI 命令',
  'Glossary': '术语表',
  'Guides': '指南',
  'Sandcastle docs': 'Sandcastle 文档',
  // 文档页工具条
  'Copy page': '复制页面',
  'On this page': '本页内容',
  'Previous': '上一页',
  'Next': '下一页',
  'Previous and next page': '上一页与下一页',
  'Expand sidebar': '展开侧栏',
  'Copy to clipboard': '复制到剪贴板',
  'Copy URL': '复制链接',
  'Share': '分享',
  'Share on X': '分享到 X',
  'Share on Bluesky': '分享到 Bluesky',
  'Share on LinkedIn': '分享到 LinkedIn',
  'Edit this page on GitHub': '在 GitHub 上编辑此页',
  'Related terms': '相关词条',
  // 全站导航/页脚
  'Skills': '技能', 'Open source': '开源', 'Courses': '课程', 'Search': '搜索',
  'Newsletter': '通讯', 'Map': '地图', 'Videos': '视频', 'Explore': '探索',
  "What's New": '最新动态', 'Topics': '主题', 'Open Topics': '打开主题',
  'LLM Fundamentals': 'LLM 基础', 'AI Engineer Roadmap': 'AI 工程师路线图',
  'AI Coding Dictionary': 'AI 编码词典', 'All posts': '全部文章',
  'Cohorts': '训练营', 'Dictionary': '词典', 'FAQ': '常见问题', 'About': '关于',
  'Contact': '联系', 'Terms': '条款', 'Theme': '主题', 'Account': '账户',
  'Free course': '免费课程', 'Learn': '学习', 'developers': '开发者', 'Browse All': '浏览全部',
  'Agents': '智能体',
  'AI Coding Crash Course': 'AI 编码速成课', 'AI SDK v6 Crash Course': 'AI SDK v6 速成课',
  'Vercel AI SDK Tutorial': 'Vercel AI SDK 教程',
  'Model Context Protocol Tutorial': 'Model Context Protocol 教程',
  'Software Factories for Real Engineers': '面向真正工程师的软件工厂',
  'AI Coding for Real Engineers': '面向真正工程师的 AI 编码',
  'Claude Code for Real Engineers': '面向真正工程师的 Claude Code',
  'Build DeepSearch in TypeScript': '用 TypeScript 构建 DeepSearch',
  'AI Hero home': 'AI Hero 首页', 'Primary navigation': '主导航', 'User navigation': '用户导航',
  'Open menu': '打开菜单', 'Notifications (F8)': '通知（F8）',
  'Learning navigation (collapsed)': '学习导航（已收起）',
  'Learning navigation shortcuts': '学习导航快捷方式',
  'Footer': '页脚', 'Announcement': '公告',
};

const SAND_PAGES = [
  'sandcastle', 'sandcastle/core-concepts', 'sandcastle/agent-providers', 'sandcastle/agent-sessions',
  'sandcastle/branch-strategies', 'sandcastle/run', 'sandcastle/run-logs', 'sandcastle/init',
  'sandcastle/iterations', 'sandcastle/hooks', 'sandcastle/cli', 'sandcastle/structured-output',
  'sandcastle/glossary',
];

// ---------- 索引页（sandcastle）内容 ----------
const index = {
  'A TypeScript library for orchestrating AI coding agents, tools such as Claude Code or Codex that read and change your code on their own. Each agent runs in an isolated sandbox: a container, a VM or an OS process sandbox that limits what the agent can reach, so you can leave it to work.':
    '一个用来编排 AI 编码智能体的 TypeScript 库——智能体即 Claude Code 或 Codex 这类能自主读改代码的工具。每个智能体都运行在隔离的沙箱中：容器、虚拟机或 OS 进程沙箱，限定智能体能触及的范围，你可以放手让它自己干活。',
  'A TypeScript library for orchestrating AI coding agents, tools such as Claude Code or Codex that read and change your code on their own.':
    '一个用来编排 AI 编码智能体的 TypeScript 库——智能体即 Claude Code 或 Codex 这类能自主读改代码的工具。',
  'Sandcastle handles sandboxing the agent with a configurable [branch strategy](/sandcastle/glossary#branch-strategy), which decides where the agent':
    'Sandcastle 通过可配置的[分支策略](/sandcastle/glossary#branch-strategy)来处理智能体的沙箱化运行，由它决定智能体的提交去向：你当前的分支、一个由它代为合并的临时分支，或你指定的分支。',
  'Native (bind-mount)': '原生（bind-mount）',
  'Sandcastle runs on the host, creates a sandbox, and invokes an agent inside it.':
    'Sandcastle 运行在宿主机上，创建沙箱，并在其中调用智能体。',
  'The sandbox option on run() and createSandbox() accepts any sandbox provider, including noSandbox(): opt in to running the agent directly on the host when…':
    'run() 与 createSandbox() 的 sandbox 选项接受任意沙箱提供商，noSandbox() 也不例外：当你信任执行环境时，可以让智能体直接运行在宿主机上…',
  'Pass branchStrategy to run().': '给 run() 传入 branchStrategy。',
  'Sandcastle ships agent providers for Claude Code, Codex, Pi, Copilot, Cursor and OpenCode: claudeCode(), codex(), pi(), copilot(), cursor() and…':
    'Sandcastle 内置 Claude Code、Codex、Pi、Copilot、Cursor 与 OpenCode 的智能体提供商：claudeCode()、codex()、pi()、copilot()、cursor() 以及…',
  "Sandcastle captures the agent session, the agent's own record of the conversation, after each iteration.":
    '每次迭代结束后，Sandcastle 会保存智能体会话——即智能体自己记录的对话内容。',
  'A prompt template is a prompt that Sandcastle reads from a file and fills in before the agent sees it.':
    '提示词模板（prompt template）是 Sandcastle 先从文件读出、填好内容再交给智能体看的提示词。',
  'maxIterations sets how many iterations run() may run (default 1).': 'maxIterations 限定 run() 最多迭代多少次（默认 1）。',
  'Structured output is a typed answer from the agent: it prints JSON inside an XML tag you choose, and Sandcastle parses it, checks it, and returns it on…':
    '结构化输出是智能体给出的带类型答案：它把 JSON 打印在你指定的 XML 标签里，由 Sandcastle 解析、校验并返回…',
  'Pass hooks to run().': '给 run() 传入 hooks。',
  'Pass logging to run().': '给 run() 传入 logging。',
  'Run init once in a new repo.': '在新仓库中运行一次 init。',
  'Scaffolds the .sandcastle/ config directory and, for an image-based provider, builds the container image.':
    '生成 .sandcastle/ 配置目录骨架；对基于镜像的提供商，还会构建容器镜像。',
  'The words these docs use, one entry each, in alphabetical order.': '这些文档用到的术语，一词一条，按字母序排列。',
  'Sandcastle exports a programmatic run() function for use in scripts, CI pipelines, or custom tooling.':
    'Sandcastle 导出可供脚本、CI 流水线或自定义工具调用的 run() 函数。',
};

const spec = {};
for (const p of SAND_PAGES) spec[p] = { soft: { ...furniture } };
spec['sandcastle'] = { soft: { ...furniture }, strict: { ...index } };
fs.writeFileSync('/tmp/spec-b1.json', JSON.stringify(spec, null, 1));
console.log('spec-b1 written:', Object.keys(spec).length, 'pages');
