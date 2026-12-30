#!/usr/bin/env node
'use strict';
// residue-check-html.cjs — 镜像站英文残留扫描（剥标签后的可见文本）
// 用法：node tools/residue-check-html.cjs [dir, 默认 site]
// 白名单：产品/协议/文件名（GLOSSARY 不译名单）、代码语言徽标、主题名等结构性英文。
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const SITE = process.argv[2] ? path.resolve(process.argv[2]) : path.join(ROOT, 'site');
const STOP = ['the', 'and', 'with', 'your', 'from', 'that', 'which', 'where', 'every', 'into', 'shows', 'when', 'what', 'who', 'why', 'how', 'their', 'them', 'they', 'this', 'these', 'those', 'there', 'then', 'than', 'because', 'about', 'after', 'before', 'between', 'each', 'any', 'will', 'just', 'also', 'more', 'most', 'other', 'some', 'such', 'only', 'own', 'same', 'too', 'very', 'made', 'have', 'has', 'are', 'was', 'were', 'not', 'but', 'for'];
// 结构性保留英文：语言徽标/主题名/产品名/协议名/按钮词（已译界面保留的固定词）
const WHITELIST = [
  /\bTS\b/, /\bJS\b/, /\bTSX\b/, /\bTOML\b/, /\bYAML\b/, /\bJSON\b/, /\bURL\b/, /\bCLI\b/, /\bSDK\b/, /\bAPI\b/,
  /\bLight\b/, /\bDark\b/, /\bMatch system\b/, /\bCopy\b/, /\bCopied\b/, /\bType\b/, /\bField\b/, /\bDefault\b/,
  /\braea\b/i, /\bBevy\b/, /\bGodot\b/, /\bReact\b/, /TypeScript/, /\bRust\b/, /\bGitHub\b/, /\bGit\b/, /\bLFS\b/,
  /Claude/, /\bCodex\b/, /\bCursor\b/, /\bWindsurf\b/, /\bGemini\b/, /\bDocker\b/, /\bBlender\b/, /\bYouTube\b/,
  /\bmacOS\b/, /\bWindows\b/, /\bLinux\b/, /\bCUDA\b/, /\bMetal\b/, /\bVulkan\b/, /\bWebGL\b/, /\bWebGPU\b/,
  /\bGPU\b/, /\bCPU\b/, /\bVRAM\b/, /\bUTF\b/, /\bASCII\b/, /\bPNG\b/, /\bJPG\b/, /\bJPEG\b/, /\bSVG\b/, /\bMP4\b/, /\bWebM\b/,
  /\bOG\b/, /\bOpen Graph\b/, /\bsitemap\b/, /\bllms\.txt\b/, /\bMCP\b/, /\bECS\b/, /\bHTTP\b/, /\bURL\b/,
  /\bprops\b/, /\bhook\b/, /\bentity\b/, /\bcamera\b/i, /\bCamera3d\b/, /\bhypervector\b/i, /\bLightbench\b/,
  /Render Anything Engine/, /Render Anything/, /\bApp\b/, /\bHero\b/, /\bcat\b/, /⟦/, /«/,
  /\bv?\d+\.\d+\.\d+/, // 版本号
  // 正文引用的 JS 渲染 UI 名（镜像内应用界面保留英文，行文指名与所见一致）
  /Share for review/, /Sounds only/, /Needs review/, /In progress\b/, /Approve and turn on/, /\bApproved\b/,
  /Web components that measure/,
  // API 标识符出现在行文括注/类型签名里（from/to/after 等是参数名）
  /\[from, to\)/, /\(name, from, to\)/, /（step、machine、from、to/, /\.from\(/, /LinearRgba/,
  /（(?:after|before|on|done|always|from|to|step|machine|edge|decider|evidence|rdb|take|name)）/,
  /before\(\)\.after\(\)/, /before\/after/, /always、after、on、choose、done/, /Instruments from TokenSynth/,
  /\[radius, length of the straight part\]/,
  // 引号内的报错原文与引用标题（报错原文不译）
  /[“"][^”"“]*(?:not a function|too long|No such file)[^”"“]*[”"]/,
  /Google Drive/, /Obra Dinn/, /Command-click/, /\bzsh\b/,
];
let bad = 0;
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!e.name.endsWith('.html')) continue;
    const rel = path.relative(SITE, p);
    const src = fs.readFileSync(p, 'utf8');
    const text = src
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<(code|pre|kbd|samp|var|svg|textarea|template|iframe)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ');
    text.split('\n').forEach((line, i) => {
      if (!line.trim()) return;
      for (const w of STOP) {
        const re = new RegExp('\\b' + w + '\\b', 'i');
        if (re.test(line)) {
          if (WHITELIST.some((r) => r.test(line))) continue;
          console.log(rel + ':' + (i + 1) + ': [' + w + '] ' + line.trim().slice(0, 140));
          bad++;
          break;
        }
      }
    });
  }
}
walk(SITE);
console.log(bad === 0 ? 'CLEAN' : bad + ' hits');
process.exit(bad === 0 ? 0 : 1);
