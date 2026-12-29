#!/usr/bin/env node
/**
 * docs/marketing 页翻译后的 payload 同步器。
 *
 * 背景：orca.dev 是 Next.js（SSR + RSC payload）。hydration 会用 payload 里的
 * 字符串重渲染整树——只译可见 HTML 会被打回英文（已实测）。payload 中同一段
 * 散文以多级转义形态重复出现（可见 1 次 + script 内 1-N 次 + JSON-LD）。
 *
 * 用法：翻译完成后（仅可见文本被改、DOM 结构未动）：
 *   node tools/payload-sync.mjs site/docs/xxx/index.html ...
 *
 * 对每页：
 *   1. 取 git HEAD 版与工作区版，逐个抽取文本节点（剥 script/style/pre/code/tags 后
 *      的纯文本片段序列，按出现顺序）
 *   2. 两版节点序列按序对齐（结构未动 ⇒ 一一对应）；仅取变化的节点为 (EN→CN) 对
 *   3. 对当前文件做全局字符串替换（replaceAll，含 payload 各转义层级、
 *      JSON-LD、属性值中同串），跳过 <pre>/<code> 区（代码内容不该撞上正文替换对）
 *   4. 报告每对替换次数；某对 0 次（payload 已断片/不存在）时 WARN
 * 已是中文（不再含 EN 串）→ 0 次替换不影响结果。
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const PROJECT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function textNodes(html) {
  // 剪掉不可译区 + 标签，保留文本片段流（含转义还原）
  let t = html
    .replace(/<(script|style|pre|code)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  t = t.replace(/<[^>]+>/g, '\u0001');
  const parts = t.split('\u0001')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => s
      .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&mdash;/g, '—'));
  return parts;
}

function headVersion(gitPath) {
  try {
    const ref = process.env.PAYLOAD_BASE_REF || 'HEAD';
    return execFileSync('git', ['-C', PROJECT, 'show', `${ref}:${gitPath}`], { maxBuffer: 1 << 28 }).toString();
  } catch {
    return null; // 新文件，无基线版
  }
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// 属性值流（content/alt/aria-label/placeholder/title/value），文档序；用于 meta/图片
function attrValues(html) {
  const vis = html.replace(/<script[\s\S]*?<\/script>/gi, '<S/>');
  const vals = [];
  for (const m of vis.matchAll(/\s(?:content|alt|aria-label|placeholder|title)="([^"]*)"/g)) {
    if (!m[1] || !/[A-Za-z]/.test(m[1])) continue;
    vals.push(m[1]);
  }
  return vals;
}

let totalPairs = 0, totalApplied = 0, totalMiss = 0;
for (const rel of process.argv.slice(2)) {
  const file = path.resolve(PROJECT, rel);
  const gitPath = path.relative(PROJECT, file);
  const base = headVersion(gitPath);
  if (!base) { console.log(`SKIP (no HEAD) ${rel}`); continue; }
  const cur = fs.readFileSync(file, 'utf8');
  const a = textNodes(base);
  const b = textNodes(cur);
  if (a.length !== b.length) {
    console.log(`SKIP (structure drift: ${a.length}→${b.length} nodes) ${rel}`);
    continue;
  }
  const pairs = [];
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i] && a[i].length >= 2 && !/[一-鿿]/.test(a[i])) pairs.push([a[i], b[i]]);
  }
  // 属性值对（meta description/og/alt/aria-label 逐序对齐）
  const av = [attrValues(base), attrValues(cur)];
  if (av[0].length === av[1].length) {
    for (let i = 0; i < av[0].length; i++) {
      if (av[0][i] !== av[1][i] && !/[一-鿿]/.test(av[0][i])) pairs.push([av[0][i], av[1][i]]);
    }
  } else {
    console.log(`  WARN attr count drift ${rel}: ${av[0].length}→${av[1].length}`);
  }
  if (!pairs.length) { console.log(`no pairs ${rel}`); continue; }

  // 替换只落在 <script> 区（payload 各转义层级 + 内嵌 JSON-LD），
  // 且仅替换「引号相邻的完整串」（\(\")EN\(\"\) 精确值形态）——
  // 杜绝短对作为子串撞上更长串（如 Install 撞 Install and manage plugins）
  // 对每个 script 块（vault 原文）应用替换，再拼回正文；正文区不动（译文已就位）
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const vault = [];
  cur.replace(/<(script)[\s\S]*?<\/script>/gi, (m) => { vault.push(m); return ''; });
  const applied = pairs.map(() => 0);
  for (let vI = 0; vI < vault.length; vI++) {
    let s = vault[vI];
    for (let pI = 0; pI < pairs.length; pI++) {
      const [en0, cn0] = pairs[pI];
      const variants = [en0];
      if (en0.includes('&')) variants.push(en0.replaceAll('&', '&amp;'), en0.replaceAll('&', '\\u0026'));
      const cnVariants = [cn0];
      if (cn0.includes('&')) cnVariants.push(cn0.replaceAll('&', '&amp;'), cn0.replaceAll('&', '\\u0026'));
      const long = en0.length >= 24;
      for (let v = 0; v < variants.length; v++) {
        const cn = cnVariants[Math.min(v, cnVariants.length - 1)];
        // 引号整值 + 首尾空白容差（payload 元素串可能带前导/尾随空格）；
        // 前导转义 0+（零转义 = 脚本内嵌 JSON/flight 文本行形态）
        const re = new RegExp(`((?:\\\\)*)"\\s*${escRe(variants[v])}\\s*((?:\\\\)*)"`, 'g');
        const hits = (s.match(re) || []).length;
        if (hits) s = s.replace(re, (_w, g1, g2) => `${g1}"${cn}${g2}"`);
        let m = hits;
        if (long) {
          // 兜底：长片段裸串出现（无引号锚定；长串撞子串风险可忽略）
          const before = s;
          s = s.split(variants[v]).join(cnVariants[Math.min(v, cnVariants.length - 1)]);
          m += (before.split(variants[v]).length - 1) - hits;
        }
        applied[pI] += m;
      }
    }
    vault[vI] = s;
  }
  let out = cur;
  out = out.replace(/<(script)[\s\S]*?<\/script>/gi, () => vault.shift());

  if (out !== cur) fs.writeFileSync(file, out);
  pairs.forEach(([en], i) => {
    const n = applied[i];
    if (n === 0) { totalMiss++; console.log(`  MISS ${rel}: ${en.slice(0, 60).replace(/\n/g, ' ')} …`); }
    totalApplied += n;
  });
  totalPairs += pairs.length;
  console.log(`${rel}: ${pairs.length} pairs, ${applied.reduce((s, x) => s + x, 0)} replacements`);
}
console.log(`\npayload-sync done: ${totalPairs} pairs, ${totalApplied} replacements, ${totalMiss} missed`);
