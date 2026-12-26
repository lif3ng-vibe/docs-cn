#!/usr/bin/env node
/**
 * hydration 终态 DOM 抓取（CDP 驱动，真实时间等待，规避 virtual-time 快进的
 * 定时器/网络时序倒挂假崩溃）。
 *
 *   node tools/cdp-dump.mjs <url> [waitMs]     # 输出 DOM 到 stdout
 *   node tools/hydration-check2.mjs …          # 批量版见 hydration-check2
 */

const url = process.argv[2];
const waitMs = Number(process.argv[3] || 7000);
const PORT = process.env.CDP_PORT || 9222;

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

async function main() {
  // 新开 target（chromium 已带 --remote-debugging-port 启动）
  const put = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' });
  const target = await put.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  };
  const send = (method, params = {}) => new Promise((res) => {
    const mid = ++id;
    pending.set(mid, res);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  await send('Page.enable');
  await send('Page.navigate', { url });
  await new Promise((r) => setTimeout(r, waitMs));
  const ev = await send('Runtime.evaluate', { expression: 'document.documentElement.outerHTML', returnByValue: true });
  process.stdout.write(ev.result?.result?.value || '');
  ws.close();
  await fetch(`http://127.0.0.1:${PORT}/json/close/${target.id}`);
}

main().catch((e) => { console.error(e.message || e); process.exit(1); });
