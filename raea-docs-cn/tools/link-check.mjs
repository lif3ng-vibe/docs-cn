// link-check.mjs — 镜像站内链死链检查（site/ 本地解析校验）
// 用法：node tools/link-check.mjs
// 校验：href/src 指向 /docs-cn/raea/... 的引用必须在 site/ 里存在（目录 URL → index.html）
// 豁免：外链（http）、官方跳转（/download /account /api 已改写为 https://raea.io）、锚点、mailto/tel
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');

const pages = [];
(function walk(dir, rel) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) walk(p, r);
    else if (e.name.endsWith('.html')) pages.push(r);
  }
})(SITE, '');

const exists = (u) => {
  let rel = u.replace(/^\/docs-cn\/raea\//, '').split('#')[0].split('?')[0];
  if (/\.(mp4|webm)$/.test(rel)) return true; // 视频不镜像（README 已知降级：poster 显示，播放指官方）
  if (rel.startsWith('cdn-cgi/l/email-protection')) return true; // Cloudflare 邮件保护：运行时由镜像内的 decode 脚本解码，href 不会被点击
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  return fs.existsSync(path.join(SITE, rel));
};

let bad = 0;
const seen = new Set();
for (const rel of pages) {
  const html = fs.readFileSync(path.join(SITE, rel), 'utf8');
  const htmlNoScripts = html.replace(/<(script|style|code|pre)[\s\S]*?<\/\1>/gi, ' ');
  for (const m of htmlNoScripts.matchAll(/\b(href|src|poster|srcset)\s*=\s*"([^"]*)"/g)) {
    const val = m[2];
    if (!val.startsWith('/docs-cn/raea/')) continue;
    // 无尾斜杠且非资产扩展的链接 = 官方站 301 营销落地页（不在 sitemap，如 /paid-social），指官方不镜像
    if (!/\.(html|png|jpe?g|gif|svg|webp|avif|ico|woff2?|css|js|json|webmanifest|csv|zip|mp4|webm|xml|txt)$/i.test(val) && !val.endsWith('/') && !val.includes('#')) continue;
    if (!exists(val)) {
      const key = val;
      if (seen.has(key)) continue;
      seen.add(key);
      console.log(`${rel}: broken ${val}`);
      bad++;
    }
  }
}
console.log(bad === 0 ? 'LINKS CLEAN' : `${bad} broken unique targets`);
process.exit(bad === 0 ? 0 : 1);
