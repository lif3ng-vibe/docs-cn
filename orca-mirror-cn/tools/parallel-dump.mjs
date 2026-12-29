#!/usr/bin/env node
/**
 * 全站并行 hydration dump：1 个 CDP chromium、K 个 tab 流水线，
 * 每页输出 hydration 后 DOM 到 /tmp/orca-dumps/<rel>，并汇总 toast/CJK。
 *
 *   node tools/parallel-dump.mjs [siteRootUrlBase] [K]
 *
 * 页面清单 = find site -name '*.html'（相对 site/）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(HERE, 'site');
const BASE_URL = process.env.SITE_BASE || 'http://localhost:8777';
const K = Number(process.env.TABS || 8);
const PORT = Number(process.env.CDP_PORT || 9229);
const OUT = '/tmp/orca-dumps';

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const chrome = spawn('/usr/bin/chromium', [
  '--headless=new', '--disable-gpu', '--no-sandbox', `--remote-debugging-port=${PORT}`,
  '--user-agent=Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
  'about:blank',
], { stdio: 'ignore' });
const up = `http://127.0.0.1:${PORT}`;
let browserReady = false;
for (let i = 0; i < 60 && !browserReady; i++) {
  try { await fetch(`${up}/json/version`); browserReady = true; } catch { await new Promise((r) => setTimeout(r, 250)); }
}
if (!browserReady) { console.error('CDP chromium 起不来'); process.exit(1); }

const pages = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.html')) pages.push(path.relative(SITE, p));
  }
})(SITE);

// 开 K 个 tab，每个绑定一个 CDP websocket（各自直连，简单可靠）
const tabs = [];
for (let i = 0; i < K; i++) {
  const t = await (await fetch(`${up}/json/new?about:blank`, { method: 'PUT' })).json();
  tabs.push(t.id);
}

async function driveOne(tabId, rel) {
  const j = await (await fetch(`${up}/json/list`)).json().then((l) => l.find((x) => x.id === tabId));
  const w = new WebSocket(j.webSocketDebuggerUrl);
  await new Promise((r) => { w.onopen = r; });
  let mid = 0; const pend2 = new Map();
  w.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend2.has(m.id)) { pend2.get(m.id)(m); pend2.delete(m.id); } };
  const snd = (method, params = {}) => new Promise((res) => { const x = ++mid; pend2.set(x, res); w.send(JSON.stringify({ id: x, method, params })); });
  const url = `${BASE_URL}/${rel.replace(/\\/g, '/').replace(/index\.html$/, '')}`;
  await snd('Page.navigate', { url }).catch(() => {});
  await new Promise((r) => setTimeout(r, 6800));
  let dom = '';
  try {
    const ev = await snd('Runtime.evaluate', { expression: 'document.documentElement.outerHTML', returnByValue: true });
    dom = ev.result?.result?.value || '';
  } catch {}
  await snd('Page.navigate', { url: 'about:blank' }).catch(() => {});
  w.close();
  return dom;
}

let done = 0; const summary = [];
const queue = [...pages];
const results = new Map();
async function worker(i) {
  const tid = tabs[i];
  while (queue.length) {
    const rel = queue.shift();
    if (rel === undefined) break;
    const dom = await driveOne(tid, rel);
    const fp = path.join(OUT, rel);
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    fs.writeFileSync(fp, dom);
    const cjk = (dom.replace(/<script[\s\S]*?<\/script>/gi, '').match(/[一-鿿]/g) || []).length;
    summary.push(`${dom.includes('This page couldn') ? 'TOAST' : cjk > 0 ? 'ok' : 'empty'} ${rel}`);
    done++;
    process.stdout.write(`\r${done}/${pages.length}`);
  }
}
await Promise.all(Array.from({ length: K }, (_, i) => worker(i)));
fs.writeFileSync(path.join(OUT, '_summary.txt'), summary.join('\n') + `\ndone ${done}/${pages.length}\n`);
await fetch(`${up}/json/close/${tabs[0]}`).catch(() => {});
console.log(`\ndump done: ${done}/${pages.length} → ${OUT}`);
chrome.kill('SIGKILL');
