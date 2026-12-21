#!/usr/bin/env node
/**
 * Sync pipeline (2026-12, issue #11 decision 3A): refresh ONLY the template
 * regions of the 6 sitemap-external mirror pages whose EN body did not change
 * (gallery, research, changelog, neo-mirai, docs/design-system,
 * docs/image-generation). Body text stays EXACTLY as the old CN page has it.
 *
 *   node tools/sync-refresh-template.mjs <page>...
 *
 * Per page:
 *   1. read EN ground truth  /tmp/impeccable-sync/pages/<page>/index.html
 *   2. read old live CN page site/<page>/index.html
 *   3. surgical swap on the CN page (all indices computed on the CURRENT
 *      buffer — earlier splices shift offsets):
 *        header / docs-aside → translated template, active markers carried
 *        over from the OLD CN region (data-nav / href, BASE prefix stripped)
 *        site-footer → translated template
 *        consent → template (+ EN's ConsentBanner script); inserted before
 *          the header when the old page predates the banner
 *        <body> attrs → EN's (current build's classes/data attrs)
 *        <head> → EN's (current asset hashes), then CN text re-applied:
 *          title, meta description/og/twitter content, JSON-LD blocks
 *   4. write site/<page>/index.html.scaffold (sync-rewrite-page.mjs moves it
 *      into place and prefixes the newly inserted root-relative URLs; the
 *      BASE guard protects the old CN page's already-prefixed URLs)
 *   5. self-check: templates intact, no EN aside/footer fragments, scripts
 *      balanced, exactly one site footer
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJ = path.resolve(HERE, '..');
const SITE = path.join(PROJ, 'site');
const TPL = path.join(PROJ, '.translation-state', 'template');
const PAGES = '/tmp/impeccable-sync/pages';
const BASE = '/docs-cn/impeccable-mirror';

const tpl = {};
for (const f of fs.readdirSync(TPL)) tpl[f.replace(/\.html$/, '')] = fs.readFileSync(path.join(TPL, f), 'utf8');

function stripBase(u) { return u.startsWith(BASE + '/') ? u.slice(BASE.length) : u; }

// active-marker carry-over (same rules as sync-scaffold.mjs, but the source
// block is the OLD CN region: href keys may be BASE-prefixed → stripped)
function carryActive(oldBlock, cnBlock, kind) {
  const attrs = kind === 'header'
    ? [...oldBlock.matchAll(/<a [^>]*data-nav="([^"]+)"[^>]*>/g)].map(m => m[0])
    : [...oldBlock.matchAll(/<a [^>]*href="([^"]*)"[^>]*>/g)].map(m => m[0]);
  let out = cnBlock;
  for (const tag of attrs) {
    if (!/aria-current=/.test(tag) && !/class="[^"]*(current|active|here)/.test(tag)) continue;
    const key = kind === 'header'
      ? (tag.match(/data-nav="([^"]+)"/) || [])[1]
      : stripBase((tag.match(/href="([^"]*)"/) || [])[1] || '');
    if (!key) continue;
    const esc = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = kind === 'header'
      ? new RegExp(`(<a [^>]*data-nav="${esc}"[^>]*)(>)`)
      : new RegExp(`(<a [^>]*href="${esc}"[^>]*)(>)`);
    const m = out.match(re);
    if (!m) throw new Error(`carryActive: no match for ${key} in translated ${kind}`);
    const extra = [];
    if (/aria-current="([^"]*)"/.test(tag)) extra.push(`aria-current="${tag.match(/aria-current="([^"]*)"/)[1]}"`);
    const cnClass = tag.match(/class="([^"]*)"/);
    if (cnClass && /current|active|here/.test(cnClass[1])) extra.push(`class="${cnClass[1]}"`);
    out = out.replace(re, (whole, head, tail) => {
      let merged = head;
      for (const e of extra) {
        const name = e.split('=')[0];
        const nameRe = new RegExp(`\\s${name}=`);
        if (!nameRe.test(merged)) merged += ' ' + e;
        else merged = merged.replace(new RegExp(`\\s${name}="[^"]*"`), ' ' + e);
      }
      return merged + tail;
    });
  }
  return out;
}

function refresh(page) {
  const enPath = path.join(PAGES, page, 'index.html');
  const cnPath = path.join(SITE, page, 'index.html');
  const en = fs.readFileSync(enPath, 'utf8');
  let out = fs.readFileSync(cnPath, 'utf8');
  const cnLen = out.length;
  const notes = [];

  // 1. header
  const hS = out.indexOf('<header class="site-header"');
  if (hS < 0) throw new Error('no site header in old CN page ' + page);
  const hE = out.indexOf('</header>', hS) + '</header>'.length;
  out = out.slice(0, hS) + carryActive(out.slice(hS, hE), tpl.header, 'header') + out.slice(hE);

  // 2. docs aside (only if the old CN page carries one)
  const aS = out.indexOf('<aside class="skills-sidebar"');
  if (aS >= 0) {
    const aE = out.indexOf('</aside>', aS) + '</aside>'.length;
    out = out.slice(0, aS) + carryActive(out.slice(aS, aE), tpl.aside, 'aside') + out.slice(aE);
    notes.push('aside refreshed');
  }

  // 3. site footer
  const fS = out.indexOf('<footer class="site-footer"');
  if (fS < 0) throw new Error('no site footer in old CN page ' + page);
  const fE = out.indexOf('</footer>', fS) + '</footer>'.length;
  out = out.slice(0, fS) + tpl.footer + out.slice(fE);

  // 4. consent (old pages predate it → insert template + EN's banner script)
  let consentDone = false;
  const cS = out.indexOf('<section class="consent"');
  const enCS = en.indexOf('<section class="consent"');
  const enScript = enCS >= 0 ? (en.slice(enCS).match(/<script type="module" src="\/_astro\/ConsentBanner[^"]*"><\/script>/) || [])[0] : undefined;
  if (cS >= 0) {
    const cE = out.indexOf('</section>', cS) + '</section>'.length;
    out = out.slice(0, cS) + tpl.consent + out.slice(cE);
    consentDone = true;
    notes.push('consent replaced');
  } else if (enCS >= 0 && enScript) {
    const insert = tpl.consent + enScript;
    const at = out.indexOf('<header class="site-header"');
    out = out.slice(0, at) + insert + out.slice(at);
    consentDone = true;
    notes.push('consent inserted (+banner script)');
  } else {
    notes.push('consent: none in old CN and EN has no banner script — skipped');
  }

  // 5. body tag attrs → EN's
  const enBody = en.match(/<body[^>]*>/);
  if (enBody) out = out.replace(/<body[^>]*>/, enBody[0]);

  // 6. head: EN asset head + CN text
  const enHead = en.slice(en.indexOf('<head>'), en.indexOf('</head>') + '</head>'.length);
  const cnOldHead = out.slice(out.indexOf('<head>'), out.indexOf('</head>') + '</head>'.length);
  let newHead = enHead;
  const cnTitle = (cnOldHead.match(/<title>([^<]*)<\/title>/) || [])[1];
  if (cnTitle) newHead = newHead.replace(/<title>[^<]*<\/title>/, `<title>${cnTitle}</title>`);
  const META_KEYS = [['name', 'description'], ['property', 'og:title'], ['property', 'og:description'], ['name', 'twitter:title'], ['name', 'twitter:description']];
  for (const [attr, key] of META_KEYS) {
    const escKey = key.replace(':', '\\:');
    const oldCn = cnOldHead.match(new RegExp(`<meta ${attr}="${escKey}"[^>]*content="([^"]*)"`, 'i'));
    if (!oldCn) continue;
    const want = new RegExp(`(<meta ${attr}="${escKey}"[^>]*content=")([^"]*)(")`, 'i');
    if (!want.test(newHead)) { notes.push(`meta ${key}: not in EN head`); continue; }
    newHead = newHead.replace(want, (whole, p1, p2, p3) => p1 + oldCn[1] + p3);
  }
  // JSON-LD blocks: take old CN's (page content unchanged)
  const cnLd = [...cnOldHead.matchAll(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g)].map(m => m[0]);
  const enLd = [...newHead.matchAll(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g)].map(m => m[0]);
  if (cnLd.length && cnLd.length === enLd.length) {
    for (let i = 0; i < enLd.length; i++) newHead = newHead.replace(enLd[i], () => cnLd[i]);
    notes.push(`jsonld x${cnLd.length} kept CN`);
  } else if (cnLd.length || enLd.length) {
    notes.push(`jsonld MISMATCH cn=${cnLd.length} en=${enLd.length} — kept EN (review)`);
  }
  out = out.slice(0, out.indexOf('<head>')) + newHead + out.slice(out.indexOf('</head>') + '</head>'.length);

  // 7. mobile-toggle labels (old CN script may predate the banner era wording)
  out = out.replace(/open \? 'Close navigation' : 'Open navigation'/g, "open ? '关闭导航' : '打开导航'");

  // 8. self-check
  if (out.includes('aria-label="Docs navigation"')) throw new Error('EN aside fragment');
  if (out.split('<footer class="site-footer"').length - 1 !== 1) throw new Error('site footer count != 1');
  const rS = out.indexOf('<footer class="site-footer"');
  const rE = out.indexOf('</footer>', rS) + '</footer>'.length;
  if (out.slice(rS, rE) !== tpl.footer) throw new Error('footer template not intact');
  if (out.split('<script').length !== out.split('</script>').length) throw new Error('script tags unbalanced');
  if (out.includes('Close navigation')) throw new Error('mobile toggle label untranslated');
  if (consentDone && !out.includes('我们可以使用分析 Cookie 吗？')) throw new Error('consent template missing');

  const dest = path.join(SITE, page, 'index.html.scaffold');
  fs.writeFileSync(dest, out);
  console.log(page, '→', path.relative(SITE, dest), `${cnLen}→${out.length}B`, JSON.stringify(notes));
}

for (const page of process.argv.slice(2)) refresh(page);
