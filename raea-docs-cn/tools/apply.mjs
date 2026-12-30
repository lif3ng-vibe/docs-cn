// apply.mjs — 把 TM 译文回填到镜像：upstream/ + data/shards/*.zh*.jsonl → site/
// 用法：node tools/apply.mjs [--strict]（--strict 有缺译即失败）
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { protect, unprotect, segmentsOf, blocksOf, blockText, translatable } from './lib-seg.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UP = path.join(ROOT, 'upstream');
const DATA = path.join(ROOT, 'data');
const SITE = path.join(ROOT, 'site');
const ORIGIN = 'https://raea.io';
const BASE = '/docs-cn/raea';
const KEEP_OFFICIAL = ['/download/', '/account/', '/api/']; // 指官方（登录/下载跳转/接口）
// 指官方的特殊规则：.md 源文件（原始 markdown 在官方站伺服）、官方重定向到外域的页
const OFFICIAL_EXACT = ['/docs/reference/files/'];
const keepOfficial = (u) =>
  KEEP_OFFICIAL.some((k) => u.startsWith(k)) ||
  OFFICIAL_EXACT.includes(u) ||
  /\.md$/.test(u);
const strict = process.argv.includes('--strict');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => esc(s).replace(/"/g, '&quot;');
const sha = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);

// ---------- 1. 载入全部译文 ----------
const zhMap = new Map(); // hash → zh（token 化形式，与 shard 一致：⟦i⟧ 与 «N»）
const uniqEn = new Map();
const shardDir = path.join(DATA, 'shards');
for (const f of fs.readdirSync(shardDir)) {
  if (!/\.zh.*\.jsonl$/.test(f)) continue;
  for (const line of fs.readFileSync(path.join(shardDir, f), 'utf8').split('\n')) {
    if (!line.trim()) continue;
    const o = JSON.parse(line);
    if (o.z != null) zhMap.set(o.h, o.z);
  }
}
for (const f of fs.readdirSync(shardDir)) {
  if (!/\.en\.jsonl$/.test(f)) continue;
  for (const line of fs.readFileSync(path.join(shardDir, f), 'utf8').split('\n')) {
    if (!line.trim()) continue;
    const o = JSON.parse(line);
    if (!uniqEn.has(o.h)) uniqEn.set(o.h, o.t);
  }
}
console.log(`translations loaded: ${zhMap.size}`);

// 纯文本 TM（无 ⟦⟧/«» token、无 HTML 标记）：供 bundle 字符串原位替换
const decodeEnt = (s) => s.replace(/&#x?([0-9a-fA-F]+);?/g, (_, code) => {
  const n = /^x/i.test(_) ? parseInt(code, 16) : parseInt(code, 10);
  return n > 31 ? String.fromCodePoint(n) : _;
}).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ');
const plainZh = new Map();
for (const [h, z] of zhMap) {
  const en0 = uniqEn.get(h);
  if (!en0) continue;
  if (/⟦\d+⟧|«\d+»/.test(en0)) continue;
  if (/[<>]/.test(en0)) continue;
  const en = decodeEnt(en0);
  if (!/[A-Za-z]{2,}/.test(en) || /[\u4e00-\u9fff]/.test(en)) continue;
  if (!plainZh.has(en)) plainZh.set(en, z);
}
console.log(`plain-text TM entries: ${plainZh.size}`);

// ---------- 2. token 校验 ----------
const tokensOf = (s) => (s.match(/⟦\d+⟧|«\d+»/g) || []).sort().join(',');
let tokenBad = 0;

// ---------- 3. URL 重写 ----------
function rewriteUrls(html) {
  // 属性绑定式：href/src/poster/srcset 的根绝对路径
  return html.replace(/\b(href|src|poster|srcset)\s*=\s*"([^"]*)"/g, (m, attr, val) => {
    if (!val.startsWith('/')) return m; // 绝对 URL、锚点、mailto 等不动
    const fix = (u) => {
      if (keepOfficial(u)) return ORIGIN + u;
      return BASE + u;
    };
    if (attr === 'srcset') {
      const parts = val.split(',').map((p) => {
        const t = p.trim().split(/\s+/);
        if (t[0] && t[0].startsWith('/')) t[0] = fix(t[0]);
        return t.join(' ');
      });
      return `${attr}="${parts.join(', ')}"`;
    }
    return `${attr}="${fix(val)}"`;
  });
}

function rewriteCss(css) {
  return css.replace(/url\((\s*['"]?)\/(?!\/)([^'")]+)['"]?\s*\)/g, (m, q, rest) => `url(${q}${BASE}/${rest}${q.trim() || ''})`);
}

// ---------- 4. 逐页回填 ----------
const pages = [];
(function walk(dir, rel) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) walk(p, r);
    else pages.push(r);
  }
})(UP, '');
pages.sort();

let missingTotal = 0;
const missingByPage = [];

for (const rel of pages) {
  if (!rel.endsWith('.html')) continue; // 资产走拷贝通道
  const html = fs.readFileSync(path.join(UP, rel), 'utf8');
  const { out: masked, saved } = protect(html);
  const segs = segmentsOf(masked);
  const blocks = blocksOf(segs);

  const tmPage = JSON.parse(fs.readFileSync(path.join(DATA, 'tm', rel.replace(/\/+/g, '__').replace(/\.html$/, '.json')), 'utf8'));
  const blockEntries = new Map(); // 顺序号 → entry
  for (const e of tmPage.entries) if (e.kind === 'b') blockEntries.set(e.i, e);

  // 重建 masked html：边界标签原样，块级替换
  let missing = 0;
  let out = '';
  let cur = []; // 当前块的 seg 引用
  let blockIdx = -1;
  let transIdx = -1;
  const flushBlock = () => {
    if (!cur.length) return;
    blockIdx++;
    const isTrans = translatable(cur);
    if (isTrans) transIdx++;
    const entry = isTrans ? blockEntries.get(transIdx) : null;
    if (entry && entry.kind === 'b') {
      const enHash = sha(entry.text);
      let zh = zhMap.get(enHash);
      if (zh == null) { missing++; missingTotal++; }
      if (zh != null) {
        const enTokens = tokensOf(entry.text.replace(/\x00(\d+)\x00/g, '«$1»'));
        const zhTokens = tokensOf(zh);
        if (enTokens !== zhTokens) { tokenBad++; zh = null; }
        else {
          const parts = zh.split(/(⟦\d+⟧|«\d+»)/);
          out += parts.map((p) => {
            const phM = p.match(/^⟦(\d+)⟧$/);
            const prM = p.match(/^«(\d+)»$/);
            if (phM) return cur[Number(phM[1])] ? cur[Number(phM[1])].v : '';
            if (prM) return `\x00${prM[1]}\x00`;
            return esc(p);
          }).join('');
          cur = [];
          return;
        }
      }
    }
    // 原样输出
    for (const s of cur) out += s.v;
    cur = [];
  };

  for (const s of segs) {
    if (s.kind === 'bound') { flushBlock(); out += s.raw; }
    else cur.push(s.kind === 'inline' ? { t: 'ph', v: s.raw } : { t: 'x', v: s.s });
  }
  flushBlock();

  // 属性回填
  let maskedHtml = out;
  for (const e of tmPage.entries) {
    if (e.kind !== 'a') continue;
    const zh = zhMap.get(sha('a:' + e.text));
    if (zh == null || zh === e.text) { if (zh == null) { missing++; missingTotal++; } continue; }
    const needle = `${e.attr === 'meta-content' ? 'content' : e.attr}="${e.text}"`;
    if (!maskedHtml.includes(needle)) continue;
    maskedHtml = maskedHtml.replaceAll(needle, `${e.attr === 'meta-content' ? 'content' : e.attr}="${escAttr(zh)}"`);
  }

  let finalHtml = unprotect(maskedHtml, saved);
  finalHtml = rewriteUrls(finalHtml);
  finalHtml = finalHtml.replace(/<html lang="en"/g, '<html lang="zh-CN"');

  const dest = path.join(SITE, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, finalHtml);
  if (missing > 0) missingByPage.push(`${rel}: ${missing}`);
}

// ---------- 5. 非 HTML 资产拷贝 ----------
for (const rel of pages) {
  if (rel.endsWith('.html')) continue;
  const dest = path.join(SITE, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (rel.endsWith('.css')) {
    fs.writeFileSync(dest, rewriteCss(fs.readFileSync(path.join(UP, rel), 'utf8')));
  } else if (rel.endsWith('.js')) {
    // SPA base shim：发行拷贝里把 location.pathname 读数剥掉镜像前缀（机械改写，代码逻辑不动）
    let js = fs.readFileSync(path.join(UP, rel), 'utf8');
    js = js.split('location.pathname').join('(location.pathname.replace(/^\\/docs-cn\\/raea(?=\\/|$)/,"")||"/")');
    // 营销页文案在 bundle 里是纯 JS 字符串（SSR 后客户端会重渲染）——按 TM 纯文本条目原位替换
    if (plainZh.size) {
      for (const [en, zh] of plainZh) {
        if (js.includes(en)) js = js.split(en).join(zh);
      }
    }
    fs.writeFileSync(dest, js);
  } else {
    fs.copyFileSync(path.join(UP, rel), dest);
  }
}

// ---------- 5.5 doc-data 内容岛翻译（html/body 与 DOM 同源，块哈希直查 TM） ----------
function translateDocDataHtml(htmlStr) {
  const { out: masked, saved } = protect(htmlStr);
  const blocks = blocksOf(segmentsOf(masked));
  let missing = 0;
  const out = blocks.map((b) => {
    if (translatable(b)) {
      const text = blockText(b);
      const zh = zhMap.get(sha(text));
      if (zh != null && tokensOf(text.replace(/\x00(\d+)\x00/g, '«$1»')) === tokensOf(zh)) {
        return zh.split(/(⟦\d+⟧|«\d+»)/).map((p) => {
          const phM = p.match(/^⟦(\d+)⟧$/);
          const prM = p.match(/^«(\d+)»$/);
          if (phM) return b[Number(phM[1])] ? b[Number(phM[1])].v : '';
          if (prM) return `\x00${prM[1]}\x00`;
          return esc(p);
        }).join('');
      }
      missing++;
    }
    return b.map((s) => s.v).join('');
  }).join('');
  return { html: unprotect(out, saved), missing };
}

function lookupZh(text) {
  const zh = zhMap.get(sha(text));
  if (zh == null) return null;
  if (tokensOf(text.replace(/\x00(\d+)\x00/g, '«$1»')) !== tokensOf(zh)) return null;
  return zh;
}

// ---------- 5.5 doc-data 内容岛翻译（html 与 DOM 同源，TM 哈希 100% 复用） ----------
function translateDocData(htmlStr, tmEntries) {
  const blockEntries = tmEntries.filter((e) => e.kind === 'b');
  const byOrder = new Map(blockEntries.map((e, i) => [i, e]));
  const { out: masked, saved } = protect(htmlStr);
  const blocks = blocksOf(segmentsOf(masked));
  let missing = 0, out = '', ti = -1;
  for (const b of blocks) {
    if (translatable(b)) {
      ti++;
      const entry = byOrder.get(ti);
      if (entry) {
        const zh = zhMap.get(sha(entry.text));
        if (zh != null && tokensOf(entry.text.replace(/\x00(\d+)\x00/g, '«$1»')) === tokensOf(zh)) {
          const parts = zh.split(/(⟦\d+⟧|«\d+»)/);
          out += parts.map((p) => {
            const phM = p.match(/^⟦(\d+)⟧$/);
            const prM = p.match(/^«(\d+)»$/);
            if (phM) return b[Number(phM[1])] ? b[Number(phM[1])].v : '';
            if (prM) return `\x00${prM[1]}\x00`;
            return esc(p);
          }).join('');
          continue;
        }
      }
      missing++;
    }
    for (const s of b) out += s.v;
  }
  return { html: unprotect(out, saved), missing };
}

console.log(`pages processed: ${pages.length}`);
console.log(`missing translations: ${missingTotal}${missingByPage.length ? '\n  ' + missingByPage.slice(0, 20).join('\n  ') : ''}`);
console.log(`token mismatches: ${tokenBad}`);
if (strict && (missingTotal > 0 || tokenBad > 0)) { console.log('STRICT FAIL'); process.exit(1); }
