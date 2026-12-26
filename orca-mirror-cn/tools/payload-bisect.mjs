#!/usr/bin/env node
/**
 * payload 逐对二分收敛器：把 (EN→CN) 对逐个试写进页面脚本区（payload），
 * 每写一批就用 CDP 实测 hydration——出现全屏错误浮层则回滚该对并记入 poison 集。
 *
 *   node tools/payload-bisect.mjs site/index.html pairs.json [batchSize]
 *
 * 产出：留在文件里的安全对 + poison-pairs.json（供后续人工处理）。
 * 机制：对子以「引号整值（含 0+n 级转义）」写入单层脚本串，不做裸子串替换；
 *       每轮写盘后 hydration 实测（错误浮层 = 本批全回滚，二分定位毒对）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROJECT = path.dirname(HERE);
const [relArg, pairsFile, batchArg] = process.argv.slice(2);
const file = path.resolve(PROJECT, relArg);
const BASE_BATCH = Number(batchArg || 8);
const SERVE_PORT = 8777;
const URLBASE = process.env.PAGE_URL || `http://localhost:${SERVE_PORT}/${relArg.replace(/^orca-mirror-cn\/site\//, '').replace(/index\.html$/, '')}`;

const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pairsAll = JSON.parse(fs.readFileSync(pairsFile, 'utf8')).filter(([en, cn]) => en.length >= 2 && /[A-Za-z]/.test(en));

// CDP 单测：加载页面 → 抓 hydration 后 DOM → 是否错误浮层 / CJK 计数
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const chrome = spawn('/usr/bin/chromium', [
  `--headless=new`, `--disable-gpu`, `--no-sandbox`, `--remote-debugging-port=${Number(process.env.BIS_PORT2 || 9224)}`,
  '--user-agent=Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
  'about:blank',
], { stdio: 'ignore' });
const up = `http://127.0.0.1:${process.env.BIS_PORT2 || 9224}`;
let browserReady = false;
for (let i = 0; i < 40 && !browserReady; i++) {
  try { await fetch(`${up}/json/version`); browserReady = true; } catch { await new Promise((r) => setTimeout(r, 250)); }
}
if (!browserReady) { console.error('CDP chromium 起不来'); process.exit(1); }
let ws; let id = 0; const pend = new Map();
function send(method, params = {}) {
  return new Promise((res) => { const m = ++id; pend.set(m, res); ws.send(JSON.stringify({ id: m, method, params })); });
}
async function probe() {
  await send('Page.navigate', { url: URLBASE });
  await new Promise((r) => setTimeout(r, 7000));
  const ev = await send('Runtime.evaluate', { expression: 'document.documentElement.outerHTML', returnByValue: true });
  await send('Page.navigate', { url: 'about:blank' }).catch(() => {});
  const dom = ev.result?.result?.value || '';
  return { toast: dom.includes('This page couldn'), cjk: (dom.match(/[一-鿿]/g) || []).length };
}

async function main() {
  const t0 = await (await fetch(`${up}/json/new?about:blank`, { method: 'PUT' })).json();
  ws = new WebSocket(t0.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
  await send('Page.enable');

  let text = fs.readFileSync(file, 'utf8');
  const vaultIdx = () => {
    const v = [];
    return v;
  };
  // 写一个对子进入「脚本区」：逐 script 块做「引号整值、任意转义层」替换
  function applyPair(txt, en, cn) {
    let n = 0;
    const e = escRe(en);
    const re = new RegExp(`((?:\\\\)*)"\\s*${e}\\s*((?:\\\\)*)"`, 'g');
    txt = txt.replace(/(<script[^>]*>)([\s\S]*?)(<\/script>)/gi, (m, open, body, close) => {
      const nb = body.replace(re, (w, g1, g2) => { n++; return `${g1}"${cn}${g2}"`; });
      return open + nb + close;
    });
    return { txt, n };
  }
  function unapplyPair(txt, en, cn) {
    let n = 0;
    const e = escRe(cn);
    const re = new RegExp(`((?:\\\\)*)"\\s*${e}\\s*((?:\\\\)*)"`, 'g');
    txt = txt.replace(/(<script[^>]*>)([\s\S]*?)(<\/script>)/gi, (m, open, body, close) => {
      const nb = body.replace(re, (w, g1, g2) => { n++; return `${g1}"${en}${g2}"`; });
      return open + nb + close;
    });
    return { txt, n };
  }

  const baseline = await probe();
  console.log('baseline: toast=' + baseline.toast, 'cjk=' + baseline.cjk);

  const kept = [];
  const poison = [];
  let batch = BASE_BATCH;
  let queue = [...pairsAll];
  let current = text;
  while (queue.length) {
    const take = queue.splice(0, batch);
    let txt2 = current;
    for (const [en, cn] of take) txt2 = applyPair(txt2, en, cn).txt;
    if (txt2 === current) { continue; } // 全部无命中，跳过
    fs.writeFileSync(file, txt2);
    const r = await probe();
    if (r.toast || (baseline.cjk > 2000 && r.cjk < baseline.cjk * 0.3)) {
      // 回滚整批 → 二分
      console.log(`CRASH batch(size=${take.length}) → bisect`);
      if (take.length === 1) {
        const [en, cn] = take[0];
        poison.push([en, cn]);
        console.log('  poison:', JSON.stringify(en.slice(0, 50)));
      } else {
        // 回滚并放入队列两端（保持顺序），减半批量
        queue.unshift(...take);
        batch = Math.max(1, Math.floor(batch / 2));
        continue;
      }
    } else {
      current = txt2;
      kept.push(...take);
      if (take.length > 1 && batch > 1) { /* 继续下一批 */ }
    }
    if (batch <= 1) batch = BASE_BATCH;
  }
  fs.writeFileSync(file, current);
  fs.writeFileSync(process.env.POISON_OUT || '/tmp/poison-pairs.json', JSON.stringify(poison));
  const last = await probe();
  console.log(`done: kept=${kept.length} poison=${poison.length} final toast=${last.toast} cjk=${last.cjk}`);
  chrome.kill('SIGKILL');
}
main().catch((e) => { console.error(e); chrome.kill('SIGKILL'); process.exit(1); });
