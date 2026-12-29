#!/usr/bin/env node
/**
 * payload 回滚器：把 payload-sync 写进脚本区的 (EN→CN) 形态回滚为 EN
 * （按「可见 diff 对」逐对反写；脚本区专属，可见区不动）。
 * 用途：poison 定位前的干净回卷。node payload-undo.mjs site/index.html pairs.json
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
let n = 0;
t = t.replace(/(<script[^>]*>)([\s\S]*?)(<\/script>)/gi, (m, open, body, close) => {
  let nb = body;
  for (const [en, cn] of pairs) {
    if (cn.length < 2) continue;
    const re = new RegExp(`((?:\\\\)*)"\\s*${escRe(cn)}\\s*((?:\\\\)*)"`, 'g');
    nb = nb.replace(re, (w, g1, g2) => { n++; return `${g1}"${en}${g2}"`; });
  }
  return open + nb + close;
});
fs.writeFileSync(file, t);
console.log(`${relArg}: rolled back ${n} payload values`);
