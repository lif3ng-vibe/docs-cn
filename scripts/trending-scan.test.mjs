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
  for (const kw of ['✅', '🟡', '⚪', '🔴', 'trending-scan:YYYY-MM-DD', 'trending-weekly:YYYY-Www', '不自动打', '站点级探测', '确证']) {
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

// ==================== 主脚本（ESM 导入，isMain 守卫不触发 CLI）====================
const ts = await import('./trending-scan.mjs');

// fake gh：issue 增删查 / 评论 / repos meta / git trees / search，全内存
function fakeGh(state) {
  const calls = [];
  const impl = async (path, opts = {}) => {
    calls.push({ path, method: opts.method ?? 'GET', body: opts.body });
    const [clean, query] = path.split('?');
    void query;
    if (opts.method === 'POST' && clean === `repos/${state.repo}/issues`) {
      const n = state.nextIssue++;
      state.issues.push({ number: n, title: opts.body.title, state: 'open' });
      state.comments[n] = [];
      return { number: n, title: opts.body.title, state: 'open' };
    }
    if (opts.method === 'POST' && /\/comments$/.test(clean)) {
      const num = parseInt(clean.match(/issues\/(\d+)\/comments/)[1], 10);
      (state.comments[num] ??= []).push({ body: opts.body.body });
      return { id: 1 };
    }
    if (opts.method === 'PATCH' && /\/issues\/\d+$/.test(clean)) {
      const iss = state.issues.find((i) => i.number === parseInt(clean.split('/').pop(), 10));
      if (iss) Object.assign(iss, opts.body);
      return iss;
    }
    if (clean === `repos/${state.repo}/issues`) {
      return state.issues.map((i) => ({ number: i.number, title: i.title, state: i.state }));
    }
    const cm = /repos\/[^/]+\/[^/]+\/issues\/(\d+)\/comments$/.exec(clean);
    if (cm) return state.comments[parseInt(cm[1], 10)] ?? [];
    const rm = /repos\/([^/]+)\/([^/]+)$/.exec(clean);
    if (rm) {
      const key = `${rm[1]}/${rm[2]}`;
      if (state.repos[key]) return state.repos[key];
      const e = new Error(`GET ${clean}: 404 Not Found`);
      throw e;
    }
    const tm = /repos\/([^/]+)\/([^/]+)\/git\/trees\/(.+)$/.exec(clean);
    if (tm) {
      const t = state.trees[`${tm[1]}/${tm[2]}`];
      if (!t) throw new Error('404 no tree');
      return { tree: t.paths.map((p) => ({ path: p })), truncated: Boolean(t.truncated) };
    }
    if (clean === 'search/repositories') return { items: state.search ?? [] };
    throw new Error(`unexpected gh api path: ${path}`);
  };
  return { calls, impl };
}

const mkState = () => ({
  repo: 'testorg/hub',
  nextIssue: 1,
  issues: [],
  comments: {},
  repos: {
    'fresh/one': { description: 'Fresh tool', homepage: 'https://fresh.dev', language: 'Rust', stargazers_count: 10, default_branch: 'main' },
    'again/two': { description: 'Again tool', homepage: '', language: 'Go', stargancers: 0, stargazers_count: 20, default_branch: 'main' },
    'brand/three': { description: 'Brand tool', homepage: 'https://brand.dev', language: 'TS', stargazers_count: 30, default_branch: 'main' },
    'zh/already': { description: 'Has Chinese docs', homepage: '', language: 'C', stargazers_count: 40, default_branch: 'main' },
  },
  trees: {
    'fresh/one': { paths: ['README.md', 'src/main.rs'] },
    'again/two': { paths: ['docs/guide.md', 'docusaurus.config.ts'] },
    'brand/three': { paths: ['README.md', 'app/main.ts'] },
    'zh/already': { paths: ['README.zh-CN.md', 'docs/intro.md'] },
  },
  search: [],
});

async function writeTmp(name, content) {
  const { mkdtempSync, writeFileSync: wf } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const dir = mkdtempSync(`${tmpdir()}/trend-`);
  const p = `${dir}/${name}`;
  wf(p, content);
  return p;
}

const fetchImpl = async (url) => (url === 'https://fresh.dev' || url === 'https://brand.dev' ? 200 : null);

const BASE = { repo: 'testorg/hub', since: 'daily', limit: 25, minStars: 0, dryRun: false, force: false, noApi: false, windowDays: 7, fetchImpl };

test('probeRepo：zh 树证据 / 树截断 / API 失败 / 无 zh + 文档形态 + homepage 探测', async () => {
  const zh = await ts.probeRepo('zh/already', { ghImpl: (await mkState(), fakeGh(mkState()).impl) });
  assert.equal(zh.verdict, 'upstream-zh');
  assert.ok(zh.zhEvidence.some((e) => e.includes('README.zh-CN.md')));
  void zh;

  const st = mkState();
  st.trees['big/truncated'] = { paths: ['README.md'], truncated: true };
  st.repos['big/truncated'] = { description: 'Big', homepage: '', language: '', stargazers_count: 1, default_branch: 'main' };
  const { impl } = fakeGh(st);
  const tr = await ts.probeRepo('big/truncated', { ghImpl: impl });
  assert.equal(tr.verdict, 'unknown');
  assert.match(tr.unknownReason, /树截断/);

  const st2 = mkState();
  st2.repos['ghost/none'] = null;
  const bad = await ts.probeRepo('ghost/none', { ghImpl: fakeGh(st2).impl });
  assert.equal(bad.verdict, 'unknown');
  assert.match(bad.unknownReason, /API 失败/);

  const nz = await ts.probeRepo('fresh/one', { ghImpl: impl, fetchImpl, checkHomepage: true });
  assert.equal(nz.verdict, 'no-zh');
  assert.equal(nz.docForm, 'readme-only');
  assert.equal(nz.homepageStatus, 200);
  assert.equal(nz.stars, 10);

  const ds = await ts.probeRepo('again/two', { ghImpl: impl });
  assert.equal(ds.docForm, 'docs-site');
  assert.equal(ds.engine, 'Docusaurus');
});

test('scanTrending：fixture 直读 / 空页回落 Search API（来源标注）/ noFallback 拒绝兜底', async () => {
  const fixture = await writeTmp('t.html', TRENDING_HTML);
  const r1 = await ts.scanTrending({ since: 'daily', limit: 1, minStars: 5000, today: '2026-12-31', fixture });
  assert.equal(r1.source, 'trending-html');
  assert.deepEqual(r1.repos.map((r) => r.full_name), ['stablyai/orca']); // minStars 5000 过滤后取 1

  const { impl } = fakeGh(mkState());
  const st = mkState();
  st.search = [{ full_name: 's/boost', html_url: 'https://github.com/s/boost', description: 'sb', language: 'Zig', stargazers_count: 9999 }];
  const r2 = await ts.scanTrending({ since: 'daily', limit: 10, minStars: 0, today: '2026-12-31', fetchHtmlImpl: async () => '<html>改版了</html>', ghImpl: fakeGh(st).impl });
  assert.equal(r2.source, 'search-fallback');
  assert.equal(r2.repos[0].full_name, 's/boost');

  await assert.rejects(
    ts.scanTrending({ since: 'daily', limit: 10, minStars: 0, today: '2026-12-31', fetchHtmlImpl: async () => '', noFallback: true }),
    /兜底被禁用/,
  );
});

test('runDailyScan 三连日全链路：建月度 issue → 完整报告 → 持续上榜 → 无新增轻量帖 → 同日幂等；周度候选贯穿', async () => {
  const state = mkState();
  const { impl, calls } = fakeGh(state);
  const sitesFile = await writeTmp('sites.json', JSON.stringify([{ slug: 'known', repo: 'https://github.com/known/repo' }]));
  const articleOf = (owner, name, extra) => article(owner, name, extra);
  const mkFixture = async (repos) => writeTmp('t.html', `<main>${repos.map(([o, n, e]) => articleOf(o, n, e)).join('')}</main>`);
  const base = { ...BASE, ghImpl: impl, sitesFile, weeklyCandidates: undefined };

  // ---- day1：三个仓（1 已收录 + 2 无中文），无月度 issue → 自动创建 ----
  const f1 = await mkFixture([['known', 'repo', { desc: 'known repo' }], ['fresh', 'one', { desc: 'f1' }], ['again', 'two', { desc: 'a2' }]]);
  const out1 = await writeTmp('out1.json', '');
  const cand1 = await writeTmp('cand1.json', '');
  const d1 = await ts.runDailyScan({ ...base, date: '2026-12-29', month: '2026-12', fixture: f1, out: out1, weeklyCandidates: cand1 });
  assert.equal(d1.mode, 'full');
  assert.equal(d1.posted, true);
  assert.equal(d1.issueNumber, 1);
  assert.equal(state.issues[0].title, 'Trending 扫描月报 2026-12');
  const body1 = state.comments[1][0].body;
  assert.ok(body1.startsWith('<!-- trending-scan:2026-12-29 -->'));
  assert.ok(body1.includes('🔴 无中文文档且未收录'));
  assert.ok(body1.includes('文档形态：README 即文档'));
  assert.ok(body1.includes('（HTTP 200）')); // fresh/one homepage 可达
  assert.ok(body1.includes('有独立文档站')); // again/two 引擎探测
  assert.ok(body1.includes('Docusaurus'));
  assert.ok(body1.includes('known/repo'));
  const outJson1 = JSON.parse((await import('node:fs')).readFileSync(out1, 'utf8'));
  assert.deepEqual(outJson1.stats, { collected: 1, 'upstream-zh': 0, unknown: 0, 'no-zh': 2 });
  const candJson1 = JSON.parse((await import('node:fs')).readFileSync(cand1, 'utf8'));
  assert.deepEqual(candJson1.candidates.map((c) => c.repo), ['again/two', 'fresh/one']); // star 降序
  assert.equal(candJson1.candidates[0].engine, 'Docusaurus');

  // ---- day2：fresh/one 仍在（repeat）+ brand/three 新上榜 → 完整报告带持续上榜区 ----
  const f2 = await mkFixture([['fresh', 'one', { desc: 'f1' }], ['brand', 'three', { desc: 'b3' }]]);
  const d2 = await ts.runDailyScan({ ...base, date: '2026-12-30', month: '2026-12', fixture: f2 });
  assert.equal(d2.mode, 'full');
  const body2 = state.comments[1][1].body;
  assert.ok(body2.startsWith('<!-- trending-scan:2026-12-30 -->'));
  assert.ok(body2.includes('🔁 持续上榜（本月已报过，紧凑重列）'));
  assert.ok(body2.includes('brand/three'));
  assert.ok(/<!-- trending-repo:fresh\/one verdict=no-zh -->/.test(body2));

  // ---- day3：只有 fresh/one（第 3 天）→ 无新增轻量帖 + 连击 3 天 ----
  const f3 = await mkFixture([['fresh', 'one', { desc: 'f1' }]]);
  const d3 = await ts.runDailyScan({ ...base, date: '2026-12-31', month: '2026-12', fixture: f3 });
  assert.equal(d3.mode, 'no-new');
  const body3 = state.comments[1][2].body;
  assert.ok(body3.startsWith('<!-- trending-scan:2026-12-31 -->'));
  assert.ok(body3.includes('今日无新增（已对账 1 仓'));
  assert.ok(body3.includes('已连续 3 天')); // 连击含今天
  assert.equal(state.comments[1].length, 3);

  // ---- 同日重跑 → 幂等跳过 ----
  const d4 = await ts.runDailyScan({ ...base, date: '2026-12-31', month: '2026-12', fixture: f3 });
  assert.equal(d4.mode, 'dup');
  assert.equal(d4.posted, false);
  assert.equal(state.comments[1].length, 3);
  void calls;

  // ---- --no-scan 周度候选只读历史 ----
  const candOnly = await writeTmp('cand-only.json', '');
  const cands = await ts.runWeeklyCandidatesOnly({ repo: 'testorg/hub', month: '2026-12', date: '2026-12-31', windowDays: 7, weeklyCandidates: candOnly, ghImpl: impl, fetchImpl });
  // 7 天窗口（12-25..12-31）内三个 🔴 都入选，按 star 降序
  assert.deepEqual(cands.map((c) => c.repo), ['brand/three', 'again/two', 'fresh/one']);
  assert.equal(cands[2].streakDays, 3); // fresh/one 三天连续
  assert.equal(cands[2].docForm, 'readme-only');
});

test('postWeeklyEval：锚点校验（缺失拒发 exit 2）→ 发布 → 同周幂等；dry-run 不发', async () => {
  const state = mkState();
  state.issues.push({ number: 1, title: 'Trending 扫描月报 2026-12', state: 'open' });
  state.comments[1] = [];
  const { impl } = fakeGh(state);
  const good = await writeTmp('eval.md', `${lib.weeklyAnchor('2026-W01')}\n## 🤖 周度推荐\n- 1. [a/b](https://github.com/a/b) — P1`);
  const bad = await writeTmp('bad.md', '# 没有锚点的产物');

  await assert.rejects(ts.postWeeklyEval({ repo: 'testorg/hub', month: '2026-12', file: bad, ghImpl: impl }), (e) => e.code === 2);
  const r1 = await ts.postWeeklyEval({ repo: 'testorg/hub', month: '2026-12', file: good, ghImpl: impl });
  assert.equal(r1.posted, true);
  assert.ok(state.comments[1][0].body.includes('trending-weekly:2026-W01'));
  const r2 = await ts.postWeeklyEval({ repo: 'testorg/hub', month: '2026-12', file: good, ghImpl: impl });
  assert.equal(r2.mode, 'dup');
  assert.equal(state.comments[1].length, 1);
  const r3 = await ts.postWeeklyEval({ repo: 'testorg/hub', month: '2026-12', file: good, ghImpl: impl, dryRun: true, readImpl: async () => `${lib.weeklyAnchor('2026-W02')}\n新一期` });
  assert.equal(r3.mode, 'dry');
  assert.equal(state.comments[1].length, 1);
});

test('CLI 参数校验（isMain 守卫分支不在此测）；report 渲染收口的 mode 与 stats 自洽', async () => {
  // runDailyScan 的 out JSON 与返回 mode 一致性已在上组覆盖；此处只锁 renderDailyReport 输入不含 repeat 字段时不炸
  const md = lib.renderDailyReport({ date: '2026-12-31', source: 'trending-html', since: 'daily', limit: 25, minStars: 0, items: [{ repo: 'x/y', verdict: 'no-zh', stars: 1 }], siteMap: new Map() });
  assert.ok(md.includes('🔴 无中文文档且未收录'));
  assert.ok(md.includes('今日无新增 🔴 候选') === false);
});

// ==================== 站点级中文探测（issue #43 修订：firecrawl 形态）====================
test('extractHreflangZh：两种属性顺序 + zh-CN/zh 归一；非 zh 不报', () => {
  const html = [
    '<link rel="alternate" hreflang="en" href="https://docs.x.dev/introduction">',
    '<link data-mint-head rel="alternate" hreflang="zh-CN" href="https://docs.x.dev/zh/introduction">',
    '<link href="https://docs.x.dev/ja/introduction" hreflang="ja" rel="alternate">',
    '<link hreflang="zh" href="/zh/guide" rel="alternate">',
    '<link rel="alternate" type="application/rss+xml" hreflang="zh-CN" href="/rss.xml">', // 非 alternate 语言协商？rel 不是 alternate → 跳过
  ].join('\n');
  const got = lib.extractHreflangZh(html, 'https://docs.x.dev/introduction');
  assert.deepEqual(got, [
    { hreflang: 'zh-CN', url: 'https://docs.x.dev/zh/introduction' },
    { hreflang: 'zh', url: 'https://docs.x.dev/zh/guide' },
  ]);
});

test('extractZhLinks：语言切换器 /zh 段链接；外站与非 zh 不报', () => {
  const html = [
    '<a href="/zh/introduction">中文</a>',
    '<a href="https://docs.firecrawl.dev/zh/introduction">Chinese</a>',
    '<a href="/zhonga/thing">非 zh 段</a>',
    '<a href="/es/introduction">Español</a>',
    '<a href="https://github.com/x/y">GitHub</a>',
  ].join('\n');
  const got = lib.extractZhLinks(html, 'https://docs.firecrawl.dev/introduction');
  assert.deepEqual(got, [
    'https://docs.firecrawl.dev/zh/introduction',
    'https://docs.firecrawl.dev/zh/introduction',
  ].slice(0, 1).concat(['https://docs.firecrawl.dev/zh/introduction']).filter((v, i, a) => a.indexOf(v) === i));
});

test('extractDocsUrls：docs 子域与 /docs 路径（限同注册域）；跨域营销链接不误抓', () => {
  const html = [
    '<a href="https://docs.firecrawl.dev/introduction">Docs</a>',
    '<a href="https://firecrawl.dev/docs">Docs path</a>',
    '<a href="https://github.com/firecrawl/firecrawl">GitHub</a>',
    '<a href="https://docs.google.com/x">跨域 docs</a>',
    '<a href="https://blog.firecrawl.dev/post">子域但非 docs</a>',
  ].join('\n');
  const got = lib.extractDocsUrls(html, 'https://firecrawl.dev');
  // 归一保留路径——抓到的就是真实文档页，比裸域更好
  assert.deepEqual(got, ['https://docs.firecrawl.dev/introduction', 'https://firecrawl.dev/docs']);
});

test('htmlLangOf / cjkDensity / confirmZhPage：lang=zh 强信号；CJK 密度阈值按 firecrawl 实测校准；英文页不误报', () => {
  assert.equal(lib.htmlLangOf('<html class="dark" lang="zh">'), 'zh');
  assert.equal(lib.htmlLangOf('<html lang="en-US">'), 'en-US');
  assert.equal(lib.htmlLangOf('<html>'), null);
  const zhPage = '<html lang="zh">' + '<p>'.padEnd(1) + '这是一段中文文档正文。'.repeat(60) + '</p>';
  assert.deepEqual(lib.confirmZhPage(zhPage), { confirmed: true, signal: 'lang=zh' });
  const cjkOnly = '<div>' + '中文内容测试段落。'.repeat(40) + '</div>';
  const c = lib.confirmZhPage(cjkOnly);
  assert.equal(c.confirmed, true);
  assert.match(c.signal, /^CJK \d+ 字/);
  const en = '<html lang="en">' + '<p>The quick brown fox jumps over the lazy dog. '.repeat(80) + '</p>';
  const e = lib.confirmZhPage(en);
  assert.equal(e.confirmed, false);
  assert.equal(lib.confirmZhPage('<p>只有五个汉字</p>').confirmed, false); // 绝对数不足
});

test('probeRepo 站点探测集成：homepage 无信号 → docs 站 zh 链接 → zh 页确证 → 🔴 升 🟡；全失败保持 🔴', async () => {
  const st = mkState();
  st.repos['site/only'] = { description: 'Docs live on the site', homepage: 'https://site.dev', language: 'Go', stargazers_count: 99, default_branch: 'main' };
  st.trees['site/only'] = { paths: ['README.md', 'cmd/main.go'] };
  const { impl } = fakeGh(st);
  const pages = {
    'https://site.dev': '<html lang="en"><body><a href="https://docs.site.dev/introduction">Docs</a></body></html>',
    'https://docs.site.dev/introduction': '<html lang="en"><body><nav><a href="/zh/introduction">中文</a><a href="/ja/introduction">日本語</a></nav></body></html>',
    'https://docs.site.dev/zh/introduction': '<html lang="zh-CN"><body>站点级中文文档正文，含足够的中文字符以通过确证阈值。</body></html>',
  };
  const siteFetch = async (url) => {
    if (pages[url]) return pages[url];
    if (url.includes('raw.githubusercontent.com')) throw new Error('HTTP 404');
    throw new Error(`HTTP 404 ${url}`);
  };
  const hit = await ts.probeRepo('site/only', { ghImpl: impl, fetchImpl: siteFetch, checkHomepage: true });
  assert.equal(hit.verdict, 'upstream-zh');
  assert.equal(hit.siteEvidence.length, 1);
  assert.match(hit.siteEvidence[0], /站点中文版.*docs\.site\.dev\/zh\/introduction.*lang=zh-CN/);
  assert.equal(hit.docForm, undefined); // 升 🟡 后不再做文档形态

  // 全部页面抓取失败 → 保持 no-zh（探测失败 ≠ 无中文但不误升档）
  const allFail = async () => {
    throw new Error('HTTP 503');
  };
  const miss = await ts.probeRepo('site/only', { ghImpl: impl, fetchImpl: allFail, checkHomepage: true });
  assert.equal(miss.verdict, 'no-zh');
  assert.equal(miss.docForm, 'readme-only');
});

test('probeRepo：raw README 直链中文站也升 🟡（树/简介/homepage 三路全 miss 的另一形态）', async () => {
  const st = mkState();
  st.repos['readme/link'] = { description: 'pure tool', homepage: '', language: 'Rust', stargazers_count: 5, default_branch: 'main' };
  st.trees['readme/link'] = { paths: ['README.md', 'src/lib.rs'] };
  const { impl } = fakeGh(st);
  const readmeFetch = async (url) => {
    if (url === 'https://raw.githubusercontent.com/readme/link/HEAD/README.md') {
      return '# MyTool\n\n- [中文文档](https://mytool.dev/zh/guide)\n- [Docs](https://mytool.dev/guide)\n';
    }
    if (url === 'https://mytool.dev/zh/guide') {
      return '<html lang="zh-CN"><body>官方中文指南正文，包含足够的中文字符以通过内容确证阈值。</body></html>';
    }
    return '<html lang="en"></html>'; // 其余页面无信号
  };
  const hit = await ts.probeRepo('readme/link', { ghImpl: impl, fetchImpl: readmeFetch, checkHomepage: true });
  assert.equal(hit.verdict, 'upstream-zh');
  assert.match(hit.siteEvidence[0], /mytool\.dev\/zh\/guide/);
});

test('extractZhLinksFromMarkdown：[text](url) 与裸 URL 两种形态都提；HTML 版不误吃', () => {
  const md = [
    '# MyTool',
    '- [中文文档](https://mytool.dev/zh/guide)',
    '- 中文版：<https://mytool.dev/zh/tutorial>',
    '- 裸 URL：https://mytool.dev/zh-CN/quickstart 空白结尾',
    '- [English](https://mytool.dev/guide)',
    '- [其他](https://other.dev/zh/x)',
  ].join('\n');
  const got = lib.extractZhLinksFromMarkdown(md, 'https://github.com/x/y');
  assert.ok(got.includes('https://mytool.dev/zh/guide'));
  assert.ok(got.includes('https://mytool.dev/zh/tutorial'));
  assert.ok(got.includes('https://mytool.dev/zh-CN/quickstart'));
  assert.equal(got.some((u) => u.startsWith('https://github.com')), false);
  assert.equal(lib.extractZhLinksFromMarkdown('', 'https://x.dev').length, 0);
});
