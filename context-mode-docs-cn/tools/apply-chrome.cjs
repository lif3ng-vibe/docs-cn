#!/usr/bin/env node
'use strict';
// 模板层回填：nav/footer/dialog 三块全站字节一致 → 精确替换为中文版。
// 每页每块必须恰好命中 1 次；dialog 按两变体自动选择。产出逐页清单与失败列表。
const fs = require('fs');
const path = require('path');
const CH = p => fs.readFileSync(path.join(__dirname, 'chrome', p), 'utf8').replace(/\n$/, '');
const NAV_EN = CH('nav.en.html'), NAV_ZH = CH('nav.zh.html');
const FOOT_EN = CH('footer.en.html'), FOOT_ZH = CH('footer.zh.html');
const DLG_EN = CH('dialog.en.html'), DLG_ZH = CH('dialog.zh.html');
const DLG2_EN = CH('dialog-engine.en.html'), DLG2_ZH = CH('dialog-engine.zh.html');

const ROOT = path.join(__dirname, '..', 'site');
const problems = [];
let okFiles = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) one(p);
  }
})(ROOT);

function one(full) {
  const rel = path.relative(ROOT, full);
  let html = fs.readFileSync(full, 'utf8');
  const sub = (en, zh, name) => {
    const n = html.split(en).length - 1;
    if (n !== 1) { problems.push(`${rel}: ${name} 命中 ${n} 次`); return; }
    html = html.replace(en, zh);
  };
  sub(NAV_EN, NAV_ZH, 'nav');
  sub(FOOT_EN, FOOT_ZH, 'footer');
  if (html.includes(DLG_EN)) sub(DLG_EN, DLG_ZH, 'dialog');
  else if (html.includes(DLG2_EN)) sub(DLG2_EN, DLG2_ZH, 'dialog-engine');
  else problems.push(`${rel}: dialog 无变体命中`);
  fs.writeFileSync(full, html);
  okFiles++;
}
console.log(`chrome applied to ${okFiles} files`);
if (problems.length) { console.log('PROBLEMS:'); for (const p of problems) console.log(' ', p); process.exit(1); }
console.log('ALL-OK');
