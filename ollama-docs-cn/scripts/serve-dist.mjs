#!/usr/bin/env node
/**
 * serve-dist.mjs —— 在 /docs-cn/ollama 子路径下伺服 dist/（GitHub Pages 同形态）
 *
 * 用途：本地验证子路径部署交互（issue #14 D 方案）。GitHub Pages 的行为基线：
 *   - 只在 /docs-cn/ollama/ 前缀下可达，前缀外 404
 *   - 目录路径 /xxx → /xxx/index.html；无扩展名路径不存在（Pages 无 clean-url 重写，
 *     export 产物全部是 <path>/index.html 形态，内链都带尾斜杠，无需处理）
 * 另提供 --alias 根路径别名模式（对照实验用）：同一位 dist 同时伺服于根路径与
 * 子路径——根路径形态是用户实测「完全交互」的参照系（11 月 RAW export 先例），
 * 用于分离「客户端内部路由行为」与「Pages 前缀约束」两个变量。
 *
 * 用法：node scripts/serve-dist.mjs [端口] [--alias]   （默认 8000，DOCS_BASE 可覆盖前缀）
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';

const PORT = Number(process.argv[2] || process.env.PORT || 8000);
const BASE = (process.env.DOCS_BASE || '/docs-cn/ollama').replace(/\/+$/, '');
const DIST = join(process.cwd(), process.argv[3] || 'dist');
const ALIAS = process.argv.includes('--alias');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.yaml': 'application/yaml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

const server = createServer(async (req, res) => {
  try {
    let urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);

    // 前缀守卫：Pages 形态，前缀外一律 404（含裸 /_next/ 请求——正是要观察的死态）；
    // --alias 对照模式：根路径请求按 dist 同位文件伺服
    const underBase = urlPath === BASE || urlPath.startsWith(BASE + '/');
    if (!underBase && !ALIAS) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end(`not under ${BASE}: ${urlPath}`);
      return;
    }
    urlPath = underBase ? urlPath.slice(BASE.length) || '/' : urlPath;
    if (urlPath.includes('..')) {
      res.writeHead(400).end('bad path');
      return;
    }

    // 目录 → index.html（Pages：/xxx → 301 /xxx/ → index.html）
    let fp = normalize(join(DIST, urlPath));
    try {
      const st = await stat(fp);
      if (st.isDirectory()) {
        if (!urlPath.endsWith('/')) {
          res.writeHead(301, { location: BASE + urlPath + '/' });
          res.end();
          return;
        }
        fp = join(fp, 'index.html');
      }
    } catch {
      /* not found below */
    }

    const body = await readFile(fp).catch(() => null);
    if (body === null) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end(`404: ${urlPath}`);
      return;
    }
    res.writeHead(200, { 'content-type': MIME[extname(fp).toLowerCase()] || 'application/octet-stream' });
    res.end(body);
  } catch (e) {
    res.writeHead(500).end(String(e));
  }
});

server.listen(PORT, () => console.log(`[serve] ${DIST} → http://localhost:${PORT}${BASE}/${ALIAS ? ' （--alias 根路径别名开）' : ''}`));
