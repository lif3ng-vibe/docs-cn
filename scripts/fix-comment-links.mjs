#!/usr/bin/env node
// 回帖链接 lint/autofix 引擎（issue #28 方案 3）。
//
// 病灶：issue 回帖里的裸 URL 常与后面的中文/全角标点直接粘连（如
// `…上线 https://…/docs-cn/foo/（本次为增量同步…`）。GitHub 的 GFM autolink 会把 URL 后
// 连续的非空白字符整体吞进链接（尾部 ASCII 标点豁免表不含全角 （），。！？ 等），
// 粘连标点成为链接的一部分 → 点开 404。历史回帖 40 处实锤（issue #28 扫描），
// 两类病灶：.github/workflows 硬编码模板（确定性复发）+ claude 动态回帖（无规范约束）。
//
// 规则（保守优先：漏修可接受，误修不可接受——最坏后果只是回帖里多一个空格）：
// - 只处理裸 URL（http(s):// 或 www. 开头的连续非空白串）尾部粘连；
// - 粘连判定 = 从 token 内第一个「CJK/全角标点类」字符起，其后整段切出为正文，URL 后补空格；
//   只认标点类字符，不含汉字/假名等字母类非 ASCII——合法 IRI 路径可含字母类非 ASCII
//   （如 /wiki/软件测试），误切会破坏链接；
// - 语境豁免（一律不动）：围栏/行内代码（GFM 渲染为代码，无链接）、<…> 自动链接与行内
//   HTML 标签（含属性里的 URL）、Markdown 链接目标 ](…)（只切裸 URL 尾部，不动链接目标
//   与 URL 内部）、紧邻 * emphasis 起始符的 URL（**URL**（…） 中 GFM 已配对粗体，链接本来
//   就好，修了纯属白改）、链接引用定义行 [ref]: url（修了会让定义行失效渲染成正文）；
// - 前置字符守卫：URL 前紧邻字母/数字/&;=@.*_~ 时不处理（避免切进更长 ASCII token 中段，
//   如 query 串内层 url=https://…；GFM 对这些前置字符同样不认 autolink）。
//
// 用法：
//   node scripts/fix-comment-links.mjs [文件]           修复后正文打到 stdout（无文件读 stdin）
//   node scripts/fix-comment-links.mjs [文件] --check   只判定不修：有粘连 exit 1 并打印数量
import { pathToFileURL } from 'node:url';

// 粘连起始字符类：CJK 标点（U+3000 段常用子集）、全角标点（U+FF01-FF20/FF3B-FF40/FF5B-FF65
// 中标点段）、通用标点（–—''""…†‡•※· 等）、补充标点。刻意不含：全角数字/字母（FF10-FF3A）、
// 汉字/假名（合法 IRI 路径字符）、emoji
const GLUE_CLASS =
  '\\u00B7\\u2010-\\u2027\\u2030-\\u205E\\u2E00-\\u2E7F' +
  '\\u3000-\\u3004\\u3008-\\u3011\\u3014-\\u301F\\u30FB' +
  '\\uFF01-\\uFF0F\\uFF1A-\\uFF20\\uFF3B-\\uFF40\\uFF5B-\\uFF65';
const GLUE_RE = new RegExp(`[${GLUE_CLASS}]`, 'u');

/** token 内第一个粘连字符的下标；无 → -1 */
export function findFirstGlueIndex(s) {
  for (let i = 0; i < s.length; i++) {
    if (GLUE_RE.test(s[i])) return i;
  }
  return -1;
}

const MASK = '\u0000';

// ---- 保护语境标记（fence / 行内代码 / <…> / ](…)）----
// 用 code point 数组扫描，live[i]=0 表示该 code point 处于保护语境。
// mask 后串与原文按 UTF-16 单元保长对齐（astral 字符 mask 成两个 \u0000），
// 因此 regex 匹配下标可直接映射回原文。

function maskFences(chars, live) {
  const n = chars.length;
  let i = 0;
  let fenceChar = null;
  let fenceStart = -1;
  while (i < n) {
    let end = i;
    while (end < n && chars[end] !== '\n') end++;
    // 行首缩进 ≤3 空格 + 同字符 run ≥3 = 围栏行
    let j = i;
    let indent = 0;
    while (j < end && chars[j] === ' ') { j++; indent++; }
    if (indent <= 3 && j < end && (chars[j] === '`' || chars[j] === '~')) {
      const ch = chars[j];
      let k = j;
      while (k < end && chars[k] === ch) k++;
      const run = k - j;
      const rest = chars.slice(k, end).join('').trim();
      if (run >= 3) {
        if (fenceChar === null) {
          // 开围栏（``` 的 info string 里不能有反引号）
          if (!(ch === '`' && rest.includes('`'))) {
            fenceChar = ch;
            fenceStart = i;
          }
        } else if (ch === fenceChar && rest === '') {
          // 关闭：整体 mask [fenceStart, 关闭行行末)
          for (let x = fenceStart; x < end; x++) live[x] = 0;
          fenceChar = null;
        }
      }
    }
    i = end + 1;
  }
  if (fenceChar !== null) {
    // 未闭合围栏：GFM 按跑到文末处理，整体 mask
    for (let x = fenceStart; x < n; x++) live[x] = 0;
  }
}

function maskInline(chars, live) {
  const n = chars.length;
  for (let i = 0; i < n; i++) {
    if (!live[i]) continue;
    const c = chars[i];
    if (c === '`') {
      // 行内代码 span：同长反引号 run 关闭（内容可跨行；GFM 找不到关闭时按字面渲染，我们同样不 mask）
      let j = i;
      while (j < n && chars[j] === '`') j++;
      const L = j - i;
      let k = j;
      let close = -1;
      while (k < n) {
        if (!live[k]) { k++; continue; }
        if (chars[k] === '`') {
          let m = k;
          while (m < n && chars[m] === '`') m++;
          if (m - k === L) { close = m; break; }
          k = m;
          continue;
        }
        k++;
      }
      if (close > 0) {
        for (let x = i; x < close; x++) live[x] = 0;
        i = close - 1;
      } else {
        i = j - 1;
      }
    } else if (c === '<') {
      // <scheme://…> 自动链接 或 行内 HTML 标签（含 img 属性 URL）：到同行的 > 为止整体 mask
      const after = chars.slice(i + 1, i + 10).join('');
      if (/^(https?:\/\/|www\.)/.test(after) || /^[a-zA-Z/!?]/.test(after)) {
        let k = i + 1;
        let close = -1;
        while (k < n && chars[k] !== '\n') {
          if (chars[k] === '>') { close = k; break; }
          k++;
        }
        if (close > 0) {
          for (let x = i; x <= close; x++) live[x] = 0;
          i = close;
        }
      }
    } else if (c === ']' && i + 1 < n && chars[i + 1] === '(') {
      // Markdown 链接目标 ](…)：到配平 ')' 为止整体 mask（链接目标一律不动）
      let depth = 1;
      let k = i + 2;
      let close = -1;
      let guard = 0;
      let prevNL = false;
      while (k < n && guard < 2000) {
        const ck = chars[k];
        if (ck === '\n') {
          if (prevNL) break; // 空行：GFM 里链接不能跨空行，按非链接处理
          prevNL = true;
        } else {
          prevNL = false;
        }
        if (ck === '(') depth++;
        else if (ck === ')') {
          depth--;
          if (depth === 0) { close = k; break; }
        }
        k++;
        guard++;
      }
      if (close > 0) {
        for (let x = i; x <= close; x++) live[x] = 0;
        i = close;
      }
    }
  }
}

// URL 前置字符守卫：紧邻这些字符时不认 autolink/不处理（避免切进更长 token 中段）
const BAD_PREV = /[\w&;=@*_~]/;

/**
 * 修复正文里裸 URL 尾部粘连的 CJK/全角标点。
 * @param {string} text
 * @returns {{ text: string, fixes: Array<{before: string, after: string}> }}
 */
export function fixCommentLinks(text) {
  const chars = Array.from(text);
  const live = new Uint8Array(chars.length).fill(1);
  maskFences(chars, live);
  maskInline(chars, live);
  // 保长 mask 串（astral 字符占两单元，mask 成两个 \u0000 保住下标映射）
  let masked = '';
  for (let i = 0; i < chars.length; i++) {
    masked += live[i] ? chars[i] : (chars[i].length === 2 ? MASK + MASK : MASK);
  }
  const fixes = [];
  let out = '';
  let pos = 0;
  const re = /(https?:\/\/|www\.)[^\s\u0000]+/g;
  let m;
  while ((m = re.exec(masked)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    const prev = start > 0 ? masked[start - 1] : '';
    if (prev !== '' && BAD_PREV.test(prev)) continue;
    // 链接引用定义行（[ref]: url）不修——修复会让定义行失效、渲染成正文
    const lineStart = masked.lastIndexOf('\n', start - 1) + 1;
    if (/^\s{0,3}\[[^\]]*\]:/.test(masked.slice(lineStart, start))) continue;
    const g = findFirstGlueIndex(m[0]);
    if (g < 0) continue;
    const urlPart = m[0].slice(0, g);
    const tail = m[0].slice(g);
    const after = `${urlPart} ${tail}`;
    out += text.slice(pos, start) + after;
    pos = end;
    fixes.push({ before: m[0], after });
  }
  out += text.slice(pos);
  return { text: out, fixes };
}

/** 粘连数量（供 --check / 审计判定） */
export function countGluedLinks(text) {
  return fixCommentLinks(text).fixes.length;
}

// ---- CLI ----
async function main() {
  const argv = process.argv.slice(2);
  const check = argv.includes('--check');
  const file = argv.find((a) => !a.startsWith('--'));
  const input = file
    ? await import('node:fs').then((fs) => fs.readFileSync(file, 'utf8'))
    : await new Promise((resolve, reject) => {
        let d = '';
        process.stdin.on('data', (c) => { d += c; });
        process.stdin.on('end', () => resolve(d));
        process.stdin.on('error', reject);
      });
  const { text, fixes } = fixCommentLinks(input);
  if (check) {
    if (fixes.length > 0) {
      for (const f of fixes) process.stderr.write(`粘连: ${f.before.slice(0, 80)}\n`);
      process.stderr.write(`共 ${fixes.length} 处粘连链接\n`);
      process.exit(1);
    }
    console.error('无粘连链接');
    process.exit(0);
  }
  process.stdout.write(text);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
