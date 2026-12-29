#!/usr/bin/env node
// 跨页锚点回修 v2：把全站其它页面里指向已译页面英文锚点的链接改写为新中文锚点。
//
// 映射来源（双通道，显式映射优先）：
//  A. 自动推导（主力）：.translation-state/translated.txt 里每个已译页面，按标题顺序配对
//     /tmp/dist-en（英文基线构建）与 ./dist（当前构建）的 id 序列 → oldId→newId 全量映射。
//     译员不增删标题即完全对齐；数量不等则跳过并告警。
//  B. 显式映射：.anchor-maps/<批次>/<文件>.map.md（译员手工，三段式 en|zh|newAnchor）。
//
// 用法：node scripts/repair-inbound-anchors.mjs（先构建一次，跑本脚本，再重建一次）
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import GithubSlugger from 'github-slugger';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const docsDir = join(root, 'src', 'content', 'docs');
const mapsDir = join(root, '.anchor-maps');
const EN_DIST = process.env.EN_DIST || '/tmp/dist-en';

function walk(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

// dist 目录 → { 站点路径: [id 序列] }（按 HTML 出现顺序去重）
function idsFromDist(distRoot) {
  const map = new Map();
  if (!existsSync(distRoot)) return map;
  for (const f of walk(distRoot)) {
    if (!f.endsWith('.html') || f.includes('/_astro/') || f.includes('/pagefind/')) continue;
    const rel = relative(distRoot, f).replaceAll('\\', '/');
    const raw = ('/' + rel.replace(/(^|\/)index\.html$/, '/').replace(/\.html$/, '')).replace(/\/{2,}/g, '/');
    if (raw === '/404') continue;
    const norm = raw.endsWith('/') ? raw : raw + '/';
    const html = readFileSync(f, 'utf8');
    const ids = [];
    // 只取标题元素上的 id；`<a id>` 显式碎片不计（译员补碎片保锚点会让 id 数失配）
    for (const m of html.matchAll(/<h[1-6][^>]*\sid="([^"]+)"/g)) if (!ids.includes(m[1])) ids.push(m[1]);
    if (ids.length) map.set(norm, ids);
  }
  return map;
}
const oldIds = idsFromDist(EN_DIST);
const newIds = idsFromDist(join(root, 'dist'));

// ---------- 已译页面清单（每批追加；git 内容为权威） ----------
const translatedFile = join(root, '.translation-state', 'translated.txt');
const translated = new Set(
  existsSync(translatedFile)
    ? readFileSync(translatedFile, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean)
    : [],
);
const siteOf = (relMd) => {
  const noExt = relMd.replace(/\.md$/, '').replace(/(^|\/)index$/, '');
  return noExt === '' ? '/' : `/${noExt}/`;
};
const autoMap = new Map(); // "sitePath#oldId" -> newId
const skipped = [];
for (const rel of translated) {
  const site = siteOf(rel);
  const o = oldIds.get(site);
  const n = newIds.get(site);
  if (!o || !n) {
    skipped.push(`${rel}: dist 缺页面（old=${!!o} new=${!!n}）`);
    continue;
  }
  if (o.length !== n.length) {
    skipped.push(`${rel}: 标题数不一致 old=${o.length} new=${n.length}，跳过自动配对`);
    continue;
  }
  o.forEach((oldId, i) => {
    if (oldId !== n[i]) autoMap.set(`${site}#${oldId}`, n[i]);
  });
}

// ---------- 显式映射（.map.md，en|zh|newAnchor） ----------
const explicitMap = new Map();
const mapFiles = walk(mapsDir).filter((f) => f.endsWith('.map.md'));
for (const mf of mapFiles) {
  const relSite = relative(mapsDir, mf).replace(/\.map\.md$/, '').split('/').slice(1).join('/');
  const noExt = relSite.replace(/\.md$/, '').replace(/(^|\/)index$/, '');
  const siteKey = noExt === '' ? '/' : `/${noExt}/`;
  for (const line of readFileSync(mf, 'utf8').split('\n').filter((l) => l.includes('|'))) {
    const [en, , newAnchorRaw] = line.split('|').map((x) => x.trim());
    if (!en || !newAnchorRaw) continue;
    const s = new GithubSlugger();
    explicitMap.set(`${siteKey}#${s.slug(en)}`, newAnchorRaw.replace(/^#/, ''));
  }
}

const rewrites = new Map([...autoMap, ...explicitMap]);

// ---------- 扫描全部 md 改写入站链接（围栏/行内代码不碰） ----------
const fixedByFile = new Map();
for (const f of walk(docsDir)) {
  if (!f.endsWith('.md')) continue;
  const src = readFileSync(f, 'utf8');
  const lines = src.split('\n');
  let inFence = false;
  let changed = 0;
  const out = lines.map((line) => {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence) return line;
    return line
      .split(/(`[^`]*`)/)
      .map((seg, i) => {
        if (i % 2 === 1) return seg;
        return seg.replace(/\]\((\/[^)\s#]*)(#[^)\s]*)\)/g, (all, path, anchor) => {
          const key = `${path === '/' || path === '' ? '/' : path.endsWith('/') ? path : path + '/'}${anchor}`;
          const hit = rewrites.get(key);
          if (!hit) return all;
          changed++;
          return `](${path}#${hit})`;
        });
      })
      .join('');
  });
  if (changed > 0) {
    writeFileSync(f, out.join('\n'));
    fixedByFile.set(relative(docsDir, f), changed);
  }
}

console.log(`锚点回修 v2: 自动映射 ${autoMap.size}，显式映射 ${explicitMap.size}`);
if (skipped.length) console.log('  跳过:', skipped.slice(0, 5).join(' | '));
if (rewrites.size === 0) {
  console.log('NO REWRITES');
} else if (fixedByFile.size === 0) {
  console.log('INBOUND ANCHORS CLEAN（无入站链接需要改）');
} else {
  console.log(`INBOUND ANCHORS FIXED: ${[...fixedByFile.values()].reduce((a, b) => a + b, 0)} 处，涉及 ${fixedByFile.size} 文件`);
  for (const [f, n] of fixedByFile) console.log(`  ${f}: ${n}`);
}
