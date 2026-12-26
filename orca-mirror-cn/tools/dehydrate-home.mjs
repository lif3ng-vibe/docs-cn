#!/usr/bin/env node
/**
 * 首页静水合降级（收尾兜底）：剥除 home 的水合引导脚本（RSC payload +
 * 外链 chunk module 脚本），保留 JSON-LD 与静态渲染——首页动效不播放，
 * 内容/导航/SEO 保留。同步剥除模块预加载 link 的 as=script（防 404 噪声）。
 *   node tools/dehydrate-home.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(HERE, 'site', 'index.html');
let t = fs.readFileSync(file, 'utf8');
let n = 0;
// RSC payload 注水 script
t = t.replace(/<script>self\.__next_f[\s\S]*?<\/script>/g, (m) => { n++; return ''; });
// 外链 JS 脚本（水合引导 chunk）
t = t.replace(/<script[^^>]*>[^<]*<\/script>/g, (m) => m);
t = t.replace(/<script[^>]*src="\/docs-cn\/orca-mirror\/_next\/[^"]*"[^>]*><\/script>/g, (m) => { n++; return ''; });
// script 预加载 link
t = t.replace(/<link[^>]*rel="preload"[^>]*as="script"[^>]*>/g, (m) => { n++; return ''; });
fs.writeFileSync(file, t);
console.log('dehydrate-home:', n, 'blocks removed, size', t.length);
