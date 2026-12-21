#!/usr/bin/env node
/**
 * inject-theme.mjs —— 把 pi.dev 风格皮肤 + Pagefind 本地搜索注入 Mintlify 导出产物
 *
 * 做四件事：
 *   1) theme-src/theme.css → dist/theme.css（主题 A「暖纸书坊」基础皮肤）
 *      + theme-src/themes.css → dist/themes.css（多主题层：B 磷光终端 / G 暖阳学院）
 *   2) theme-src/fonts/*.woff2|.otf → dist/fonts/（CSS 内用相对路径 url(fonts/…)，
 *      子路径部署时随 /docs-cn/pi/theme.css 自然解析，prefix-dist 无需改写）
 *   3) 每个页面的 index.html 在页头闭合标签前注入 <link rel="stylesheet" href="/theme.css" />，
 *      位于导出内联 <style>（docs.json 烘焙的 token）之后，同特异性按序覆盖；
 *      随后是 /themes.css 链接 + 主题早执行脚本（首帧前恢复 localStorage 'piDocsTheme'
 *      的选择，详见 themes.css 头注释）；
 *      并在 </body> 前注入 Pagefind 搜索弹层（拦截 Mintlify 自带搜索钮与 ⌘K——
 *      匿名导出无搜索索引，原生搜索是死的）与主题切换器（右下角悬浮 pill，
 *      下拉选 A/B/G，写 localStorage 并联动 html[data-theme] 与 Mintlify dark 类）。
 *
 * 幂等：已有标记的页面跳过。用法：node scripts/inject-theme.mjs [dist目录]
 * 环境变量 DOCS_BASE：部署前缀（供搜索结果链接的 baseUrl，默认 /docs-cn/pi）。
 * 前置：pagefind 已按 --site dist 产出 dist/pagefind/（本脚本不改写其内部）。
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const DIST = join(ROOT, process.argv[2] || 'dist');
const BASE = (process.env.DOCS_BASE || '/docs-cn/pi').replace(/\/+$/, '');
const MARK = '<link rel="stylesheet" href="/theme.css" />';
const PICKER_ID = 'pi-theme-picker';

/* 主题早执行脚本：首帧前恢复用户选择（localStorage 'piDocsTheme'）。
 * b/g 强锁 dark/light 类并打 data-theme；a 清掉属性、类交还 Mintlify。
 * 注意：Mintlify 的 isDarkMode 内联脚本在部分页面排在本段之后（Next 水合
 * 会移动 head 节点）——首帧即 apply 之外，再在 DOMContentLoaded/load 各重申
 * 一次，并开 3 秒 MutationObserver 守护窗防翻（窗口内只有脚本竞争，用户手动
 * 切主题走切换器的直接 apply，不受影响）。 */
const THEME_BOOT = `
<script>
(function () {
  var d = document.documentElement;
  function apply() {
    var t = null;
    try { t = localStorage.getItem('piDocsTheme'); } catch (e) {}
    if (t === 'b' || t === 'g') {
      if (d.getAttribute('data-theme') !== t) d.setAttribute('data-theme', t);
      var want = t === 'b' ? 'dark' : 'light';
      if (!d.classList.contains(want)) {
        d.classList.remove(want === 'dark' ? 'light' : 'dark');
        d.classList.add(want);
      }
    } else if (d.getAttribute('data-theme')) {
      d.removeAttribute('data-theme');
    }
  }
  apply();
  window.addEventListener('DOMContentLoaded', apply);
  window.addEventListener('load', apply);
  var deadline = Date.now() + 3000;
  var mo = new MutationObserver(function () {
    if (Date.now() > deadline) { mo.disconnect(); return; }
    apply();
  });
  mo.observe(d, { attributes: true, attributeFilter: ['class', 'data-theme'] });
})();
</script>`;

/* 主题切换器：右下角悬浮 pill（原生 select，键盘/读屏可用）。
 * b 强制暗类 / g 强制亮类 / a 交还 Mintlify 原生亮暗逻辑；
 * 用户点 Mintlify 自带亮暗菜单时先回落到 a（那套菜单只对 a 有意义）。 */
const PICKER_SNIPPET = `
<div id="${PICKER_ID}">
  <label for="pi-theme-select">主题</label>
  <select id="pi-theme-select" aria-label="选择界面主题">
    <option value="a">暖纸书坊</option>
    <option value="b">磷光终端</option>
    <option value="g">暖阳学院</option>
  </select>
</div>
<script>
(function () {
  var KEY = 'piDocsTheme', d = document.documentElement;
  var sel = document.getElementById('pi-theme-select');
  function current() {
    try {
      var t = localStorage.getItem(KEY);
      if (t === 'b' || t === 'g') return t;
    } catch (e) {}
    return d.getAttribute('data-theme') === 'b' || d.getAttribute('data-theme') === 'g'
      ? d.getAttribute('data-theme') : 'a';
  }
  function apply(t, save) {
    if (save) { try { localStorage.setItem(KEY, t); } catch (e) {} }
    if (t === 'b' || t === 'g') {
      d.setAttribute('data-theme', t);
      d.classList.remove(t === 'b' ? 'light' : 'dark');
      d.classList.add(t === 'b' ? 'dark' : 'light');
    } else {
      d.removeAttribute('data-theme');
      var p = null;
      try { p = localStorage.getItem('isDarkMode'); } catch (e) {}
      if (p === 'true') p = 'dark';
      else if (p === 'false') p = 'light';
      else p = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      d.classList.remove(p === 'dark' ? 'light' : 'dark');
      d.classList.add(p);
    }
    sel.value = t;
  }
  sel.value = current();
  sel.addEventListener('change', function () { apply(sel.value, true); });
  document.addEventListener('click', function (e) {
    if (d.getAttribute('data-theme') &&
        e.target.closest('[data-component-name="theme-preference-menu"], .theme-preference-menu-trigger')) {
      apply('a', true);
    }
  }, true);
})();
</script>`;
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
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name === 'index.html') {
      pages++;
      const html = readFileSync(p, 'utf8');
      if (html.includes(MARK)) continue;
      if (!html.includes('</head>')) throw new Error(`</head> 未找到: ${p}`);
      let out = html.replace(
        '</head>',
        `${MARK}\n<link rel="stylesheet" href="/themes.css" />${THEME_BOOT}</head>`,
      );
      // Mintlify 导出把 <link> 样式表内容内联进 RSC payload（React 水合后作为
      // 内联 <style> 重插，按文档基路径解析 url(fonts/…) → 404 噪音）。
      // 皮肤层是我们注入的内容，页内出现的 url(fonts/ 一律改绝对路径定稿。
      out = out.replace(/url\(fonts\//g, `url(${BASE}/fonts/`);
      // Mintlify 的 markdown 视图 alternate 声明指向 <page>.md——导出产物无此文件，剥掉防 404
      out = out.replace(/<link rel="alternate" type="text\/markdown"[^>]*\/?>/g, '');
      if (!out.includes('id="pf-overlay"')) {
        if (!out.includes('</body>')) throw new Error(`</body> 未找到: ${p}`);
        out = out.replace('</body>', `${SEARCH_SNIPPET}</body>`);
      }
      if (!out.includes(`id="${PICKER_ID}"`)) {
        if (!out.includes('</body>')) throw new Error(`</body> 未找到: ${p}`);
        out = out.replace('</body>', `${PICKER_SNIPPET}</body>`);
      }
      writeFileSync(p, out);
      injected++;
    }
  }
})(DIST);

mkdirSync(join(DIST, 'fonts'), { recursive: true });
for (const f of readdirSync(join(ROOT, 'theme-src', 'fonts'))) {
  copyFileSync(join(ROOT, 'theme-src', 'fonts', f), join(DIST, 'fonts', f));
}
/* CSS 落盘时把 url(fonts/…) 相对路径改写为带部署前缀的绝对路径：
 * 水合后浏览器可能按文档基路径解析相对 url（实测 /quickstart/fonts/… 404），
 * 绝对路径不依赖解析基。prefix-dist 不改写 CSS 文件，故必须在此定稿。 */
const withFontBase = (css) => css.replace(/url\(fonts\//g, `url(${BASE}/fonts/`);
writeFileSync(join(DIST, 'theme.css'), withFontBase(readFileSync(join(ROOT, 'theme-src', 'theme.css'), 'utf8')));
writeFileSync(join(DIST, 'themes.css'), readFileSync(join(ROOT, 'theme-src', 'themes.css'), 'utf8'));
writeFileSync(join(DIST, 'theme-search.css'), readFileSync(join(ROOT, 'theme-src', 'theme-search.css'), 'utf8'));

// ---------- 生成 sitemap.xml 与 llms.txt（Mintlify 匿名导出不带，页头引用会 404） ----------
const SITE_URL = (process.env.DOCS_SITE_URL || 'https://lif3ng-vibe.github.io').replace(/\/+$/, '');
const pagesMeta = [];
(function collect(dir, rel) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) collect(p, rel ? `${rel}/${e.name}` : e.name);
    else if (e.name === 'index.html') {
      const t = (readFileSync(p, 'utf8').match(/<title>([^<]*)<\/title>/) || [])[1] || rel || 'Pi';
      pagesMeta.push({ path: rel, title: t });
    }
  }
})(DIST, '');
pagesMeta.sort((a, b) => (a.path === '' ? -1 : b.path === '' ? 1 : a.path.localeCompare(b.path)));
const urls = pagesMeta.map((p) => {
  const loc = p.path === '' ? `${SITE_URL}${BASE}/` : `${SITE_URL}${BASE}/${p.path}/`;
  return `  <url><loc>${loc}</loc></url>`;
});
writeFileSync(
  join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
const lines = pagesMeta.map((p) => {
  const url = p.path === '' ? `${SITE_URL}${BASE}/` : `${SITE_URL}${BASE}/${p.path}/`;
  return `- [${p.title}](${url})`;
});
writeFileSync(
  join(DIST, 'llms.txt'),
  `# Pi 中文文档（非官方镜像）\n\n> Earendil 的终端 AI 编码智能体 Pi 官方文档中文镜像，源 https://pi.dev/docs/latest 。本文件为 LLM 友好的站点索引。\n\n## 文档\n\n${lines.join('\n')}\n`,
);

console.log(`[theme] 页面 ${pages}，注入 ${injected}，theme.css + 搜索弹层 + ${readdirSync(join(DIST, 'fonts')).length} 字体就位；sitemap.xml ${pagesMeta.length} URL + llms.txt 已生成`);
if (!existsSync(join(DIST, 'theme.css'))) throw new Error('theme.css 未落盘');
