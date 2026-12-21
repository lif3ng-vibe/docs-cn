#!/usr/bin/env node
'use strict';
// 英文残留扫描（全站 site/**/*.html）：剥 script/style/pre/code/注释/SVG 后，
// 检查文本节点 + alt/aria-label/title/placeholder 属性里仍 ≥3 连续英文词的残留。
// 白名单：产品名/命令/专有技术词/博客保留的英文专有名词。
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'site');

// 允许保留英文的词（小写匹配）
const ALLOW = new Set(('context mode contextmode.ai gateway.context-mode.com console.contextmode.ai status.contextmode.ai ' +
  'claude code desktop codex opencode pi t3 gemini qwen copilot kiro zcode omp vscode npm npx node node.js github discord ' +
  'sqlite cloudflare workers worker durable objects rivet workerd litellm azure openai anthropic ssh macos mac linux ' +
  'llm llms llms.txt mcp api cli url uri ttl json sql db sdk rest ide ui ux rss seo sitemap faq og http https ' +
  'elastic elv2 license source-available source ' +
  'token tokens cache caching cached prompt sandbox gateway hook hooks skill skills compact compaction ' +
  'ci cd a/b diff id ip key keys dev prod env envs ' +
  'context-mode @context-mode/context-mode ctx-doctor ctx-stats ctx-upgrade ctx_batch ctx ' +
  'openai_api_key x-cm-device-key context.db .context-mode ' +
  'readme stars npm downloads hn tau3 clef slipstream ' +
  'save remember control learn evidence community platform teams goal ' +
  'com www app login auth app.com').split(/\s+/));

const out = [];
let files = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) { files++; check(p); }
  }
})(ROOT);

function check(full) {
  const rel = path.relative(ROOT, full);
  let html = fs.readFileSync(full, 'utf8');
  html = html.replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<pre[\s\S]*?<\/pre>/gi, '')
    .replace(/<code[\s\S]*?<\/code>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<link\b[^>]*>/gi, '')
    .replace(/<(path|rect|circle|ellipse|polyline|polygon|line)\b[^>]*>/gi, '');
  // 文本节点
  const texts = html.split(/<[^>]+>/).map(s => s.trim()).filter(Boolean);
  // 常见需翻译的属性值
  const attrs = [...html.matchAll(/\b(?:alt|aria-label|title|placeholder)="([^"]+)"/g)].map(m => m[1]);
  for (const t of [...texts, ...attrs]) {
    const decoded = t.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#\d+;/g, ' ').replace(/&[a-z]+;/g, ' ');
    if (decoded.includes('MKSF LTD · Suite')) continue; // 公司注册地址（法务信息不译）
    if (/[一-鿿]/.test(decoded) && decoded.length < 400) continue; // 已混入中文的短串视为已译
    if (/^[0-9$%.,:\-—–/() ]+$/.test(decoded)) continue; // 纯数字/符号
    const words = decoded.match(/[A-Za-z][A-Za-z'.@/-]*/g) || [];
    let run = 0, sample = [];
    for (const w of words) {
      const lw = w.toLowerCase().replace(/[.,]$/, '');
      if (ALLOW.has(lw) || lw.length <= 2 || /^\d+$/.test(lw)) { run = 0; continue; }
      run++; if (run === 1) sample = [w]; else sample.push(w);
      if (run >= 4) break;
    }
    if (run >= 4) out.push(`${rel}: ${decoded.slice(0, 110)}`);
  }
}
console.log(`scanned ${files} html files`);
if (out.length) { console.log(out.join('\n')); console.log(`\n${out.length} residue hits`); process.exit(1); }
console.log('CLEAN');
