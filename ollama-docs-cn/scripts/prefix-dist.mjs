#!/usr/bin/env node
/**
 * prefix-dist.mjs —— 给 Mintlify 导出产物加 GitHub Pages 子路径前缀
 *
 * 背景：`mintlify export` 产物是根路径站（href="/introduction"、src="/_next/…"、
 * 水合数据里的 assetPrefix 均不带前缀），部署到 lif3ng-vibe.github.io/docs-cn/ollama/
 * 子路径会全部 404。本脚本对 dist 做：
 *   1) html：href/src/content/srcset 里的根绝对路径 → 加前缀（排除 //、http、#、mailto、data:）
 *   2) js/json：水合数据 assetPrefix 修补（"" → 前缀，Next 运行时用它拼 _next URL）
 *   3) 删除 zip 附带的 Start Docs.* / serve.js（air-gap 启动器，Pages 用不上）
 *
 * 用法：node scripts/prefix-dist.mjs [dist目录]   （默认 dist；DOCS_BASE 可覆盖前缀）
 */
import { readdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

// Windows 实时杀毒对新写文件逐个追赶扫描，紧随其后的读写偶发瞬态冲突
// （errno -4094 UNKNOWN / EBUSY / EACCES，实测 2026-12-13 issue #14）——
// 单文件级短重试穿越；非瞬态错误原样抛出（与 inject-theme.mjs 同款）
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
if (!BASE || BASE === '/') {
  console.log('[prefix] 无前缀，跳过');
  process.exit(0);
}
const P = BASE;

let changed = 0;
const skip = (u) =>
  !u ||
  u.startsWith('#') ||
  u.startsWith('//') ||
  /^(https?:|mailto:|data:|tel:)/.test(u) ||
  u === P ||
  u.startsWith(P + '/');

function reAttr(html) {
  return html.replace(/((?:href|src|content)=")([^"]*)"/g, (full, head, u) => {
    if (skip(u) || !u.startsWith('/')) return full;
    changed++;
    return `${head}${P}${u}"`;
  });
}
function reSrcset(html) {
  return html.replace(/(srcset=")([^"]*)"/g, (full, head, val) => {
    let any = false;
    const out = val
      .split(', ')
      .map((it) => {
        const parts = it.split(' ');
        const u = parts[0];
        if (skip(u) || !u.startsWith('/')) return it;
        any = true;
        parts[0] = P + u;
        return parts.join(' ');
      })
      .join(', ');
    if (any) changed++;
    return any ? `${head}"${out}"` : full;
  });
}
function reJs(s) {
  let out = s;
  const variants = [
    ['\\"assetPrefix\\":\\"', '\\"assetPrefix\\":\\"' + P], // RSC 字符串内转引号形态
    ['"assetPrefix":""', '"assetPrefix":"' + P + '"'],
  ];
  for (const [from, to] of variants) {
    const n = out.split(from).length - 1;
    if (n) {
      out = out.split(from).join(to);
      changed += n;
    }
  }
  return out;
}

/**
 * 飞行数据（RSC payload）修正：只处理 HTML 内嵌字符串，不动 .js 文件。
 * 静态导出的 hydration 恢复/懒加载会按 payload 里的路径插入 script 与
 * 预取 chunk——不带前缀就去站点根拉 404，交互（主题切换/搜索/软导航）全灭。
 * 同时把 flight 的资产前缀字段 `\"p\":\"\"` 补上（Next 运行时动态拼 chunk URL 用）。
 */
function reFlight(s) {
  let out = s;
  const variants = [
    ['\\"src\\":\\"/_next/', '\\"src\\":\\"' + P + '/_next/'],
    ['\\"/_next/static/', '\\"' + P + '/_next/static/'],
    ['"src":"/_next/', '"src":"' + P + '/_next/'],
    ['"/_next/static/', '"' + P + '/_next/static/'],
    ['\\"p\\":\\""', '\\"p\\":\\"' + P + '\\"'],
  ];
  for (const [from, to] of variants) {
    const n = out.split(from).length - 1;
    if (n) {
      out = out.split(from).join(to);
      changed += n;
    }
  }
  return out;
}

/**
 * 2026-12-16 最终修复:客户端内嵌 bootstrap 烘焙的 basePath `var b=""` 是
 * 子路径部署下「路由永不匹配 → 404 视图 / 永不水合」的总根因(两层病灶之一,
 * 与 _mintlify-assets 字体毒源并列)。明文(真实 inline script)与双转义
 * (flight dangerouslySetInnerHTML)两种形态各一处,都要改写。
 */
function reBootstrapBase(html) {
  let out = html;
  const variants = [
    ['!function(){var b="";', '!function(){var b="' + P + '";'],
    ['var b=\\\\"\\\\";\\\\nfunction', 'var b=\\\\"' + P + '\\\\";\\\\nfunction'],
  ];
  for (const [from, to] of variants) {
    const n = out.split(from).length - 1;
    if (n) {
      out = out.split(from).join(to);
      changed += n;
    }
  }
  return out;
}

// 0. 扁平化 <dir>/index/ 页面到 <dir>/（Mintlify 把 xxx/index 渲染在 /xxx）
import { renameSync, existsSync } from 'node:fs';
function flattenIndex(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (!e.isDirectory()) continue;
    const idx = join(p, 'index', 'index.html');
    if (existsSync(idx)) {
      renameSync(idx, join(p, 'index.html'));
      try {
        rmSync(join(p, 'index'), { recursive: true });
      } catch {}
    }
    flattenIndex(p);
  }
}
flattenIndex(DIST);

for (const f of ['Start Docs.bat', 'Start Docs.command', 'serve.js']) {
  try {
    unlinkSync(join(DIST, f));
  } catch {}
}

/**
 * 正文相对链接解析（HTML only）：Mintlify 导出对正文 markdown 链接与
 * <img> 相对 src 一概原样放行——浏览器按当前页 URL 目录解析
 * （/page/ 下的 keybindings.md → /page/keybindings.md → 404）。
 * 文档源是扁平根结构（所有 .md 与 images/ 都在站点根），故相对路径
 * 一律按站点根解析：x.md → {P}/x（剥扩展名，Pages 对目录 /x → /x/ 跳转），
 * images/x.png → {P}/images/x.png。外链/锚点/已前缀的不动。
 */
function reRelLinks(html) {
  return html.replace(/((?:href|src)=")([^"#]+?)\.md(#[^"]*)?"/g, (full, head, p, anchor) => {
    if (/^(https?:|mailto:|data:|tel:)/.test(p) || p.startsWith(P)) return full;
    const abs = '/' + p.replace(/^\.\//, '').replace(/\.md$/, '').replace(/^\/+/, '');
    changed++;
    return `${head}${P}${abs}${anchor || ''}"`;
  });
}

/** 相对资产（images/…）：按站点根解析 + 加前缀（src 与包着它的 href 都要） */
function reRelAssets(html) {
  return html.replace(/((?:src|href)=")(images\/[^"]+)(")/g, (full, head, p) => {
    changed++;
    return `${head}${P}/${p}"`;
  });
}

/**
 * 新版渲染客户端（mint 0.0.3794+，Vite 产物）的内嵌资产前缀：HTML 内嵌
 * <script> 里的 "/_mintlify/assets/" 字符串（资产加载器 primary 与入口
 * chunk 拼接基址）。属性形态的引用已被 reAttr 处理，HTML 里残留的该串
 * 全是内嵌 JS 字符串——只改 HTML，assets 文件本体不动（坑 3）。
 */
function reMintAssets(html) {
  return html.replace(/"(\/_mintlify\/assets\/)/g, (full, a) => {
    changed++;
    return `"${P}${a}`;
  });
}

/**
 * Mintlify 无 site 配置时导出的 canonical/og:url 是 https://local./<path>
 * 占位域（HTML 属性与内嵌 payload 转义形态各一处）。改写为部署站 URL。
 */
const SITE = (process.env.DOCS_SITE_URL || 'https://lif3ng-vibe.github.io').replace(/\/+$/, '');
function reLocalUrl(html) {
  // 带路径形态（…local./quickstart）与根形态（…local."）分别补全
  html = html.replace(/https:\/\/local\.\//g, `${SITE}${P}/`);
  return html.replace(/https:\/\/local\./g, `${SITE}${P}/`);
}

function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (!/\.(html|js)$/.test(e.name)) continue;
    else {
      const src = retryIO(`read ${p}`, () => readFileSync(p, 'utf8'));
      let out = src;
      // 顺序敏感：reRelLinks/reRelAssets 要在 reAttr 之前吃原始相对路径
      // reBootstrapBase(2026-12-16):bootstrap 烘焙 basePath var b="" 是子路径
      // 部署路由永不匹配的总根因,必须在 HTML 侧改写(明文+flight 转义两形态)
      if (e.name.endsWith('.html')) out = reBootstrapBase(reLocalUrl(reMintAssets(reFlight(reRelAssets(reAttr(reRelLinks(reSrcset(src))))))));
      else {
        // JS chunk(2026-12-16):新渲染客户端的 chunk 内部烘焙了根路径常量
        // "/_next/static/…",运行时动态加载其余 chunk 时按根路径请求,子路径部署
        // 下必然 404 → 运行时静默卡死(整站交互死)。实证:活构建比死构建多拉
        // 9 个 chunk,死构建同批 chunk 以无前缀路径 404。双引号形态全量前缀
        out = out.split('"/_next/static/').join('"' + P + '/_next/static/');
      }
      if (out !== src) retryIO(`write ${p}`, () => writeFileSync(p, out));
    }
  }
}
walk(DIST);
console.log(`[prefix] rewrote ${changed} refs → ${P}`);