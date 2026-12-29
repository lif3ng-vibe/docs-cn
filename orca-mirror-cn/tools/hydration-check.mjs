#!/usr/bin/env node
/**
 * hydration 级英文残留检查（终态口径，CDP 驱动真实时间）。
 *
 *   node tools/hydration-check.mjs [--port 8777] [--wait 7000] [page ...]
 *     page = 相对 site/ 的路径；缺省 = site/docs 下全部 html
 *
 * 自起 CDP chromium（端口 9223），逐页：加载 → 真实等待 → 抓 hydration 后 DOM
 * → 剥 script/style/pre/code/tags → 英文连词扫描（白名单外 3+ 连词）。
 * hydration 打回（chunk/payload 源头未译）会在这里现形。
 */
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(HERE, 'site');
const args = process.argv.slice(2);
function argFor(flag, dflt) { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : dflt; }
const SERVE_PORT = Number(argFor('--port', '8777'));
const WAIT = Number(argFor('--wait', '7000'));
const CDP = 9223;

const ALLOW = new Set([
  'orca', 'claude', 'codex', 'gemini', 'cursor', 'copilot', 'windsurf', 'kiro',
  'opencode', 'antigravity', 'hermes', 'glm', 'cli', 'github', 'git', 'ssh',
  'mcp', 'tui', 'ui', 'ai', 'llm', 'gpt', 'openai', 'anthropic', 'ycombinator',
  'bot', 'bots', 'docs', 'faq', 'install', 'update', 'download', 'changelog',
  'privacy', 'terms', 'enterprise', 'plugins', 'plugin', 'stably', 'lovecast',
  'macos', 'mac', 'windows', 'win', 'linux', 'android', 'arm64', 'x64',
  'homebrew', 'brew', 'wsl', 'ide', 'sdk', 'xcode', 'visual', 'studio', 'code',
  'chrome', 'logo', 'logos', 'manifest', 'webmanifest', 'robots', 'sitemap',
  'discord', 'x', 'y', 'a', 'on', 'or', 'vs', 'md', 'json', 'css', 'js',
  'diff', 'pr', 'prs', 'pull', 'request', 'commit', 'push', 'worktree',
  'worktrees', 'repo', 'inc', 'api', 'ctrl', 'k',
]);
const WORD = /[A-Za-z][A-Za-z''-]+/g;

function findEnglish(dHtml) {
  let t = dHtml
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<(pre|code)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  t = t.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ');
  const hits = [];
  const words = t.replace(/\s+/g, ' ').match(WORD) || [];
  for (let j = 0; j + 2 < words.length; j++) {
    const run = words.slice(j, j + 3);
    const unknown = run.filter((w) => !ALLOW.has(w.toLowerCase()));
    if (unknown.length && run.every((w) => /^[A-Za-z][a-z'-]*$/.test(w))) {
      const frag = run.join(' ');
      if (!hits.includes(frag)) { hits.push(frag); j += 2; }
    }
  }
  return hits;
}

const targets = args.filter((a) => !a.startsWith('--') && !/^\d+$/.test(a));
const pages = targets.length ? targets : (function () {
  const out = [];
  (function walk(d) {
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) walk(p);
      else if (p.endsWith('.html')) out.push(path.relative(SITE, p));
    }
  })(SITE);
  return out;
})();

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const chrome = spawn('/usr/bin/chromium', [
  '--headless=new', '--disable-gpu', '--no-sandbox', `--remote-debugging-port=${CDP}`,
  '--user-agent=Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
  'about:blank',
], { stdio: 'ignore' });
const up = `http://127.0.0.1:${CDP}`;
let browserReady = false;
for (let i = 0; i < 40 && !browserReady; i++) {
  try { await fetch(`${up}/json/version`); browserReady = true; } catch { await new Promise((r) => setTimeout(r, 250)); }
}
if (!browserReady) { console.error('CDP chromium 起不来'); process.exit(1); }

let ws; let id = 0; const pending = new Map();
function send(method, params = {}) {
  return new Promise((res) => { const m = ++id; pending.set(m, res); ws.send(JSON.stringify({ id: m, method, params })); });
}

let badPages = 0;
try {
  const t0 = await (await fetch(`${up}/json/new?about:blank`, { method: 'PUT' })).json();
  ws = new WebSocket(t0.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  await send('Page.enable');
  for (const rel of pages) {
    const urlPath = rel.replaceAll('\\', '/').replace(/index\.html$/, '');
    await send('Page.navigate', { url: `http://localhost:${SERVE_PORT}/${urlPath}` });
    await new Promise((r) => setTimeout(r, WAIT));
    const ev = await send('Runtime.evaluate', { expression: 'document.documentElement.outerHTML', returnByValue: true });
    const dom = ev.result?.result?.value || '';
    await send('Page.navigate', { url: 'about:blank' }).catch(() => {});
    const hits = findEnglish(dom);
    const hasToast = dom.includes('This page couldn');
    if (hits.length || hasToast) {
      badPages++;
      console.log(`EN ${rel} (${hits.length} runs${hasToast ? ' + ERROR-TOAST' : ''}):`);
      for (const h of hits.slice(0, 10)) console.log(`   · ${h}`);
    } else {
      console.log(`OK ${rel}`);
    }
  }
} finally {
  try { ws.close(); } catch {}
  chrome.kill('SIGKILL');
}
console.log(`\n${pages.length - badPages}/${pages.length} clean`);
process.exit(badPages ? 1 : 0);
