#!/usr/bin/env node
/**
 * 服务端译文 ⇄ 客户端渲染 收敛器 v2。
 *
 *   node tools/consistent-ify.mjs
 *
 * 每页（dump 在 /tmp/orca-dumps）：
 *   C    = hydration 后客户端文本节点流
 *   S_EN = git 基线（EN）服务端文本节点流
 *   S_CN = 当前服务端文件文本节点流
 * C 与 S_EN 带状 LCS 对齐 → (ci↔ei)；若 C[ci] 与 S_CN[ei] 不同且 C[ci] 含拉丁字母，
 * 生成 (C[ci] → S_CN[ei]) 对；修补页面 <script> 内「引号包夹片段」（任意转义层），
 * 跨页 dedup 后对全站 chunk .js 做「引号整值」替换。
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROJECT = path.dirname(HERE);
const SITE = path.join(HERE, 'site');
const DUMPS = '/tmp/orca-dumps';
const BASE_REF = process.env.PAYLOAD_BASE_REF || 'a7dba4da3';

function textNodes(html) {
  let t = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<(pre|code)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  t = t.replace(/<[^>]+>/g, '\u0001');
  return t.split('\u0001').map(s => s.trim()).filter(Boolean)
    .map(s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&mdash;/g, '—')
      .replace(/&#(\d+);/g, (m, d) => String.fromCharCode(Number(d))));
}

// 带状 LCS 回溯：返回对齐数组 [ci,ei]（LCS 命中）+ 未命中 client 节点不计
function alignBanded(a, b, band = 160) {
  const n = a.length, m = b.length;
  const B = Math.min(band, Math.max(n, m, 1));
  if (Math.abs(n - m) > B * 2) B2: { var B2 = Math.abs(n - m) + 10; }
  const W = B2 || B;
  const rows = new Array(n + 1);
  for (let i = 0; i <= n; i++) {
    const lo = Math.max(0, i - W), hi = Math.min(m, i + W);
    const row = new Map();
    for (let j = lo; j <= hi; j++) {
      let v = 0;
      if (i > 0) {
        const p = rows[i - 1];
        for (let j2 = Math.max(0, j - 1 - 1); j2 <= Math.min(j + 1, hi); j2++) {
          const pv = p ? p.get(j2) : undefined;
          if (pv !== undefined && pv > v) v = pv;
        }
      }
      if (i > 0 && j > 0) {
        const diag = rows[i - 1] ? rows[i - 1].get(j - 1) : undefined;
        if (diag !== undefined && a[i - 1] === b[j - 1] && diag + 1 > v) v = diag + 1;
      }
      row.set(j, v);
    }
    rows[i] = row;
  }
  const align = [];
  let i = n, j = m;
  while (i > 0 && j > 0) {
    const here = rows[i].get(j);
    if (here === undefined) break;
    const diag = rows[i - 1] ? rows[i - 1].get(j - 1) : undefined;
    const up = rows[i - 1] ? rows[i - 1].get(j) : undefined;
    const left = rows[i].get(j - 1);
    if (diag !== undefined && a[i - 1] === b[j - 1] && diag === here - 1) { align.push([i - 1, j - 1]); i--; j--; continue; }
    if (j - 1 >= Math.max(0, i - W - 1) && j - 1 <= Math.min(m, i + W + 1) && here === left) { j--; continue; }
    if (here === up) { i--; continue; }
    i--; j--;
  }
  return align.reverse();
}

// 行内引号包夹片段替换（任意转义层；EN ≥8 才允许行内子串替换，防短串误伤）
// 值内引号呈转义形态（\" / \\\"），EN 需带各层转义变体参与匹配
function enVariants(en) {
  const vs = [en];
  if (en.includes('"')) {
    for (const k of [1, 2, 3, 4]) vs.push(en.split('"').join('\\'.repeat(k) + '"'));
  }
  return vs;
}

// 行内引号包夹片段替换——纯字符串（indexOf）实现，规避正则转义层问题：
// 对每个转义层级 k（0..4）：目标 needle = BS*k + `"` + en' + BS*k + `"`，
// 其中 en' = en 的引号按该层转义；替换为同构的 cn 形态。
// en 长度 ≥8 才允许「含而替」（行内子串替换），防短串误伤。
function applyQuotedPair(body, en, cn) {
  let n = 0;
  const BS = '\\';
  if (en.length < 2) return { body, n };
  for (let k = 0; k <= 4; k++) {
    const q = BS.repeat(k) + '"';
    const enK = en.split('"').join(q);
    const cnK = cn.split('"').join(q);
    const needle = q + enK + q;
    const repl = q + cnK + q;
    // 整值命中
    let idx = body.indexOf(needle);
    while (idx >= 0) {
      n++;
      body = body.slice(0, idx) + repl + body.slice(idx + needle.length);
      idx = body.indexOf(needle, idx + repl.length);
    }
    // 行内子串命中（值内含转义引号时才需要；k=0 时整值已覆盖）
    if (en.length >= 8) {
      const inner = enK;
      let j = body.indexOf(inner);
      while (j >= 0) {
        // 前后均需为引号（同一层形态）才视为「值域内替换」
        const preQ = body.slice(Math.max(0, j - q.length), j) === q;
        const after = body.slice(j + inner.length, j + inner.length + q.length) === q;
        if (preQ && after && !/[一-鿿]/.test(body.slice(j, j + inner.length))) {
          n++;
          body = body.slice(0, j) + cnK + body.slice(j + inner.length);
          j = body.indexOf(inner, j + cnK.length);
        } else {
          j = body.indexOf(inner, j + 1);
        }
      }
    }
  }
  return { body, n };
}

const rels = [];
for (const line of fs.readFileSync(path.join(DUMPS, '_summary.txt'), 'utf8').split('\n')) {
  const m = line.match(/^(?:TOAST|ok|empty) (.+)$/);
  if (m) rels.push(m[1]);
}

const chunkPairs = new Map();
let totalPairs = 0, totalHits = 0, pageDone = 0, toastPages = 0;
for (const rel of rels) {
  const dumpP = path.join(DUMPS, rel);
  const srcP = path.join(SITE, rel);
  if (!fs.existsSync(dumpP) || !fs.existsSync(srcP)) continue;
  const dump = fs.readFileSync(dumpP, 'utf8');
  if (dump.includes('This page couldn')) { toastPages++; continue; }
  const C = textNodes(dump);
  let S_EN = null;
  try {
    S_EN = textNodes(execFileSync('git', ['-C', PROJECT, 'show', `${BASE_REF}:orca-mirror-cn/site/${rel}`], { maxBuffer: 1 << 28 }).toString());
  } catch { continue; }
  const S_CN = textNodes(fs.readFileSync(srcP, 'utf8'));
  if (!S_EN.length) continue;
  let align;
  if (C.length === S_EN.length) {
    // 快路：节点数一致 → 直接按序对齐
    align = C.map((_, i) => [i, i]);
  } else {
    align = alignBanded(C, S_EN);
  }
  const pairs = [];
  for (const [ci, ei] of align) {
    const cn = S_CN[ei];
    if (cn === undefined) continue;
    if (C[ci] === cn) continue;
    if (!/[A-Za-z]{2}/.test(C[ci])) continue;
    if (!/[\rA-Za-z一-鿿]/.test(cn)) continue;
    if (!/[\u4e00-\u9fff]/.test(cn)) continue;
    pairs.push([C[ci], cn]);
  }
  if (!pairs.length) { pageDone++; continue; }
  // 修补页面 payload
  const orig = fs.readFileSync(srcP, 'utf8');
  const vault = [];
  orig.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, (mm) => { vault.push(mm); return ''; });
  let applied = 0;
  for (let vI = 0; vI < vault.length; vI++) {
    let body = vault[vI];
    for (const [en, cn] of pairs) {
      const r = applyQuotedPair(body, en, cn);
      body = r.body; applied += r.n;
    }
    vault[vI] = body;
  }
  let i2 = 0;
  const finalOut = orig.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, () => vault[i2++]);
  if (finalOut !== orig) fs.writeFileSync(srcP, finalOut);
  for (const [en, cn] of pairs) if (en.length <= 60 && !chunkPairs.has(en)) chunkPairs.set(en, cn);
  // 已同步页跳过重复计数
  totalPairs += pairs.length; totalHits += applied; pageDone++;
  if (pairs.length && process.env.VERBOSE) console.log(`${rel}: pairs=${pairs.length} hits=${applied}`);
}
// chunk 修补
let chunkHits = 0;
const chunkFiles = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p);
    else if (p.endsWith('.js')) chunkFiles.push(p);
  }
})(SITE);
for (const cf of chunkFiles) {
  let t = fs.readFileSync(cf, 'utf8');
  const before = t;
  for (const [en, cn] of chunkPairs) {
    const e = en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    for (const q of ['"', "'"]) {
      const re = new RegExp(`${q}(${e})${q}`, 'g');
      const hits = (t.match(re) || []).length;
      if (hits) { t = t.replace(re, `${q}${cn}${q}`); chunkHits += hits; }
    }
  }
  if (t !== before) fs.writeFileSync(cf, t);
}
fs.writeFileSync(path.join(DUMPS, 'chunk-pairs.json'), JSON.stringify([...chunkPairs]));
console.log(`consistent-ify: pages=${pageDone} toast=${toastPages} pairs=${totalPairs} payloadHits=${totalHits} chunkFiles=${chunkFiles.length} chunkHits=${chunkHits}`);
