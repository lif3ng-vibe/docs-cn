import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveMode, parseSnapDate, parseSnapSha, normalizePagePath,
  normalizeHtml, hashHtml, extractSitemapLocs, isSitemapIndex,
  diffUrlSets, filterCheckableSites, optionLines,
  rewriteMarkedOptions, renderSummary, evaluateRunOutcome,
  classifyCompareFiles, countSyncPages, syncIssueCommand,
} from './check-upstream-lib.mjs';

test('resolveMode：check 字段优先于 repo host', () => {
  assert.equal(resolveMode({ repo: 'https://github.com/herdrdev/herdr', check: 'html' }), 'html');
  assert.equal(resolveMode({ repo: 'https://www.aihero.dev/', check: 'git' }), 'git');
});

test('resolveMode：无 check 字段按 repo host 判定', () => {
  assert.equal(resolveMode({ repo: 'https://github.com/vercel/ai' }), 'git');
  assert.equal(resolveMode({ repo: 'https://www.aihero.dev/' }), 'html');
  assert.equal(resolveMode({}), 'html');
});

test('parseSnapSha：snap 自由文本提取 7-40 位 hex', () => {
  assert.equal(parseSnapSha('main@5bdb832 2026-11-04'), '5bdb832');
  assert.equal(parseSnapSha('2026-11-09（9624a0b）'), '9624a0b');
  assert.equal(parseSnapSha('main@c1db5f9 2026-11-02'), 'c1db5f9');
  assert.equal(parseSnapSha('main@2026-10-24'), null);      // 日期 hex 串最长 4 位不误配
  assert.equal(parseSnapSha('2026-10-25'), null);
  assert.equal(parseSnapSha(''), null);
  assert.equal(parseSnapSha(undefined), null);
});

test('parseSnapDate：snap 自由文本提取日期', () => {
  assert.equal(parseSnapDate('main@5bdb832 2026-11-04'), '2026-11-04');
  assert.equal(parseSnapDate('2026-11-09（9624a0b）'), '2026-11-09');
  assert.equal(parseSnapDate('main@2026-10-24'), '2026-10-24');
  assert.equal(parseSnapDate(''), null);
});

test('normalizePagePath：去 origin/base/尾缀统一口径', () => {
  assert.equal(normalizePagePath('https://herdr.dev/docs/foo/'), 'docs/foo');
  assert.equal(normalizePagePath('https://herdr.dev/docs/foo'), 'docs/foo');
  assert.equal(normalizePagePath('https://herdr.dev/docs/foo/index.html'), 'docs/foo');
  assert.equal(normalizePagePath('https://docs.ollama.com/docs/api/', '/docs-cn/ollama/'), 'docs/api');
  assert.equal(
    normalizePagePath('https://lif3ng-vibe.github.io/docs-cn/herdr/docs/foo/', 'https://lif3ng-vibe.github.io/docs-cn/herdr/'),
    'docs/foo',
  );
  assert.equal(normalizePagePath('not a url'), null);
});

test('normalizeHtml：script/style/注释/标签全部剔除，空白折叠', () => {
  const html = '<html><head><style>.a{color:red}</style><script>var x=1;</script></head>' +
    '<body><!-- 注释 --><h1>标题</h1>  正文\t内容 </body></html>';
  assert.equal(normalizeHtml(html), '标题 正文 内容');
  assert.ok(!normalizeHtml(html).includes('var'));
});

test('hashHtml：同内容同哈希，异内容异哈希', () => {
  const a = '<p>你好 世界</p>';
  const b = '<p>你好</p><p>世界</p>'; // 归一化后同文本
  const c = '<p>别的内容</p>';
  assert.equal(hashHtml(a), hashHtml(b));
  assert.notEqual(hashHtml(a), hashHtml(c));
  assert.match(hashHtml(a), /^[0-9a-f]{64}$/);
});

test('extractSitemapLocs：普通 sitemap 与 sitemapindex', () => {
  const xml = '<?xml version="1.0"?><urlset><url><loc>https://a.dev/x</loc></url><url><loc> https://a.dev/y </loc></url></urlset>';
  assert.deepEqual(extractSitemapLocs(xml), ['https://a.dev/x', 'https://a.dev/y']);
  assert.equal(isSitemapIndex('<sitemapindex><sitemap><loc>https://a.dev/0.xml</loc></sitemap></sitemapindex>'), true);
  assert.equal(isSitemapIndex(xml), false);
});

test('diffUrlSets：集合差排序输出', () => {
  const { added, removed } = diffUrlSets(new Set(['b', 'a', 'c']), new Set(['a', 'd']));
  assert.deepEqual(added, ['b', 'c']);
  assert.deepEqual(removed, ['d']);
});

test('filterCheckableSites / optionLines：排除 en 镜像，all 置顶', () => {
  const sites = [
    { slug: 'codegraph' },
    { slug: 'openrig' },
    { slug: 'openrig-en', lang: 'en' },
  ];
  assert.deepEqual(filterCheckableSites(sites).map(s => s.slug), ['codegraph', 'openrig']);
  assert.deepEqual(optionLines(sites), ['          - all', '          - codegraph', '          - openrig']);
});

test('rewriteMarkedOptions：幂等重写标记区间，缺标记返回 null', () => {
  const wf = [
    '        options:',
    '          # CHECK_SITE_OPTIONS:BEGIN（勿手改）',
    '          - all',
    '          - old',
    '          # CHECK_SITE_OPTIONS:END',
    '',
  ].join('\n');
  const once = rewriteMarkedOptions(wf, 'CHECK_SITE_OPTIONS', ['          - all', '          - new']);
  assert.ok(once.includes('          - new'));
  assert.ok(!once.includes('old'));
  const twice = rewriteMarkedOptions(once, 'CHECK_SITE_OPTIONS', ['          - all', '          - x']);
  assert.ok(twice.includes('          - x'));
  assert.ok(!twice.includes('          - new'));
  assert.equal(rewriteMarkedOptions('no markers here', 'CHECK_SITE_OPTIONS', ['          - all']), null);
});

test('renderSummary：表格 + 折叠明细（git 形态 changed:[]+files 与 html 形态纯数组都要渲染正确）', () => {
  const md = renderSummary([
    { slug: 'a', name: 'A 站', verdict: 'clean', translatedAt: '2026-01-01', updatedAt: '2026-01-02' },
    {
      // git 站新形态：三分类数组恒定义，空 changed 是真零（不回退 files，防止全为新增文件时修改虚高）
      slug: 'b', name: 'B 站', verdict: 'updated', translatedAt: '2026-01-01', updatedAt: '2026-01-02',
      added: [], changed: [], removed: [], mdCount: 2, files: [
        { status: 'modified', filename: 'docs/x' }, { status: 'modified', filename: 'docs/y' },
      ],
    },
    {
      // changed 未定义（如旧数据/html 变体）时修改数才回退 files.length
      slug: 'e', name: 'E 站', verdict: 'updated', translatedAt: '2026-01-01', updatedAt: '2026-01-02',
      added: [], removed: [], mdCount: 2, files: [
        { status: 'modified', filename: 'docs/x' }, { status: 'modified', filename: 'docs/y' },
      ],
    },
    {
      // html 站形态：只有 added/changed/removed 数组，无 files
      slug: 'd', name: 'D 站', verdict: 'updated', translatedAt: '2026-01-01', updatedAt: '2026-01-02',
      added: ['docs/new'], changed: ['docs/z'], removed: [],
    },
    { slug: 'c', name: 'C 站', verdict: 'baseline-missing', note: '基线缺失——当前 HEAD abc1234' },
  ]);
  assert.ok(md.includes('| B 站（b） | 2026-01-01 | 2026-01-02 | 🔔 有更新 | 新增 0 · 修改 0 · 删除 0 |'));
  assert.ok(md.includes('| E 站（e） | 2026-01-01 | 2026-01-02 | 🔔 有更新 | 新增 0 · 修改 2 · 删除 0 |'));
  assert.ok(md.includes('| D 站（d） | 2026-01-01 | 2026-01-02 | 🔔 有更新 | 新增 1 · 修改 1 · 删除 0 |'));
  assert.ok(md.includes('✅ 无更新'));
  assert.ok(md.includes('⚠️ 基线缺失'));
  assert.ok(md.includes('<details>'));
  assert.ok(md.includes('modified  docs/x'));
});

test('evaluateRunOutcome：任一 clean/updated 即绿', () => {
  assert.equal(evaluateRunOutcome([{ verdict: 'clean' }]), 'ok');
  assert.equal(evaluateRunOutcome([{ verdict: 'error' }, { verdict: 'updated' }]), 'ok');
  assert.equal(evaluateRunOutcome([{ verdict: 'error' }, { verdict: 'baseline-missing' }]), 'fail');
  assert.equal(evaluateRunOutcome([]), 'fail');
});

test('classifyCompareFiles：renamed 旧路径进 removed，copied 归 changed', () => {
  const r = classifyCompareFiles([
    { status: 'added', filename: 'a.md' },
    { status: 'removed', filename: 'b.md' },
    { status: 'modified', filename: 'c.md' },
    { status: 'renamed', filename: 'd-new.md', previous_filename: 'd-old.md' },
    { status: 'copied', filename: 'e.md' },
    { status: 'changed', filename: 'f.md' },
  ]);
  assert.deepEqual(r.added, ['a.md']);
  assert.deepEqual(r.changed.sort(), ['c.md', 'd-new.md', 'e.md', 'f.md']);
  assert.deepEqual(r.removed.sort(), ['b.md', 'd-old.md']);
});

test('countSyncPages：git 站 md 过滤 / html 站原样 / removed 不计', () => {
  assert.equal(countSyncPages({ mode: 'git', added: ['a.md', 'b.ts'], changed: ['c.mdx', 'd.ts'] }), 2);
  assert.equal(countSyncPages({ mode: 'git', added: [], changed: [], removed: ['gone.md'] }), 0);
  assert.equal(countSyncPages({ mode: 'html', added: ['x', 'y'], changed: ['z'] }), 3);
  assert.equal(countSyncPages(null), 0);
});

test('syncIssueCommand：一键开单命令含 label/标题/正文转义', () => {
  const cmd = syncIssueCommand({ slug: 'handy', name: "Handy's 文档" });
  assert.ok(cmd.startsWith('gh issue create -R lif3ng-vibe/docs-cn --label sync -t '));
  assert.ok(cmd.includes(`$'[sync] Handy\\'s 文档'`));
  assert.ok(cmd.includes(`-b $'### 站点 slug\\n\\nhandy\\n\\n### 上线方式\\n\\n自动合并上线'`));
  const cmd2 = syncIssueCommand({ slug: 'handy', name: 'Handy' }, 'other/repo');
  assert.ok(cmd2.startsWith('gh issue create -R other/repo '));
});

test('rewriteMarkedOptions：marker 参数化（CHECK/SYNC 两个标记名都能重写）', () => {
  const wf = ['        options:', '          # SYNC_SITE_OPTIONS:BEGIN', '          - old', '          # SYNC_SITE_OPTIONS:END', ''].join('\n');
  const once = rewriteMarkedOptions(wf, 'SYNC_SITE_OPTIONS', ['        - handy', '        - ollama']);
  assert.ok(once.includes('        - handy'));
  assert.ok(!once.includes('old'));
  assert.equal(rewriteMarkedOptions(wf, 'CHECK_SITE_OPTIONS', ['          - all']), null);
});
