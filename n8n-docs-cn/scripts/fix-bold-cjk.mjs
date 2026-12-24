#!/usr/bin/env node
// CJK 粗体闭合机械修复 v2（配对式规范化，替代正则特例）：
//   按 `**` 分段配对；对每个粗体体，把首/尾的 CJK 句读标点（。，；：、！？）移到体外。
//   `**词（gloss）**后文` → `**词**（gloss）后文`；`**……。**后文` → `**……**。后文`；
//   `响应**：阻止执行**` → `响应：**阻止执行**`（奇位裸段连同标点归位）。
//   奇数个 `**` 的行无法配对 → 上报人工处理。幂等；围栏与行内代码不碰。
// 用法：node scripts/fix-bold-cjk.mjs [目录]
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const docsDir = process.argv[2] ? join(root, process.argv[2]) : join(root, 'src', 'content', 'docs');
const PUNCT = '。，；：、！？';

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

// 一行内做配对规范化；返回 [新行, 修复数]
function normalizeLine(line) {
  const parts = line.split('**');
  if (parts.length < 3) return [line, 0];
  if (parts.length % 2 === 0) return [line, -1]; // 奇数个 **，无法配对
  let fixed = 0;
  // 偶数下标=粗体外，奇数下标=粗体体
  for (let i = 1; i < parts.length; i += 2) {
    let body = parts[i];
    // 尾部句读移出 → 并到下一个外段（若体以标点结尾）
    let moved = '';
    while (body && PUNCT.includes(body.at(-1))) {
      moved = body.at(-1) + moved;
      body = body.slice(0, -1);
    }
    if (moved) {
      // 体尾标点附加到体后外段的开头；括注「（…）」保留在体内不动
      parts[i] = body;
      parts[i + 1] = moved + parts[i + 1];
      fixed++;
    }
    // 首部句读移出 → 并到前一个外段的结尾
    let lead = '';
    while (body && PUNCT.includes(body[0])) {
      lead += body[0];
      body = body.slice(1);
    }
    if (lead) {
      parts[i - 1] = parts[i - 1] + lead;
      parts[i] = body;
      fixed++;
    }
  }
  return [parts.join('**'), fixed];
}

let total = 0;
let unbalanced = 0;
const files = [];
for (const f of walk(docsDir)) {
  if (!f.endsWith('.md')) continue;
  const src = readFileSync(f, 'utf8');
  const lines = src.split('\n');
  let inFence = false;
  let n = 0;
  const out = lines.map((line) => {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence) return line;
    const segs = line.split(/(`[^`]*`)/);
    let changed = 0;
    const joined = segs
      .map((seg, i) => {
        if (i % 2 === 1) return seg;
        const [nl, k] = normalizeLine(seg);
        if (k === -1) unbalanced++;
        changed += Math.max(k, 0);
        return nl;
      })
      .join('');
    n += changed;
    return joined;
  });
  if (n > 0) {
    writeFileSync(f, out.join('\n'));
    files.push(`${relative(docsDir, f)}: ${n}`);
    total += n;
  }
}

if (files.length === 0) {
  console.log(`BOLD CJK CLEAN${unbalanced ? `（奇数 ** 行 ${unbalanced} 处待人工）` : ''}`);
} else {
  console.log(`BOLD CJK FIXED: ${total} 处，涉及 ${files.length} 文件${unbalanced ? `；奇数 ** 行 ${unbalanced} 处待人工` : ''}`);
  for (const f of files.slice(0, 10)) console.log(`  ${f}`);
  if (files.length > 10) console.log(`  …共 ${files.length} 文件`);
}
