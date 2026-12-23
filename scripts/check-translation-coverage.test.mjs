import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import * as lib from './check-translation-coverage-lib.mjs';
import { collectFiles, scanSite, runScan } from './check-translation-coverage.mjs';

const T = { intactMax: 0.05, halfMax: 0.6, minChars: 120 };

// ---------- 剥离管线 ----------

test('stripFrontmatter：标准 --- 包围 / 未闭合 / 无 frontmatter', () => {
  const a = lib.stripFrontmatter('---\ntitle: X\n---\n正文');
  assert.equal(a.frontmatter, 'title: X');
  assert.equal(a.body, '正文');
  const b = lib.stripFrontmatter('---\ntitle: 未闭合');
  assert.equal(b.frontmatter, 'title: 未闭合');
  assert.equal(b.body, '');
  const c = lib.stripFrontmatter('直接正文 --- 不是 frontmatter');
  assert.equal(c.frontmatter, '');
  assert.equal(c.body, '直接正文 --- 不是 frontmatter');
});

test('stripFences：闭合/未闭合围栏、波浪线围栏、缩进围栏', () => {
  const a = lib.stripFences('前\n```js\nconst x = 1;\n```\n后');
  assert.match(a, /前/);
  assert.match(a, /后/);
  assert.doesNotMatch(a, /const x/);
  const b = lib.stripFences('前\n~~~\nraw text\n'); // 未闭合剥到文末
  assert.doesNotMatch(b, /raw text/);
  const c = lib.stripFences('前\n  ```py\n  code\n  ```\n后');
  assert.doesNotMatch(c, /code/);
});

test('stripLinksAndImages：图片整剥、链接保文字、裸 URL 剥掉', () => {
  const t = lib.stripLinksAndImages(
    '![alt 文本](https://x.dev/i.png) 点击 [官方文档](https://y.dev/docs) 与 <https://z.dev> 或 https://bare.dev/a 见说明'
  );
  assert.doesNotMatch(t, /alt 文本|x\.dev|y\.dev|z\.dev|bare\.dev/);
  assert.match(t.replace(/\s+/g, ' ').trim(), /^点击 官方文档 与 或 见说明$/);
});

test('effectiveText：frontmatter/代码/行内代码/标签全剥离后只剩可译正文', () => {
  const raw = [
    '---',
    'title: "English Title"',
    '---',
    '',
    '# 标题',
    '',
    '这是中文段落，应当计入占比。',
    '',
    '```bash',
    'pip install something',
    '```',
    '',
    'Use `litellm.agent()` to run. <Callout type="info">note</Callout>',
    '[链接](https://x.dev) 文字保留。',
  ].join('\n');
  const eff = lib.effectiveText(raw);
  assert.match(eff, /标题/);
  assert.match(eff, /中文段落/);
  assert.doesNotMatch(eff, /English Title|pip install|litellm\.agent|Callout|https/);
});

test('cjkRatio 与 countEnglishParagraphs 的口径', () => {
  assert.equal(lib.cjkRatio('中文'), 1);
  assert.equal(lib.cjkRatio('abc中文'), 0.4);
  assert.equal(lib.cjkRatio('   '), null);
  // 无 CJK 且英文词 ≥8 的段落才计数；代码块先剥离
  const raw = ['One two three four five six seven eight.', '这是中文段落不算。', '', '```', 'nine ten eleven twelve thirteen fourteen fifteen', '```'].join('\n');
  assert.equal(lib.countEnglishParagraphs(raw), 1);
  assert.equal(lib.countEnglishParagraphs('short one.'), 0);
});

// ---------- 分档 ----------

test('gradePage：keep 优先，tiny/intact/half/ok 阈值边界', () => {
  assert.equal(lib.gradePage({ ratio: 0.01, effectiveChars: 500, whitelisted: true, t: T }), 'keep');
  assert.equal(lib.gradePage({ ratio: 0.0, effectiveChars: 100, whitelisted: false, t: T }), 'tiny');
  assert.equal(lib.gradePage({ ratio: null, effectiveChars: 900, whitelisted: false, t: T }), 'tiny');
  assert.equal(lib.gradePage({ ratio: 0.049, effectiveChars: 500, whitelisted: false, t: T }), 'intact');
  assert.equal(lib.gradePage({ ratio: 0.05, effectiveChars: 500, whitelisted: false, t: T }), 'half');
  assert.equal(lib.gradePage({ ratio: 0.59, effectiveChars: 500, whitelisted: false, t: T }), 'half');
  assert.equal(lib.gradePage({ ratio: 0.6, effectiveChars: 500, whitelisted: false, t: T }), 'ok');
});

// ---------- glob ----------

test('globToRegExp / matchAnyGlob：** 跨层、* 不跨 /、目录前缀语义', () => {
  assert.ok(lib.globToRegExp('changelog/**').test('changelog/a/b.md'));
  assert.ok(!lib.globToRegExp('changelog/**').test('changelog'));
  assert.ok(lib.globToRegExp('registry/*').test('registry/features'));
  assert.ok(!lib.globToRegExp('registry/*').test('registry/features/deep.md'));
  assert.ok(lib.globToRegExp('docs/**/*.md').test('docs/a/b/c.md'));
  assert.ok(!lib.globToRegExp('docs/**/*.md').test('other/a.md'));
  assert.equal(lib.matchAnyGlob('desktop/samples/x.md', ['desktop/samples/**']), 'desktop/samples/**');
  // 目录前缀语义：规则 `a` 命中 `a/b.md`
  assert.equal(lib.matchAnyGlob('a/b.md', ['a']), 'a');
  assert.equal(lib.matchAnyGlob('ab/x.md', ['a']), null);
});

// ---------- 配置校验 ----------

test('loadCoverageConfig：默认阈值合并、缺字段报错、slug 查重', () => {
  const cfg = lib.loadCoverageConfig({ sites: [{ slug: 'x', dir: 'x-cn', content: [{ root: 'docs' }] }, { slug: 'y', skip: true, reason: 'r' }] });
  assert.deepEqual(cfg.thresholds, { intactMax: 0.05, halfMax: 0.6, minChars: 120 });
  assert.equal(cfg.sites[1].content.length, 0);
  assert.throws(() => lib.loadCoverageConfig({ sites: [{ slug: 'x', dir: 'x-cn' }] }), /缺 content/);
  assert.throws(() => lib.loadCoverageConfig({ sites: [{ slug: 'a', dir: 'd', content: [{ root: 'r' }] }, { slug: 'a', dir: 'd', content: [{ root: 'r' }] }] }), /slug 重复/);
  assert.throws(() => lib.loadCoverageConfig({ sites: [{ slug: 'a', dir: 'd', content: [{ root: 'r' }] }], thresholds: { intactMax: 'x' } }), /必须是非负数字/);
});

// ---------- 文件收集与扫描（临时目录） ----------

function makeSiteTree(base, slug) {
  const dir = path.join(base, `${slug}-docs-cn`);
  mkdirSync(path.join(dir, 'docs/sub'), { recursive: true });
  mkdirSync(path.join(dir, 'docs/node_modules'), { recursive: true });
  const cn = '# 标题\n\n这是一段足够的中文正文，用来把占比推到已译档位。'.repeat(8);
  const en = 'This page is entirely English prose. ' .repeat(20) + '\n\n' + 'Another English paragraph with more than eight words in it.';
  const half = '# 半译页\n\n' + 'This page still has plenty of English paragraphs left inside the body text.\n\n' + '只有一句中文。'.repeat(10);
  writeFileSync(path.join(dir, 'docs/translated.md'), cn);
  writeFileSync(path.join(dir, 'docs/intact.md'), en);
  writeFileSync(path.join(dir, 'docs/sub/half.md'), half);
  writeFileSync(path.join(dir, 'docs/keep.md'), en);
  writeFileSync(path.join(dir, 'docs/node_modules/junk.md'), en);
  writeFileSync(path.join(dir, 'docs/tiny.md'), '短');
  return dir;
}

test('collectFiles：跳过 node_modules/隐藏目录，只收 md/mdx，相对路径排序', () => {
  const base = mkdtempSync(path.join(tmpdir(), 'cov-'));
  try {
    const dir = makeSiteTree(base, 'demo');
    const files = collectFiles(dir, 'docs');
    assert.deepEqual(files, ['intact.md', 'keep.md', 'sub/half.md', 'tiny.md', 'translated.md']);
    assert.equal(collectFiles(dir, 'nope'), null);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('scanSite：keep 白名单优先于分档；counts 齐全', () => {
  const base = mkdtempSync(path.join(tmpdir(), 'cov-'));
  try {
    makeSiteTree(base, 'demo');
    const res = scanSite(
      { slug: 'demo', dir: 'demo-docs-cn', content: [{ root: 'docs' }], keep: ['keep.md'] },
      { base, thresholds: T }
    );
    assert.equal(res.skip, undefined);
    assert.equal(res.counts.intact, 1);
    assert.equal(res.counts.half, 1);
    assert.equal(res.counts.keep, 1);
    assert.equal(res.counts.tiny, 1);
    assert.equal(res.counts.ok, 1);
    const keep = res.pages.find((p) => p.rel === 'keep.md');
    assert.equal(keep.grade, 'keep');
    assert.equal(keep.keepReason, 'keep.md');
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('runScan：内容根缺失退化为 skip 记录；未知站点报错', () => {
  const base = mkdtempSync(path.join(tmpdir(), 'cov-'));
  try {
    makeSiteTree(base, 'demo');
    const config = {
      thresholds: T,
      sites: [
        { slug: 'demo', dir: 'demo-docs-cn', content: [{ root: 'docs' }], keep: ['keep.md'] },
        { slug: 'ghost', dir: 'ghost-docs-cn', content: [{ root: 'docs' }] },
      ],
    };
    const results = runScan(config, { base, thresholds: T });
    assert.equal(results[0].counts.intact, 1);
    assert.equal(results[1].skip, true);
    assert.match(results[1].reason, /不存在/);
    assert.throws(() => runScan(config, { base, site: 'nope' }), /未知站点/);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

// ---------- 汇总渲染 ----------

test('renderReport：站点一览 / 全库合计 / 明细表截断', () => {
  const mk = (slug, counts, pages) => ({ slug, counts, pages });
  const results = [
    mk('a', { intact: 2, half: 1, ok: 3 }, [
      { rel: 'x1.md', ratio: 0.01, effectiveChars: 300, enParas: 5, grade: 'intact' },
      { rel: 'x2.md', ratio: 0.03, effectiveChars: 300, enParas: 4, grade: 'intact' },
      { rel: 'y.md', ratio: 0.3, effectiveChars: 300, enParas: 2, grade: 'half' },
    ]),
    mk('b', { ok: 1 }, [{ rel: 'z.md', ratio: 0.9, effectiveChars: 300, enParas: 0, grade: 'ok' }]),
    { slug: 'html-site', skip: true, reason: 'HTML 镜像站', counts: {}, pages: [] },
  ];
  const md = lib.renderReport(results, { maxRows: 1 });
  assert.match(md, /## 翻译覆盖率扫描报告/);
  assert.match(md, /- a — 共 6 页：intact 2 \/ half 1 \/ ok 3 \/ keep 0 \/ tiny 0/);
  assert.match(md, /- b — 共 1 页/);
  assert.match(md, /- html-site — 跳过：HTML 镜像站/);
  assert.match(md, /全库合计/);
  assert.match(md, /疑似整页未译 2/);
  assert.match(md, /\| x1\.md \| 1% \|/); // intact 按占比升序
  assert.match(md, /另 2 页略/); // maxRows=1 截断（intact 2 + half 1 → 留 1 行省 2 行）
  // b 站无 intact/half 页 → 无明细小节
  assert.ok(!md.includes('### b\n'));
});
