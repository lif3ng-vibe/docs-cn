#!/usr/bin/env node
/**
 * Sync pipeline step 1: build a scaffolded CN page from the fetched EN page.
 *
 *   node tools/sync-scaffold.mjs <page>...
 *
 * For each page ("" = homepage):
 *   1. read /tmp/impeccable-sync/pages/<page|_root>/index.html (EN ground truth)
 *   2. splice translated template blocks over header / consent / footer /
 *      docs-aside, carrying the page's own aria-current placement + inline
 *      active-class markers from the EN page
 *   3. write site/<page>/index.html.scaffold (NOT yet the live file)
 *
 * The scaffold still contains EN head/meta + EN main content — the agent pass
 * turns those into Chinese reusing the old CN page, then
 * tools/sync-rewrite-page.mjs applies the mirror rewrite (base prefix, api
 * redirects, cfemail decode, slop-catalog absolute) and moves it into place.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJ = path.resolve(HERE, '..');
const SITE = path.join(PROJ, 'site');
const TPL = path.join(PROJ, '.translation-state', 'template');
const PAGES = '/tmp/impeccable-sync/pages';

const tpl = {};
for (const f of fs.readdirSync(TPL)) tpl[f.replace(/\.html$/, '')] = fs.readFileSync(path.join(TPL, f), 'utf8');

function readEN(page) {
  const f = page ? path.join(PAGES, page, 'index.html') : path.join(PAGES, '_root', 'index.html');
  return fs.readFileSync(f, 'utf8');
}

// carry aria-current (and any class-list active markers) from the EN block's
// matching element onto the translated block, matching by href (aside) or
// data-nav (header)
function carryActive(enBlock, cnBlock, kind) {
  const attrs = kind === 'header'
    ? [...enBlock.matchAll(/<a [^>]*data-nav="([^"]+)"[^>]*>/g)].map(m => m[0])
    : [...enBlock.matchAll(/<a [^>]*href="([^"]*)"[^>]*>/g)].map(m => m[0]);
  let out = cnBlock;
  for (const tag of attrs) {
    if (!/aria-current=/.test(tag) && !/class="[^"]*(current|active|here)/.test(tag)) continue;
    const key = kind === 'header'
      ? (tag.match(/data-nav="([^"]+)"/) || [])[1]
      : (tag.match(/href="([^"]*)"/) || [])[1];
    if (!key) continue;
    // find the matching element in cnBlock and merge the markers in
    const esc = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = kind === 'header'
      ? new RegExp(`(<a [^>]*data-nav="${esc}"[^>]*)(>)`)
      : new RegExp(`(<a [^>]*href="${esc}"[^>]*)(>)`);
    const m = out.match(re);
    if (!m) throw new Error(`carryActive: no match for ${key} in translated ${kind}`);
    const extra = [];
    if (/aria-current="([^"]*)"/.test(tag)) extra.push(`aria-current="${tag.match(/aria-current="([^"]*)"/)[1]}"`);
    const enClass = tag.match(/class="([^"]*)"/);
    if (enClass && /current|active|here/.test(enClass[1])) extra.push(`class="${enClass[1]}"`);
    out = out.replace(re, (whole, head, tail) => {
      // avoid duplicating attrs already present
      let merged = head;
      for (const e of extra) {
        const name = e.split('=')[0];
        const nameRe = new RegExp(`\\s${name.replace('class', 'class')}=`);
        if (!nameRe.test(merged)) merged += ' ' + e;
        else merged = merged.replace(new RegExp(`\\s${name}="[^"]*"`), ' ' + e);
      }
      return merged + tail;
    });
  }
  return out;
}

function splice(page) {
  const en = readEN(page);
  let out = en;

  // FIX (2026-12-11): all region indices are computed on the CURRENT `out` —
  // earlier splices change lengths, so en-coordinate indices cut at stale
  // offsets (aside/footer got spliced 185B off, leaving EN fragments and
  // swallowing the rail <script> open tag). Region needles are specific:
  // site header/footer, docs aside, consent section — never a bare tag name
  // (docs pages carry their own <footer class="skills-relationships"> and
  // <header class="sub-page-header"> inside main; bare '<footer' hit those).

  // 1. consent section (absent on old pages, present in new template)
  const cS = out.indexOf('<section class="consent"');
  if (cS < 0) throw new Error('no consent section in EN page ' + page);
  const cE = out.indexOf('</section>', cS) + '</section>'.length;
  out = out.slice(0, cS) + tpl.consent + out.slice(cE);

  // 2. site header (element only; inline mobile-toggle script after it handled below)
  const hS = out.indexOf('<header class="site-header"');
  if (hS < 0) throw new Error('no site header');
  const hE = out.indexOf('</header>', hS) + '</header>'.length;
  out = out.slice(0, hS) + carryActive(out.slice(hS, hE), tpl.header, 'header') + out.slice(hE);

  // 3. docs aside (only pages that have one)
  const aS = out.indexOf('<aside class="skills-sidebar"');
  if (aS >= 0) {
    const aE = out.indexOf('</aside>', aS) + '</aside>'.length;
    out = out.slice(0, aS) + carryActive(out.slice(aS, aE), tpl.aside, 'aside') + out.slice(aE);
  }

  // 4. site footer (not the page-level skills-relationships footer)
  const fS = out.indexOf('<footer class="site-footer"');
  if (fS < 0) throw new Error('no site footer in EN page ' + page);
  const fE = out.indexOf('</footer>', fS) + '</footer>'.length;
  out = out.slice(0, fS) + tpl.footer + out.slice(fE);

  // 5. mobile-toggle aria-label literals (inline script right after header)
  const mobileFrom = "open ? 'Close navigation' : 'Open navigation'";
  const n = out.split(mobileFrom).length - 1;
  if (n !== 1) throw new Error(`mobile toggle label: ${n} hits`);
  out = out.replace(mobileFrom, "open ? '关闭导航' : '打开导航'");

  // 5b. skip-link (B1 template gap: skip-link sits before the consent banner,
  // outside every injected region — translate it here per old-CN precedent)
  const skips = out.split('>Skip to content<').length - 1;
  if (skips > 1) throw new Error(`skip-link: ${skips} hits`);
  if (skips === 1) out = out.replace('>Skip to content<', '>跳到正文<');

  // 6. document language (keep any other attributes on the html tag)
  const langRe = /<html([^>]*?)\slang="en"([^>]*)>/i;
  if (!langRe.test(out)) throw new Error('html lang tag not found');
  out = out.replace(langRe, '<html$1 lang="zh-CN"$2>');

  // 7. self-check: spliced regions must be exactly the templates; no EN fragments
  if (!out.includes('我们可以使用分析 Cookie 吗？')) throw new Error('consent template not intact');
  if (out.includes('aria-label="Docs navigation"')) throw new Error('EN aside fragment left behind');
  if (out.split('<aside class="skills-sidebar"').length - 1 !== (readEN(page).includes('<aside class="skills-sidebar"') ? 1 : 0)) throw new Error('aside not spliced cleanly');
  const rS = out.indexOf('<footer class="site-footer"');
  const rE = out.indexOf('</footer>', rS) + '</footer>'.length;
  if (out.slice(rS, rE) !== tpl.footer) throw new Error('footer template not intact');
  if (out.split('<footer class="site-footer"').length - 1 !== 1) throw new Error('footer duplicated');
  return out;
}

const pages = process.argv.slice(2);
if (!pages.length) { console.error('usage: sync-scaffold.mjs <page>...'); process.exit(2); }
for (const page of pages) {
  const out = splice(page);
  const dest = page
    ? path.join(SITE, page, 'index.html.scaffold')
    : path.join(SITE, 'index.html.scaffold');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, out);
  const enLen = readEN(page).length;
  console.log(page || '(root)', '→', path.relative(SITE, dest), `${enLen}→${out.length}B`);
}
