#!/usr/bin/env node
// CJK 粗体闭合检查：剥围栏代码块与行内 code 后，按段落配对 ** 开/闭 token，
// 只校验闭合侧的 right-flanking：闭合 ** 前是空白 → 渲染不出粗体；
// 前是全角标点且紧跟文字（非空白非标点）→ 字面 **。开扇区（如 `：**词**`）合法不报。
// 用法：node scripts/check-bold-cjk.cjs [file...]   （无参 = 扫 src/content/docs 全部 .md）
'use strict';
const fs = require('fs');
const path = require('path');

const PUNCT = '。，；：、）】」』》！？…—·”’（【「『《';
const isPunct = (c) => PUNCT.includes(c);
const isWS = (c) => /\s/.test(c);
const isWord = (c) => !isWS(c) && !isPunct(c);

function stripCode(t) {
  // 行内 code 换占位 token（保住邻接关系，避免制造「闭合 ** 前是空格」伪影）；围栏块整体删除
  return t.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '__CODE__');
}

function checkParagraph(para, file, startLine, out) {
  const tokens = [...para.matchAll(/\*\*/g)];
  if (tokens.length < 2) return;
  for (let i = 1; i < tokens.length; i += 2) {
    const idx = tokens[i].index;
    const prev = idx > 0 ? para[idx - 1] : '\n';
    const next = idx + 2 < para.length ? para[idx + 2] : '\n';
    // right-flanking 闭合条件：前非空白，且（前非标点 或 后为空白/标点）
    const ok = !isWS(prev) && (!isPunct(prev) || isWS(next) || isPunct(next));
    if (!ok) {
      const line = startLine + para.slice(0, idx).split('\n').length - 1;
      out.push(`${file}:${line}  …${para.slice(Math.max(0, idx - 26), idx + 30).replace(/\n/g, '\\n')}…`);
    }
  }
}

function check(file) {
  const src = stripCode(fs.readFileSync(file, 'utf8'));
  const out = [];
  let line = 1;
  const paras = src.split(/\n\n+/);
  for (let pi = 0; pi < paras.length; pi++) {
    checkParagraph(paras[pi], file, line, out);
    line += paras[pi].split('\n').length + (pi + 1 < paras.length ? (src.match(/\n\n+/g) || [])[pi].length : 0);
  }
  return out;
}

const args = process.argv.slice(2);
const files = args.length
  ? args
  : (function walk(dir) {
      return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const p = path.join(dir, e.name);
        return e.isDirectory() ? walk(p) : p.endsWith('.md') ? [p] : [];
      });
    })('src/content/docs');

let bad = 0;
for (const f of files) for (const hit of check(f)) { bad++; console.log(hit); }
console.log(bad === 0 ? `CLEAN (${files.length} files)` : `FOUND ${bad}`);
process.exit(bad === 0 ? 0 : 1);
