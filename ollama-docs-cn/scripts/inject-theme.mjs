#!/usr/bin/env node
/**
 * inject-theme.mjs —— 给 Mintlify 导出产物注入 CJK 字体微调 + Pagefind 本地搜索
 *
 * 做三件事：
 *   1) theme-src/theme.css → dist/theme.css
 *   2) theme-src/fonts/*.woff2|.otf → dist/fonts/（CSS 内用相对路径 url(fonts/…)，
 *      子路径部署时随 /docs-cn/pi/theme.css 自然解析，prefix-dist 无需改写）
 *   3) 每个页面的 index.html 在页头闭合标签前注入 <link rel="stylesheet" href="/theme.css" />，
 *      位于导出内联 <style>（docs.json 烘焙的 token）之后，同特异性按序覆盖；
 *      并在 </body> 前注入 Pagefind 搜索弹层（拦截 Mintlify 自带搜索钮与 ⌘K——
 *      匿名导出无搜索索引，原生搜索是死的）。
 *
 * 幂等：已有标记的页面跳过。用法：node scripts/inject-theme.mjs [dist目录]
 * 环境变量 DOCS_BASE：部署前缀（供搜索结果链接的 baseUrl，默认 /docs-cn/pi）。
 * 前置：pagefind 已按 --site dist 产出 dist/pagefind/（本脚本不改写其内部）。
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

// Windows 实时杀毒会逐文件追赶扫描新写文件，紧随其后的读写偶发瞬态冲突
// （errno -4094 UNKNOWN / EBUSY / EACCES，实测 2026-12-13 issue #14）——
// 单文件级短重试穿越；非瞬态错误原样抛出
const TRANSIENT = new Set(['UNKNOWN', 'EBUSY', 'EACCES', 'EPERM', 'EMFILE', 'ENOENT']);
const sleepSync = (ms) => { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); };
function retryIO(label, fn) {
  for (let a = 1; ; a++) {
    try {
      return fn();
    } catch (e) {
      if (a >= 8 || !TRANSIENT.has(e.code)) throw e;
      console.log(`[retry] ${label} 第 ${a}/8 次（${e.code}），1.2s 后重试`);
      sleepSync(1200);
    }
  }
}

const ROOT = process.cwd();
const DIST = join(ROOT, process.argv[2] || 'dist');
const BASE = (process.env.DOCS_BASE || '/docs-cn/ollama').replace(/\/+$/, '');
const MARK = '<link rel="stylesheet" href="/theme.css" />';
const SEARCH_SNIPPET = `
<div id="pf-overlay" hidden>
  <div id="pf-backdrop"></div>
  <div id="pf-panel"><div id="pf-search"></div></div>
</div>
<link rel="stylesheet" href="/pagefind/pagefind-ui.css" />
<link rel="stylesheet" href="/theme-search.css" />
<script src="/pagefind/pagefind-ui.js" defer></script>
<script>
(function () {
  var BASE = '${BASE}/';
  var booted = false;
  function open() {
    var ov = document.getElementById('pf-overlay');
    if (!ov) return;
    ov.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    if (!booted && window.PagefindUI) {
      new PagefindUI({
        element: '#pf-search',
        baseUrl: BASE,
        showImages: false,
        autofocus: true,
        translations: {
          placeholder: '搜索文档…',
          clear_search: '清除',
          load_more: '加载更多结果',
          search_label: '搜索本站',
          zero_results: '没有找到「[QUERY]」的相关结果',
          many_results: '「[QUERY]」共 [COUNT] 条结果',
          one_result: '「[QUERY]」共 1 条结果',
          searching: '正在搜索「[QUERY]」…'
        }
      });
      booted = true;
    }
    var inp = document.querySelector('#pf-search input');
    if (inp) setTimeout(function () { inp.focus(); }, 50);
  }
  function close() {
    var ov = document.getElementById('pf-overlay');
    if (!ov) return;
    ov.hidden = true;
    document.documentElement.style.overflow = '';
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button[class*="group/search"], #search-bar-entry-mobile');
    if (t) { e.preventDefault(); e.stopPropagation(); open(); return; }
    if (e.target.closest('#pf-backdrop')) close();
  }, true);
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault(); open();
    } else if (e.key === 'Escape') {
      close();
    }
  }, true);
})();
</script>`;

let pages = 0, injected = 0;
// 早期路由修正:GitHub Pages 目录形态带尾斜杠(/quickstart/),而新客户端 flight
// 路由期望无斜杠(/quickstart)——不匹配则路由渲染 404/索引视图。此脚本必须
// 注入在 <head> 最前(先于一切 async chunk 执行),用 replaceState 去掉尾斜杠
// (站点根 BASE+/ 不动)。2026-12-16 前缀路径交互修复
const EARLY_ROUTE_FIX = `<script id="early-route-fix">(function(){var p=location.pathname;if(p.length>1&&p.charAt(p.length-1)==="/"&&p!=="${BASE}/"){history.replaceState(null,"",p.slice(0,-1)+location.search+location.hash)}})();</script>`;
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name === 'index.html') {
      pages++;
      const html = retryIO(`read ${p}`, () => readFileSync(p, 'utf8'));
      let out = html;
      // 各注入项独立判定、各自幂等（Mintlify 渲染服务可能自带 theme.css link——
      // 不重复注入也不能因它就整页短路，搜索弹层/字体仍要加）
      const hasThemeLink =
        out.includes('<link rel="stylesheet" href="/theme.css"') ||
        out.includes(`<link rel="stylesheet" href="${BASE}/theme.css"`);
      if (!hasThemeLink) {
        if (!out.includes('</head>')) throw new Error(`</head> 未找到: ${p}`);
        out = out.replace('</head>', `${MARK}</head>`);
        injected++;
      } else { out = html; }
      // Mintlify 的 markdown 视图 alternate 声明指向 <page>.md——导出产物无此文件，剥掉防 404（幂等）
      out = out.replace(/<link rel="alternate" type="text\/markdown"[^>]*\/?>/g, '');
      // 汉化站语义：<html lang> 改 zh-CN（健康产物下实测无害，pagefind 按 zh 索引）
      out = out.replace(/(<html[^>]*?)lang="en"/, '$1lang="zh-CN"');
      // 早期路由修正（放重置点之后，避免被 hasThemeLink else 分支覆盖）
      if (!out.includes('id="early-route-fix"')) {
        out = out.replace(/<head([^>]*)>/i, `<head$1>${EARLY_ROUTE_FIX}`);
      }
      if (!out.includes('id="pf-overlay"')) {
        if (!out.includes('</body>')) throw new Error(`</body> 未找到: ${p}`);
        out = out.replace('</body>', `${SEARCH_SNIPPET}</body>`);
      }
      if (out !== html) retryIO(`write ${p}`, () => writeFileSync(p, out));
    }
  }
})(DIST);

let fontCount = 0;
const fontDir = join(ROOT, 'theme-src', 'fonts');
if (existsSync(fontDir)) {
  mkdirSync(join(DIST, 'fonts'), { recursive: true });
  for (const f of readdirSync(fontDir)) {
    retryIO(`copy fonts/${f}`, () => copyFileSync(join(fontDir, f), join(DIST, 'fonts', f)));
    fontCount++;
  }
}

// 匿名导出不含 _mintlify/export-assets/（fontawesome 图标、google fonts css，
// 线上由 CDN 供给）——从本地入库副本 _mintlify-assets/ 补齐，防图标 404。
// 注意：该副本目录严禁放入 fonts.googleapis.com 的 CSS（含 404 错误页缓存）——
// 渲染器字体打包器会误打包打坏水合，教训见 rebuild.sh 头注（2026-12-13）。
const mintAssets = join(ROOT, '_mintlify-assets');
let assetCount = 0;
if (existsSync(mintAssets)) {
  (function copyAssets(src, rel) {
    for (const f of readdirSync(src, { withFileTypes: true })) {
      const s = join(src, f.name);
      const r = rel ? `${rel}/${f.name}` : f.name;
      if (f.isDirectory()) copyAssets(s, r);
      else {
        const d = join(DIST, '_mintlify', 'export-assets', r);
        mkdirSync(join(d, '..'), { recursive: true });
        retryIO(`copy mint/${r}`, () => copyFileSync(s, d));
        assetCount++;
      }
    }
  })(mintAssets, '');
}
retryIO('write theme.css', () => writeFileSync(join(DIST, 'theme.css'), readFileSync(join(ROOT, 'theme-src', 'theme.css'))));
retryIO('write theme-search.css', () => writeFileSync(join(DIST, 'theme-search.css'), readFileSync(join(ROOT, 'theme-src', 'theme-search.css'))));

// ---------- 生成 sitemap.xml 与 llms.txt（Mintlify 匿名导出不带，页头引用会 404） ----------
const SITE_URL = (process.env.DOCS_SITE_URL || 'https://lif3ng-vibe.github.io').replace(/\/+$/, '');
const pagesMeta = [];
(function collect(dir, rel) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) collect(p, rel ? `${rel}/${e.name}` : e.name);
    else if (e.name === 'index.html') {
      const t = (retryIO(`title ${p}`, () => readFileSync(p, 'utf8')).match(/<title>([^<]*)<\/title>/) || [])[1] || rel || 'Ollama';
      pagesMeta.push({ path: rel, title: t });
    }
  }
})(DIST, '');
pagesMeta.sort((a, b) => (a.path === '' ? -1 : b.path === '' ? 1 : a.path.localeCompare(b.path)));
const urls = pagesMeta.map((p) => {
  const loc = p.path === '' ? `${SITE_URL}${BASE}/` : `${SITE_URL}${BASE}/${p.path}/`;
  return `  <url><loc>${loc}</loc></url>`;
});
retryIO('write sitemap.xml', () =>
  writeFileSync(
    join(DIST, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  ),
);
const lines = pagesMeta.map((p) => {
  const url = p.path === '' ? `${SITE_URL}${BASE}/` : `${SITE_URL}${BASE}/${p.path}/`;
  return `- [${p.title}](${url})`;
});
retryIO('write llms.txt', () =>
  writeFileSync(
    join(DIST, 'llms.txt'),
    `# Ollama 中文文档（非官方镜像）\n\n> Ollama 官方文档中文镜像，源 https://docs.ollama.com 。本文件为 LLM 友好的站点索引。\n\n## 文档\n\n${lines.join('\n')}\n`,
  ),
);

console.log(`[theme] 页面 ${pages}，注入 ${injected}，theme.css + 搜索弹层 + ${fontCount} 字体 + ${assetCount} mint 资产就位；sitemap.xml ${pagesMeta.length} URL + llms.txt 已生成`);
if (!existsSync(join(DIST, 'theme.css'))) throw new Error('theme.css 未落盘');
