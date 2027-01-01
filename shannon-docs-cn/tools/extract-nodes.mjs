#!/usr/bin/env node
/**
 * 可译单元提取器：parse5 解析 HTML，按「叶子块 / 孤儿文本 / 属性」三类提取可译单元，
 * 输出每页 JSON（原始字节串 + 解码预览），供译者产出对子文件后用 apply-pairs.mjs 回放。
 *
 *   node tools/extract-nodes.mjs site/index.html site/docs ...   # 输出到 /tmp/shannon-extract/<rel>.json
 *
 * 单元三类：
 *   block — 叶子块元素（后代无块级元素）的 innerHTML 原始串（含内联标签，译文保留标签）
 *   text  — 块级混杂处的孤儿文本串（含 title 元素）
 *   attr  — content/alt/aria-label/placeholder/title 属性值
 * 跳过：script/style/pre/code/template/noscript/svg 内部。
 * 页内去重（同串同型只出一次，计数 n），文档序输出。
 */
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';
import { fileURLToPath } from 'node:url';

const OUTDIR = '/tmp/shannon-extract';
const PROJ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SKIP_TAGS = new Set(['script', 'style', 'pre', 'code', 'template', 'noscript', 'svg', 'math']);
const BLOCK_TAGS = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'td', 'th', 'figcaption', 'blockquote', 'dt', 'dd', 'summary', 'button', 'option', 'label', 'legend', 'a', 'div', 'span', 'strong', 'em', 'b', 'i', 'small']);
const LEAF_BLOCK = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'td', 'th', 'figcaption', 'blockquote', 'dt', 'dd', 'summary', 'button', 'option', 'label', 'legend']);
const ATTR_NAMES = new Set(['content', 'alt', 'aria-label', 'placeholder', 'title']);
// meta 元素纯技术属性（name/property 命中即跳过 content 提取）
const META_SKIP = new Set(['viewport', 'theme-color', 'generator', 'color-scheme', 'format-detection', 'robots', 'og:type', 'og:site_name', 'og:locale', 'og:image', 'og:image:width', 'og:image:height', 'og:url', 'twitter:card', 'twitter:site', 'twitter:creator', 'twitter:image', 'article:author', 'article:published_time', 'article:modified_time', 'profile']);
const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
// 含内联媒体/SVG 的叶子块不整块收编（图标属性无需翻译），下钻由文本分支兜住
const MEDIA_RE = /<(svg|img|video|iframe|canvas|picture)[\s>]/i;

function decodeEntities(s) {
  return s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘').replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”').replace(/&hellip;/g, '…');
}

function tagName(el) { return el.tagName.toLowerCase(); }

function hasBlockDescendant(node) {
  for (const child of node.childNodes || []) {
    if (child.nodeName.startsWith('#')) continue;
    if (LEAF_BLOCK.has(tagName(child)) || tagName(child) === 'div' || tagName(child) === 'ul' || tagName(child) === 'ol' || tagName(child) === 'table') return true;
    if (hasBlockDescendant(child)) return true;
  }
  return false;
}

function textContentOf(node) {
  if (node.nodeName === '#text') return node.value;
  let out = '';
  for (const child of node.childNodes || []) {
    if (!child.tagName) continue;
    if (SKIP_TAGS.has(tagName(child))) continue;
    out += textContentOf(child);
  }
  return out;
}

function visibleText(s) {
  return s.replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, ' ');
}

function extractFromFile(file) {
  const html = fs.readFileSync(file, 'utf8');
  const doc = parse(html, { sourceCodeLocationInfo: true });
  const units = [];
  const byKey = new Map();

  function push(unit) {
    const key = `${unit.k}\u0000${unit.attr || ''}\u0000${unit.s}`;
    if (byKey.has(key)) { byKey.get(key).n++; return; }
    unit.n = 1;
    byKey.set(key, unit);
    units.push(unit);
  }

  function rawSlice(node) {
    const loc = node.sourceCodeLocation;
    if (!loc) return null;
    return { raw: html.slice(loc.startOffset, loc.endOffset), start: loc.startOffset, end: loc.endOffset };
  }

  function visit(node, inSkipped) {
    if (node.nodeName === '#text') {
      const val = node.value;
      if (!val.trim() || inSkipped) return;
      const loc = node.sourceCodeLocation;
      if (!loc) return;
      const raw = html.slice(loc.startOffset, loc.endOffset);
      if (!/[A-Za-z]{2}/.test(visibleText(raw))) return;
      push({ k: 'text', s: raw, d: decodeEntities(raw).replace(/\s+/g, ' ').trim() });
      return;
    }
    if (!node.tagName) {
      for (const child of node.childNodes || []) visit(child, inSkipped);
      return;
    }
    const tag = tagName(node);
    if (SKIP_TAGS.has(tag)) return;
    const skipped = inSkipped || tag === 'button' && false;

    // 属性单元
    if (node.attrs) {
      const amap = new Map(node.attrs.map((a) => [a.name.toLowerCase(), (a.value || '')]));
      const metaKey = amap.get('name') || amap.get('property') || '';
      for (const a of node.attrs) {
        const name = a.name.toLowerCase();
        if (!ATTR_NAMES.has(name)) continue;
        const v = a.value;
        if (!v || !/[A-Za-z]{2}/.test(v) || !visibleText(v).trim()) continue;
        // meta 纯技术属性（viewport/locale/type/url 等）不译
        if (tag === 'meta' && META_SKIP.has(metaKey)) continue;
        // og/twitter meta 与 title 元素之外的 content 仅收根相对或纯文本（跳过纯 URL）
        if (name === 'content' && /^(https?:|\/|data:|#|mailto:)/.test(v) && !/\s/.test(v)) continue;
        const loc = node.sourceCodeLocation;
        if (!loc || !loc.attrs || !loc.attrs[a.name]) continue;
        const attrLoc = loc.attrs[a.name];
        const raw = html.slice(attrLoc.startOffset, attrLoc.endOffset);
        push({ k: 'attr', attr: name, tag, s: raw, d: decodeEntities(raw).replace(/\s+/g, ' ').trim() });
      }
    }

    // title 元素整体
    if (tag === 'title') {
      const txt = textContentOf(node);
      if (txt.trim() && /[A-Za-z]{2}/.test(txt)) {
        const first = (node.childNodes || []).find((c) => c.nodeName === '#text');
        if (first && first.sourceCodeLocation) {
          const raw = html.slice(first.sourceCodeLocation.startOffset, first.sourceCodeLocation.endOffset);
          push({ k: 'text', tag: 'title', s: raw, d: decodeEntities(raw).replace(/\s+/g, ' ').trim() });
        }
      }
      return;
    }

    // 叶子块：整块 innerHTML 作为一个单元（保留内联标签）；含 svg/img 等的块不收编
    if (LEAF_BLOCK.has(tag) && !hasBlockDescendant(node)) {
      const loc = node.sourceCodeLocation;
      if (loc && loc.startTag && loc.endTag) {
        const raw = html.slice(loc.startTag.endOffset, loc.endTag.startOffset);
        if (!MEDIA_RE.test(raw) && visibleText(raw).trim() && /[A-Za-z]{2}/.test(visibleText(raw))) {
          push({ k: 'block', tag, s: raw, d: decodeEntities(raw).replace(/\s+/g, ' ').replace(/ < /g, '<').trim() });
          return; // 整块收编，子节点不再单独提取
        }
      }
    }

    // 通用：非叶子块元素里，块级子元素之间的孤儿文本由 #text 分支兜住；
    // 结构性子元素继续下钻
    for (const child of node.childNodes || []) visit(child, skipped);
  }

  visit(doc, false);
  return { file: path.relative(PROJ, file), units };
}

function walkHtml(dir) {
  const out = [];
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) out.push(...walkHtml(p));
    else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}

fs.mkdirSync(OUTDIR, { recursive: true });
let total = 0;
const argv = process.argv.slice(2);
const wantGlobal = argv.includes('--global');
const targets = argv.filter((a) => !a.startsWith('--')).map((t) => path.resolve(PROJ, t));
const files = [];
for (const t of targets) {
  if (fs.statSync(t).isDirectory()) files.push(...walkHtml(t));
  else files.push(t);
}
const allRes = [];
for (const f of files) {
  const res = extractFromFile(f);
  allRes.push(res);
  const out = path.join(OUTDIR, res.file.replace(/^\.\//, '').replaceAll('/', '__') + '.json');
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
  total += res.units.length;
  console.log(`${res.file}: ${res.units.length} units`);
}
console.log(`\ntotal: ${files.length} files, ${total} units -> ${OUTDIR}`);

if (wantGlobal) {
  const g = new Map();
  for (const res of allRes) {
    for (const u of res.units) {
      const key = `${u.k}\u0000${u.attr || ''}\u0000${u.s}`;
      let e = g.get(key);
      if (!e) { e = { k: u.k, attr: u.attr || '', tag: u.tag || '', s: u.s, d: u.d, n: 0, files: [] }; g.set(key, e); }
      e.n += u.n;
      e.files.push(res.file);
    }
  }
  const list = [...g.values()].sort((a, b) => b.files.length - a.files.length || b.n - a.n);
  fs.writeFileSync(path.join(OUTDIR, 'global.json'), JSON.stringify(list, null, 1));
  const chrome = list.filter((e) => e.files.length >= files.length * 0.5);
  console.log(`global: ${list.length} distinct units; shared-across-≥50%-pages: ${chrome.length}`);
}
