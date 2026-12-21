// 锚点校验：把 .anchor-maps 的「中文标题|新锚点」与构建产物 out/ 里实际生成的
// 标题 id 对账，并把页内 #锚点 链接与新 id 比对。
// 用法：node tools/verify-anchors.mjs [batch...]   （batch 默认全部 .anchor-maps/*）
//  - 在 docs/ 目录下运行（读 out/）
import fs from "node:fs";
import path from "node:path";

const MAPS_ROOT = path.resolve(import.meta.dirname, "../.anchor-maps");
const OUT = "out";

function walk(dir, ext, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, ext, acc);
    else if (e.name.endsWith(ext)) acc.push(p);
  }
  return acc;
}

/** 从导出的 html 里抽取所有标题 id 与页内锚点链接。 */
function collectOut() {
  const ids = new Set();
  const links = new Map(); // 页文件 -> [锚点]
  for (const f of walk(OUT, ".html")) {
    // public/ 原样搬入的静态页（如 one-shot-assistants/hero.html）不是翻译产物，跳过
    if (f.includes("/one-shot-assistants/")) continue;
    const h = fs.readFileSync(f, "utf8");
    for (const m of h.matchAll(/id="([^"]+)"/g)) ids.add(m[1]);
    const arr = [...h.matchAll(/href="#([^"]+)"/g)].map((m) => {
      try {
        return decodeURIComponent(m[1]);
      } catch {
        return m[1];
      }
    });
    if (arr.length) links.set(f, arr);
  }
  return { ids, links };
}

const { ids, links } = collectOut();
let bad = 0;

// 1) 映射表的新锚点 vs 产物实际 id
for (const batch of fs.readdirSync(MAPS_ROOT)) {
  const bdir = path.join(MAPS_ROOT, batch);
  if (!fs.statSync(bdir).isDirectory()) continue;
  for (const f of walk(bdir, ".map.md")) {
    for (const line of fs.readFileSync(f, "utf8").split("\n")) {
      const m = line.match(/^(.+?)\s*\|\s*(.+?)\s*\|\s*(\S+)\s*$/);
      // 表头行、占位行（无标题文件的 `（…） | - | -`）、`#` 开头的自述行都跳过
      if (!m || m[3] === '新锚点' || m[3] === '-' || m[1].trimStart().startsWith('#') || m[1].trimStart().startsWith('（')) continue;
      const [, , , anchorRaw] = m;
      let anchor = anchorRaw;
      try {
        anchor = decodeURIComponent(anchorRaw);
      } catch {}
      if (!ids.has(anchor)) {
        bad++;
        console.log(`MISSING id: ${anchor}  (${path.relative(MAPS_ROOT, f)})`);
      }
    }
  }
}

// 2) 产物页内 #锚点 链接 vs 实际 id
for (const [f, anchors] of links) {
  for (const a of anchors) {
    if (!ids.has(a)) {
      bad++;
      console.log(`BROKEN link: #${a}  (${f})`);
    }
  }
}

console.log(bad === 0 ? "ANCHORS OK" : `ANCHORS FAIL (${bad})`);
process.exit(bad === 0 ? 0 : 1);
