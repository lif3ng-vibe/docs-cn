#!/usr/bin/env node
/**
 * Sync pipeline step 3: per-page mirror rewrite (same conventions as
 * tools/rewrite-base.mjs, but for single files and idempotent-safe).
 *
 *   node tools/sync-rewrite-page.mjs site/<page>/index.html[.scaffold] ...
 *
 * - root-relative URLs in LOCAL_PREFIXES (+ this sync's new pages) → BASE-prefixed
 * - /slop/<slug>[/] catalog tiles → absolute official URLs (detail pages are
 *   not mirrored; follows the old page's official-CTA precedent)
 * - /api/* endpoints → absolute official URLs
 * - data-cfemail / cdn-cgi email protection → plaintext mailto, script tag dropped
 * - if input ends with .scaffold, output is written to the same path minus the
 *   suffix (replaces the live CN page); otherwise rewrites in place
 */
import fs from 'node:fs';
import path from 'node:path';

const BASE = '/docs-cn/impeccable-mirror';
const OFFICIAL = 'https://impeccable.style';

const LOCAL_PREFIXES = [
  '/_astro/', '/assets/', '/antipattern-images/', '/antipattern-examples/',
  '/js/', '/_data/', '/images/', '/fonts/', '/docs', '/tutorials', '/slop',
  '/gallery', '/research', '/cases', '/designing', '/live-mode', '/faq',
  '/privacy', '/changelog', '/neo-mirai', '/brand', '/pro', '/team', '/loop',
  '/pricing', '/terms', '/sitemap.xml', '/robots.txt', '/favicon.svg',
  '/apple-touch-icon.png', '/og-image',
];

const API_RE = /\/api\/(?:download|skills|version|commands|patterns|command-source|roll)\b/g;

function prefixLocal(url) {
  const clean = url.split('#')[0].split('?')[0];
  // already BASE-prefixed (old CN pages): never double-prefix
  if (clean === BASE || clean.startsWith(BASE + '/')) return null;
  // site-root links from the templates ("/", "/#downloads") → mirror root
  if (clean === '/') return BASE + url;
  const isLocal = LOCAL_PREFIXES.some((p) => clean === p.replace(/\/$/, '') || clean.startsWith(p));
  if (!isLocal || clean.startsWith('/api/')) return null;
  return BASE + url;
}

function decodeCfemail(hex) {
  const key = parseInt(hex.slice(0, 2), 16);
  let out = '';
  for (let i = 2; i < hex.length; i += 2) {
    out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
  }
  return out;
}

// normalize: strip trailing slash differences for prefix matching
function isSlopDetail(url) {
  const m = url.match(/^\/slop\/[a-z0-9-]+(?:\/.*)?$/);
  return !!m;
}

function rewrite(html, fileLabel) {
  let out = html;
  let counts = { base: 0, slop: 0, api: 0, cfemail: 0, cdnscript: 0 };

  out = out.replace(/((?:href|src|poster)=")(\/[^"]*)(")/g, (whole, pre, url, post) => {
    const pathOnly = url.split('#')[0].split('?')[0];
    if (pathOnly.startsWith('/api/')) {
      const abs = url.replace(API_RE, (m) => OFFICIAL + m);
      if (abs !== url) counts.api++;
      return pre + abs + post;
    }
    // official-domain font proxy (neo-mirai showcase page) — not mirrored
    if (pathOnly.startsWith('/gfonts/')) { counts.api++; return pre + OFFICIAL + url + post; }
    if (pathOnly.startsWith('/cdn-cgi/')) return whole; // handled separately
    if (isSlopDetail(pathOnly)) {
      counts.slop++;
      return pre + OFFICIAL + url + post;
    }
    const prefixed = prefixLocal(url);
    if (prefixed && prefixed !== url) { counts.base++; return pre + prefixed + post; }
    return whole;
  });

  // srcset + css url() refs
  out = out.replace(/(srcset=")([^"]*)(")/g, (whole, pre, val, post) => {
    let changed = false;
    const nv = val.split(',').map(part => {
      const t = part.trim().split(' ');
      const u = t[0];
      if (!u.startsWith('/')) return part;
      const p = prefixLocal(u);
      if (p && p !== u) { changed = true; t[0] = p; }
      return t.join(' ');
    }).join(', ');
    return changed ? pre + nv + post : whole;
  });
  out = out.replace(/(url\((['"]?))(\/[^)'"]+)(\2\))/g, (whole, pre, q, url, post) => {
    const pathOnly = url.split('#')[0].split('?')[0];
    if (pathOnly.startsWith('/api/') || pathOnly.startsWith('/cdn-cgi/')) return whole;
    const prefixed = prefixLocal(url);
    if (prefixed && prefixed !== url) { counts.base++; return pre + prefixed + post; }
    return whole;
  });

  // cfemail links → plaintext mailto
  out = out.replace(/href="\/cdn-cgi\/l\/email-protection#([0-9a-f]+)"/gi, (whole, hex) => {
    counts.cfemail++;
    return 'href="mailto:' + decodeCfemail(hex) + '"';
  });
  // cloudflare email-decode script tag → drop
  const before = out;
  out = out.replace(/<script[^>]*src="[^"]*\/cdn-cgi\/scripts\/[^"]*email-decode[^"]*"[^>]*>\s*<\/script>/gi, () => {
    counts.cdnscript++;
    return '';
  });
  if (out === before && /cdn-cgi\/scripts/.test(out)) console.warn('  WARN: cdn-cgi script remains in', fileLabel);

  // stray data-cfemail spans (decoded content is inside the tag)
  out = out.replace(/<a[^>]*data-cfemail="([0-9a-f]+)"[^>]*>([\s\S]*?)<\/a>/gi, (whole, hex, inner) => {
    counts.cfemail++;
    return inner;
  });

  return { out, counts };
}

for (const file of process.argv.slice(2)) {
  const src = fs.readFileSync(file, 'utf8');
  const { out, counts } = rewrite(src, file);
  const dest = file.endsWith('.scaffold') ? file.slice(0, -'.scaffold'.length) : file;
  fs.writeFileSync(dest, out);
  if (dest !== file) fs.unlinkSync(file);
  console.log(path.relative(process.cwd(), dest), JSON.stringify(counts));
}
