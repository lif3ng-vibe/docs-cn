// 中文镜像（静态导出）收尾脚本：把上游 next.config 的 redirects 列表生成 meta-refresh
// 桩页落到 out/（redirects 是服务器能力，导出模式下不可用）。规则：
//   - 跳过含 :path* / (regex) 的动态 source；destination 引用捕获组（含 :）也跳过
//   - 已存在的真实页面不被桩页覆盖（如 /cookbooks/ 本身有 index 页）
//   - NEXT_PUBLIC_DEMOS_DISABLED=1 时补 /demo/<slug> 桩页 → /demo-unavailable/<slug>/
// 用法：node scripts/export-stubs.mjs（或从 monorepo 根 node docs/scripts/export-stubs.mjs，next build 之后）
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
// 只引纯数据模块，不引 next.config.mjs——后者 import createMDX（fumadocs-mdx），
// 在构建管线外加载会触发 esbuild 报 source.config.ts external 错。
import { UPSTREAM_REDIRECTS } from "../lib/cn-redirects.mjs";

const docsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const basePath = (process.env.NEXT_BASE_PATH || "").replace(/\/+$/, "");
const outDir = path.join(docsDir, "out");
const demosOffline = process.env.NEXT_PUBLIC_DEMOS_DISABLED === "1";

const PROXIED_DEMO_SLUGS = [
  "f1-dashboard",
  "trip-planner",
  "intelligent-ui",
  "sales-dashboard",
  // 只有私有 demo 网关上才有的三个演示，静态站同样离线。
  "chat",
  "compare",
  "openui-vs-json",
];

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/** 目标 URL：内站路径补 basePath 与尾斜杠（无扩展名视为目录页）。 */
function destUrl(destination) {
  let url = destination;
  if (url.startsWith("/")) url = basePath + url;
  if (url.startsWith("/") && !url.endsWith("/") && !path.extname(new URL(url, "https://x").pathname))
    url += "/";
  return url;
}

function stubHtml(url) {
  const u = esc(url);
  return `<!DOCTYPE html><html lang="zh-CN"><head><meta charSet="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta http-equiv="refresh" content="0; url=${u}"/><link rel="canonical" href="${u}"/><title>页面已迁移</title><style>body{font-family:system-ui,sans-serif;max-width:40rem;margin:15vh auto;padding:0 1rem;line-height:1.6}</style></head><body><p>本页面已迁移。如未自动跳转，请<a href="${u}">点击继续</a>。</p></body></html>`;
}

/** source 含动态段（:id、正则组）则无法静态成桩。 */
function isDynamic(p) {
  return /[:()]/.test(p);
}

function writeStub(source, destination) {
  const rel = source.replace(/^\/+/, "");
  if (!rel) return false;
  const own = path.join(outDir, rel);
  // 同名真实文件优先（如 public/AGENTS.md 已导出同名文件，桩页让位）；目录则照常写入 index.html
  const st = fs.existsSync(own) ? fs.statSync(own) : null;
  if (st && !st.isDirectory()) return false;
  if (fs.existsSync(path.join(own, "index.html"))) return false;
  fs.mkdirSync(own, { recursive: true });
  fs.writeFileSync(path.join(own, "index.html"), stubHtml(destUrl(destination)));
  return true;
}

fs.mkdirSync(outDir, { recursive: true });

const redirects = UPSTREAM_REDIRECTS;
let n = 0;
for (const { source, destination } of redirects) {
  if (isDynamic(source) || isDynamic(destination)) continue;
  if (writeStub(source, destination)) n++;
}

if (demosOffline) {
  for (const slug of PROXIED_DEMO_SLUGS) {
    const destination = slug === "chat" || slug === "compare" || slug === "openui-vs-json"
      ? "/demos/"
      : `/demo-unavailable/${slug}/`;
    if (writeStub(`/demo/${slug}`, destination)) n++;
  }
}

// .mdx 原文端点：上游用 /llms.mdx/docs/* 路由 + rewrite 承载 /docs/foo.mdx；两者都是服务器
// 能力，静态导出均不可用（可选 catch-all 还会与目录拷贝冲突，故路由已删除）。这里直接把
// content/docs 的 MDX 源按页面 URL 规律落成静态文件（fumadocs 的 index.mdx 即目录页）：
//   content/docs/<segs>.mdx          → out/docs/<segs>.mdx
//   content/docs/<segs>/index.mdx    → out/docs/<segs>.mdx（…/index → 目录页 .mdx）
//   content/docs/index.mdx           → out/docs.mdx
//   content/docs/cookbooks|x/…       → out/cookbooks|x/…（cookbooks/demos 独立顶层栏目）
const CONTENT_DOCS = path.join(docsDir, "content/docs");
const TOP_LEVEL_SECTIONS = new Set(["cookbooks", "demos"]);
let m = 0;
function emitMdx(srcAbs, destRel) {
  const target = path.join(outDir, destRel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(srcAbs, target);
  m++;
}
(function walk(rel) {
  const abs = path.join(CONTENT_DOCS, rel);
  for (const ent of fs.readdirSync(abs, { withFileTypes: true })) {
    if (ent.isDirectory()) {
      if (ent.name === "images") continue; // 图片目录无页面
      walk(path.join(rel, ent.name));
    } else if (ent.name.endsWith(".mdx")) {
      const relMdx = path.join(rel, ent.name);
      const segs = relMdx.split(path.sep);
      segs[segs.length - 1] = segs[segs.length - 1].replace(/\.mdx$/, "");
      if (segs[segs.length - 1] === "index") segs.pop();
      if (segs.length === 0) {
        emitMdx(path.join(CONTENT_DOCS, relMdx), "docs.mdx");
      } else if (TOP_LEVEL_SECTIONS.has(segs[0])) {
        emitMdx(path.join(CONTENT_DOCS, relMdx), `${segs.join("/")}.mdx`);
      } else {
        emitMdx(path.join(CONTENT_DOCS, relMdx), `docs/${segs.join("/")}.mdx`);
      }
    }
  }
})(".");

console.log(`export-stubs: wrote ${n} stub pages + ${m} mdx endpoints to ${outDir}/`);
