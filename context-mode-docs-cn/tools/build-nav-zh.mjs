// nav.en.html → nav.zh.html：逐项精确替换（替换不中即报错），保留全部 SVG/结构与已加前缀的链接
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = join(dirname(fileURLToPath(import.meta.url)), 'chrome');
let h = readFileSync(join(DIR, 'nav.en.html'), 'utf8');
const missed = [];
const rep = (oldStr, newStr, tag) => {
  if (!h.includes(oldStr)) { missed.push(tag || oldStr.slice(0, 60)); return; }
  h = h.split(oldStr).join(newStr);
};

// 品牌与顶层按钮
rep('aria-label="Context Mode home"', 'aria-label="Context Mode 首页"', 'brand aria');
rep('aria-expanded="false">Products <svg', 'aria-expanded="false">产品 <svg', 'btn Products');
rep('aria-expanded="false">Solutions <svg', 'aria-expanded="false">解决方案 <svg', 'btn Solutions');
rep('aria-expanded="false">Resources <svg', 'aria-expanded="false">资源 <svg', 'btn Resources');
rep('class="topnav-item">Open source</a>', 'class="topnav-item">开源</a>', 'top Open source');
rep('class="topnav-item">Docs</a>', 'class="topnav-item">文档</a>', 'top Docs');
rep('class="topnav-item">Pricing</a>', 'class="topnav-item">定价</a>', 'top Pricing');
rep('class="btn btn-ghost">Sign in</a>', 'class="btn btn-ghost">登录</a>', 'Sign in');
rep('data-cta="nav">Get started free</a>', 'data-cta="nav">免费开始</a>', 'Get started free');
rep('aria-label="Menu"', 'aria-label="菜单"', 'Menu');

// 桌面端 Products 菜单
rep('<div class="dropdown-label">Save</div>', '<div class="dropdown-label">节省</div>', 'lbl Save');
rep('<div class="dropdown-label">Remember</div>', '<div class="dropdown-label">记忆</div>', 'lbl Remember');
rep('<div class="dropdown-label">Control</div>', '<div class="dropdown-label">控制</div>', 'lbl Control');
rep('<div class="dropdown-label">More products</div>', '<div class="dropdown-label">更多产品</div>', 'lbl More products');
rep('>Context Saving</div><div class="dropdown-item-desc">Tool output folded before the model reads it</div>',
    '>上下文节省</div><div class="dropdown-item-desc">工具输出在模型读取之前先行折叠</div>', 'i saving');
rep('>Code Mode</div><div class="dropdown-item-desc">A script reads the data, only the answer comes back</div>',
    '>代码模式</div><div class="dropdown-item-desc">由脚本读取数据，只有答案回到上下文</div>', 'i codemode');
rep('>Active Context</div><div class="dropdown-item-desc">200K, 500K or 1M of history per thread</div>',
    '>活动上下文</div><div class="dropdown-item-desc">每条线程 200K、500K 或 1M 历史</div>', 'i active');
rep('>Recall</div><div class="dropdown-item-desc">Long sessions that keep every step</div>',
    '>召回</div><div class="dropdown-item-desc">保留每一步的长会话</div>', 'i recall');
rep('>Memory</div><div class="dropdown-item-desc">Facts your agent learned, kept with two clocks</div>',
    '>记忆</div><div class="dropdown-item-desc">智能体学到的事实，以双时钟保管</div>', 'i memory');
rep('>Skills</div><div class="dropdown-item-desc">The right skill, loaded when the task needs it</div>',
    '>技能</div><div class="dropdown-item-desc">合适的技能，在任务需要时加载</div>', 'i skills');
rep('>Search</div><div class="dropdown-item-desc">Every prompt, command and output, findable</div>',
    '>搜索</div><div class="dropdown-item-desc">每条提示、命令与输出，皆可检索</div>', 'i search');
rep('>Session resume</div><div class="dropdown-item-desc">Pick up where you stopped, on another machine</div>',
    '>会话续接</div><div class="dropdown-item-desc">从停下的地方继续，换一台机器也行</div>', 'i resume');
rep('>Protect</div><div class="dropdown-item-desc">Rules for what your agents may read, run and reach</div>',
    '>保护</div><div class="dropdown-item-desc">约束智能体可读、可运行、可访问的规则</div>', 'i protect');
rep('>Instructions</div><div class="dropdown-item-desc">Standing instructions you write once</div>',
    '>指令</div><div class="dropdown-item-desc">一次写定的常设指令</div>', 'i instructions');
rep('>Context Mode Gateway</div><div class="dropdown-item-desc">One endpoint between your coding agents and the model <span class="badge-mini">platform</span></div>',
    '>Context Mode Gateway</div><div class="dropdown-item-desc">编码智能体与模型<span class="badge-mini">平台</span>之间的统一端点</div>', 'i gateway');
rep('>Context Mode Engine</div><div class="dropdown-item-desc">The free plugin: a sandbox and index on your machine, in eleven coding agents</div>',
    '>Context Mode Engine</div><div class="dropdown-item-desc">免费插件：在你机器上的沙箱与索引，支持十一个编码智能体</div>', 'i engine');

// 桌面端 Solutions 菜单
rep('<div class="dropdown-label">By goal</div>', '<div class="dropdown-label">按目标</div>', 'lbl By goal');
rep('<div class="dropdown-label">By team</div>', '<div class="dropdown-label">按团队</div>', 'lbl By team');
rep('>Cut agent spend</div><div class="dropdown-item-desc">Where a session’s tokens go</div>',
    '>削减智能体开销</div><div class="dropdown-item-desc">一次会话的 token 去向</div>', 'i cut spend');
rep('>Agent guardrails</div><div class="dropdown-item-desc">Rules that stop risky calls before they run</div>',
    '>智能体防护栏</div><div class="dropdown-item-desc">在风险调用运行之前将其拦下的规则</div>', 'i guardrails');
rep('>Long sessions</div><div class="dropdown-item-desc">A full day in one session</div>',
    '>长会话</div><div class="dropdown-item-desc">一整天装进一条会话</div>', 'i long sessions');
rep('>Shared context</div><div class="dropdown-item-desc">Your own memory, in every session and on every machine</div>',
    '>共享上下文</div><div class="dropdown-item-desc">你自己的记忆，在每条会话、每台机器上都在</div>', 'i shared');
rep('>Team standards</div><div class="dropdown-item-desc">Team Protect rules. Skills stay each developer\'s own</div>',
    '>团队规范</div><div class="dropdown-item-desc">团队保护规则。技能仍归各开发者自有</div>', 'i standards');
rep('>Agent visibility</div><div class="dropdown-item-desc">What agents ran, what was blocked, what it cost</div>',
    '>智能体可见性</div><div class="dropdown-item-desc">智能体运行了什么、拦下了什么、花了多少</div>', 'i visibility');
rep('>Headless CI</div><div class="dropdown-item-desc">Your agent in CI, with two env lines</div>',
    '>无头 CI</div><div class="dropdown-item-desc">你的智能体进 CI，只要两行环境变量</div>', 'i headless');
rep('>Developers</div><div class="dropdown-item-desc">An agent that remembers your project</div>',
    '>开发者</div><div class="dropdown-item-desc">记得你项目的智能体</div>', 'i developers');
rep('>Startups</div><div class="dropdown-item-desc">One bill, one policy</div>',
    '>创业团队</div><div class="dropdown-item-desc">一张账单，一套策略</div>', 'i startups');
rep('>Platform teams</div><div class="dropdown-item-desc">One command per machine, checked from a script</div>',
    '>平台团队</div><div class="dropdown-item-desc">每台机器一条命令，用脚本核验</div>', 'i platform teams');
rep('>Security teams</div><div class="dropdown-item-desc">One agent policy on the gateway, with a log</div>',
    '>安全团队</div><div class="dropdown-item-desc">网关上的一条智能体策略，附审计日志</div>', 'i security teams');
rep('>Engineering leaders</div><div class="dropdown-item-desc">See and control agent spend across the team</div>',
    '>工程负责人</div><div class="dropdown-item-desc">看见并掌控全团队的智能体开销</div>', 'i leaders');
rep('>For large teams</div><div class="dropdown-item-desc">A yearly contract above Standard</div>',
    '>大型团队</div><div class="dropdown-item-desc">Standard 之上的年度合约</div>', 'i enterprise');
rep('>Protect for teams</div><div class="dropdown-item-desc">One policy for every agent</div>',
    '>团队版保护</div><div class="dropdown-item-desc">每个智能体同一套策略</div>', 'i protect teams');
rep('>Browse 18 use cases <span', '>浏览 18 个用例 <span', 'i browse');
rep('>All solutions <span', '>全部解决方案 <span', 'i all solutions');

// 桌面端 Resources 菜单
rep('<div class="dropdown-label">Learn</div>', '<div class="dropdown-label">学习</div>', 'lbl Learn');
rep('<div class="dropdown-label">Evidence</div>', '<div class="dropdown-label">实证</div>', 'lbl Evidence');
rep('<div class="dropdown-label">Community</div>', '<div class="dropdown-label">社区</div>', 'lbl Community');
rep('<div class="dropdown-label">Open source</div>', '<div class="dropdown-label">开源</div>', 'lbl Open source');
rep('>Quick start</div><div class="dropdown-item-desc">Connect your agents with one command</div>',
    '>快速开始</div><div class="dropdown-item-desc">一条命令接好你的智能体</div>', 'i quick start');
rep('>CLI</div><div class="dropdown-item-desc">Every command and what it writes</div>',
    '>CLI</div><div class="dropdown-item-desc">每条命令及其写入内容</div>', 'i cli');
rep('>Use cases</div><div class="dropdown-item-desc">One agent problem per page, and its fix</div>',
    '>用例</div><div class="dropdown-item-desc">每页一个智能体问题，附解法</div>', 'i use cases');
rep('>Blog</div><div class="dropdown-item-desc">How Context Mode is built and what changed</div>',
    '>博客</div><div class="dropdown-item-desc">Context Mode 如何构建，改了什么</div>', 'i blog');
rep('>Benchmarks</div><div class="dropdown-item-desc">Paired runs against Claude Code going direct</div>',
    '>基准测试</div><div class="dropdown-item-desc">与 Claude Code 直连的配对运行对比</div>', 'i benchmarks');
rep('>How saving works</div><div class="dropdown-item-desc">Where tokens go and what Context Mode folds</div>',
    '>节省原理</div><div class="dropdown-item-desc">token 去了哪里，Context Mode 折叠了什么</div>', 'i how saving');
rep('>Landscape</div><div class="dropdown-item-desc">Context Mode next to gateways and agent firewalls</div>',
    '>生态格局</div><div class="dropdown-item-desc">网关与智能体防火墙格局中的 Context Mode</div>', 'i landscape');
rep('>GitHub</div><div class="dropdown-item-desc">Context Mode Engine, issues and releases</div>',
    '>GitHub</div><div class="dropdown-item-desc">Context Mode Engine、issue 与发布</div>', 'i github');
rep('>Contact sales</div><div class="dropdown-item-desc">sales@context-mode.com</div>',
    '>联系销售</div><div class="dropdown-item-desc">sales@context-mode.com</div>', 'i contact sales');
rep('>Partner program</div><div class="dropdown-item-desc">Sell Context Mode to teams, earn per deal</div>',
    '>合作伙伴计划</div><div class="dropdown-item-desc">向团队销售 Context Mode，按单分成</div>', 'i partner');
rep('>llms.txt</div><div class="dropdown-item-desc">Every page as Markdown, for AI agents</div>',
    '>llms.txt</div><div class="dropdown-item-desc">每页皆有 Markdown 版，供 AI 智能体使用</div>', 'i llms');
rep('>Status</div><div class="dropdown-item-desc">Live uptime of every component</div>',
    '>状态</div><div class="dropdown-item-desc">每个组件的实时在线率</div>', 'i status');
rep('>Free plugin resources</div><div class="dropdown-item-desc">Guides, data, source and Discord</div>',
    '>免费插件资源</div><div class="dropdown-item-desc">指南、数据、源码与 Discord</div>', 'i plugin res');
rep('>Free plugin use cases</div><div class="dropdown-item-desc">Test logs, issue triage, docs research</div>',
    '>免费插件用例</div><div class="dropdown-item-desc">测试日志、issue 分诊、文档调研</div>', 'i plugin use cases');
rep('>The free plugin</div><div class="dropdown-item-desc">Runs in your agent, on your machine</div>',
    '>免费插件</div><div class="dropdown-item-desc">跑在你的智能体里、你的机器上</div>', 'i free plugin');

// 移动端
rep('<a href="https://console.contextmode.ai/app">Sign in</a>', '<a href="https://console.contextmode.ai/app">登录</a>', 'mob signin');
rep('data-cta="nav-mobile">Get started free</a>', 'data-cta="nav-mobile">免费开始</a>', 'mob get started');
rep('<summary>Products <svg', '<summary>产品 <svg', 'mob summary Products');
rep('<summary>Solutions <svg', '<summary>解决方案 <svg', 'mob summary Solutions');
rep('<summary>Resources <svg', '<summary>资源 <svg', 'mob summary Resources');
rep('<p class="mob-h">Save</p>', '<p class="mob-h">节省</p>', 'mob Save');
rep('<p class="mob-h">Remember</p>', '<p class="mob-h">记忆</p>', 'mob Remember');
rep('<p class="mob-h">Control</p>', '<p class="mob-h">控制</p>', 'mob Control');
rep('<p class="mob-h">Products</p>', '<p class="mob-h">产品</p>', 'mob Products');
rep('<p class="mob-h">By goal</p>', '<p class="mob-h">按目标</p>', 'mob By goal');
rep('<p class="mob-h">By team</p>', '<p class="mob-h">按团队</p>', 'mob By team');
const mobLinks = [
  ['/context-saving">Context Saving<', '/context-saving">上下文节省<'],
  ['/code-mode">Code Mode<', '/code-mode">代码模式<'],
  ['/active-context">Active Context<', '/active-context">活动上下文<'],
  ['/recall">Recall<', '/recall">召回<'],
  ['/memory">Memory<', '/memory">记忆<'],
  ['/skills">Skills<', '/skills">技能<'],
  ['/search">Search<', '/search">搜索<'],
  ['/session-resume">Session resume<', '/session-resume">会话续接<'],
  ['/protect">Protect<', '/protect">保护<'],
  ['/instructions">Instructions<', '/instructions">指令<'],
  ['/solutions/cut-agent-spend">Cut agent spend<', '/solutions/cut-agent-spend">削减智能体开销<'],
  ['/solutions/secure-coding-agents">Agent guardrails<', '/solutions/secure-coding-agents">智能体防护栏<'],
  ['/solutions/long-sessions">Long sessions<', '/solutions/long-sessions">长会话<'],
  ['/solutions/shared-context">Shared context<', '/solutions/shared-context">共享上下文<'],
  ['/solutions/team-standards">Team standards<', '/solutions/team-standards">团队规范<'],
  ['/solutions/agent-visibility">Agent visibility<', '/solutions/agent-visibility">智能体可见性<'],
  ['/solutions/ci">Headless CI<', '/solutions/ci">无头 CI<'],
  ['/solutions/developers">Developers<', '/solutions/developers">开发者<'],
  ['/solutions/startups">Startups<', '/solutions/startups">创业团队<'],
  ['/solutions/platform-teams">Platform teams<', '/solutions/platform-teams">平台团队<'],
  ['/solutions/security-teams">Security teams<', '/solutions/security-teams">安全团队<'],
  ['/solutions/engineering-leaders">Engineering leaders<', '/solutions/engineering-leaders">工程负责人<'],
  ['/solutions/enterprise">For large teams<', '/solutions/enterprise">大型团队<'],
  ['/use-cases">Browse 18 use cases<', '/use-cases">浏览 18 个用例<'],
  ['/solutions">All solutions<', '/solutions">全部解决方案<'],
  ['/docs/quick-start">Quick start<', '/docs/quick-start">快速开始<'],
  ['/use-cases">Use cases<', '/use-cases">用例<'],
  ['/blog">Blog<', '/blog">博客<'],
  ['/docs/benchmarks">Benchmarks<', '/docs/benchmarks">基准测试<'],
  ['/docs/how-saving-works">How saving works<', '/docs/how-saving-works">节省原理<'],
  ['/docs/landscape">Landscape<', '/docs/landscape">生态格局<'],
  ['/partners">Partner program<', '/partners">合作伙伴计划<'],
  ['mailto:sales@context-mode.com">Contact sales<', 'mailto:sales@context-mode.com">联系销售<'],
  ['https://status.contextmode.ai">Status<', 'https://status.contextmode.ai">状态<'],
  ['">Open source</a>', '">开源</a>'],
  ['">Docs</a>', '">文档</a>'],
  ['">Pricing</a>', '">定价</a>'],
];
for (const [a, b] of mobLinks) rep(a, b, 'mob ' + a.slice(0, 50));

if (missed.length) { console.error('MISSED:', missed); process.exit(1); }
// 中文 nav 补前缀：与页面同步的 /docs-cn/context-mode 前缀改写（幂等）
const PREFIX = '/docs-cn/context-mode';
h = h.replace(/\b(href|src|poster|srcset)="([^"]*)"/g, (m, a, v) =>
  v.startsWith('/') && !v.startsWith('//') && !v.startsWith(`${PREFIX}/`) ? `${a}="${PREFIX}${v}"` : m);
writeFileSync(join(DIR, 'nav.zh.html'), h);
// 残留英文文本抽查
const txt = h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
const sus = [...txt.matchAll(/[A-Za-z][A-Za-z'’]+(?: [A-Za-z][A-Za-z'’]+){2,}/g)].map(m => m[0]).filter(s => !/^(Context Mode|Code Mode|llms|GitHub|Google|Quick start|CLI)$/.test(s.trim()));
console.log('nav.zh.html written; 可疑连续英文:', sus.length ? sus : '无');
