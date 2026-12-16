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

/**
 * 2026-12-16 D 方案根因修复(与字体毒源并列的第三病灶):async 脚本执行顺序竞态。
 * turbopack 运行时 chunk 的安装卫语句是 `if(!Array.isArray(globalThis.TURBOPACK))return;`
 * ——若它比任何业务 chunk 先执行(此时 TURBOPACK 还是 undefined),运行时静默放弃安装;
 * 后续 chunk 用 `(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(...)` 把模块载荷
 * push 进无人消费的数组 → flight 不消费、路由不构造、水合不启动,零报错零 404,
 * 整站只剩静态壳(2026-12-16 实测:38 个脚本全部 200、无 console/pageerror/fetch/pushState)。
 * 修复=把卫语句改成无条件建数组:安装时机无论谁先谁后都自愈
 * (运行时尾部 `let B=globalThis.TURBOPACK;globalThis.TURBOPACK={push:N},B.forEach(N)`
 *  本就带积压排空;已安装形态 {push:N} 不再是数组,双安装不存在——脚本只执行一次)。
 */
function reTurbopackRuntimeGuard(js) {
  const from = 'if(!Array.isArray(globalThis.TURBOPACK))return;';
  const n = js.split(from).length - 1;
  if (!n) return js;
  changed += n;
  return js.split(from).join('globalThis.TURBOPACK||(globalThis.TURBOPACK=[]);');
}

/**
 * D 方案根治补丁(2026-12-16,证据链完整):turbopack 运行时烘焙的路径基址常量
 * `let t="/_next/"` 支撑三件事:①注册时从自身 src 剥 `/_next/` 存 rel 键;
 * ②依赖键构造 T(rel)=t+rel;③chunk/WASM URL 动态构造。入口声明
 * `{otherChunks:["static/chunks/…"],runtimeModuleIds:[…]}` 走 R.Runtime(=0)分支
 * 时 loadChunkCached 早退(不加载、置 loadingStarted),5 个依赖 Promise 只能等
 * 各 chunk 注册时的 t(T(strip(ownSrc))) 同键 resolve——根路径下 strip 命中、键一致,
 * Promise.all 完成入口即执行;子路径下 src 带前缀 strip 不命中,注册键成畸形串,
 * 与入口键永不相同 → Promise.all 永久挂起 → 入口模块(494553,appBootstrap→hydrate)
 * 永不执行 → 零网络零报错整站交互死(2026-12-16 实测 42 请求全 200、无 404、
 * TURBOPACK 已安装、react-dom 未初始化)。修补=基址带上部署前缀,三处键全部自洽。
 */
function reTurbopackBase(js) {
  const from = 'let t="/_next/",r=new WeakMap';
  const n = js.split(from).length - 1;
  if (!n) return js;
  changed += n;
  return js.split(from).join('let t="' + P + '/_next/",r=new WeakMap');
}

/**
 * D 方案第 4 层(2026-12-16):Mintlify 客户端的 basePath 全链路前缀化。
 * 客户端启动后用自家 basePath(构建期烘入,导出恒为 "")重算链接 href 与导航目标:
 * React props 的 href 是无前缀的(reactHref:"/"),SSR 打的前缀只留在 DOM 属性上,
 * 点击走 React onClick → 用无前缀 href 导航 → GitHub Pages 404(2026-12-16 实测:
 * 点击欢迎链接 landed "/"、prevented=false、reactHref 无前缀)。
 * 客户端三层读值点全部补上部署前缀:
 *   ① navigate 模块变量 d(let d="",c=!1…,BasePathSetter 组件会把它重置为
 *      normalizeBasePath(props.basePath)= "",加 || 兜底使空值保持前缀)
 *   ② React context 默认值basePath:""
 *   ③ 解构默认值 basePath:X=""(livePreview 等场景)
 * Next 路由层由 Mintlify 自带的 router 包装组件(withBasePath 重算 push/replace)
 * 消费同一 basePath,一处修正全链自洽。
 */
function reMintlifyBasePath(js) {
  let out = js;
  const bump = (from, to) => {
    const n = out.split(from).length - 1;
    if (n) {
      out = out.split(from).join(to);
      changed += n;
    }
  };
  // ① navigate 模块变量 + setter 兜底
  bump(
    'let d="",c=!1,f=(e,t=!1)=>{d=(0,u.normalizeBasePath)(e),c=t}',
    'let d="' + P + '",c=!1,f=(e,t=!1)=>{d=(0,u.normalizeBasePath)(e)||"' + P + '",c=t}'
  );
  // ② context 默认值
  bump('basePath:""', 'basePath:"' + P + '"');
  // ③ 解构默认值（8 处形态）
  out = out.replace(/basePath:([a-z])=""/g, (full, v) => {
    changed++;
    return `basePath:${v}="` + P + '"';
  });
  // ④ env 访问层：链接 href 读 docsConfig.basePath ?? env.BASE_PATH，两者皆空
  // 是 reactHref 无前缀的直接来源。兜底前缀（负向前瞻保证幂等；??"" 尾巴丢弃——
  // || 后值不可能 nullish）
  out = out.replace(/\.env\.NEXT_PUBLIC_BASE_PATH(\?\?"")?(?!\|\|")/g, () => {
    changed++;
    return `.env.NEXT_PUBLIC_BASE_PATH||"` + P + '"';
  });
  return out;
}

/**
 * D 方案防御层:HTML head 开头注入 TURBOPACK 数组引导 + 子路径交互 shim。
 * 引导脚本(上游渲染器 HTML 本应自带,本导出档缺失):内联脚本在解析期执行,
 * 必先于任何 async chunk 标签创建,保证运行时执行时全局必为数组。
 * 子路径交互 shim(2026-12-16 实证必需):客户端路由器内部 URL 空间无前缀——
 * pushState/replaceState 参数与 RSC fetch(?_rsc= 预取/软导航)全是根相对路径
 * (alias 根路径对照实验:replaceState "/"、fetch "/cloud?_rsc=…" 全部根相对;
 *  子路径下 URL 栏落根 + RSC fetch 404 → 整页跳转,SPA 死)。shim 在任何客户端
 * 脚本之前包裹 history 与 fetch,根相对路径一律前缀化;已前缀/绝对/锚点/query
 * 形态原样放行。客户端内部路由状态不受影响(其内容查找对带前缀 pathname 容忍,
 * 2026-12-16 实证:boot 时 pathname 带前缀页面照常渲染)。
 */
function reTurbopackBootstrap(html) {
  const shim =
    '<script>(function(){var P="' +
    P +
    '";function fx(u){return typeof u==="string"&&u.charAt(0)==="/"&&u.charAt(1)!=="/"&&u.lastIndexOf(P,0)!==0?P+u:u}' +
    'var op=history.pushState,or=history.replaceState;' +
    'history.pushState=function(a,b,c){try{c=typeof c==="string"?fx(c):c}catch(e){}return op.call(history,a,b,c)};' +
    'history.replaceState=function(a,b,c){try{c=typeof c==="string"?fx(c):c}catch(e){}return or.call(history,a,b,c)};' +
    'var of=window.fetch;window.fetch=function(i){' +
    'try{var init=arguments.length>1?arguments[1]:void 0;' +
    'var s=typeof i==="string"?i:(i&&typeof i.url==="string"?i.url:(i&&typeof i.href==="string"&&typeof i.origin==="string"?i.href:null));' +
    'if(s===null)return of.apply(this,arguments);' +
    's=fx(s);' +
    'var q=s.indexOf("_rsc="),qm=s.indexOf("?");' +
    'if(q!==-1&&qm!==-1&&qm<q){' +
    'var p=s.slice(0,qm);p=fx(p);' +
    'p=p.charAt(p.length-1)==="/"?p+"index.rsc":p+".rsc";' +
    'var req=(i&&typeof i.url==="string")?new Request(p,i):new Request(p,init||{headers:{rsc:"1"}});' +
    'return of(req).then(function(r){return new Response(r.body,{status:r.status,statusText:r.statusText,headers:{"content-type":"text/x-component"}})},function(){return of(i,init)});}' +
    'if(typeof i==="string")return of(s,init);' +
    'if(i&&typeof i.url==="string")return of(new Request(s,i),init);' +
    'return of(s,init);' +
    '}catch(e){}return of.apply(this,arguments)};' +
    // DOM 层兜底：客户端渲染（软导航后的新页/重渲染）写入的无前缀 src/href → 前缀化。
    // 只在值不同才 setAttribute，观察器二次回调看到已前缀值即跳过，无事件循环
    'try{var fx2=function(v){return fx(v)};' +
    'new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i],el=m.target,a=m.attributeName;' +
    'if(a!=="src"&&a!=="href")continue;var v=el.getAttribute(a);if(v&&v.charAt(0)==="/"&&v.charAt(1)!=="/"&&v.lastIndexOf(P,0)!==0){var w=fx(v);if(w!==v)el.setAttribute(a,w)}}})' +
    '.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:["src","href"]});}catch(e){}' +
    'globalThis.TURBOPACK=globalThis.TURBOPACK||[];})();</script>';
  const oldBoot = '<script>globalThis.TURBOPACK=globalThis.TURBOPACK||[];</script>';
  // 已有旧版 shim → 整体升级（shim 演进时不残留旧逻辑）
  const reOldShim = /<script>\(function\(\)\{var P="[^"]*";function fx\([\s\S]*?globalThis\.TURBOPACK=globalThis\.TURBOPACK\|\|\[\];\}\)\(\);<\/script>/;
  if (reOldShim.test(html)) {
    const next = html.replace(reOldShim, () => shim);
    if (next !== html) changed++;
    return next;
  }
  if (html.includes('history.pushState=function')) return html; // 新 shim 已在，幂等
  if (html.includes(oldBoot)) {
    // 旧版纯数组引导 → 升级为 shim+引导
    changed++;
    return html.split(oldBoot).join(shim);
  }
  const i = html.indexOf('<head>');
  if (i < 0) return html;
  changed++;
  return html.slice(0, i + 6) + shim + html.slice(i + 6);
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
      // reTurbopackBootstrap(2026-12-16 D 方案):TURBOPACK 数组引导注入,消灭
      // async 脚本执行顺序竞态(见 reTurbopackRuntimeGuard 注释)
      if (e.name.endsWith('.html')) out = reTurbopackBootstrap(reBootstrapBase(reLocalUrl(reMintAssets(reFlight(reRelAssets(reAttr(reRelLinks(reSrcset(src)))))))));
      else {
        // reTurbopackRuntimeGuard(2026-12-16 D 方案):运行时安装卫语句无条件化,
        // 根治「运行时先执行→静默放弃安装→整站交互死」竞态
        // reTurbopackBase(2026-12-16 D 方案):路径基址常量带前缀,根治子路径
        // 「注册键≠入口键→入口 Promise.all 永久挂起→水合永不启动」死锁(见函数注释)
        // reMintlifyBasePath(2026-12-16 D 方案):Mintlify 客户端 basePath 全链
        // 前缀化,根治「水合后链接重算为无前缀→点击落根路径 404」
        out = reMintlifyBasePath(reTurbopackBase(reTurbopackRuntimeGuard(out)));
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