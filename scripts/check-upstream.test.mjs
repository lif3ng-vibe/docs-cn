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

// ---- checkGitSite：可注入 gh 的 git 站检查（tree 超限降级 compare）----
// gh mock：固定两时点（BASESHA01 → HEADSHA0001），tree/compare 行为由用例覆写
const GIT_SITE = { slug: 'a', repo: 'https://github.com/up/a', meta: { upstreamSha: 'BASESHA01' } };
function ghGit({ baseTree, newTree, compare }) {
  return async (p) => {
    if (p === 'repos/up/a') return { default_branch: 'main' };
    if (p === 'repos/up/a/commits/main') return { sha: 'HEADSHA0001', commit: { committer: { date: '2026-12-22T00:00:00Z' } } };
    if (p === 'repos/up/a/commits/BASESHA01') return { commit: { tree: { sha: 'TBASE' } } };
    if (p === 'repos/up/a/commits/HEADSHA0001') return { commit: { tree: { sha: 'TNEW' } } };
    if (p === 'repos/up/a/git/trees/TBASE?recursive=1') return baseTree();
    if (p === 'repos/up/a/git/trees/TNEW?recursive=1') return newTree();
    if (p.includes('/compare/')) return compare();
    throw new Error('unexpected gh path: ' + p);
  };
}

test('checkGitSite：tree 超限降级回落 compare API——truncated=true、renamed 旧路径按删除计', async () => {
  // #26 实录回归钉子：aaskill 上游（3873 技能页仓库）tree 必然超限，旧实现抛错 → sync 永久红
  const gh = ghGit({
    baseTree: () => ({ truncated: false, tree: [{ type: 'blob', path: 'docs/a.md', sha: 's1' }] }),
    newTree: () => ({ truncated: true, tree: [{ type: 'blob', path: 'docs/a.md', sha: 's1' }] }), // >100k 条目超限
    compare: () => ({
      files: [
        { status: 'added', filename: 'docs/new.md' },
        { status: 'modified', filename: 'docs/a.md' },
        { status: 'removed', filename: 'docs/gone.md' },
        { status: 'renamed', filename: 'docs/b.md', previous_filename: 'docs/old-a.md' },
      ],
    }),
  });
  const r = await cu.checkGitSiteForTest(GIT_SITE, gh);
  assert.equal(r.verdict, 'updated');
  assert.equal(r.currentSha, 'HEADSHA0001');
  assert.equal(r.truncated, true); // 超限降级一律置 truncated → sync 管线 OVER_THRESHOLD=1 分批确认接管
  assert.deepEqual(r.added, ['docs/new.md']);
  assert.deepEqual(r.changed.sort(), ['docs/a.md', 'docs/b.md']);
  assert.deepEqual(r.removed.sort(), ['docs/gone.md', 'docs/old-a.md']); // renamed 旧路径按删除计
  assert.equal(r.mdCount, 4);
});

test('checkGitSite：tree 未超限走全量快照对比（回归钉子）——diff 出自 blob sha，不落 compare', async () => {
  const gh = ghGit({
    baseTree: () => ({
      truncated: false,
      tree: [
        { type: 'blob', path: 'docs/a.md', sha: 's1' },
        { type: 'blob', path: 'docs/del.md', sha: 's9' },
        { type: 'tree', path: 'docs', sha: 'tdir' }, // 目录条目不入映射
      ],
    }),
    newTree: () => ({
      truncated: false,
      tree: [
        { type: 'blob', path: 'docs/a.md', sha: 's2' }, // sha 变 → modified
        { type: 'blob', path: 'docs/new.md', sha: 'sn' }, // 新路径 → added
      ],
    }),
    compare: () => { throw new Error('不应走 compare 降级'); },
  });
  const r = await cu.checkGitSiteForTest(GIT_SITE, gh);
  assert.equal(r.verdict, 'updated');
  assert.equal(r.truncated, false);
  assert.deepEqual(r.files, [
    { status: 'modified', filename: 'docs/a.md' },
    { status: 'added', filename: 'docs/new.md' },
    { status: 'removed', filename: 'docs/del.md' },
  ]);
  assert.deepEqual(r.removed, ['docs/del.md']);
});

test('checkGitSite：tree 超限且 compare 也失败 → verdict=error，不静默出全', async () => {
  const gh = ghGit({
    baseTree: () => ({ truncated: false, tree: [] }),
    newTree: () => ({ truncated: true, tree: [] }),
    compare: () => { throw new Error('HTTP 500'); }, // 降级路径自身故障仍须如实报错
  });
  const r = await cu.checkGitSiteForTest(GIT_SITE, gh);
  assert.equal(r.verdict, 'error');
  assert.match(r.note, /快照对比失败/);
  assert.match(r.note, /HTTP 500/);
});
