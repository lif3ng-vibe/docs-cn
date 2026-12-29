#!/usr/bin/env node
/**
 * 可见区对子重放器：把节点对齐导出的 EN→CN 对重放到**英文基线文件**的可见区
 * （+ head 属性值），等价于译者当年的可见区编辑；脚本区不碰。
 *
 *   node tools/apply-pairs.mjs site/docs/xxx/index.html /tmp/pairs.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROJECT = path.dirname(HERE);
const [relArg, pairsFile] = process.argv.slice(2);
const file = path.resolve(PROJECT, relArg);
const pairs = JSON.parse(fs.readFileSync(pairsFile, 'utf8'));

let t = fs.readFileSync(file, 'utf8');
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// head 属性值：content/alt/aria-label/placeholder/title + og/twitter 变体
let nAttr = 0;
for (const [en, cn] of pairs) {
  if (en.length < 2) continue;
  for (const attr of ['content', 'alt', 'aria-label', 'placeholder', 'title']) {
    const re = new RegExp(`(${attr}=")${escRe(en)}(")`, 'g');
    const m = t.match(re) || [];
    if (m.length) { t = t.replace(re, (_w, g1, g2) => `${g1}${cn}${g2}`); nAttr += m.length; }
  }
}
// 可见文本节点：>EN< 边界（长串直接全局以防标签夹心），脚本区 vault 隔离
let nNode = 0;
const vault = [];
t = t.replace(/(<script[\s\S]*?<\/script>)/gi, (m) => { vault.push(m); return `\u0000${vault.length - 1}\u0000`; });
for (const [en, cn] of pairs) {
  const e = en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const nodeRe = new RegExp(`>(\\s*)${e}(\\s*)<`, 'g');
  const m = t.match(nodeRe) || [];
  if (m.length) { t = t.replace(nodeRe, (_w, g1, g2) => `>${g1}${cn}${g2}<`); nNode += m.length; }
  if (en.length >= 24 && !t.includes(cn)) {
    const before = t;
    t = t.split(en).join(cn);
    nNode += before.split(en).length - 1;
  }
}
t = t.replace(/\u0000(\d+)\u0000/g, (_m, i) => vault[Number(i)]);
fs.writeFileSync(file, t);
console.log(`${relArg}: attr=${nAttr} node=${nNode}`);
