import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as lib from './trending-scan-lib.mjs';

// ---- fixture：仿真实 trending article 结构（h2 带 hydro 属性 + repo octicon + p.col-9 + 语言 + stargazers + 期 star 数）----
const article = (owner, name, { desc = 'A demo tool', lang = 'Python', stars = '15,773', period = '1,251 stars today' } = {}) => `
<article class="Box-row">
  <div class="float-right d-flex"><a href="/login?return_to=%2F${owner}%2F${name}" aria-label="You must be signed in to star a repository" class="tooltipped btn-sm btn">Star</a></div>
  <h2 class="h3 lh-condensed"><a data-hydro-click="{&quot;event_type&quot;:&quot;explore.click&quot;,&quot;payload&quot;:{&quot;originating_url&quot;:&quot;https://github.com/trending?since=daily&quot;}}" href="/${owner}/${name}" class="Link"><svg class="octicon octicon-repo mr-1"></svg><span data-view-component="true" class="d-inline-block"><strong>${name}</strong></span></a></h2>
  <p class="col-9 color-fg-muted my-1 pr-4">${desc}</p>
  ${lang ? `<div class="d-flex"><span itemprop="programmingLanguage">${lang}</span></div>` : ''}
  <div class="d-flex"><a href="/${owner}/${name}/stargazers" class="Link--muted d-inline-block mr-3"><svg class="octicon octicon-star"></svg>${stars}</a><a href="/${owner}/${name}/forks" class="Link--muted d-inline-block mr-3">fork</a><span class="d-inline-block float-sm-right">${period}</span></div>
</article>`;

const TRENDING_HTML = `<main>${article('stablyai', 'orca', { desc: 'Cross git worktree agent orchestrator &amp; desktop app' })}${article('someone', 'zh-docs-repo', { desc: 'A tool', lang: '', stars: '1,004', period: '892 stars this week' })}</main>`;

test('decodeEntities：命名实体 + 数字实体 + 嵌套 &amp;', () => {
  assert.equal(lib.decodeEntities('a &amp; b &lt;x&gt; &quot;q&quot; &#39;p&#39; &#x4e2d;&#25991;'), 'a & b <x> "q" \'p\' 中文');
});

test('repoKey：URL / full_name / git@ / .git / 大小写 → 归一 owner/name', () => {
  assert.equal(lib.repoKey('https://github.com/stablyai/orca'), 'stablyai/orca');
  assert.equal(lib.repoKey('https://github.com/AgentContext/AnyContext.git'), 'agentcontext/anycontext');
  assert.equal(lib.repoKey('git@github.com:Foo/Bar'), 'foo/bar');
  assert.equal(lib.repoKey('stablyai/orca'), 'stablyai/orca');
  assert.equal(lib.repoKey('https://github.com/stablyai/orca/tree/main/docs'), 'stablyai/orca');
  assert.equal(lib.repoKey(''), '');
  assert.equal(lib.repoKey(null), '');
});

test('parseTrendingHtml：article → repo 字段全量 + period 判定；畸形/空 HTML 不抛错', () => {
  const { repos, period } = lib.parseTrendingHtml(TRENDING_HTML);
  assert.equal(period, 'daily');
  assert.deepEqual(repos.map((r) => r.full_name), ['stablyai/orca', 'someone/zh-docs-repo']);
  assert.equal(repos[0].url, 'https://github.com/stablyai/orca');
  assert.equal(repos[0].desc, 'Cross git worktree agent orchestrator & desktop app');
  assert.equal(repos[0].language, 'Python');
  assert.equal(repos[0].stars, 15773);
  assert.equal(repos[0].periodStars, 1251);
  assert.equal(repos[1].language, '');
  assert.equal(repos[1].period, undefined); // 不存在该字段，防手滑
  assert.equal(repos[1].stars, 1004);
  assert.equal(lib.parseTrendingHtml('').repos.length, 0);
  assert.equal(lib.parseTrendingHtml('<html>完全改版的页面</html>').period, null);
});

test('parseTrendingHtml：period 随 since 误配时按页面实际标注（weekly）', () => {
  const { period } = lib.parseTrendingHtml(article('a', 'b', { period: '2,000 stars this week' }));
  assert.equal(period, 'weekly');
});

// ---- sites.json 对账（用真实账本）----
test('indexSitesByRepo：真实 sites.json GitHub 仓入索引；一仓多站合并（orca + orca-mirror）；非 GitHub repo 字段安全跳过', () => {
  const sites = JSON.parse(readFileSync(new URL('../sites.json', import.meta.url), 'utf8'));
  const map = lib.indexSitesByRepo(sites);
  assert.ok(map.size >= 30, `站点仓库索引应有 30+，实际 ${map.size}`);
  const orca = map.get('stablyai/orca');
  assert.ok(orca, 'orca 仓应对账命中');
  assert.deepEqual(orca.slugs, ['orca', 'orca-mirror']);
  // repo 字段是 GitHub 仓的条目全部入索引；闭源站（repo=站点地址）归一为 '' 跳过，不脏索引
  for (const s of sites) {
    const key = lib.repoKey(s.repo);
    assert.ok(key === '' || /^[a-z0-9-]+\/[a-z0-9._-]+$/.test(key), `sites.json repo 字段异常：${s.repo} → ${key}`);
    if (key) assert.ok(map.has(key), `${s.repo} 应在索引里`);
  }
  // 至少有一个闭源站 repo 非空但非 GitHub——保证该分支被真实账本覆盖
  assert.ok(sites.some((s) => s.repo && lib.repoKey(s.repo) === ''), '账本里应有非 GitHub repo 字段的站（闭源站）');
});

// ---- zh 证据判定 ----
test('classifyTreeZh：README.zh-CN / docs/zh / i18n/zh_Hans / *.zh.md / 顶层 zh 目录命中；非 zh 不误报', () => {
  const paths = [
    'README.md',
    'README.zh-CN.md',
    'docs/zh/index.md',
    'i18n/zh_Hans/docusaurus.json',
    'guide/intro.zh.md',
    'zh/getting-started.md',
    'docs/es/tutorial.md',
    'README.es.md',
    'packages/zhonga-utils/src/index.ts',
    'locales/en.json',
  ];
  const hits = lib.classifyTreeZh(paths);
  assert.ok(hits.includes('README.zh-CN.md'));
  assert.ok(hits.includes('docs/zh/index.md'));
  assert.ok(hits.includes('i18n/zh_Hans/docusaurus.json'));
  assert.ok(hits.includes('guide/intro.zh.md'));
  assert.ok(hits.includes('zh/getting-started.md'));
  assert.equal(hits.length, 5, `不应误报：${hits.join(', ')}`);
});

test('classifyHomepageZh：/zh/ 路径与 .cn 域名是弱信号；普通 URL / 非法 URL 不报', () => {
  assert.match(lib.classifyHomepageZh('https://x.dev/zh/guide'), /zh 段/);
  assert.match(lib.classifyHomepageZh('https://example.cn/docs'), /域名 \.cn/);
  assert.equal(lib.classifyHomepageZh('https://x.dev/docs'), null);
  assert.equal(lib.classifyHomepageZh('https://x.dev/zhongwen'), null); // zhongwen ≠ zh 段
  assert.equal(lib.classifyHomepageZh('not a url'), null);
  assert.equal(lib.classifyHomepageZh(''), null);
});

test('findZhEvidence：树证据 + 简介中文 + homepage 信号三路汇总，空数组 = 无证据', () => {
  const ev = lib.findZhEvidence({ treePaths: ['README.zh-TW.md'], description: '一个中文项目', homepage: 'https://x.dev/zh/' });
  assert.equal(ev.length, 3);
  assert.ok(ev.some((e) => e.includes('README.zh-TW.md')));
  assert.ok(ev.includes('简介含中文'));
  assert.equal(lib.findZhEvidence({ treePaths: ['README.md'], description: 'english only', homepage: 'https://x.dev' }).length, 0);
});

test('classifyRepo：判定优先级 collected > upstream-zh > unknown > no-zh', () => {
  assert.equal(lib.classifyRepo({ collected: true }), 'collected');
  assert.equal(lib.classifyRepo({ collected: false, zhEvidence: ['`README.zh.md`'] }), 'upstream-zh');
  assert.equal(lib.classifyRepo({ collected: false, treeTruncated: true }), 'unknown');
  assert.equal(lib.classifyRepo({ collected: false, apiError: '403' }), 'unknown');
  assert.equal(lib.classifyRepo({ collected: false }), 'no-zh');
});

// ---- 文档形态探测 ----
test('detectDocsForm：引擎特征文件 → docs-site；astro 需 src/content/docs 组合；next 需 docs 内容组合', () => {
  assert.deepEqual(lib.detectDocsForm(['docusaurus.config.ts', 'docs/intro.md']), { form: 'docs-site', engine: 'Docusaurus' });
  assert.deepEqual(lib.detectDocsForm(['docs/.vitepress/config.mts']), { form: 'docs-site', engine: 'VitePress' });
  assert.deepEqual(lib.detectDocsForm(['astro.config.mjs', 'src/content/docs/guide.md']), { form: 'docs-site', engine: 'Starlight(Astro)' });
  assert.deepEqual(lib.detectDocsForm(['next.config.mjs', 'content/docs/a.mdx']), { form: 'docs-site', engine: 'Nextra/Fumadocs(Next)' });
  // astro 无内容目录 / next 无 docs 内容 → 不定性为引擎
  assert.equal(lib.detectDocsForm(['astro.config.mjs', 'src/pages/index.astro']).engine, null);
  assert.equal(lib.detectDocsForm(['next.config.mjs', 'app/page.tsx']).engine, null);
  assert.deepEqual(lib.detectDocsForm(['mkdocs.yml', 'docs/index.md']), { form: 'docs-site', engine: 'MkDocs' });
});

test('detectDocsForm：docs 目录 / README 即文档 / 无文档 三档回落', () => {
  assert.deepEqual(lib.detectDocsForm(['docs/intro.md', 'src/main.rs']), { form: 'docs-dir', engine: null });
  assert.deepEqual(lib.detectDocsForm(['README.md', 'main.py']), { form: 'readme-only', engine: null });
  assert.deepEqual(lib.detectDocsForm(['src/main.py', 'Cargo.toml']), { form: 'none', engine: null });
});

// ---- 锚点与历史解析 ----
test('锚点生成：daily / weekly / repo', () => {
  assert.equal(lib.dailyAnchor('2026-12-31'), '<!-- trending-scan:2026-12-31 -->');
  assert.equal(lib.weeklyAnchor('2026-W01'), '<!-- trending-weekly:2026-W01 -->');
  assert.equal(lib.repoAnchor('a/b', 'no-zh'), '<!-- trending-repo:a/b verdict=no-zh -->');
});

test('parseScanHistory：按 daily anchor 聚日、repo anchor 聚仓；weekly 帖与无 anchor 帖不参与', () => {
  const bodies = [
    ['<!-- trending-scan:2026-12-30 -->', '正文', lib.repoAnchor('a/one', 'no-zh'), lib.repoAnchor('a/two', 'upstream-zh')].join('\n'),
    ['<!-- trending-scan:2026-12-31 -->', lib.repoAnchor('a/one', 'no-zh')].join('\n'),
    lib.weeklyAnchor('2026-W01') + '\n周度评估帖', // 无 daily anchor → 忽略
    '普通讨论评论', // 忽略
  ];
  const h = lib.parseScanHistory(bodies);
  assert.deepEqual(h.dates, ['2026-12-30', '2026-12-31']);
  assert.deepEqual(h.byRepo.get('a/one'), [
    { date: '2026-12-30', verdict: 'no-zh' },
    { date: '2026-12-31', verdict: 'no-zh' },
  ]);
  assert.deepEqual(h.byRepo.get('a/two'), [{ date: '2026-12-30', verdict: 'upstream-zh' }]);
  assert.equal(h.byRepo.size, 2);
  assert.equal(lib.latestVerdictOf(h, 'a/one'), 'no-zh');
  assert.equal(lib.latestVerdictOf(h, 'a/two'), 'upstream-zh');
  assert.equal(lib.latestVerdictOf(h, 'a/none'), null);
});

test('isoWeekOf：跨年归属与 53 周年', () => {
  assert.equal(lib.isoWeekOf('2026-01-01'), '2026-W01'); // 周四
  assert.equal(lib.isoWeekOf('2025-12-30'), '2026-W01'); // 2025-12-30 属 2026 第 1 周
  assert.equal(lib.isoWeekOf('2026-12-31'), '2026-W53'); // 2026 有 53 个 ISO 周
  assert.equal(lib.isoWeekOf('2024-12-30'), '2025-W01');
});

test('streakDays：逐日连续累计、断档清零、无记录为 0', () => {
  const mk = (dates) => dates.map((date) => ({ date, verdict: 'no-zh' }));
  assert.equal(lib.streakDays(mk(['2026-12-29', '2026-12-30', '2026-12-31']), '2026-12-31'), 3);
  assert.equal(lib.streakDays(mk(['2026-12-28', '2026-12-30', '2026-12-31']), '2026-12-31'), 2); // 28→29 断档
  assert.equal(lib.streakDays(mk(['2026-12-30']), '2026-12-31'), 0); // 最近扫描日（31）不在榜 → 当前连击 0
  assert.equal(lib.streakDays([], '2026-12-31'), 0);
  assert.equal(lib.streakDays(mk(['2026-12-31']), null), 0);
});

test('firstSeenOf：多条记录取最早日期', () => {
  assert.equal(lib.firstSeenOf([{ date: '2026-12-05' }, { date: '2026-12-01' }]), '2026-12-01');
  assert.equal(lib.firstSeenOf([]), null);
});

// ---- 周度候选 ----
test('pickWeeklyCandidates：7 天窗口过滤 + verdict 过滤 + star 降序 + 连击/首见字段', () => {
  const bodies = [
    // 候选 a/hot：3 天连报；a/old：8 天前（窗口外）；a/mid：🟡 不入候选
    ['<!-- trending-scan:2026-12-24 -->', lib.repoAnchor('a/old', 'no-zh'), lib.repoAnchor('a/mid', 'upstream-zh')].join('\n'),
    ['<!-- trending-scan:2026-12-29 -->', lib.repoAnchor('a/hot', 'no-zh')].join('\n'),
    ['<!-- trending-scan:2026-12-30 -->', lib.repoAnchor('a/hot', 'no-zh')].join('\n'),
    ['<!-- trending-scan:2026-12-31 -->', lib.repoAnchor('a/hot', 'no-zh'), lib.repoAnchor('a/mid', 'upstream-zh')].join('\n'),
  ];
  const h = lib.parseScanHistory(bodies);
  const meta = new Map([['a/hot', { desc: 'hot repo', stars: 900, language: 'Go' }], ['a/old', { stars: 500 }]]);
  const cands = lib.pickWeeklyCandidates(h, { today: '2026-12-31', windowDays: 7, reposMeta: meta });
  assert.deepEqual(cands.map((c) => c.repo), ['a/hot']);
  assert.equal(cands[0].stars, 900);
  assert.equal(cands[0].lastSeen, '2026-12-31');
  assert.equal(cands[0].firstSeen, '2026-12-29');
  assert.equal(cands[0].streakDays, 3);
  assert.equal(cands[0].daysInWindow, 3);
  assert.equal(cands[0].url, 'https://github.com/a/hot');
});

// ---- 渲染 ----
const reportItems = (extra = {}) => [
  { repo: 'new/red', verdict: 'no-zh', stars: 100, periodStars: 50, desc: 'new candidate', language: 'Rust', docForm: 'readme-only', homepage: 'https://x.dev', homepageStatus: 200, repeat: false, ...extra },
  { repo: 'rep/loved', verdict: 'no-zh', stars: 200, desc: 'still hot', language: 'Go', docForm: 'docs-site', engine: 'VitePress', repeat: true, streakDays: 3, firstSeen: '2026-12-29' },
  { repo: 'zh/has', verdict: 'upstream-zh', stars: 300, zhEvidence: ['`README.zh-CN.md`', '简介含中文'] },
  { repo: 'unk/now', verdict: 'unknown', stars: 400, unknownReason: 'git 树截断（>100k 条目）' },
  { repo: 'col/lected', verdict: 'collected', stars: 500 },
];

test('renderDailyReport：四档分区 + 连击标注 + 统计行 + repo anchor 全覆盖', () => {
  const siteMap = new Map([['col/lected', { slugs: ['orca', 'orca-mirror'] }]]);
  const md = lib.renderDailyReport({
    date: '2026-12-31',
    source: 'trending-html',
    since: 'daily',
    limit: 25,
    minStars: 0,
    items: reportItems(),
    siteMap,
  });
  assert.ok(md.startsWith('<!-- trending-scan:2026-12-31 -->'));
  assert.ok(md.includes('🔴 无中文文档且未收录（今日新增'));
  assert.ok(md.includes('🔁 持续上榜（本月已报过，紧凑重列）'));
  assert.ok(md.includes('已连续 3 天')); // 持续上榜紧凑行标注连击
  assert.ok(md.includes('文档形态：README 即文档'));
  assert.ok(md.includes('证据：`README.zh-CN.md`、简介含中文'));
  assert.ok(md.includes('git 树截断'));
  assert.ok(md.includes('本库已收录：`orca` / `orca-mirror`'));
  assert.ok(md.includes('✅ 已收录 1 · 🟡 上游自带中文 1 · ⚪ 未确定 1'));
  // 每仓一行 anchor，且 anchor 数 = repo 数
  const anchors = [...md.matchAll(/<!-- trending-repo:([^\s>]+) verdict=([a-z-]+) -->/g)];
  assert.deepEqual(anchors.map((m) => m[1]), ['new/red', 'rep/loved', 'zh/has', 'unk/now', 'col/lected']);
  // 裸 URL 纪律：markdown 链接形态，非链接裸 URL 不出现（href 外无裸 https://）
  assert.ok(!/(?<![(\[])(?<!\]\()https:\/\/github\.com\/(?!new\/red|rep\/loved|zh\/has|unk\/now|col\/lected)/.test(md));
});

test('renderDailyReport：无新增 🔴 时出「今日无新增」占位；fallback 来源标注 Search API', () => {
  const md = lib.renderDailyReport({
    date: '2027-01-01',
    source: 'search-fallback',
    since: 'daily',
    limit: 25,
    minStars: 0,
    items: [{ repo: 'zh/has', verdict: 'upstream-zh', stars: 1, zhEvidence: ['简介含中文'] }],
    siteMap: new Map(),
  });
  assert.ok(md.includes('今日无新增 🔴 候选'));
  assert.ok(md.includes('GitHub Search API](https://docs.github.com/rest/search/search)（兜底'));
  assert.ok(md.includes('新爆仓而非全榜热仓'));
});

test('renderNoNew：一句总结 + 持续上榜紧凑列（带 anchor 更新连击）；零候选退化为单行', () => {
  const repeats = [{ repo: 'rep/loved', stars: 200, docForm: 'docs-site', engine: 'VitePress', streakDays: 4 }];
  const md = lib.renderNoNew({ date: '2027-01-01', audited: 11, source: 'trending-html', repeats });
  assert.ok(md.startsWith('<!-- trending-scan:2027-01-01 -->'));
  assert.ok(md.includes('今日无新增（已对账 11 仓；持续上榜 1 仓）'));
  assert.ok(md.includes('<!-- trending-repo:rep/loved verdict=no-zh -->'));
  assert.ok(md.includes('已连续 4 天'));
  const empty = lib.renderNoNew({ date: '2027-01-02', audited: 9, source: 'trending-html' });
  assert.equal([...empty.matchAll(/trending-repo:/g)].length, 0);
  assert.ok(empty.includes('持续上榜 0 仓'));
});

test('renderFailure / renderIssueTitle / renderIssueBody：失败可见 + 月度首楼口径说明', () => {
  const fail = lib.renderFailure({ date: '2026-12-31', error: 'HTTP 503: trending 改版', stage: '抓取 trending 页' });
  assert.ok(fail.includes('<!-- trending-scan-failed:2026-12-31 -->'));
  assert.ok(fail.includes('HTTP 503'));
  assert.equal(lib.renderIssueTitle('2026-12'), 'Trending 扫描月报 2026-12');
  const body = lib.renderIssueBody('2026-12');
  for (const kw of ['✅', '🟡', '⚪', '🔴', 'trending-scan:YYYY-MM-DD', 'trending-weekly:YYYY-Www', '不自动打']) {
    assert.ok(body.includes(kw), `月度 issue 正文应含 ${kw}`);
  }
  // 裸 URL 纪律：正文 URL 一律 Markdown 链接
  assert.ok(!/(?<!\]\()https?:\/\/(?!docs\.github\.com)/.test(body.replace(/\]\((https?:\/\/[^)]+)\)/g, '')));
});

test('searchReposQuery + mapSearchResults：兜底查询编码与结果映射', () => {
  const path = lib.searchReposQuery({ sinceDate: '2026-12-24', minStars: 100, perPage: 25 });
  assert.ok(path.startsWith('search/repositories?'));
  assert.ok(path.includes('created%3A%3E2026-12-24'));
  assert.ok(path.includes('stars%3A%3E100'));
  assert.ok(path.includes('sort=stars'));
  const mapped = lib.mapSearchResults({
    items: [{ full_name: 'x/y', html_url: 'https://github.com/x/y', description: 'd', language: 'TS', stargazers_count: 1234 }],
  });
  assert.equal(mapped.period, 'search-fallback');
  assert.equal(mapped.repos[0].stars, 1234);
  assert.equal(mapped.repos[0].periodStars, null);
  assert.equal(lib.mapSearchResults({}).repos.length, 0);
});
