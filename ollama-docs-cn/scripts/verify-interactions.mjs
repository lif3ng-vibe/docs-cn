#!/usr/bin/env node
/**
 * verify-interactions.mjs —— 整站交互判据（issue #14 D 方案补充）
 *
 * 背景（2026-12-16 用户实测）：verify-hydration 只量布局宽度，客户端永不启动的
 * 「静态壳」同样 mainW=1616 满分——S4 九页抽检全绿但整站交互从未工作过。
 * 本脚本在布局判据之上补两个真交互判据（用户指定口径）：
 *   ① Tab 切换：内容 Tabs 组件点击后 aria-selected 翻转（死壳点击无反应）
 *   ② 侧栏软导航：点击侧栏链接后 URL 变化但 timeOrigin 不变（SPA；死壳会整页
 *      跳转 → timeOrigin 变化）且目标页 h1 更新
 *
 * 退出码 0=全部通过 1=任一判据失败。用法: node verify-interactions.mjs <base-url>
 * 可选: DOCS_PROBE=/docs-cn/ollama/quickstart/ 换探针页
 */
import { chromium } from 'playwright';

const base = process.argv[2] || 'http://localhost:8000';
const probe = process.env.DOCS_PROBE || '/docs-cn/ollama/quickstart/';
const P = '/docs-cn/ollama';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const pageerrors = [];
  page.on('pageerror', (e) => pageerrors.push(String(e)));
  await page.goto(base + probe, { waitUntil: 'load', timeout: 30000 });
  await page.waitForTimeout(3500);

  // ── 判据 0（沿用 verify-hydration 口径）：布局装配 + 中文 h1
  const lay = await page.evaluate(() => ({
    mainW: Math.round((document.querySelector('main') || document.body).getBoundingClientRect().width),
    h1: (document.querySelector('h1') || {}).textContent || '',
  }));
  const layoutOk = lay.mainW >= 800 && /[一-龥]./.test(lay.h1);
  console.log(`[布局] mainW=${lay.mainW} h1=${JSON.stringify(lay.h1.slice(0, 24))} → ${layoutOk ? 'PASS' : 'FAIL'}`);

  // ── 判据 ①：Tab aria-selected 点击切换（按单个 tablist 判定——页面常有多个
  // 独立 Tabs 组件，各自维护选中项，跨组件断言会误杀）
  let tabOk = false;
  let tabInfo = 'no [role=tab] found';
  let tabSkipped = false;
  const tabProbe = await page.evaluate(() => {
    const byList = new Map();
    for (const el of document.querySelectorAll('[role="tab"]')) {
      if (el.offsetParent === null) continue;
      const list = el.closest('[role="tablist"]') || el.parentElement;
      if (!byList.has(list)) byList.set(list, []);
      byList.get(list).push(el);
    }
    const g = [...byList.values()].find((els) => els.length >= 2);
    if (!g) return null;
    const idx = g.findIndex((el) => el.getAttribute('aria-selected') !== 'true');
    const pick = idx >= 0 ? idx : 0;
    const before = g.map((el) => el.getAttribute('aria-selected'));
    g[pick].setAttribute('data-probe-tab', '1');
    g[pick].click();
    return { before, pick };
  });
  if (tabProbe) {
    await page.waitForTimeout(1200);
    tabOk = await page.evaluate(() => {
      const el = document.querySelector('[data-probe-tab="1"]');
      if (!el) return false;
      const list = el.closest('[role="tablist"]') || el.parentElement;
      const siblings = [...list.querySelectorAll('[role="tab"]')];
      siblings.forEach((e) => e.removeAttribute('data-probe-tab'));
      return el.getAttribute('aria-selected') === 'true' && siblings.every((e) => e === el || e.getAttribute('aria-selected') !== 'true');
    });
    tabInfo = `before=[${tabProbe.before.join(',')}] clickedIdx=${tabProbe.pick}`;
  } else {
    // 页面无 Tabs 组件（如 faq/cloud 概览类页面）——判据记 SKIP，不计失败
    tabSkipped = true;
    tabOk = true;
  }
  console.log(`[Tab 切换] ${tabInfo}${tabSkipped ? '（本页无 Tabs，SKIP）' : ''} → ${tabOk ? 'PASS' : 'FAIL'}`);

  // ── 判据 ②：侧栏软导航（timeOrigin 不变；标记属性定位可见链接，
  // 避免 aside 里的移动端抽屉隐藏链接抢中选择器导致空点）
  let softOk = false;
  let softInfo = 'no sidebar link';
  const link = await page.evaluate(() => {
    const norm = (p) => (p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p);
    const cur = norm(location.pathname);
    const cands = [...document.querySelectorAll('aside a[href], nav#sidebar a[href], [data-sidebar] a[href], #sidebar a[href]')]
      .filter((a) => {
        const h = a.getAttribute('href') || '';
        return h.startsWith('/docs-cn/ollama/') && !h.includes('#') && a.offsetParent !== null && !a.closest('[aria-hidden="true"]');
      });
    // 目标必须与当前页不同（尾斜杠归一化后比较）
    const target = cands.find((a) => norm(new URL(a.href).pathname) !== cur);
    if (!target) return null;
    target.setAttribute('data-probe-link', '1');
    return { href: target.getAttribute('href'), text: target.textContent.trim().slice(0, 20) };
  });
  const timeOrigin0 = await page.evaluate(() => performance.timeOrigin);
  if (link) {
    await page.click('[data-probe-link="1"]', { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(2500);
    const now = await page.evaluate(() => ({ url: location.pathname, to: performance.timeOrigin, h1: (document.querySelector('h1') || {}).textContent || '' }));
    const navigated = now.url !== new URL(base + probe).pathname;
    const sameDoc = Math.abs(now.to - timeOrigin0) < 5;
    const contentChanged = now.h1 && now.h1 !== lay.h1;
    softOk = navigated && sameDoc && contentChanged;
    softInfo = `click=${link.text}@${link.href} → ${now.url} timeOriginDelta=${Math.round(now.to - timeOrigin0)}ms h1=${JSON.stringify(now.h1.slice(0, 20))}`;
  }
  console.log(`[软导航] ${softInfo} → ${softOk ? 'PASS' : 'FAIL'}`);

  if (pageerrors.length) console.log(`[pageerror] ${pageerrors.length} 条：${pageerrors.slice(0, 3).join(' | ').slice(0, 400)}`);
  const allOk = layoutOk && tabOk && softOk;
  console.log(allOk ? 'ALL PASS' : 'FAILED');
  process.exit(allOk ? 0 : 1);
} finally {
  await browser.close();
}
