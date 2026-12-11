#!/usr/bin/env node
/**
 * Sync pipeline step 4: validate rewritten pages.
 *
 *   node tools/sync-check.mjs <page>...
 *
 * Per page ("" = homepage):
 *   - link audit: every BASE-prefixed href/src must resolve to a file in site/
 *     (the 14 known-pending unlisted pages are whitelisted)
 *   - no remaining raw root-relative refs (un-rewritten)
 *   - CJK presence in visible text; title carries （汉化版）
 *   - no literal "**" markdown residue or un-translated <title>
 * Exit non-zero on any failure.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(PROJ, 'site');
const BASE = '/docs-cn/impeccable-mirror';

// unlisted new content pages pending a scope decision on issue #11
const PENDING = new Set(['/docs/cli', '/docs/pro', '/docs/pro-setup', '/docs/loop', '/docs/personas', '/docs/account', '/docs/teams', '/docs/reviews', '/docs/credits', '/pro', '/team', '/loop', '/pricing', '/terms']);

let fail = 0;
function targetPath(url) {
  let p;
  try { p = decodeURIComponent(new URL(url, 'https://x').pathname); } catch { return null; }
  if (!p.startsWith(BASE)) return null;
  p = p.slice(BASE.length) || '/';
  const clean = p.split('#')[0].split('?')[0];
  if (clean === '/' || clean === '') return 'index.html';
  const c = clean.replace(/\/$/, '');
  for (const cand of [c + '/index.html', c + '.html', c]) {
    if (fs.existsSync(path.join(SITE, cand))) return cand;
  }
  return null;
}

for (const page of process.argv.slice(2)) {
  const file = page ? path.join(SITE, page, 'index.html') : path.join(SITE, 'index.html');
  const label = page || '(root)';
  if (!fs.existsSync(file)) { console.log('FAIL', label, 'missing file'); fail++; continue; }
  const html = fs.readFileSync(file, 'utf8');
  const problems = [];

  for (const m of html.matchAll(/(?:href|src)="([^"]*)"/g)) {
    const url = m[1];
    if (url.startsWith('#') || url.startsWith('http') || url.startsWith('data:') || url.startsWith('mailto:')) continue;
    if (url.startsWith('/api/')) { problems.push('un-rewritten api ref: ' + url); continue; }
    if (url.startsWith('/slop/')) { problems.push('un-rewritten slop detail ref: ' + url); continue; }
    if (url.startsWith('/cdn-cgi/')) { problems.push('un-rewritten cdn-cgi ref: ' + url); continue; }
    if (!url.startsWith('/')) continue;
    const tgt = targetPath(url);
    if (!tgt) {
      const pathOnly = url.split('#')[0].split('?')[0].replace(/\/$/, '');
      if (PENDING.has(pathOnly)) continue; // known pending
      problems.push('dangling local ref: ' + url);
    }
  }

  const visible = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ');
  if (!/[一-鿿]/.test(visible)) problems.push('no CJK in visible text');
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  // neo-mirai: design-showcase page kept English per README known-limitations (old pipeline precedent)
  if (page !== 'neo-mirai' && !/（汉化版）/.test(title)) problems.push('title missing 汉化版 marker: ' + title);
  // strip code/pre BEFORE the bold check — glob literals like `a/**` in separate
  // code blocks otherwise match across intervening prose (false positive)
  const noCode = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<pre[\s\S]*?<\/pre>/gi, ' ').replace(/<code[\s\S]*?<\/code>/gi, ' ').replace(/<[^>]+>/g, ' ');
  if (/\*\*[^*]+\*\*/.test(noCode)) problems.push('markdown bold residue');

  if (problems.length) {
    fail++;
    console.log('FAIL', label);
    for (const p of problems) console.log('   -', p);
  } else {
    console.log('PASS', label);
  }
}
process.exit(fail ? 1 : 0);
