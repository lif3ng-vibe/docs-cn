// 资源与内链前缀改写：origin 相对路径 "/x" → "/docs-cn/context-mode/x"（herdr 先例口径）
// 仅改属性值（href/src/poster/srcset 与 og:image/og:url/twitter:image 的 content），
// script/style 内容一律不动（红线）；绝对外链、锚点、data:/mailto: 不动。幂等可重跑。
import { readFile, writeFile } from 'node:fs/promises';
import { readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = join(ROOT, 'site');
const PREFIX = '/docs-cn/context-mode';

function* walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

const PREFIX_RE = new RegExp(`^${PREFIX}/`);

function rewriteAttrs(seg) {
  // 通用属性：href/src/poster/srcset
  seg = seg.replace(/\b(href|src|poster|srcset)="([^"]*)"/g, (m, attr, val) => {
    if (!val.startsWith('/') || val.startsWith('//') || PREFIX_RE.test(val)) return m;
    return `${attr}="${PREFIX}${val}"`;
  });
  // meta 的 content 仅限 og:image / og:url / twitter:image（origin 相对形态）
  seg = seg.replace(/<meta (property|name)="(og:image|og:url|twitter:image)" content="([^"]*)"/g, (m, k, name, val) => {
    if (!val.startsWith('/') || val.startsWith('//') || PREFIX_RE.test(val)) return m;
    return `<meta ${k}="${name}" content="${PREFIX}${val}"`;
  });
  return seg;
}

let nFile = 0, nSeg = 0;
for (const file of [...walk(SITE)].sort()) {
  if (!file.endsWith('.html')) continue;
  const orig = await readFile(file, 'utf8');
  // 按 script/style 块切分，仅改写块外文本
  const parts = orig.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/g);
  let changed = false;
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) continue; // 块内不动
    const after = rewriteAttrs(parts[i]);
    if (after !== parts[i]) { parts[i] = after; changed = true; nSeg++; }
  }
  if (changed) {
    await writeFile(file, parts.join(''));
    nFile++;
  }
}
console.log(`rewrote ${nSeg} segments in ${nFile} html files (prefix ${PREFIX})`);

// 验证：块外不应再有未加前缀的 origin 相对属性引用
let leak = 0;
for (const file of [...walk(SITE)]) {
  if (!file.endsWith('.html')) continue;
  const html = await readFile(file, 'utf8');
  const parts = html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/g);
  for (let i = 0; i < parts.length; i += 2) {
    for (const m of parts[i].matchAll(/\b(href|src|poster|srcset)="([^"]*)"/g)) {
      const v = m[2];
      if (v.startsWith('/') && !v.startsWith('//') && !PREFIX_RE.test(v)) {
        console.log(`LEAK ${relative(SITE, file)}: ${m[0].slice(0, 100)}`);
        leak++;
      }
    }
  }
}
console.log(leak === 0 ? 'NO-LEAK' : `${leak} leaks`);
if (leak) process.exit(1);
