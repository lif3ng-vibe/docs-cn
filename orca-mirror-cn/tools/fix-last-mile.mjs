#!/usr/bin/env node
/**
 * 收尾修补：cdn-cgi email-protection 链接指官方绝对 + <title> 汉化版标记补齐。
 *   node tools/fix-last-mile.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(HERE, 'site');
const OFFICIAL = 'https://orca.dev';
let files = 0, mail = 0, titles = 0;
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) { walk(p); continue; }
    if (!p.endsWith('.html')) continue;
    const rel = path.relative(SITE, p);
    if (rel.includes('icons.svg/')) continue; // svg 资产型路径，无页面文本
    let t = fs.readFileSync(p, 'utf8');
    const before = t;
    // 1) email-protection → 官方绝对（Cloudflare 解码脚本在官方侧，镜像引用不改协议）
    t = t.split('href="/cdn-cgi/l/email-protection').join(`href="${OFFICIAL}/cdn-cgi/l/email-protection`);
    if (t !== before) { /* count later */ }
    const mailBefore = (before.match(/"/g) || []).length;
    // 2) title 标记
    const m = t.match(/<title>([^<]*)<\/title>/);
    if (m && !m[1].includes('（汉化版）') && m[1].length > 1) {
      const oldTitle = m[1];
      let newTitle = oldTitle;
      if (oldTitle.includes(' | ')) newTitle = oldTitle.replace(' | ', '（汉化版） | ');
      else if (oldTitle.includes(' — ')) newTitle = oldTitle.replace(' — ', '（汉化版） — ');
      else newTitle = oldTitle + '（汉化版）';
      t = t.replace(`<title>${oldTitle}</title>`, `<title>${newTitle}</title>`);
      titles++;
    }
    const mailHits = (before.match(/href="\/cdn-cgi\/l\/email-protection/g) || []).length;
    if (t !== before) { fs.writeFileSync(p, t); files++; mail += mailHits; }
  }
})(SITE);
console.log(`fix-last-mile: ${files} files, mailto-links=${mail}, titles=${titles}`);
