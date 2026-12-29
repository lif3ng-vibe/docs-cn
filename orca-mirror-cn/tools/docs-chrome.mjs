#!/usr/bin/env node
/**
 * docs 站框架与侧边栏统一汉化（机械批处理，payload 同步内建）。
 *
 *   node tools/docs-chrome.mjs [--verify]
 *
 * 口径：
 *  - 长串（≥24 字符）全文件替换（可见 + payload 各转义层级 + JSON-LD），跳过 <pre>/<code>
 *  - 短串（<24 字符，导航词/短标题，有撞车风险）：只在两种安全位置替换——
 *      a) 可见文本节点边界  >EN<
 *      b) payload 字段值形态  \(")…EN…\(")（RSC 树字段值）
 *  - 含 & 的串同时尝试 HTML 实体形态（&amp;）
 *  - 每对报告命中次数；0 次 WARN
 */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_DIR = path.join(HERE, 'site', 'docs');
const DRY = process.argv.includes('--verify');
const CHUNKS = process.argv.includes('--chunks');
const MARKETING = process.argv.includes('--marketing');

// chunk 修补：--chunks 时额外扫两棵 Next 树的 .js，把对子以「引号精确值」
// 形态替换（"EN" / 'EN' / 反引号 `EN`），杜绝撞上 DocsIcon 之类的标识符
const SCOPES = CHUNKS
  ? [DOCS_DIR, path.join(HERE, 'site', '_next'), path.join(HERE, 'site', 'docs-static')]
  : [DOCS_DIR];

// ---- 通用框架（营销 nav/footer + docs 框架，跨全站一致） ----
const FIXED = [
  ['Skip to Content', '跳到正文'],
  ['Search docs', '搜索文档'],
  ['Search docs…', '搜索文档…'],
  ['Search documentation', '搜索文档'],
  ['On this page', '本页目录'],
  ['Edit on GitHub', '在 GitHub 上编辑'],
  ['Copy as Markdown', '复制为 Markdown'],
  ['View raw Markdown', '查看原始 Markdown'],
  ['Copy Anchor Link', '复制锚点链接'],
  ['Previous', '上一页'],
  ['Next', '下一页'],
  ['Edit this page on GitHub', '在 GitHub 上编辑此页'],
  ['Copy page as Markdown', '以 Markdown 复制本页'],
  ['Next steps', '下一步'],
  ['Copy Text', '复制文本'],
  ['Click', '点击'],
  ['Docs', '文档'],
  ['Changelog', '更新日志'],
  ['Enterprise', '企业版'],
  ['Plugins', '插件'],
  ['Download', '下载'],
  ['The agent development environment. Free and open source for macOS, Windows, and Linux.', '智能体开发环境。免费开源，支持 macOS、Windows 与 Linux。'],
  ['Product', '产品'],
  ['Community', '社区'],
  ['Company', '公司'],
  ['. All rights reserved.', '。保留所有权利。'],
  ['Backed by Y Combinator. Built in San Francisco.', 'Y Combinator 支持，构建于旧金山。'],
  // docs 侧栏群组标签（"Bots" 为产品线名，保持英文）
  ['Start Here', '开始'],
  ['Working with Agents', '使用智能体'],
  ['The Orca Model', 'Orca 模型'],
  ['Editing in Orca', '在 Orca 中编辑'],
  ['Terminal', '终端'],
  ['Remote & SSH', '远程与 SSH'],
  ['CLI & Automation', 'CLI 与自动化'],
  ['Mobile', '移动端'],
  ['Notifications & Inbox', '通知与收件箱'],
  ['Settings Reference', '设置参考'],
  ['Privacy & Telemetry', '隐私与遥测'],
  ['Troubleshooting & FAQ', '故障排查与 FAQ'],
  // 新新增 docs 页（orca-docs-cn 无对应译文）
  ['Install and manage plugins', '安装与管理插件'],
  ['Add a custom catalog', '添加自定义插件目录'],
  ['Build a plugin and catalog', '构建插件与插件目录'],
];

// ---- 侧栏标题对：镜像 aside 锚点（**取 git HEAD 基线英文**）× orca-docs-cn config 中文标签 ----
function buildTitlePairs() {
  const cfg = fs.readFileSync(path.join(HERE, '..', 'orca-docs-cn', 'astro.config.mjs'), 'utf8');
  const cn = Object.fromEntries([...cfg.matchAll(/\{ label: '([^']+)', slug: '([^']+)' \}/g)].map((m) => [m[2], m[1]]));
  let idx;
  try {
    idx = execFileSync('git', ['-C', path.dirname(HERE), 'show', 'HEAD:orca-mirror-cn/site/docs/index.html'], { maxBuffer: 1 << 28 }).toString();
  } catch {
    idx = fs.readFileSync(path.join(DOCS_DIR, 'index.html'), 'utf8');
  }
  const aside = idx.match(/<aside[\s\S]*?<\/aside>/)[0];
  const pairs = [];
  for (const m of aside.matchAll(/<a[^>]*href="\/docs(\/[^"#?]*)?"[^>]*>([\s\S]*?)<\/a>/g)) {
    const slug = (m[1] || '').replace(/^\//, '');
    const en = m[2].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
    const target = slug === '' ? cn['index'] : cn[slug];
    if (!target || target === en) continue;
    pairs.push([en, target]);
  }
  return pairs;
}

const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function variants(en) {
  const vs = [en];
  if (en.includes('&')) vs.push(en.replaceAll('&', '&amp;'));
  return vs;
}

let applied = 0;
const pairHits = new Map(); // EN → 全站总命中
const pairSeen = new Set();

function applyPair(t, en, cn) {
  let n = 0;
  if (en.length >= 24) {
    for (const v of variants(en)) {
      const c = t.split(v).length - 1;
      if (c) { t = t.split(v).join(cn); n += c; }
    }
  } else {
    for (const v of variants(en)) {
      const e = escRe(v);
      const nodeRe = new RegExp(`>(\\s*)${e}(\\s*)<`, 'g');
      const payloadRe = new RegExp(`((?:\\\\)+)"${e}((?:\\\\)*)"`, 'g');
      const attrRe = new RegExp(`((?:aria-label|placeholder|title)=")${e}(")`, 'g');
      t = t.replace(nodeRe, (_w, g1, g2) => { n++; return `>${g1}${cn}${g2}<`; });
      t = t.replace(payloadRe, (_w, g1, g2) => { n++; return `${g1}"${cn}${g2}"`; });
      t = t.replace(attrRe, (_w, g1, g2) => { n++; return `${g1}${cn}${g2}`; });
    }
  }
  if (n) applied += n;
  pairSeen.add(en);
  if (!pairHits.has(en)) pairHits.set(en, 0);
  pairHits.set(en, pairHits.get(en) + n);
  return { t, n };
}

const pairs = [...buildTitlePairs(), ...FIXED].sort((a, b) => b[0].length - a[0].length);

const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (CHUNKS ? p.endsWith('.js') : p.endsWith('.html')) files.push(p);
  }
})(CHUNKS ? path.join(HERE, 'site') : MARKETING ? path.join(HERE, 'site') : DOCS_DIR);
if (MARKETING) {
  // 排除 docs/ 与脚本树：只留营销/插件/changelog 页
  const kept = files.filter((p) => !p.includes(`${path.sep}docs${path.sep}`) && !p.includes('_next') && !p.includes('docs-static'));
  files.length = 0;
  files.push(...kept);
}

for (const file of files) {
  const rel = path.relative(HERE, file);
  let t = fs.readFileSync(file, 'utf8');
  if (CHUNKS) {
    for (const [en, cn] of pairs) {
      const e = escRe(en);
      for (const q of ['"', "'", '`']) {
        const re = new RegExp(`${q}(${e})${q}`, 'g');
        const hits = (t.match(re) || []).length;
        if (hits) {
          t = t.replace(re, () => `${q}${cn}${q}`);
          applied += hits;
          pairSeen.add(en);
          pairHits.set(en, (pairHits.get(en) || 0) + hits);
        }
      }
    }
    if (!DRY) fs.writeFileSync(file, t);
    continue;
  }
  const vault = [];
  t = t.replace(/<(pre|code)[\s\S]*?<\/\1>/gi, (m) => { vault.push(m); return `\u0000${vault.length - 1}\u0000`; });
  const before = t;
  for (const [en, cn] of pairs) t = applyPair(t, en, cn).t;
  t = t.replace(/\u0000(\d+)\u0000/g, (m, i) => vault[Number(i)]);
  if (!DRY && t !== before) fs.writeFileSync(file, t);
  console.log(`${rel}: applied`);
}
const noHit = [...pairSeen].filter((en) => !pairHits.get(en));
console.log(`\n${DRY ? '[verify] ' : ''}docs-chrome: ${applied} replacements across ${files.length} files; no-hit pairs: ${noHit.length}`);
if (noHit.length) console.log(noHit.join('\n'));
