#!/usr/bin/env node
/**
 * chrome 对子生成器：从 /tmp/shannon-extract/global.json 挑出全站共享单元，
 * 按 TRANSLATION 映射产出 pairs/chrome.json（HTML chrome）。
 *
 *   node tools/gen-chrome.mjs
 *
 * li 侧边栏块：cn = 原始串内的 span 标签文本替换为中文标签（href/markup 原样）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const g = JSON.parse(fs.readFileSync('/tmp/shannon-extract/global.json', 'utf8'));

// 解码文本 → 中文（营销 nav/footer + docs chrome）
const T = {
  // 顶部导航与 mega-menu
  'Shannon Docs': 'Shannon 文档',
  'Platform': '平台',
  'Whitebox Pentester': '白盒渗透测试',
  'Blackbox Pentester': '黑盒渗透测试',
  'Agentic SAST': '智能体 SAST',
  'Tools': '工具',
  'Security Scanner': '安全扫描器',
  'Attestation': '出证服务',
  'Shannon OSS': 'Shannon 开源版',
  'Resources': '资源',
  'Blog': '博客',
  'Shannon benchmark': 'Shannon 基准测试',
  'Integrations': '集成',
  'Compare': '对比',
  'vs XBOW': '对比 XBOW',
  'vs Semgrep': '对比 Semgrep',
  'vs GitHub Advanced Security': '对比 GitHub Advanced Security',
  'vs SonarQube': '对比 SonarQube',
  'Company': '公司',
  'About Keygraph': '关于 Keygraph',
  'Contact': '联系我们',
  'Trust Center': '信任中心',
  'Code Security Posture': '代码安全态势',
  'Subprocessors': '子处理者',
  'Terms of Service': '服务条款',
  'Privacy Policy': '隐私政策',
  'DPA': '数据处理协议（DPA）',
  'Pricing': '定价',
  'Enterprise': '企业版',
  'Schedule a Technical Demo': '预约技术演示',
  'Services': '服务',
  'Legal': '法律条款',
  'Login': '登录',
  'Open source': '开源',
  'Contact Sales': '联系销售',
  'Plans': '方案',
  'Community Program': '社区计划',
  // 公告条
  'Eligible startups and nonprofits get': '符合条件的初创公司与非营利组织',
  'Shannon Pro free': '可免费获得 Shannon Pro',
  // mega-menu 描述
  'Reads your code, then exploits the app': '先读你的代码，再对应用实施利用',
  'Attacks your app from the outside': '从外部攻击你的应用',
  'Data-flow findings, secrets included': '数据流发现项，含敏感信息',
  'Shows which CVEs your code reaches': '显示你的代码会触达哪些 CVE',
  'Free React and Next.js scan, in beta': '免费 React 与 Next.js 扫描（beta 中）',
  'Dependency checks in your AI assistant': '在你的 AI 助手里检查依赖',
  'Signed pentest reports for audits': '审计用签名渗透测试报告',
  'Open-source whitebox AI pentester': '开源白盒 AI 渗透测试工具',
  '54k+ stars on GitHub': 'GitHub 上 54k+ star',
  'Engineering and security writing': '工程与安全写作',
  'Install, configure, and run': '安装、配置与运行',
  'Shannon 3.0 against Aikido and XBOW': 'Shannon 3.0 对阵 Aikido 与 XBOW',
  'Source control, SSO, ticketing, and AI': '源码托管、SSO、工单与 AI',
  'A pentest that also closes the loop': '一次还能闭环的渗透测试',
  'Exploits instead of pattern rules': '用漏洞利用取代模式规则',
  'Proven exploits instead of alerts': '用已验证的漏洞利用取代告警',
  'SAST rules vs proven exploits': 'SAST 规则 vs 已验证漏洞利用',
  'The team behind Shannon': 'Shannon 背后的团队',
  'Sales, support, and technical demos': '销售、支持与技术演示',
  'Every security document in one place': '所有安全文档集中一处',
  'How the platform handles your code': '平台如何处理你的代码',
  'Who processes your data': '谁在处理你的数据',
  'The terms for using Keygraph': '使用 Keygraph 的条款',
  'How we collect and use personal data': '我们如何收集和使用个人数据',
  'Our data processing terms': '我们的数据处理条款',
  'Cookie Settings': 'Cookie 设置',
  // docs 框架
  'Skip to content': '跳到正文',
  'Search': '搜索',
  'Tutorials': '教程',
  'How-to guides': '操作指南',
  'Reference': '参考',
  'Explanations': '原理说明',
  'Security': '安全',
  'On this page': '本页目录',
};

// docs 侧边栏标签（span 内文本；同时是各页标题译文的强制口径）
const SIDEBAR = {
  'Overview': '概览',
  'Quick Start': '快速开始',
  'Weekly scan in CI': '在 CI 中每周扫描',
  'Run Shannon with a ChatGPT subscription': '用 ChatGPT 订阅运行 Shannon',
  'Build from source & CLI': '源码构建与 CLI',
  'Configuration': '配置',
  'Authenticated Testing': '认证测试',
  'Check your login': '检查登录状态',
  'AI Providers': 'AI 提供方',
  'LLM Gateway': 'LLM 网关',
  'Internal Registry': '内部制品仓库',
  'Platforms & Networking': '平台与网络',
  'Workspaces & Resuming': '工作区与恢复',
  'CI/CD Integrations': 'CI/CD 集成',
  'Protect your model key': '保护你的模型密钥',
  'Verify that your PHP upgrade landed': '验证 PHP 升级已生效',
  'CLI Commands': 'CLI 命令',
  'Environment Variables': '环境变量',
  'Configuration Schema': '配置 Schema',
  'Keygraph CLI and CI': 'Keygraph CLI 与 CI',
  'Introduction': '简介',
  'Which edition?': '选哪个版本？',
  'Editions': '版本',
  'Model keys': '模型密钥',
  'Safety & Limitations': '安全与局限',
  'Coverage': '覆盖面',
  'Shannon Pro and Enterprise': 'Shannon Pro 与 Enterprise',
  'FAQ': 'FAQ',
  'Community & Support': '社区与支持',
};

const pairs = [];
const missing = [];
for (const u of g) {
  if (u.files.length < 33) continue;
  if (u.k === 'block' && u.tag === 'li') {
    const m = u.s.match(/<span[^>]*>([\s\S]*?)<\/span>/);
    if (!m) { missing.push(['li-nospan', u.d]); continue; }
    const label = m[1];
    const cn = SIDEBAR[label] || T[label];
    if (!cn) { if (label !== 'CVE-2026-29023') missing.push(['li-label:' + label, '']); continue; }
    pairs.push({ s: u.s, cn: u.s.split(label).join(cn), note: 'sidebar' });
    continue;
  }
  const dkey = u.d;
  const isCopyright = /&copy;|©/.test(u.s) && u.k === 'block';
  if (isCopyright) { pairs.push({ s: u.s, cn: '&copy; 2026 Keygraph, Inc. 保留所有权利。', note: 'copyright' }); continue; }
  const isAria = u.k === 'attr' && u.attr === 'aria-label';
  let cn;
  if (isAria) {
    const m = dkey.match(/^(Open menu|Search|Main|Menu)$/);
    if (m) {
      const amap = { 'Open menu': '打开菜单', 'Search': '搜索', 'Main': '主内容', 'Menu': '菜单' };
      const rawInner = u.s.replace(/^aria-label="/, '').replace(/"$/, '');
      cn = `aria-label="${amap[m[1]]}"`;
      pairs.push({ s: u.s, cn });
      continue;
    }
    continue; // 平台名 aria（LinkedIn 等）不译
  }
  if (u.k === 'block' && (u.tag === 'summary' || u.tag === 'h2' || u.tag === 'button')) {
    cn = T[dkey];
    if (cn) pairs.push({ s: u.s, cn });
    else if (dkey !== 'Cancel') missing.push(['block:' + u.tag + ':' + dkey, '']);
    if (dkey === 'Cancel') pairs.push({ s: u.s, cn: '取消' });
    continue;
  }
  if (u.k === 'attr' && (u.attr === 'alt' || u.attr === 'title')) continue; // alt="Keygraph" 不译
  cn = T[dkey];
  if (cn && cn !== dkey) pairs.push({ s: u.s, cn, note: 'text' });
}

fs.mkdirSync(path.join(HERE, 'pairs'), { recursive: true });
fs.writeFileSync(path.join(HERE, 'pairs', 'chrome.json'), JSON.stringify(pairs, null, 1));
console.log(`chrome pairs: ${pairs.length}`);
if (missing.length) {
  console.log('MISSING:');
  for (const m of missing) console.log(' ', m[0], m[1]);
}
