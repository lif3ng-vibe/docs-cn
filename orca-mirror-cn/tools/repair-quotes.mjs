#!/usr/bin/env node
/**
 * 引号修复器：修复早期 docs-chrome 版本把 payload 字符串值的转义引号一并
 * 吞掉造成的损坏（形如 \(")name\("):文档, → 补回值的引号）。
 *
 *   node tools/repair-quotes.mjs [site 子目录]...    # 缺省 site/docs
 *
 * 口径（仅 <script> 块内）：
 *  - 正常形态 key:"值"（各级转义对称）→ 不动
 *  - 损坏形态  key:裸 CJK 值 → 按字段键本身的转义层级补回值的引号对
 *  - RE 用 RegExp 构造器（模板串），反斜杠双写；(?:\\\\)*(?:\\\\)+ 组合
 *    涵盖任意转义层数
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dirs = process.argv.slice(2).map((d) => path.resolve(HERE, d));
const ROOTS = dirs.length ? dirs : [path.join(HERE, 'site', 'docs')];

// 字段键（对称转义引号，覆盖任意转义层数）+ 冒号 + 裸 CJK 值 + 终止符
// 全部用非捕获组，捕获组恰为 (pre,key,suf,val,term) 五个
// 模板串里 \\\\ = 正则里的 \\ = 一个字面反斜杠
const RE = new RegExp(
  '((?:\\\\)*)"([A-Za-z-]+)((?:\\\\)*)":([^"\\\\,\\{\\[\\]][^"\\\\,\\{\\[\\]]*|)([,}\\]])',
  'g'
);

let files = 0, fixes = 0;
for (const root of ROOTS) {
  (function walk(d) {
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) { walk(p); continue; }
      if (!p.endsWith('.html')) continue;
      const t = fs.readFileSync(p, 'utf8');
      const res = [];
      const out = t.replace(/(<script[^>]*>)([\s\S]*?)(<\/script>)/gi, (_m, open, body, close) => {
        const nb = body.replace(RE, (w, pre, key, suf, val, term) => {
          if (!/[一-鿿]/.test(val)) return w; // 值须含 CJK 才视为损坏
          fixes++;
          res.push(`${key}=${val}`);
          return `${pre}"${key}${suf}":${suf}"${val}${pre}"${term}`;
        });
        return nb === body ? _m : open + nb + close;
      });
      if (out !== t) { fs.writeFileSync(p, out); files++; console.log(path.relative(HERE, p), `[${res.slice(0, 6).join(' | ')}]`); }
    }
  })(root);
}
console.log(`repair-quotes: ${files} files, ${fixes} fixes`);
