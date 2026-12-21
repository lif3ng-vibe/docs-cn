// 跨页/页内锚点回修：标题翻译后锚点变了，正文里的 #链接 需按映射表回修。
// 映射表：.anchor-maps/<批次>/<相对路径>.map.md，行格式 `原英文标题 | 中文标题 | 新锚点`
//   旧锚点 = github-slugger(原英文标题)，新锚点 = 第三列（构建产物实测）。
// 改写规则（只动已有映射的 target，未译页面的英文锚点仍然有效，不动）：
//   1) 同页链接  ](#old)              → 用本文件自己的映射
//   2) 跨页链接  ](/docs/x#old)       → 用目标页映射
//   3) 跨页链接  ](/docs/x)           → 不动
// 用法：node tools/repair-cross-anchors.mjs   （在 docs/ 目录下运行）
import fs from "node:fs";
import path from "node:path";
// github-slugger 是传递依赖（pnpm 严格布局只存在于 .pnpm），直接按 vendored 版本路径引入
import GithubSlugger from "../node_modules/.pnpm/github-slugger@2.0.0/node_modules/github-slugger/index.js";

const ROOT = path.resolve(import.meta.dirname, ".."); // openui-docs-cn/
const MAPS = path.join(ROOT, ".anchor-maps");
const CONTENT = path.join(ROOT, "docs/content");

const slugger = new GithubSlugger();
// github-slugger 实例有内部去重状态，这里每条都新建
const slugOf = (s) => new GithubSlugger().slug(s);

/** page url（如 /docs/openui-lang/actions）→ 该页映射 {oldAnchor: newAnchor} */
function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name.endsWith(".map.md")) acc.push(p);
  }
  return acc;
}
const pageMaps = new Map(); // 相对 content 的页面路径（无扩展名）-> Map
/** basename -> [相对 CONTENT 路径] */
const contentByBase = (() => {
  const m = new Map();
  (function w(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) w(p);
      else if (e.name.endsWith(".mdx")) {
        const rel = path.relative(CONTENT, p);
        const b = path.basename(rel);
        if (!m.has(b)) m.set(b, []);
        m.get(b).push(rel);
      }
    }
  })(CONTENT);
  return m;
})();
for (const mf of walk(MAPS)) {
  const rel = path.relative(MAPS, mf); // b2/openui-lang/actions.mdx.map.md
  // 映射文件名：.anchor-maps/<批次>/<相对 content 路径>.map.md（批次目录去掉）
  const parts = rel.split(path.sep).slice(1).join(path.sep); // openui-lang/actions.mdx.map.md
  // 批次内映射路径两种形态：按 content 相对路径（b2+/b3/b4）或按文件名平铺（b1）。
  // 用内容树索引把映射文件对齐到真实页面：精确相对路径优先，再按 basename 全树定位。
  let pageRel = parts.replace(/\.map\.md$/, "");
  const exact = `docs/${pageRel}`;
  const byBase = contentByBase.get(path.basename(pageRel)) || [];
  let pagePath = null;
  if (fs.existsSync(path.join(CONTENT, exact))) pagePath = exact;
  else if (byBase.length === 1) pagePath = byBase[0];
  else {
    // basename 有多义（如多个 index.mdx）→ 用映射路径的目录段消歧
    const dirHint = path.dirname(pageRel);
    pagePath = byBase.find((c) => path.dirname(c).endsWith(dirHint)) || byBase[0] || null;
  }
  if (!pagePath) continue;
  const key = pagePath.replace(/^docs\//, "").replace(/\.mdx$/, "").replace(/\/index$/, "");
  const map = new Map();
  for (const line of fs.readFileSync(mf, "utf8").split("\n")) {
    const m = line.match(/^(.+?)\s*\|\s*(.+?)\s*\|\s*(\S+)\s*$/);
    if (!m || m[3] === "新锚点" || m[3] === "-" || m[1].trimStart().startsWith("#") || m[1].trimStart().startsWith("（")) continue; // 表头/占位/自述行
    const oldSlug = slugOf(m[1].trim());
    if (oldSlug && oldSlug !== m[3].trim()) map.set(oldSlug, m[3].trim());
  }
  if (map.size) pageMaps.set(key, map);
}

/** url 路径 → pageMap key */
function urlToKey(u) {
  let k = u.replace(/^\/docs\//, "").replace(/\/$/, "").replace(/\/index$/, "");
  return k;
}

function rewriteFile(f) {
  let t = fs.readFileSync(f, encodingCompat());
  const selfKey = path.relative(CONTENT, f).replace(/^docs\//, "").replace(/\.mdx$/, "").replace(/\/index$/, "");
  const selfMap = pageMaps.get(selfKey) || new Map();
  let n = 0;
  t = t.replace(/(\]\()(\/docs\/[a-z0-9\-/]*)(#([a-z0-9\-._]+))?(\))/gi, (full, open, url, _hash, anchor, close) => {
    const key = urlToKey(url);
    const map = key === selfKey ? selfMap : pageMaps.get(key);
    if (map && anchor && map.has(anchor.toLowerCase())) {
      n++;
      return `${open}${url}#${map.get(anchor.toLowerCase())}${close}`;
    }
    return full;
  });
  // 同页纯锚点 ](#old)
  t = t.replace(/(\]\(#)([a-z0-9\-._]+)(\))/gi, (full, open, anchor, close) => {
    if (selfMap.has(anchor.toLowerCase())) {
      n++;
      return `${open}${selfMap.get(anchor.toLowerCase())}${close}`;
    }
    return full;
  });
  if (n) {
    fs.writeFileSync(f, t);
    console.log(`${path.relative(ROOT, f)}: ${n} anchors rewritten`);
  }
  return n;
}

function encodingCompat() {
  return "utf8";
}

let total = 0;
function walkContent(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkContent(p);
    else if (e.name.endsWith(".mdx")) total += rewriteFile(p);
  }
}
walkContent(CONTENT);
console.log(`repair-cross-anchors: ${total} links rewritten across content/`);
