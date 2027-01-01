#!/usr/bin/env node
/**
 * 本地预览服务器：./site/ 挂在 /docs-cn/shannon/ 下（复刻 GitHub Pages 部署路径）。
 *
 *   node tools/serve.mjs [port]
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = '/docs-cn/shannon';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const PORT = Number(process.argv[2] || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.json': 'application/json', '.md': 'text/markdown', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain',
  '.xml': 'application/xml', '.webmanifest': 'application/manifest+json',
  '.pagefind': 'application/octet-stream', '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream', '.pf_meta': 'application/octet-stream',
};

http.createServer((req, res) => {
  let urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (urlPath === '/' || urlPath === BASE) {
    res.writeHead(302, { Location: BASE + '/' });
    return res.end();
  }
  if (!urlPath.startsWith(BASE + '/')) {
    res.writeHead(404); return res.end('not under ' + BASE);
  }
  let fp = path.join(ROOT, urlPath.slice(BASE.length));
  try {
    if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
    else if (fp.endsWith(path.sep)) fp += 'index.html';
    if (!fs.existsSync(fp)) {
      const alt = fp + path.sep + 'index.html';
      if (fs.existsSync(alt) && fs.statSync(alt).isFile()) { fp = alt; }
      else { res.writeHead(404); return res.end('404 ' + urlPath); }
    }
  } catch { res.writeHead(404); return res.end('404 ' + urlPath); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
  res.end(fs.readFileSync(fp));
}).listen(PORT, () => console.log(`preview: http://localhost:${PORT}${BASE}/`));
