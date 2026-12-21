# 源站更新检查 CI 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 手动 dispatch 的 CI 按站点检查上游源站更新（页级报告），sites.json 增加翻译/更新时间结构化字段，翻译管线交付时写检查基线并自动维护下拉选项。

**Architecture:** 纯函数库（`check-upstream-lib.mjs`，node:test 单测）+ CLI 主脚本（`check-upstream.mjs`，git SHA 对比 / HTML 指纹清单两条路径）+ 独立 workflow（`check-upstream.yml`）+ 一次性回填脚本 + translate-on-issue 交付步 patch。检查全流程零 claude 调用零 token。

**Tech Stack:** Node 22（node:test 内置测试、全局 fetch、crypto sha256）、GitHub API（gh api）、无任何新增 npm 依赖。

**Spec:** `docs/superpowers/specs/2026-12-03-check-upstream-ci-design.md`（先读它）

## Global Constraints

- 不新增任何 npm 依赖（node:test 内置测试；不装 yaml 库）
- 代码注释用中文，风格对齐 `scripts/ci-parse-translate-issue.mjs`（文件头注释写用法与退出码语义）
- git commit 一律不加 Co-Authored-By 等署名尾注（用户全局规则）
- 一切改动只 commit 到本地 master / 分支；**push 前必须经用户确认**（用户全局规则）
- workflow YAML 里下拉选项标记用 `# CHECK_SITE_OPTIONS:BEGIN` / `# CHECK_SITE_OPTIONS:END`（缩进 10 空格，与 options 列表对齐）
- HTML 指纹口径：去 script/style/noscript/HTML 注释 → 去标签取文本 → 折叠空白 → sha256
- 页面路径归一化口径：去 origin、去镜像 base 前缀、去 leading `/`、去尾 `index.html` / `.html` / 尾 `/`
- sites.json 输出格式：`JSON.stringify(sites, null, 2) + '\n'`
- 站点形态判定：`check` 字段（`"git"`/`"html"`）优先，缺省按 repo host ∈ {github.com, gitlab.com, gitee.com, bitbucket.org}
- 红/绿判定：任一站得出 clean/updated 即绿；全部站 error/baseline-missing/manifest-missing 才红

## File Structure

| 文件 | 职责 | 新建/修改 |
|---|---|---|
| `scripts/check-upstream-lib.mjs` | 纯函数：分类/snap 解析/路径与 HTML 归一化/sitemap loc 提取/集合差/选项生成与重写/汇总渲染 | 新建 |
| `scripts/check-upstream-lib.test.mjs` | lib 的 node:test 单测 | 新建 |
| `scripts/backfill-site-meta.cjs` | 一次性回填 translatedAt/updatedAt/upstreamSha/check 字段 | 新建 |
| `scripts/gen-check-options.cjs` | 依据 sites.json 重写 workflow 下拉选项区间（幂等） | 新建 |
| `scripts/check-upstream.mjs` | CLI 主脚本：git 检查 / HTML 检查 / 清单生成 / --post-delivery 交付基线 | 新建 |
| `scripts/check-upstream.test.mjs` | 主脚本可测部分（清单构建、交付元数据写入）单测 | 新建 |
| `.github/workflows/check-upstream.yml` | 手动 dispatch workflow | 新建 |
| `.github/workflows/translate-on-issue.yml` | 交付步插入写基线 + 选项重写 | 修改 |
| `sites.json` | 回填产生的字段追加 | 修改 |
| `package.json` | 加 `"test": "node --test scripts/"` | 修改 |

---

### Task 1: 纯函数库 + 单测（TDD）

**Files:**
- Create: `scripts/check-upstream-lib.mjs`
- Create: `scripts/check-upstream-lib.test.mjs`
- Modify: `package.json`

**Interfaces:**
- Consumes: 无（基础任务）
- Produces（后续任务全部从这里 import）：`REPO_HOSTS`, `hostOf(u)`, `resolveMode(site)`, `parseSnapDate(snap)`, `parseSnapSha(snap)`, `normalizePagePath(rawUrl, base='')`, `normalizeHtml(html)`, `hashHtml(html)`, `extractSitemapLocs(xml)`, `isSitemapIndex(xml)`, `diffUrlSets(upstreamSet, mirrorSet)`, `filterCheckableSites(sites)`, `optionLines(sites)`, `rewriteCheckOptions(workflowText, lines)`, `renderSummary(results)`, `evaluateRunOutcome(results)`

- [ ] **Step 1: package.json 加 test 脚本**

```json
{
  "scripts": {
    "build": "node scripts/build.cjs all",
    "build:index": "node scripts/build.cjs index",
    "build:site": "node scripts/build.cjs",
    "test": "node --test scripts/"
  }
}
```

- [ ] **Step 2: 写失败测试** `scripts/check-upstream-lib.test.mjs`

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveMode, parseSnapDate, parseSnapSha, normalizePagePath,
  normalizeHtml, hashHtml, extractSitemapLocs, isSitemapIndex,
  diffUrlSets, filterCheckableSites, optionLines,
  rewriteCheckOptions, renderSummary, evaluateRunOutcome,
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

test('rewriteCheckOptions：幂等重写标记区间，缺标记返回 null', () => {
  const wf = [
    '        options:',
    '          # CHECK_SITE_OPTIONS:BEGIN（勿手改）',
    '          - all',
    '          - old',
    '          # CHECK_SITE_OPTIONS:END',
    '',
  ].join('\n');
  const once = rewriteCheckOptions(wf, ['          - all', '          - new']);
  assert.ok(once.includes('          - new'));
  assert.ok(!once.includes('old'));
  const twice = rewriteCheckOptions(once, ['          - all', '          - x']);
  assert.ok(twice.includes('          - x'));
  assert.ok(!twice.includes('          - new'));
  assert.equal(rewriteCheckOptions('no markers here', ['          - all']), null);
});

test('renderSummary：表格 + 折叠明细', () => {
  const md = renderSummary([
    { slug: 'a', name: 'A 站', verdict: 'clean', translatedAt: '2026-01-01', updatedAt: '2026-01-02' },
    {
      slug: 'b', name: 'B 站', verdict: 'updated', translatedAt: '2026-01-01', updatedAt: '2026-01-02',
      added: ['docs/new'], changed: ['docs/x', 'docs/y'], removed: [], mdCount: 2, files: [
        { status: 'modified', filename: 'docs/x' }, { status: 'modified', filename: 'docs/y' },
      ],
    },
    { slug: 'c', name: 'C 站', verdict: 'baseline-missing', note: '基线缺失——当前 HEAD abc1234' },
  ]);
  assert.ok(md.includes('| B 站（b） | 2026-01-01 | 2026-01-02 | 🔔 有更新 | 新增 1 · 修改 2 · 删除 0 |'));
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
```

- [ ] **Step 3: 跑测试确认失败**

Run: `cd "C:\Users\lif3n\src\docs" && npm test`
Expected: FAIL（`Cannot find module './check-upstream-lib.mjs'`）

- [ ] **Step 4: 写实现** `scripts/check-upstream-lib.mjs`

```js
// check-upstream 纯函数库：站点分类 / snap 解析 / 路径与 HTML 归一化 / sitemap 提取 /
// 集合差 / 下拉选项生成重写 / 汇总渲染。CLI 主脚本见 check-upstream.mjs，单测见同名 .test.mjs。
import { createHash } from 'node:crypto';

export const REPO_HOSTS = new Set(['github.com', 'gitlab.com', 'gitee.com', 'bitbucket.org']);

export function hostOf(u) {
  try {
    return new URL(u).hostname.toLowerCase();
  } catch {
    return '';
  }
}

// 形态判定：check 显式字段优先（repo 指向仓库并非站点源码的闭源站靠它纠正），其次 repo host
export function resolveMode(site) {
  if (site.check === 'git' || site.check === 'html') return site.check;
  return site.repo && REPO_HOSTS.has(hostOf(site.repo)) ? 'git' : 'html';
}

// meta.snap 自由文本提取上游快照日期
export function parseSnapDate(snap) {
  const m = /(\d{4}-\d{2}-\d{2})/.exec(snap || '');
  return m ? m[1] : null;
}

// meta.snap 自由文本提取快照 SHA（≥7 位 hex 连排；日期数字串 4-8 位但被 -/（） 断开，
// "2026" 只 4 位，均不会满足 ≥7 且前后无 hex 字符的约束）
export function parseSnapSha(snap) {
  const m = /(?:^|[^0-9a-f])([0-9a-f]{7,40})(?![0-9a-f])/i.exec(snap || '');
  return m ? m[1] : null;
}

// URL → 归一化页面路径（站点内/镜像间对比的统一口径）
export function normalizePagePath(rawUrl, base = '') {
  let u;
  try {
    u = new URL(rawUrl);
  } catch {
    return null;
  }
  let p;
  try {
    p = decodeURIComponent(u.pathname);
  } catch {
    p = u.pathname;
  }
  if (base) {
    const b = base.endsWith('/') ? base : `${base}/`;
    const bp = new URL(b, u.origin).pathname;
    if (p.startsWith(bp)) p = p.slice(bp.length - 1); // 保留 leading /
  }
  return p
    .replace(/\/index\.html$/i, '')
    .replace(/\.html$/i, '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '');
}

// HTML 正文归一化：去注释/script/style/noscript → 去标签 → 折叠空白
export function normalizeHtml(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function hashHtml(html) {
  return createHash('sha256').update(normalizeHtml(html)).digest('hex');
}

// sitemap/说明：loc 提取（一层即可，sitemapindex 由调用方展开）
export function extractSitemapLocs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map(m => m[1].trim());
}

export const isSitemapIndex = (xml) => /<sitemapindex[\s>]/i.test(xml);

// URL 集合差（入参为归一化路径 Set），输出排序
export function diffUrlSets(upstream, mirror) {
  const added = [...upstream].filter(x => !mirror.has(x)).sort();
  const removed = [...mirror].filter(x => !upstream.has(x)).sort();
  return { added, removed };
}

// 下拉只列中文站（en 镜像不检查、不进下拉）
export function filterCheckableSites(sites) {
  return sites.filter(s => s.lang !== 'en');
}

// workflow options 列表行（缩进 10 空格对齐），all 置顶
export function optionLines(sites) {
  return ['all', ...filterCheckableSites(sites).map(s => s.slug)].map(s => `          - ${s}`);
}

// 重写标记区间（幂等）；标记缺失返回 null 由调用方报错
export function rewriteCheckOptions(workflowText, lines) {
  const re = /([ \t]*#[ \t]*CHECK_SITE_OPTIONS:BEGIN[^\n]*\n)[\s\S]*?([ \t]*#[ \t]*CHECK_SITE_OPTIONS:END[^\n]*)/;
  if (!re.test(workflowText)) return null;
  return workflowText.replace(re, `$1${lines.join('\n')}\n$2`);
}

// 结果数组 → step summary markdown（表格 + 每个有更新站的折叠明细）
export function renderSummary(results) {
  const ICON = { clean: '✅', updated: '🔔', error: '❌', 'baseline-missing': '⚠️', 'manifest-missing': '⚠️' };
  const LABEL = { clean: '无更新', updated: '有更新', error: '检查失败', 'baseline-missing': '基线缺失', 'manifest-missing': '清单缺失' };
  const scaleOf = (r) => {
    if (r.verdict === 'clean') return '—';
    if (r.verdict !== 'updated') return r.note || '—';
    const t = r.truncated ? '（文件清单已截断 ≥300）' : '';
    return `新增 ${(r.added || []).length} · 修改 ${(r.changed || r.files || []).length} · 删除 ${(r.removed || []).length}${t}`;
  };
  const lines = [
    '## 源站更新检查结果',
    '',
    '| 站点 | 翻译时间 | 更新时间 | 结论 | 变更规模 |',
    '|---|---|---|---|---|',
    ...results.map(r =>
      `| ${r.name}（${r.slug}） | ${r.translatedAt || '—'} | ${r.updatedAt || '—'} | ${ICON[r.verdict] || '❓'} ${LABEL[r.verdict] || r.verdict} | ${scaleOf(r)} |`),
  ];
  for (const r of results.filter(x => x.verdict === 'updated')) {
    lines.push('', `<details><summary>${r.name}（${r.slug}）变更明细</summary>`, '');
    if (r.files) {
      const show = r.files.slice(0, 50);
      lines.push(
        `变更文件（${r.files.length}${r.truncated ? '，已截断' : ''}，其中 md/mdx ${r.mdCount} 个）：`,
        '',
        '```',
        ...show.map(f => `${f.status}  ${f.filename}`),
        ...(r.files.length > 50 ? [`… 其余 ${r.files.length - 50} 个省略`] : []),
        '```');
    } else {
      const sec = (title, list) => (list.length
        ? [`${title}（${list.length}）：`, '', '```', ...list.slice(0, 50), ...(list.length > 50 ? [`… 其余 ${list.length - 50} 个省略`] : []), '```', '']
        : []);
      lines.push(
        ...sec('新增页', r.added || []),
        ...sec('内容变更页', r.changed || []),
        ...((r.removed || []).length
          ? [`上游消失页（${r.removed.length}，可能为刻意不收录，不计更新信号）：`, '', '```', ...r.removed.slice(0, 20), '```', '']
          : []));
    }
    lines.push('</details>');
  }
  return lines.join('\n');
}

// 红/绿：任一站得出 clean/updated 即绿；全部站无法检查/失败 → 红
export function evaluateRunOutcome(results) {
  return results.some(r => r.verdict === 'clean' || r.verdict === 'updated') ? 'ok' : 'fail';
}
```

- [ ] **Step 5: 跑测试确认全绿**

Run: `npm test`
Expected: PASS（全部用例绿）

- [ ] **Step 6: Commit**

```bash
git add scripts/check-upstream-lib.mjs scripts/check-upstream-lib.test.mjs package.json
git commit -m "feat: check-upstream 纯函数库 + node:test 单测（分类/snap 解析/归一化/对比/渲染）"
```

---

### Task 2: sites.json 存量回填脚本并执行

**Files:**
- Create: `scripts/backfill-site-meta.cjs`
- Modify: `sites.json`（脚本执行产生）

**Interfaces:**
- Consumes: `parseSnapDate` / `parseSnapSha` / `resolveMode`（Task 1 lib）
- Produces: sites.json 每条目 `meta.translatedAt` / `meta.updatedAt`、git 站 `meta.upstreamSha`；4 个闭源站 `check: "html"`（aihero / herdr / diagram-design / impeccable-mirror）

- [ ] **Step 1: 写脚本** `scripts/backfill-site-meta.cjs`

```js
#!/usr/bin/env node
// sites.json 存量回填（一次性）：translatedAt = git log pickaxe 该 slug 首次收录日期；
// updatedAt = meta.snap 日期；upstreamSha = meta.snap hex（仅 git 站）；闭源站写 check:"html"。
// 用法：node scripts/backfill-site-meta.cjs [--dry]（--dry 只打印不写）
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parseSnapDate, parseSnapSha, resolveMode } from './check-upstream-lib.mjs';

const DRY = process.argv.includes('--dry');
const SITES_FILE = 'sites.json';
// repo 指向的仓库并非站点源码的闭源站：自动规则会误判为 git，显式纠正
const HTML_OVERRIDES = new Set(['aihero', 'herdr', 'diagram-design', 'impeccable-mirror']);

const sites = JSON.parse(readFileSync(SITES_FILE, 'utf8'));

// 首次收录日期：pickaxe 找 slug 首次出现的提交（log 新→旧，取最末=最旧一条）
function firstSeenDate(slug) {
  const needle = `"slug": "${slug}"`;
  const out = execFileSync('git', ['log', '-S', needle, '--format=%as', '--', SITES_FILE], { encoding: 'utf8' });
  const dates = out.split('\n').map(s => s.trim()).filter(Boolean);
  return dates.length ? dates[dates.length - 1] : null;
}

for (const s of sites) {
  if (!s.meta) s.meta = {};
  if (HTML_OVERRIDES.has(s.slug) && !s.check) s.check = 'html';
  const mode = resolveMode(s);
  const got = [];
  if (!s.meta.translatedAt) {
    const v = firstSeenDate(s.slug);
    if (v) { s.meta.translatedAt = v; got.push(`translatedAt=${v}`); }
  }
  if (!s.meta.updatedAt) {
    const v = parseSnapDate(s.meta.snap);
    if (v) { s.meta.updatedAt = v; got.push(`updatedAt=${v}`); }
  }
  if (mode === 'git' && !s.meta.upstreamSha) {
    const v = parseSnapSha(s.meta.snap);
    if (v) { s.meta.upstreamSha = v; got.push(`upstreamSha=${v}`); }
  }
  console.log(`[backfill] ${s.slug} [${mode}] ${got.join(' ') || '（无可回填项）'}`);
}

// 缺口报告
const noTrans = sites.filter(s => !s.meta.translatedAt).map(s => s.slug);
const noSha = sites.filter(s => resolveMode(s) === 'git' && !s.meta.upstreamSha).map(s => s.slug);
if (noTrans.length) console.log(`[backfill] translatedAt 仍缺失：${noTrans.join(', ')}`);
if (noSha.length) console.log(`[backfill] upstreamSha 仍缺失（检查时会报基线缺失并给出当前 HEAD）：${noSha.join(', ')}`);

if (!DRY) {
  writeFileSync(SITES_FILE, JSON.stringify(sites, null, 2) + '\n');
  console.log('[backfill] 已写回 sites.json');
} else {
  console.log('[backfill] --dry：未写回');
}
```

- [ ] **Step 2: dry run 检查报告**

Run: `node scripts/backfill-site-meta.cjs --dry`
Expected: 每站一行回填报告；aihero/herdr/diagram-design/impeccable-mirror 标 `[html]`； tailscale/coolify/litellm 等 git 站多数有 `upstreamSha=`；`aihero` 等 4 站不出现 upstreamSha。

- [ ] **Step 3: 真实执行 + 验证无破坏**

Run: `node scripts/backfill-site-meta.cjs && node scripts/gen-index.cjs && git diff --stat sites.json`
Expected: gen-index 正常退出（渲染键未变，产物无 diff 或仅时间戳级差异——若有 index 产物 diff 一并还原：`git checkout -- <产物文件>`，只保留 sites.json 改动）；diff 只含 sites.json 的新增行。

- [ ] **Step 4: 抽查回填结果**

Run: `git diff sites.json | head -60`
Expected: 抽查 2-3 个条目（如 worktrunk `upstreamSha=5bdb832`、tailscale `translatedAt` 为合理日期）；确认没有把日期串误配成 SHA。

- [ ] **Step 5: Commit**

```bash
git add sites.json scripts/backfill-site-meta.cjs
git commit -m "feat: sites.json 存量回填 translatedAt/updatedAt/upstreamSha + 闭源站 check 字段（一次性脚本）"
```

---

### Task 3: check-upstream.yml workflow + 选项生成脚本

**Files:**
- Create: `scripts/gen-check-options.cjs`
- Create: `.github/workflows/check-upstream.yml`

**Interfaces:**
- Consumes: `optionLines` / `rewriteCheckOptions` / `filterCheckableSites`（Task 1 lib）
- Produces: workflow 含 `# CHECK_SITE_OPTIONS` 标记区间；dispatch input `site`（choice，default `all`）；后续 Task 6 的交付步会调 `gen-check-options.cjs`

- [ ] **Step 1: 写 workflow** `.github/workflows/check-upstream.yml`

```yaml
name: 检查源站更新

# 手动检查已收录站点的上游更新情况（只读报告，零 claude 调用零 token）：
# - git 站：上游 HEAD SHA vs sites.json 记录的基线 meta.upstreamSha，compare API 列变更文件（页级）
# - HTML 闭源站：上游 sitemap/页面指纹 vs <站点目录>/.translation-state/upstream-manifest.json
# - 页级变更清单上传为 changes-report artifact（未来增量重译的直接输入）
# - 唯一写操作：HTML 站清单缺失时生成基线清单，单 commit 推 master（从此刻起可检测后续变更）
# - 下拉选项由 scripts/gen-check-options.cjs 依据 sites.json 重写（翻译 CI 收录新站时自动维护）

on:
  workflow_dispatch:
    inputs:
      site:
        description: '要检查的站点（all = 全部已收录中文站）'
        type: choice
        default: 'all'
        options:
          # CHECK_SITE_OPTIONS:BEGIN（scripts/gen-check-options.cjs 重写此区间，勿手改）
          # CHECK_SITE_OPTIONS:END

concurrency:
  group: check-upstream
  cancel-in-progress: true

permissions:
  contents: write

jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - name: checkout hub（PAT：清单基线初始化时需要推 master）
        uses: actions/checkout@v4
        with:
          ref: master
          token: ${{ secrets.DOCS_CN_PAT || github.token }}
          fetch-depth: 1

      - uses: actions/setup-node@v4
        with:
          node-version: '22'

      - name: 校验 site 参数（下拉过时/手输错值时列出全部合法 slug）
        env:
          SITE: ${{ inputs.site }}
        run: |
          node -e '
            const sites = JSON.parse(require("fs").readFileSync("sites.json", "utf8"));
            const valid = ["all", ...sites.filter(s => s.lang !== "en").map(s => s.slug)];
            if (!valid.includes(process.env.SITE)) {
              console.error("::error::site=[" + process.env.SITE + "] 不在已收录列表。合法值：\n" + valid.join("\n"));
              process.exit(1);
            }
          '

      - name: 运行检查（--init：顺带为缺清单的 HTML 站生成基线）
        env:
          GH_TOKEN: ${{ github.token }}
          SITE: ${{ inputs.site }}
        run: |
          set +e
          node scripts/check-upstream.mjs --site "$SITE" --init --out changes-report.json > check-summary.md
          CODE=$?
          set -e
          cat check-summary.md >> "$GITHUB_STEP_SUMMARY"
          exit $CODE

      - name: 清单基线初始化提交（仅当本次生成了新清单）
        run: |
          set -euo pipefail
          COUNT="$(node -e 'const r=JSON.parse(require("fs").readFileSync("changes-report.json","utf8"));console.log(r.sites.filter(s=>s.initGenerated).length)')"
          [ "$COUNT" -gt 0 ] || { echo "无新增清单，跳过提交"; exit 0; }
          git config user.name "lifeng"
          git config user.email "294916781@qq.com"
          git add -A -- '*/.translation-state/upstream-manifest.json'
          git commit -q -m "ci: 初始化源站检查基线清单 ×${COUNT}（check-upstream）"
          git push origin HEAD:master
          echo "已推送 ${COUNT} 份基线清单到 master（会触发一次 deploy，属预期）"

      - name: 上传变更清单 artifact
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: changes-report
          path: changes-report.json
          if-no-files-found: ignore
```

- [ ] **Step 2: 写选项生成脚本** `scripts/gen-check-options.cjs`

```js
#!/usr/bin/env node
// 依据 sites.json 重写 check-upstream.yml 的下拉选项标记区间（幂等）。
// 翻译 CI（translate-on-issue 交付步）收录新站时自动调用；本地也可手动跑兜底。
// 用法：node scripts/gen-check-options.cjs
import { readFileSync, writeFileSync } from 'node:fs';
import { filterCheckableSites, optionLines, rewriteCheckOptions } from './check-upstream-lib.mjs';

const WORKFLOW = '.github/workflows/check-upstream.yml';
const sites = JSON.parse(readFileSync('sites.json', 'utf8'));
const next = rewriteCheckOptions(readFileSync(WORKFLOW, 'utf8'), optionLines(sites));
if (next == null) {
  console.error(`::error::${WORKFLOW} 缺少 CHECK_SITE_OPTIONS 标记区间，无法重写`);
  process.exit(1);
}
writeFileSync(WORKFLOW, next);
console.log(`check-upstream.yml 下拉选项已更新：all + ${filterCheckableSites(sites).length} 站`);
```

- [ ] **Step 3: 填充选项并验证**

Run: `node scripts/gen-check-options.cjs && grep -c '          - ' .github/workflows/check-upstream.yml`
Expected: 输出「all + N 站」；grep 行数 = N+1（all + 每个中文站，34 站左右）；无 `old` 残留。再跑一次 gen 确认幂等：`node scripts/gen-check-options.cjs && git diff --stat .github/workflows/check-upstream.yml`（第二次 diff 为空）。

- [ ] **Step 4: Commit**

```bash
git add .github/workflows/check-upstream.yml scripts/gen-check-options.cjs
git commit -m "feat: 检查源站更新 workflow（手动 dispatch，选项由 sites.json 生成）"
```

---

### Task 4: 主脚本骨架 + git 站检查路径

**Files:**
- Create: `scripts/check-upstream.mjs`

**Interfaces:**
- Consumes: Task 1 lib 全部导出
- Produces: CLI `node scripts/check-upstream.mjs --site <slug|all> [--init] [--out <report.json>] [--post-delivery]`；changes-report.json 形状 `{ generatedAt, sites: [{ slug, name, mode, verdict, translatedAt, updatedAt, added, changed, removed, files, mdCount, truncated, currentSha, note, initGenerated, pages }] }`（Task 5 扩展 HTML 路径，Task 6 workflow/交付步消费）

- [ ] **Step 1: 写主脚本** `scripts/check-upstream.mjs`

```js
#!/usr/bin/env node
// 源站更新检查主脚本。纯函数在 ./check-upstream-lib.mjs。
// 用法：
//   node scripts/check-upstream.mjs --site <slug|all> [--init] [--out <report.json>]
//     检查并打印 step summary markdown；--init 顺带为缺清单的 HTML 站生成基线；
//     --out 写 changes-report.json（未来增量重译的消费接口）
//   node scripts/check-upstream.mjs --post-delivery --site <slug>
//     翻译交付后写基线：git 站写 upstreamSha/updatedAt；HTML 站生成清单；一律写 translatedAt
// 退出码：任一站得出 clean/updated → 0；全部站 error/baseline-missing/manifest-missing → 1
//         参数错误 → 2
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import * as lib from './check-upstream-lib.mjs';

const execFileP = promisify(execFile);

// ---------- CLI 解析 ----------
const argv = process.argv.slice(2);
const flag = (name) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : undefined;
};
const SITE = flag('--site');
const INIT = argv.includes('--init');
const OUT = flag('--out');
const POST = argv.includes('--post-delivery');
if (!SITE || (POST && INIT) || (POST && SITE === 'all')) {
  console.error('用法：--site <slug|all> [--init] [--out f.json]；或 --post-delivery --site <slug>（两模式互斥）');
  process.exit(2);
}

// ---------- 基础设施 ----------
const ghApi = async (p) => JSON.parse((await execFileP('gh', ['api', p], { maxBuffer: 64 * 1024 * 1024 })).stdout);
const HUB_MIRROR = (slug) => `https://lif3ng-vibe.github.io/docs-cn/${slug}/`;
const joinUrl = (origin, p) => `${origin.replace(/\/+$/, '')}/${p}`;
// 站点目录：惯例 <slug>-docs-cn，个别历史命名 <slug>-cn（impeccable-mirror-cn）
function siteDir(slug) {
  for (const d of [`${slug}-docs-cn`, `${slug}-cn`]) if (existsSync(d)) return d;
  return null;
}
const manifestPath = (slug) => {
  const dir = siteDir(slug);
  return dir ? path.join(dir, '.translation-state', 'upstream-manifest.json') : null;
};

async function fetchText(url, { timeoutMs = 20000, retries = 1 } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      const ac = new AbortController();
      const t = setTimeout(() => ac.abort(), timeoutMs);
      try {
        const res = await fetch(url, {
          signal: ac.signal,
          headers: { 'user-agent': 'docs-cn-upstream-check/1.0' },
          redirect: 'follow',
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.text();
      } finally {
        clearTimeout(t);
      }
    } catch (e) {
      if (attempt >= retries) throw e;
    }
  }
}

// 并发限幅 map；单元素失败包装为 { __err } 不炸整批
async function mapLimit(items, limit, fn) {
  const ret = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, async () => {
    while (i < items.length) {
      const idx = i++;
      ret[idx] = await fn(items[idx], idx).catch(e => ({ __err: String(e.message || e) }));
    }
  }));
  return ret;
}

// ---------- git 站检查 ----------
// repo URL → owner/repo（仅 GitHub；其余托管域少见，报 error 留人工）
function repoSlug(site) {
  const m = /github\.com\/([^/]+)\/([^/#?]+)/i.exec(site.repo || '');
  return m ? `${m[1]}/${m[2].replace(/\.git$/, '')}` : null;
}

async function upstreamHead(repo) {
  const info = await ghApi(`repos/${repo}`);
  const head = await ghApi(`repos/${repo}/commits/${info.default_branch}`);
  return { sha: head.sha, date: head.commit.committer.date };
}

async function checkGitSite(site) {
  const repo = repoSlug(site);
  if (!repo) return { verdict: 'error', note: `repo 非 GitHub 仓库：${site.repo}` };
  let head;
  try {
    head = await upstreamHead(repo);
  } catch (e) {
    return { verdict: 'error', note: `上游 API 失败：${String(e.message).split('\n')[0]}` };
  }
  const base = site.meta && site.meta.upstreamSha;
  if (!base) {
    return {
      verdict: 'baseline-missing',
      currentSha: head.sha,
      note: `基线缺失——当前 HEAD ${head.sha.slice(0, 7)}（${head.date.slice(0, 10)}），请回填 meta.upstreamSha`,
    };
  }
  if (base === head.sha) return { verdict: 'clean', currentSha: head.sha, added: [], changed: [], removed: [] };
  let cmp;
  try {
    cmp = await ghApi(`repos/${repo}/compare/${base}...${head.sha}`);
  } catch (e) {
    return { verdict: 'error', note: `compare API 失败（基线 ${base.slice(0, 7)}）：${String(e.message).split('\n')[0]}` };
  }
  const files = (cmp.files || []).map(f => ({ status: f.status, filename: f.filename }));
  const truncated = files.length >= 300; // compare API files 上限 300
  const mdCount = files.filter(f => /\.(md|mdx|mdoc)$/i.test(f.filename)).length;
  return {
    verdict: 'updated', currentSha: head.sha, truncated, mdCount, files,
    added: [], changed: [], removed: [],
  };
}

// ---------- main（check 模式骨架；HTML 路径 Task 5 补） ----------
async function main() {
  const sites = JSON.parse(readFileSync('sites.json', 'utf8'));
  const checkable = lib.filterCheckableSites(sites);
  if (POST) return postDeliveryMain(sites, SITE);
  const targets = SITE === 'all' ? checkable : (() => {
    const s = sites.find(x => x.slug === SITE);
    if (!s) {
      console.error(`site=${SITE} 不在 sites.json。合法值：\nall\n${checkable.map(x => x.slug).join('\n')}`);
      process.exit(2);
    }
    return [s];
  })();

  const results = [];
  for (const s of targets) {
    const mode = lib.resolveMode(s);
    let r;
    try {
      // 占位：HTML 路径 Task 5 实装后替换此处
      r = mode === 'git' ? await checkGitSite(s) : { verdict: 'error', note: 'HTML 检查路径未实装' };
    } catch (e) {
      r = { verdict: 'error', note: String(e.message || e).split('\n')[0] };
    }
    results.push({
      slug: s.slug, name: s.name, mode,
      translatedAt: s.meta && s.meta.translatedAt,
      updatedAt: s.meta && s.meta.updatedAt,
      ...r,
    });
  }

  console.log(lib.renderSummary(results));
  if (OUT) {
    writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), sites: results }, null, 2) + '\n');
  }
  return lib.evaluateRunOutcome(results) === 'ok' ? 0 : 1;
}

// postDeliveryMain / HTML 路径在 Task 5 实装；先留最小桩保证骨架可跑
async function postDeliveryMain(sites, slug) {
  const s = sites.find(x => x.slug === slug);
  if (!s) {
    console.error(`site=${slug} 不在 sites.json`);
    process.exit(2);
  }
  throw new Error('post-delivery 未实装（Task 5）');
}

const isMain = import.meta.url === pathToFileURL(process.argv[1] || '').href;
if (isMain) {
  main().then(code => process.exit(code)).catch(e => {
    console.error(e);
    process.exit(2);
  });
}
```

- [ ] **Step 2: 本地跑 git 站验证**

Run: `node scripts/check-upstream.mjs --site handy`
Expected: 打印 summary 表格；handy 是 git 站且基线刚回填——结论为 ✅ 无更新 或 🔔 有更新（上游真有变化即如此）；退出码 0。

Run: `node scripts/check-upstream.mjs --site 不存在的slug; echo $?`
Expected: 打印合法值列表，退出码 2。

- [ ] **Step 3: Commit**

```bash
git add scripts/check-upstream.mjs
git commit -m "feat: check-upstream 主脚本骨架 + git 站 SHA 对比检查路径"
```

---

### Task 5: HTML 站检查 + 清单 + post-delivery + 主脚本单测

**Files:**
- Modify: `scripts/check-upstream.mjs`
- Create: `scripts/check-upstream.test.mjs`

**Interfaces:**
- Consumes: Task 1 lib；Task 4 的 `fetchText` / `mapLimit` / `siteDir` / `manifestPath` / `HUB_MIRROR` / `joinUrl` / `upstreamHead` / `repoSlug`
- Produces: `fetchSitemapPages(orig)` → `{ rawUrls, pages:Set, from }`；`buildManifestFromUrls(rawUrls, fetchImpl)` → `{ origin, generatedAt, pages:{path:{url,hash}}, failed }`；`checkHtmlSite(site)`；`postDeliveryMain(sites, slug)`（写 sites.json + 清单文件）；`applyDeliveryMeta(site, head, today)` 纯函数（测试用）

- [ ] **Step 1: 写失败测试** `scripts/check-upstream.test.mjs`

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizePagePath, extractSitemapLocs,
} from './check-upstream-lib.mjs';

// 主脚本以 ESM 导入（CLI 部分有 isMain 守卫不会执行）
const cu = await import('./check-upstream.mjs');

test('buildManifestFromUrls：rawUrls → pages{path:{url,hash}}，失败计数', async () => {
  const rawUrls = ['https://x.dev/a', 'https://x.dev/b/', 'https://x.dev/boom'];
  const impl = async (u) => {
    if (u.includes('boom')) throw new Error('HTTP 404');
    return `<body><h1>页 ${u}</h1></body>`;
  };
  const man = await cu.buildManifestFromUrls(rawUrls, impl);
  assert.deepEqual(Object.keys(man.pages).sort(), ['a', 'b']);
  assert.equal(man.pages.a.url, 'https://x.dev/a');
  assert.match(man.pages.a.hash, /^[0-9a-f]{64}$/);
  assert.equal(man.pages.a.hash, man.pages.b.hash); // 归一化后同文本同哈希
  assert.equal(man.failed, 1);
});

test('checkHtmlSite：新增页 + 内容变更 + 全净三种结论', async () => {
  const manifest = {
    origin: 'https://x.dev',
    generatedAt: '2026-01-01',
    pages: {
      'docs/a': { url: 'https://x.dev/a', hash: 'h1' },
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

test('applyDeliveryMeta：git 站写三字段', () => {
  const site = { slug: 'handy', meta: {} };
  cu.applyDeliveryMeta(site, { sha: 'abcdef1234567890', date: '2026-12-01T10:00:00Z' }, '2026-12-03');
  assert.equal(site.meta.upstreamSha, 'abcdef1234567890');
  assert.equal(site.meta.updatedAt, '2026-12-01');
  assert.equal(site.meta.translatedAt, '2026-12-03');
});
```

注意：`checkHtmlSiteForTest` 是主脚本导出的可注入 fetch 的检查封装（真实 `checkHtmlSite` 调它、传全局 fetch）；manifest hash 为 `null` 时按抓取内容现算再对比（无基线哈希视为 clean 并回填语义——测试里用 null 简化）。

- [ ] **Step 2: 跑测试确认失败**

Run: `npm test`
Expected: FAIL（`buildManifestFromUrls` 等导出不存在）

- [ ] **Step 3: 实装 HTML 路径与 post-delivery**（在 Task 4 的 `check-upstream.mjs` 上修改）

在 `checkGitSite` 之后追加：

```js
// ---------- sitemap / 清单 / HTML 检查 ----------
// 抓 orig 的 sitemap：返回原始 loc 列表 + 归一化路径集合；找不到返回 pages:null
async function fetchSitemapPages(orig, fetchImpl = fetchText) {
  const root = orig.endsWith('/') ? orig : `${orig}/`;
  for (const u of [`${root}sitemap.xml`, `${root}sitemap_index.xml`]) {
    let xml;
    try {
      xml = await fetchImpl(u);
    } catch {
      continue;
    }
    let locs = lib.extractSitemapLocs(xml);
    if (lib.isSitemapIndex(xml)) {
      const children = await mapLimit(locs, 4, (u) => fetchImpl(u).then(lib.extractSitemapLocs));
      locs = children.flatMap(a => (Array.isArray(a) ? a : []));
    }
    const pages = new Set(locs.map(l => lib.normalizePagePath(l)).filter(Boolean));
    return { rawUrls: locs, pages, from: u };
  }
  return { rawUrls: [], pages: null, from: null };
}

function loadManifest(slug) {
  const p = manifestPath(slug);
  if (!p || !existsSync(p)) return null;
  try {
    return JSON.parse(readFileSync(p, 'utf8'));
  } catch (e) {
    return { __broken: String(e.message) };
  }
}

// rawUrls → 清单对象（页键 = 归一化路径，值 = 上游绝对 URL + 正文指纹）
async function buildManifestFromUrls(rawUrls, fetchImpl = fetchText, origin = '') {
  const entries = await mapLimit(rawUrls, 8, async (u) => {
    const html = await fetchImpl(u);
    return [lib.normalizePagePath(u), { url: u, hash: lib.hashHtml(html) }];
  });
  const pages = {};
  let failed = 0;
  for (const e of entries) {
    if (!e || e.__err || !e[0]) { failed++; continue; }
    pages[e[0]] = e[1];
  }
  return { origin, generatedAt: new Date().toISOString().slice(0, 10), pages, failed };
}

async function buildManifest(site) {
  const up = await fetchSitemapPages(site.orig);
  let rawUrls = up.rawUrls;
  if (!up.pages) {
    // 降级链：上游无 sitemap → 用镜像站 sitemap 的路径集反推上游 URL（尽力而为，失败页计入 failed）
    const mirror = site.slug.startsWith('http') ? site.slug : HUB_MIRROR(site.slug);
    const mp = await fetchSitemapPages(mirror);
    if (!mp.pages) throw new Error('上游与镜像 sitemap 均不可用，无法确定页面清单');
    const origin = site.orig.endsWith('/') ? site.orig : `${site.orig}/`;
    rawUrls = [...mp.pages].map(p => joinUrl(origin, p));
  }
  const man = await buildManifestFromUrls(rawUrls, fetchText, site.orig);
  if (man.failed) console.error(`[manifest] ${site.slug}: ${man.failed} 页抓取失败未入清单`);
  return man;
}

// 镜像站归一化路径集合（slug 本身是 URL 的站直接用，copilotkit quirk）
async function mirrorPaths(site, fetchImpl = fetchText) {
  const mirror = site.slug.startsWith('http') ? site.slug : HUB_MIRROR(site.slug);
  const mp = await fetchSitemapPages(mirror, fetchImpl);
  return mp.pages; // 可能 null
}

// 可注入 fetch 的检查核心（测试走 checkHtmlSiteForTest；生产走 checkHtmlSite）
async function checkHtmlSiteCore(site, manifest, fetchImpl) {
  if (!manifest || manifest.__broken) {
    return { verdict: 'manifest-missing', note: manifest && manifest.__broken ? `清单损坏：${manifest.__broken}` : '清单缺失（--init 可生成基线）' };
  }
  const known = Object.keys(manifest.pages);
  const up = await fetchSitemapPages(site.orig, fetchImpl);
  let added = [];
  let removed = [];
  let noSitemap = false;
  if (up.pages) {
    const mirrorSet = await mirrorPaths(site, fetchImpl).catch(() => null);
    const baseline = mirrorSet || new Set(known);
    const d = lib.diffUrlSets(up.pages, baseline);
    added = d.added;
    // 只报清单内有而上游消失的页；镜像多出的路径多为刻意不收录
    removed = d.removed.filter(p => known.includes(p));
  } else {
    noSitemap = true;
  }
  const hashes = await mapLimit(known, 8, async (p) => {
    const entry = manifest.pages[p];
    const html = await fetchImpl(entry.url);
    const h = lib.hashHtml(html);
    return entry.hash == null ? null : (h === entry.hash ? null : h); // null=无变化；hash 缺失视为未变
  });
  const changed = [];
  let fetchErrors = 0;
  known.forEach((p, i) => {
    const h = hashes[i];
    if (h && h.__err) { fetchErrors++; return; }
    if (typeof h === 'string') changed.push(p);
  });
  if (known.length && fetchErrors > known.length * 0.2) {
    return { verdict: 'error', note: `抓取失败过多（${fetchErrors}/${known.length}），结果不可信` };
  }
  const updated = added.length > 0 || changed.length > 0;
  return {
    verdict: updated ? 'updated' : 'clean',
    added, changed: changed.sort(), removed,
    pages: known.length,
    note: noSitemap ? '上游无 sitemap，仅做清单内页指纹对比' : undefined,
  };
}

const checkHtmlSiteForTest = (site, manifest, fetchImpl) => checkHtmlSiteCore(site, manifest, fetchImpl);
const checkHtmlSite = (site) => {
  const manifest = loadManifest(site.slug);
  if (!manifest) {
    return Promise.resolve({ verdict: 'manifest-missing', note: siteDir(site.slug) ? '清单缺失（--init 可生成基线）' : '站点目录不在 hub 仓库内，无法存清单' });
  }
  return checkHtmlSiteCore(site, manifest, fetchText);
};

// ---------- post-delivery ----------
// git 站交付元数据写入（纯函数便于测试）
function applyDeliveryMeta(site, head, today) {
  if (!site.meta) site.meta = {};
  site.meta.upstreamSha = head.sha;
  site.meta.updatedAt = head.date.slice(0, 10);
  site.meta.translatedAt = today;
}

async function postDeliveryMain(sites, slug) {
  const s = sites.find(x => x.slug === slug);
  if (!s) {
    console.error(`site=${slug} 不在 sites.json`);
    process.exit(2);
  }
  const mode = lib.resolveMode(s);
  const today = new Date().toISOString().slice(0, 10);
  if (!s.meta) s.meta = {};
  if (mode === 'git') {
    const repo = repoSlug(s);
    if (!repo) throw new Error(`repo 非 GitHub 仓库：${s.repo}`);
    const head = await upstreamHead(repo);
    applyDeliveryMeta(s, head, today);
    console.log(`[post-delivery] ${slug} [git] upstreamSha=${head.sha.slice(0, 7)} updatedAt=${today} translatedAt=${today}`);
  } else {
    const dir = siteDir(slug);
    if (!dir) throw new Error('站点目录不在 hub 仓库内，无法写清单');
    const man = await buildManifest(s);
    const d = path.join(dir, '.translation-state');
    mkdirSync(d, { recursive: true });
    writeFileSync(path.join(d, 'upstream-manifest.json'), JSON.stringify(man, null, 2) + '\n');
    s.meta.updatedAt = today;
    s.meta.translatedAt = today;
    console.log(`[post-delivery] ${slug} [html] 清单 ${Object.keys(man.pages).length} 页（${man.failed} 失败） updatedAt=${today} translatedAt=${today}`);
  }
  writeFileSync('sites.json', JSON.stringify(sites, null, 2) + '\n');
  return 0;
}
```

并把 Task 4 的占位替换成实装：

- `main()` 里 `r = mode === 'git' ? ... : { verdict: 'error', ...占位 }` 改为 `r = mode === 'git' ? await checkGitSite(s) : await checkHtmlSite(s)`；
- `--init` 逻辑加在 try 内 check 之后：

```js
      if (INIT && mode === 'html' && r.verdict === 'manifest-missing' && !r.initGenerated) {
        try {
          const man = await buildManifest(s);
          const dir = siteDir(s.slug);
          if (dir) {
            const d = path.join(dir, '.translation-state');
            mkdirSync(d, { recursive: true });
            writeFileSync(path.join(d, 'upstream-manifest.json'), JSON.stringify(man, null, 2) + '\n');
            r.initGenerated = true;
            r.note = `已生成基线（${Object.keys(man.pages).length} 页${man.failed ? `，${man.failed} 页抓取失败未入` : ''}），下次运行起可比对`;
          } else {
            r.note = '站点目录不在 hub 仓库内，无法生成清单';
          }
        } catch (e) {
          r.note = `清单初始化失败：${String(e.message || e).split('\n')[0]}`;
        }
      }
```

- 删掉 Task 4 的 `postDeliveryMain` 桩，换成上面实装；
- 文件底部导出（供测试）：

```js
export { buildManifestFromUrls, checkHtmlSiteForTest, applyDeliveryMeta };
```

- [ ] **Step 4: 跑测试确认全绿**

Run: `npm test`
Expected: PASS（lib + 主脚本全部用例绿）

- [ ] **Step 5: 本地验证 HTML 站与 post-delivery**

Run: `node scripts/check-upstream.mjs --site aihero --init`
Expected: aihero 标 `[html]`；首跑结论 ⚠️ 清单缺失 + note「已生成基线（约 210 页…）」；退出码 1（唯一站无法对比）。确认 `aihero-docs-cn/.translation-state/upstream-manifest.json` 已生成。

Run: `node scripts/check-upstream.mjs --site aihero`
Expected: 第二跑 ✅ 无更新（基线刚生成）；退出码 0。

Run: `git status --short aihero-docs-cn/.translation-state/`
Expected: `upstream-manifest.json` 为未跟踪新文件（??）——**保留不提交**，存量清单统一在 Task 7 Step 4 入库；本步只确认生成位置正确。

- [ ] **Step 6: dry 验证 post-delivery（用临时副本不动真文件）**

Run: `cp sites.json .tmp-sites.json.bak && node scripts/check-upstream.mjs --post-delivery --site handy && git diff --stat sites.json && cp .tmp-sites.json.bak sites.json && git checkout -- sites.json && rm .tmp-sites.json.bak`
Expected: 打印 `[post-delivery] handy [git] upstreamSha=…`；diff 只有 handy 条目的 meta 三字段；还原后工作区干净。**注意：临时副本放仓库内（`.tmp-` 前缀），不要用 `/tmp`——Windows 原生 node 读不到 Git Bash 的 `/tmp` 虚拟路径。**

- [ ] **Step 7: Commit**

```bash
git add scripts/check-upstream.mjs scripts/check-upstream.test.mjs
git commit -m "feat: check-upstream HTML 站指纹清单检查 + --post-delivery 交付基线 + 单测"
```

---

### Task 6: translate-on-issue.yml 交付步 patch

**Files:**
- Modify: `.github/workflows/translate-on-issue.yml`（产物校验步之后、兜底残留提交步之前插入）

**Interfaces:**
- Consumes: Task 4/5 的 CLI（`--post-delivery`）；Task 3 的 `gen-check-options.cjs`
- Produces: 翻译交付时自动写基线 + 维护下拉选项；compare-only run 自动跳过（`CLAUDE_STATUS` 哨兵在该步之后才写 done）

- [ ] **Step 1: 插入交付步**

在 `translate-on-issue.yml` 中找到 `产物校验（项目目录 + sites.json 收录）` 步骤的结尾（`echo "产物校验通过"` 行），在其后、`兜底残留提交 + 最终 push` 步骤之前插入：

```yaml
      - name: 写检查基线（upstreamSha/updatedAt/translatedAt + HTML 清单 + 下拉选项）
        # compare-only run 到此步时 CLAUDE_STATUS 尚未写 done，天然跳过
        if: success() && startsWith(env.CLAUDE_CODE, '0') && env.CLAUDE_STATUS == 'done'
        env:
          GH_TOKEN: ${{ github.token }}
          SLUG: ${{ env.SLUG }}
          ISSUE_NUMBER: ${{ env.ISSUE_NUMBER }}
        run: |
          set -euo pipefail
          node scripts/check-upstream.mjs --post-delivery --site "$SLUG" \
            || echo "⚠️ 检查基线写入失败（不阻塞交付，可本地补跑 --post-delivery）"
          node scripts/gen-check-options.cjs
          git add -A -- sites.json .github/workflows/check-upstream.yml
          for f in "${SLUG}-docs-cn/.translation-state/upstream-manifest.json" \
                   "${SLUG}-cn/.translation-state/upstream-manifest.json"; do
            if [ -f "$f" ]; then git add -A -- "$f"; fi
          done
          if ! git diff --cached --quiet; then
            git commit -q -m "ci: 写源站检查基线（issue #${ISSUE_NUMBER}）"
          fi
```

要点（实现者须知）：
- 该步在 `兜底残留提交 + 最终 push` **之前**，基线 commit 会随随后的 `git push origin "translate/$SLUG"` 一起推上去，无需自己 push
- `--post-delivery` 失败仅告警不炸交付（翻译本体已完成，基线可本地补）；`gen-check-options.cjs` 失败会炸（选项区间是硬依赖，说明 workflow 被破坏，应当红）
- git 站没有清单文件，for 循环的 `[ -f ]` 守卫处理这种情况

- [ ] **Step 2: YAML 结构自查**

Run: `node -e 'const t=require("fs").readFileSync(".github/workflows/translate-on-issue.yml","utf8"); if(!/写检查基线（upstreamSha/.test(t)) process.exit(1); console.log("step present")'`
Expected: `step present`。（无 yaml 库，靠缩进对齐 + 首次 dispatch 验证；插入步缩进必须与相邻步骤同为 6 空格。）

- [ ] **Step 3: Commit**

```bash
git add .github/workflows/translate-on-issue.yml
git commit -m "feat: 翻译交付步写源站检查基线并自动维护 check-upstream 下拉选项"
```

---

### Task 7: 端到端验证 + 存量清单入库 +（用户确认后）推送

**Files:**
- Modify: `sites.json` 无（本任务不改）；新增 4 份 `<站点目录>/.translation-state/upstream-manifest.json`

**Interfaces:**
- Consumes: 全部前序任务产物

- [ ] **Step 1: 全量单测**

Run: `npm test`
Expected: 全绿。

- [ ] **Step 2: 全站检查演练（all，含清单初始化）**

Run: `node scripts/check-upstream.mjs --site all --init --out .tmp-changes-report.json`
Expected: 输出完整表格；git 站 ✅/🔔；4 个 HTML 站首次 ⚠️ 清单缺失 + 「已生成基线」note（aihero-docs-cn、herdr-docs-cn、diagram-design-docs-cn、impeccable-mirror-cn 各多出一份 `upstream-manifest.json`）；退出码 0（存在 clean/updated 站）。预计耗时 3-8 分钟（约 1600 页抓取）。
产物处理：保留 4 份清单；`.tmp-changes-report.json` 用后删除。

- [ ] **Step 3: 复跑验证清单生效**

Run: `node scripts/check-upstream.mjs --site all --out .tmp-changes-report2.json && rm .tmp-changes-report2.json .tmp-changes-report.json`
Expected: 4 个 HTML 站全部 ✅/🔔（不再有 manifest-missing）；退出码 0。

- [ ] **Step 4: 提交存量清单**

```bash
git add -A -- '*/.translation-state/upstream-manifest.json'
git commit -m "ci: 存量 HTML 站源站检查基线清单初始化（4 站）"
```

- [ ] **Step 5: 汇总并向用户请求 push 确认**

向用户报告：本地累计的 commit 列表（`git log --oneline origin/master..HEAD`）、全站检查表格摘要、以及 push 后的验证步骤。**未获用户明确确认前不执行 `git push`。**

- [ ] **Step 6: （用户确认后）push + 真实 dispatch 验证**

```bash
git push origin master
gh workflow run check-upstream.yml -f site=all
gh run watch $(gh run list -w check-upstream.yml -L 1 --json databaseId --jq '.[0].databaseId') --exit-status
```
Expected: run 绿；Actions 页 summary 表格正确渲染；artifact `changes-report` 可下载。

- [ ] **Step 7: 更新 hub README/交接记忆**

在仓库 README（或 hub 说明处）补一行用法：

```
检查源站更新：Actions「检查源站更新」手动 dispatch（site=all 或选单站）；发现更新后跟进重译属后续增量同步能力，暂未实装。
```

并把「check-upstream CI 已上线、增量重译为 v2 待办」写入 Claude 记忆（`check-upstream-ci-status`）。
