import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashHtml } from './check-upstream-lib.mjs';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

// 主脚本以 ESM 导入（CLI 部分有 isMain 守卫不会执行）
const cu = await import('./check-upstream.mjs');

test('buildManifestFromUrls：rawUrls → pages{path:{url,hash}}，失败计数', async () => {
  const rawUrls = ['https://x.dev/a', 'https://x.dev/b/', 'https://x.dev/boom'];
  const impl = async (u) => {
    if (u.includes('boom')) throw new Error('HTTP 404');
    // ${u} 放进 HTML 注释：原文不参与正文指纹，归一化剥离注释后同文本同哈希
    return `<body><h1>页</h1><!-- ${u} --></body>`;
  };
  const man = await cu.buildManifestFromUrls(rawUrls, impl);
  assert.deepEqual(Object.keys(man.pages).sort(), ['a', 'b']);
  assert.equal(man.pages.a.url, 'https://x.dev/a');
  assert.match(man.pages.a.hash, /^[0-9a-f]{64}$/);
  assert.equal(man.pages.a.hash, man.pages.b.hash); // 归一化后同文本同哈希
  assert.equal(man.failed, 1);
});

test('checkHtmlSite：新增页 + 内容变更 + 镜像不可达退化为清单基线', async () => {
  const manifest = {
    origin: 'https://x.dev',
    generatedAt: '2026-01-01',
    pages: {
      'a': { url: 'https://x.dev/a', hash: 'h1' },
    },
  };
  const sitemapXml = '<urlset><url><loc>https://x.dev/a</loc></url><url><loc>https://x.dev/new</loc></url></urlset>';

  // 上游只多了 new 页 → updated(added)。镜像站 URL 不可达（抛 404）→ 退化为清单基线对比
  const impl1 = async (u) => {
    if (!u.startsWith('https://x.dev/')) throw new Error('HTTP 404');
    return u.endsWith('sitemap.xml') ? sitemapXml : '<p>内容</p>';
  };
  const r1 = await cu.checkHtmlSiteForTest({ slug: 'x', orig: 'https://x.dev/' }, manifest, impl1);
  assert.equal(r1.verdict, 'updated');
  assert.deepEqual(r1.added, ['new']);

  // 上游同页同内容 → clean
  const manifest2 = {
    origin: 'https://x.dev',
    generatedAt: '2026-01-01',
    pages: { 'a': { url: 'https://x.dev/a', hash: null } }, // hash null = 无基线指纹视为未变
  };
  const impl2 = async (u) => {
    if (!u.startsWith('https://x.dev/')) throw new Error('HTTP 404');
    return u.endsWith('sitemap.xml')
      ? '<urlset><url><loc>https://x.dev/a</loc></url></urlset>'
      : '<html><script>var noisy=1;</script><body><p>你好</p></body></html>';
  };
  const r2 = await cu.checkHtmlSiteForTest({ slug: 'x', orig: 'https://x.dev/' }, manifest2, impl2);
  assert.equal(r2.verdict, 'clean');
  assert.deepEqual(r2.changed, []);
});

test('checkHtmlSite：空 sitemap（200 + 0 loc）退化为清单指纹对比，不炸不产幻影页', async () => {
  // 8d0b79d2 回归钉子：空 Set 也是 truthy，上游 sitemap 必须按不可用处理而非按 0 页集合参与 diff
  const html = '<p>正文</p>';
  const manifest = {
    origin: 'https://x.dev',
    generatedAt: '2026-01-01',
    pages: { 'a': { url: 'https://x.dev/a', hash: hashHtml(html) } },
  };
  const impl = async (u) => {
    if (!u.startsWith('https://x.dev/')) throw new Error('HTTP 404'); // 镜像不可达
    return u.endsWith('.xml')
      ? '<!doctype html><html><body>SPA 壳，无任何 loc</body></html>'
      : html;
  };
  const r = await cu.checkHtmlSiteForTest({ slug: 'x', orig: 'https://x.dev/' }, manifest, impl);
  assert.equal(r.verdict, 'clean'); // 结论来自清单指纹（内容未变 → clean）
  assert.deepEqual(r.added, []); // 空清单不得产生幻影新增页
  assert.deepEqual(r.removed, []);
  assert.equal(r.note, '上游无 sitemap，仅做清单内页指纹对比');
});

test('applyDeliveryMeta：git 站写四字段', () => {
  const site = { slug: 'handy', meta: {} };
  cu.applyDeliveryMeta(site, { sha: 'abcdef1234567890', date: '2026-12-01T10:00:00Z' }, '2026-12-03');
  assert.equal(site.meta.upstreamSha, 'abcdef1234567890');
  assert.equal(site.meta.updatedAt, '2026-12-01');
  assert.equal(site.meta.translatedAt, '2026-12-03');
  assert.equal(site.meta.snap, '2026-12-01');
});

test('applyDeliveryMeta：acceptOnly 不写 translatedAt 与 snap', () => {
  const s = { slug: 'x', meta: {} };
  cu.applyDeliveryMeta(s, { sha: 'abc1234', date: '2026-12-01T00:00:00Z' }, '2026-12-03');
  assert.equal(s.meta.translatedAt, '2026-12-03');
  const s2 = { slug: 'x', meta: {} };
  cu.applyDeliveryMeta(s2, { sha: 'abc1234', date: '2026-12-01T00:00:00Z' }, '2026-12-03', { markTranslated: false });
  assert.equal(s2.meta.upstreamSha, 'abc1234');
  assert.equal(s2.meta.updatedAt, '2026-12-01');
  assert.equal(s2.meta.translatedAt, undefined);
  assert.equal(s2.meta.snap, undefined);
});

test('localMirrorPaths：html 目录枚举，忽略 node_modules/.translation-state', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'lmp-'));
  try {
    writeFileSync(path.join(dir, 'index.html'), '<p>root</p>');
    mkdirSync(path.join(dir, 'docs'), { recursive: true });
    writeFileSync(path.join(dir, 'docs', 'foo.html'), '<p>f</p>');
    mkdirSync(path.join(dir, 'node_modules'), { recursive: true });
    writeFileSync(path.join(dir, 'node_modules', 'x.html'), '<p>x</p>');
    mkdirSync(path.join(dir, '.translation-state'), { recursive: true });
    writeFileSync(path.join(dir, '.translation-state', 'y.html'), '<p>y</p>');
    const got = cu.localMirrorPathsForTest(dir);
    assert.deepEqual([...got].sort(), ['docs/foo']); // 根 index.html 归一化为空串被弃（已知口径）
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
