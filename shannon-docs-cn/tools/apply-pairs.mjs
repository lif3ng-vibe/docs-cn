#!/usr/bin/env node
/**
 * 对子回放器：把 {s(原始字节串) → cn(译文)} 对子回放到 HTML/CSS/JS/SVG 文件。
 *
 *   node tools/apply-pairs.mjs <pairs.json> <file-or-dir...>
 *
 * 规则：
 * - script/style/pre/code 内容 vault 隔离（数据层与代码块永不触碰）
 * - 全串 split/join 替换（同串同译，天然一致性）；长串优先减少子串误伤
 * - 译文在全 targets 中零出现 → 列入 ZERO-HIT 清单（译者复核：漏翻 or 串漂移）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [pairsFile, ...targets] = process.argv.slice(2);
const pairs = JSON.parse(fs.readFileSync(pairsFile, 'utf8'));
if (!Array.isArray(pairs)) throw new Error('pairs file must be a JSON array of {s, cn}');
const sorted = [...pairs].sort((a, b) => (b.s.length - a.s.length));

function walkAll(dir, exts) {
  const out = [];
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) out.push(...walkAll(p, exts));
    else if (exts.some((e) => p.endsWith(e))) out.push(p);
  }
  return out;
}

const exts = ['.html', '.js', '.css', '.svg'];
const files = [];
for (const t of targets) {
  const p = path.resolve(PROJ, t);
  if (fs.statSync(p).isDirectory()) files.push(...walkAll(p, exts));
  else files.push(p);
}

let totalHits = 0;
for (const file of files) {
  let t = fs.readFileSync(file, 'utf8');
  const vault = [];
  t = t.replace(/<(script|style|pre|code)([\s\S]*?)<\/\1>/gi, (m) => { vault.push(m); return `\u0000${vault.length - 1}\u0000`; });
  let hits = 0;
  for (const { s, cn } of sorted) {
    if (!t.includes(s)) continue;
    hits += t.split(s).length - 1;
    t = t.split(s).join(cn);
  }
  t = t.replace(/\u0000(\d+)\u0000/g, (_m, i) => vault[Number(i)]);
  if (hits) { fs.writeFileSync(file, t); totalHits += hits; }
  if (process.env.DBG) console.log(`${path.relative(PROJ, file)}: ${hits}`);
}
// 零命中：译文在全部 targets 最终文本中都没出现（注意译文若含另一对子的英文原串会被二次替换，属预期少数）
const allText = files.map((f) => fs.readFileSync(f, 'utf8')).join('\u0000');
const zero = sorted.filter(({ cn }) => !allText.includes(cn));
if (zero.length) {
  console.log(`ZERO-HIT ${zero.length}:`);
  for (const { s } of zero.slice(0, 40)) console.log(`  ${s.slice(0, 100).replace(/\n/g, ' ')}`);
}
console.log(`replaced ${totalHits} occurrences in ${files.length} files (${pairs.length} pairs)`);
