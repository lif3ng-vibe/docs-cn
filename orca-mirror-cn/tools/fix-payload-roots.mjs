#!/usr/bin/env node
/**
 * payload 深转义层根路径前缀补丁（home 专用收尾）：
 * payload 内的 `\"\/download\"`（k 级转义）形态 → `\"\/docs-cn\/orca-mirror\/download\"`。
 * 站内 URL 前缀白名单与 rewrite-base 一致。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(HERE, 'site', 'index.html');
const BASE = '/docs-cn/orca-mirror';
const LOCAL = [
  '/_next/', '/docs-static/', '/docs', '/bots', '/plugins', '/changelog', '/download',
  '/enterprise', '/privacy', '/terms', '/testimonials/', '/logos/', '/favicon.ico',
  '/apple-icon.png', '/icon.png', '/logo.svg', '/og-image.png', '/manifest.webmanifest',
];
let t = fs.readFileSync(file, 'utf8');
const BS = '\\';
let n = 0;
for (let k = 1; k <= 4; k++) {
  const q = BS.repeat(k) + '"';
  for (const pref of LOCAL) {
    const enc = pref.split('/').join(BS.repeat(k) + '/');
    const from = q + BS.repeat(k) + enc;
    const to = q + BS.repeat(k) + (BASE.split('/').join(BS.repeat(k) + '/'));
    if (!t.includes(from)) continue;
    let count = t.split(from).length - 1;
    // 只替换「以该前缀开头」的（后随非字母），避免 /docs 误配 /docs-static 中途
    let idx = t.indexOf(from);
    while (idx >= 0) {
      const nextChar = t.slice(idx + from.length, idx + from.length + 1);
      const encLast = pref === '' ? '' : pref[pref.length - 1];
      const isSubPath = /[A-Za-z0-9-]/.test(nextChar) === false || pref === '/_next/' || pref === '/docs-static/' || pref === '/docs';
      if (/^\/_next\/|\/docs-static\//.test(pref) || !/[A-Za-z0-9-]/.test(nextChar)) {
        t = t.slice(0, idx) + q + BS.repeat(k) + BASE.split('/').join(BS.repeat(k) + '/') + enc + t.slice(idx + from.length);
        count++;
      }
      idx = t.indexOf(from, idx + 1);
    }
  }
}
fs.writeFileSync(file, t);
console.log('fix-payload-roots:', n);
