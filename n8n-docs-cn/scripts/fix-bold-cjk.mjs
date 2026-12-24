#!/usr/bin/env node
// CJK 粗体闭合机械修复（CommonMark right-flanking 坑）：
//  R1 `**词（gloss）**后文` → `**词**（gloss）后文`   （闭合 ** 前是全角 `）`、后紧跟文字 → 不闭合）
//  R2 `**……。**后文` → `**……**。后文`               （句读移出粗体）
//  R3 `**标题：**正文` → `**标题**：正文`             （冒号移出粗体）
// 幂等；围栏与行内代码不碰。用法：node scripts/fix-bold-cjk.mjs [目录]
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const docsDir = process.argv[2] ? join(root, process.argv[2]) : join(root, 'src', 'content', 'docs');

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

const R1 = /\*\*([^*\n]+?)（([^()\n]+)）\*\*(?=[^\s，。：；？！、）(（""])/g;
const R3 = /\*\*([^*\n]+?)：\*\*(?=[^\s，。：；？！、）])/g;
const R2 = /\*\*([^*\n]+?)([。！？；]，?)\*\*(?=[^\s，。：；？！、）""])/g;

let totalR1 = 0;
let totalR2 = 0;
let totalR3 = 0;
const files = [];
for (const f of walk(docsDir)) {
  if (!f.endsWith('.md')) continue;
  const src = readFileSync(f, 'utf8');
  const lines = src.split('\n');
  let inFence = false;
  let n1 = 0;
  let n2 = 0;
  let n3 = 0;
  const out = lines.map((line) => {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence) return line;
    return line
      .split(/(`[^`]*`)/)
      .map((seg, i) => {
        if (i % 2 === 1) return seg;
        seg = seg.replace(R1, (all, body, gloss) => {
          n1++;
          return `**${body}**（${gloss}）`;
        });
        seg = seg.replace(R2, (all, body, punct) => {
          n2++;
          return `**${body}**${punct}`;
        });
        seg = seg.replace(R3, (all, body) => {
          n3++;
          return `**${body}**：`;
        });
        return seg;
      })
      .join('');
  });
  if (n1 + n2 + n3 > 0) {
    writeFileSync(f, out.join('\n'));
    files.push(`${relative(docsDir, f)}: R1=${n1} R2=${n2} R3=${n3}`);
    totalR1 += n1;
    totalR2 += n2;
    totalR3 += n3;
  }
}

if (files.length === 0) {
  console.log('BOLD CJK CLEAN');
} else {
  console.log(`BOLD CJK FIXED: R1=${totalR1} R2=${totalR2} R3=${totalR3}，涉及 ${files.length} 文件`);
  for (const f of files) console.log(`  ${f}`);
}
