#!/usr/bin/env node
/**
 * extract-flight.mjs —— 从导出产物各页 HTML 提取 RSC flight payload 落成 .rsc 文件
 *
 * 背景（issue #14 D 方案）：12 月渲染器的静态导出不再生成 Next 经典的 *.txt RSC
 * 文件，flight 只内嵌在各页 HTML 的 self.__next_f.push([1,"…"]) 段里。客户端软导航
 * 会 fetch "<path>?_rsc=<hash>"（期望 content-type: text/x-component 的 flight 流，
 * 常量见 44795504c795ca32.js：RSC_HEADER=rsc、RSC_CONTENT_TYPE=text/x-component、
 * NEXT_RSC_UNION_QUERY=_rsc）——静态伺服下拿到 HTML → Next 回退整页跳转（MPA），
 * timeOrigin 变化，SPA 判据（timeOrigin 不变）失败。
 * 本脚本把每页 flight 段解转义后拼接写为同名 .rsc 文件（dist/<path>.rsc，根页
 * dist/index.rsc），配合 prefix-dist 注入的 fetch shim（?_rsc= 请求改道 .rsc 并
 * 回填 content-type）实现子路径真 SPA。
 *
 * 幂等：已存在的 .rsc 按来源 HTML 是否更新重建（简单起见：无条件重建）。
 * 用法：node scripts/extract-flight.mjs [dist目录]   （默认 dist）
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';

const ROOT = process.cwd();
const DIST = join(ROOT, process.argv[2] || 'dist');

/** 从 HTML 中按序解出 __next_f.push([1,"…"]) 的字符串实参并 JSON 解转义 */
function extractFlight(html) {
  const re = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;
  let m, out = '', n = 0, bad = 0;
  while ((m = re.exec(html)) !== null) {
    try {
      out += JSON.parse(m[1]);
      n++;
    } catch {
      bad++;
    }
  }
  return { payload: out, segments: n, bad };
}

function walk(dir, acc) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name === 'index.html') acc.push(p);
  }
  return acc;
}

const pages = walk(DIST, []);
let total = 0, empty = 0;
const failures = [];
for (const htmlPath of pages) {
  const rel = relative(DIST, htmlPath); // e.g. cloud/index.html
  const { payload, segments, bad } = extractFlight(readFileSync(htmlPath, 'utf8'));
  // <dir>/index.html → <dir>.rsc（与 URL /<dir> 对齐）；根 index.html → index.rsc
  const pageRel = rel === 'index.html' ? '' : rel.replace(/[\\/]index\.html$/, '');
  const rscPath = join(DIST, pageRel ? pageRel + '.rsc' : 'index.rsc');
  if (!payload) {
    empty++;
    failures.push(relative(DIST, htmlPath) + ' (0 段)');
    continue;
  }
  writeFileSync(rscPath, payload);
  total++;
}
console.log(`[flight] ${pages.length} 页 → ${total} 个 .rsc${empty ? `（空 payload 跳过 ${empty}：${failures.slice(0, 5).join('、')}${failures.length > 5 ? '…' : ''}）` : ''}`);
if (empty > 2) process.exit(1);
