#!/usr/bin/env node
// GitHub Trending 扫描主脚本（每日定时 CI 用）。纯函数在 ./trending-scan-lib.mjs。
// 需求：issue #43（方案 3）——抓 trending 逐仓判断「是否已有中文文档」，月度标签 issue 按日追加；
// Search API 兜底 + 文档形态探测 + 连续上榜统计；每周产出 🔴 候选 JSON 供 Claude 周度评估。
// 零 npm 依赖、日扫零 Claude token、只读报告——绝不自动打 request/translate label。
//
// 用法：
//   node scripts/trending-scan.mjs [--since daily|weekly|monthly] [--limit N] [--min-stars N]
//        [--fixture <trending.html>] [--no-api] [--no-fallback] [--dry-run] [--force]
//        [--out report.json] [--date YYYY-MM-DD] [--repo owner/name] [--issue N] [--sites-file sites.json]
//        [--weekly-candidates candidates.json] [--window-days N]
//   node scripts/trending-scan.mjs --no-scan --weekly-candidates candidates.json   # 只从月度 issue 历史产候选
//   node scripts/trending-scan.mjs --post-weekly --file weekly-eval.md [--dry-run] # 校验锚点 + 同周幂等后发月度 issue
//   node scripts/trending-scan.mjs --weekly-note --message "..."                   # 周度失败/告示轻量帖
//
// 退出码：0 正常（含「今日无新增/已报过」）；1 运行失败（失败回帖已尽力发出）；2 参数/产物校验错误
// stdout：每日报告正文；诊断日志一律走 stderr
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import * as lib from './trending-scan-lib.mjs';

const { parseTrendingHtml, searchReposQuery, mapSearchResults, indexSitesByRepo, findZhEvidence,
  classifyRepo, detectDocsForm, repoKey, repoUrl, utcToday, parseScanHistory, streakDays,
  firstSeenOf, pickWeeklyCandidates, renderDailyReport, renderNoNew, renderFailure,
  renderIssueTitle, renderIssueBody, dailyAnchor, weeklyAnchor } = lib;

// ---------- CLI 解析（参数校验只在 CLI 直跑时生效；测试以 ESM 导入本模块） ----------
const argv = process.argv.slice(2);
const flag = (name) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : undefined;
};
const has = (name) => argv.includes(name);
const OPTS = {
  since: flag('--since') ?? 'daily',
  limit: parseInt(flag('--limit') ?? '25', 10),
  minStars: parseInt(flag('--min-stars') ?? '0', 10),
  fixture: flag('--fixture'),
  noApi: has('--no-api'),
  noFallback: has('--no-fallback'),
  dryRun: has('--dry-run'),
  force: has('--force'),
  out: flag('--out'),
  date: flag('--date') ?? utcToday(),
  repo: flag('--repo'),
  issue: flag('--issue') ? parseInt(flag('--issue'), 10) : null,
  sitesFile: flag('--sites-file') ?? 'sites.json',
  weeklyCandidates: flag('--weekly-candidates'),
  noScan: has('--no-scan'),
  windowDays: parseInt(flag('--window-days') ?? '7', 10),
  postWeekly: has('--post-weekly'),
  weeklyFile: flag('--file'),
  weeklyNote: has('--weekly-note'),
  message: flag('--message'),
};
const isMain = import.meta.url === pathToFileURL(process.argv[1] || '').href;
if (isMain && (!Number.isInteger(OPTS.limit) || OPTS.limit < 1 || !Number.isInteger(OPTS.minStars) || OPTS.minStars < 0
  || !['daily', 'weekly', 'monthly'].includes(OPTS.since) || !/^\d{4}-\d{2}-\d{2}$/.test(OPTS.date)
  || (OPTS.postWeekly && !OPTS.weeklyFile) || (OPTS.weeklyNote && !OPTS.message)
  || ((OPTS.noScan || OPTS.postWeekly || OPTS.weeklyNote) && OPTS.weeklyNote && OPTS.postWeekly))) {
  console.error('用法见文件头注释；--since daily|weekly|monthly；--post-weekly 需 --file；--weekly-note 需 --message');
  process.exit(2);
}

// ---------- IO 基础设施（测试注入 ghImpl / fetchHtmlImpl / fetchImpl，跳过真实出网） ----------
const GH_REPO_DEFAULT = () => {
  const r = spawnSync('gh', ['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner'], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`gh repo view 失败：${r.stderr}`);
  return r.stdout.trim();
};

function ghDefault(path, { method, body } = {}) {
  const args = ['api', path];
  if (method) args.push('--method', method);
  if (body) args.push('--input', '-');
  const r = spawnSync('gh', args, {
    input: body ? JSON.stringify(body) : undefined,
    maxBuffer: 64 * 1024 * 1024,
    encoding: 'utf8',
  });
  if (r.status !== 0) {
    const err = new Error(`gh api ${method ?? 'GET'} ${path} 失败：${(r.stderr || '').slice(0, 300)}`);
    err.rateLimited = /rate limit|abuse/i.test(r.stderr || '');
    throw err;
  }
  return r.stdout ? JSON.parse(r.stdout) : null;
}

async function fetchTextDefault(url, timeoutMs = 30_000) {
  const res = await fetch(url, {
    headers: { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) docs-cn-trending-scan', accept: 'text/html' },
    signal: AbortSignal.timeout(timeoutMs),
    redirect: 'follow',
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} 抓取 ${url}`);
  return res.text();
}

// homepage 可达性：HEAD 优先，≥400 降级 GET 一次（不少静态站对 HEAD 回 405/403）；不可达返回 null
async function fetchStatusDefault(url, timeoutMs = 10_000) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(url, { method, redirect: 'follow', signal: AbortSignal.timeout(timeoutMs) });
      if (res.status < 400 || method === 'GET') return res.status;
    } catch {
      if (method === 'GET') return null;
    }
  }
  return null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// gh API 包装：限流自动退避重试（GITHUB_TOKEN 每小时 1000 次，单日全量 < 100 次，余量充足）
async function ghApi(path, opts = {}, impl = null, attempt = 0) {
  const run = impl ?? ghDefault;
  try {
    return await run(path, opts);
  } catch (e) {
    if (e?.rateLimited && attempt < 2) {
      console.error(`  ⏳ GitHub API 限流，${(attempt + 1) * 5}s 后重试（${path}）`);
      await sleep((attempt + 1) * 5000);
      return ghApi(path, opts, impl, attempt + 1);
    }
    throw e;
  }
}

// ---------- 站点级中文探测（🔴 候选专用：文档在独立站点上、源码不在仓库的形态） ----------
// 链路：homepage → hreflang zh / zh 切换链接 / docs 子域 → docs 站重扫 → zh 页确证（lang 或 CJK 密度）。
// 另探 raw README 里的中文文档链接（README 直链官方中文站是常见形态）。
// 探测失败/超时一律返回 null（探测失败 ≠ 无中文，不升档不打扰原判定）；每仓 ≤4 次页面 GET。
const FETCH_PAGE_MAX_BYTES = 500_000;

async function fetchPage(url, fetchImpl, timeoutMs = 10_000) {
  const get = fetchImpl ?? fetchTextDefault;
  let timer;
  try {
    const res = await Promise.race([
      get(url, timeoutMs),
      new Promise((_, rej) => {
        timer = setTimeout(() => rej(new Error(`抓取超时 ${url}`)), timeoutMs + 2000);
      }),
    ]);
    // fetchTextDefault 返回全文；这里截断控制内存与正则成本（head 与导航都在前部）
    return typeof res === 'string' ? res.slice(0, FETCH_PAGE_MAX_BYTES) : res;
  } finally {
    clearTimeout(timer); // race 已定局也要清计时器，否则挂住事件循环拖慢进程退出
  }
}

async function confirmZhCandidate(url, fetchImpl) {
  try {
    const html = await fetchPage(url, fetchImpl);
    const { confirmed, signal } = lib.confirmZhPage(html);
    return confirmed ? { url, signal } : null;
  } catch (e) {
    console.error(`    · zh 候选页确证失败（${url}）：${e.message.slice(0, 80)}`);
    return null;
  }
}

// 返回证据串（确证）或 null
async function siteProbe(homepage, repo, fetchImpl) {
  const evidence = [];
  const tryList = [];
  if (homepage) {
    try {
      const homeHtml = await fetchPage(homepage, fetchImpl);
      const hreflang = lib.extractHreflangZh(homeHtml, homepage);
      const zhLinks = lib.extractZhLinks(homeHtml, homepage);
      for (const c of hreflang) tryList.push(c.url);
      tryList.push(...zhLinks);
      // docs 站一层重扫（homepage 常是营销站，文档在 docs.* 子域）
      const docsUrls = lib.extractDocsUrls(homeHtml, homepage);
      for (const docsUrl of docsUrls) {
        try {
          const docsHtml = await fetchPage(docsUrl, fetchImpl);
          for (const c of lib.extractHreflangZh(docsHtml, docsUrl)) tryList.push(c.url);
          tryList.push(...lib.extractZhLinks(docsHtml, docsUrl));
          if (tryList.length) break; // 一个 docs 站扫到信号就够
        } catch (e) {
          console.error(`    · docs 站抓取失败（${docsUrl}）：${e.message.slice(0, 80)}`);
        }
      }
    } catch (e) {
      console.error(`    · homepage 抓取失败（${homepage}）：${e.message.slice(0, 80)}`);
    }
  }
  // raw README：官方中文站直链是常见形态（「中文文档」链接，Markdown 语法）——
  // 无 homepage 的仓也可能有（README 直链外部中文站），门控不依赖 homepage
  try {
    const readme = await fetchPage(`https://raw.githubusercontent.com/${repo}/HEAD/README.md`, fetchImpl);
    const zhLinks = lib.extractZhLinksFromMarkdown(readme, `https://github.com/${repo}`);
    tryList.push(...zhLinks);
  } catch (e) {
    console.error(`    · raw README 抓取失败：${e.message.slice(0, 80)}`);
  }
  for (const url of [...new Set(tryList)].slice(0, 2)) {
    const hit = await confirmZhCandidate(url, fetchImpl);
    if (hit) evidence.push(`站点中文版：[${hit.url}](${hit.url})（${hit.signal}）`);
    if (evidence.length >= 2) break;
  }
  return evidence.length ? evidence : null;
}

// ---------- 单仓探测：repos API + git 树 → zh 证据 / 四档定性 / 文档形态 / 站点级中文探测 ----------
export async function probeRepo(rawRepo, { ghImpl, fetchImpl, checkHomepage = false, siteProbe: siteProbeOpt = true } = {}) {
  const repo = repoKey(rawRepo);
  const base = { repo, url: repoUrl(repo) };
  let meta;
  try {
    meta = await ghApi(`repos/${repo}`, {}, ghImpl);
  } catch (e) {
    return { ...base, verdict: 'unknown', apiError: e.message, unknownReason: `GitHub API 失败（${e.message.slice(0, 120)}）` };
  }
  const desc = meta.description ?? '';
  // homepage 指回仓库自身的（github.com 链接）不算站点
  const homepage = meta.homepage && !/^https?:\/\/(www\.)?github\.com\//i.test(meta.homepage) ? meta.homepage : '';
  let treePaths = [];
  let treeTruncated = false;
  let zhEvidence = [];
  try {
    const tree = await ghApi(`repos/${repo}/git/trees/${meta.default_branch}?recursive=1`, {}, ghImpl);
    treePaths = (tree.tree ?? []).map((t) => t.path);
    treeTruncated = Boolean(tree.truncated);
    zhEvidence = findZhEvidence({ treePaths, description: desc, homepage });
  } catch (e) {
    return { ...base, desc, language: meta.language ?? '', stars: meta.stargazers_count ?? null, homepage,
      verdict: 'unknown', apiError: e.message, unknownReason: `git 树获取失败（${e.message.slice(0, 120)}）` };
  }
  let verdict = classifyRepo({ collected: false, zhEvidence, treeTruncated });
  const out = { ...base, desc, language: meta.language ?? '', stars: meta.stargazers_count ?? null, homepage,
    zhEvidence, treeTruncated, verdict };
  if (verdict === 'unknown') out.unknownReason = treeTruncated ? 'git 树截断（>100k 条目，仅基于已取回部分判定）' : '无从判断';
  if (verdict === 'no-zh' && siteProbeOpt && checkHomepage) {
    // 树/简介/homepage-URL 全 miss → 站点内容级探测（issue #43 修订：firecrawl 形态）。
    // 不依赖 homepage 非空——无 homepage 的仓 README 直链外部中文站是另一常见形态
    const siteEv = await siteProbe(homepage, repo, fetchImpl);
    if (siteEv) {
      out.siteEvidence = siteEv;
      zhEvidence = zhEvidence.concat(siteEv);
      out.zhEvidence = zhEvidence;
      verdict = 'upstream-zh';
      out.verdict = verdict;
      delete out.docForm;
      delete out.engine;
    }
  }
  if (out.verdict === 'no-zh') {
    const form = detectDocsForm(treePaths);
    out.docForm = form.form;
    out.engine = form.engine;
    if (checkHomepage && out.homepage) {
      // 可达性探测失败不致命（站点挂了 ≠ 判定失败），吞掉记 null
      try {
        out.homepageStatus = await (fetchImpl ?? fetchStatusDefault)(out.homepage);
      } catch {
        out.homepageStatus = null;
      }
    }
  }
  return out;
}

// ---------- 抓取 trending（解析为空/抓取失败自动回落 Search API，来源标注） ----------
// 返回 {repos, source: 'trending-html'|'search-fallback', period}
export async function scanTrending({ since, limit, minStars, today, fixture, noFallback, fetchHtmlImpl, ghImpl } = {}) {
  let repos = [];
  let period = null;
  let source = 'trending-html';
  if (fixture) {
    ({ repos, period } = parseTrendingHtml(readFileSync(fixture, 'utf8')));
    if (!repos.length) throw new Error(`fixture ${fixture} 解析出 0 仓`);
  } else {
    try {
      const html = await (fetchHtmlImpl ?? fetchTextDefault)(`https://github.com/trending?since=${since}`);
      ({ repos, period } = parseTrendingHtml(html));
      if (!repos.length) console.error('  ⚠️ trending 页解析出 0 仓（页面改版？）');
    } catch (e) {
      if (!noFallback) console.error(`  ⚠️ trending 抓取失败（${e.message.slice(0, 120)}）`);
    }
  }
  if (!repos.length) {
    if (noFallback) throw new Error('trending 抓取/解析出 0 仓且兜底被禁用');
    source = 'search-fallback';
    console.error('  ⚠️ 数据来源回落 GitHub Search API（口径：近 7 天新爆仓，非全榜热仓）');
    const d = new Date(`${today}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 7);
    const json = await ghApi(searchReposQuery({ sinceDate: d.toISOString().slice(0, 10), minStars: Math.max(minStars, 100), perPage: Math.max(limit, 25) }), {}, ghImpl);
    ({ repos, period } = mapSearchResults(json));
    if (!repos.length) throw new Error('Search API 兜底也返回 0 仓');
  }
  const filtered = repos
    .filter((r) => (minStars ? (r.stars ?? 0) >= minStars : true))
    .slice(0, limit);
  return { repos: filtered, source, period };
}

// ---------- 月度 issue 定位 / 创建 ----------
// 返回 {number, state, created}；issueOverride（--issue）直通指定编号；create=false 找不到返回 null
export async function loadMonthlyIssue({ repo, month, create = true, ghImpl, issueOverride } = {}) {
  if (issueOverride) return { number: issueOverride, state: 'open', created: false };
  const title = renderIssueTitle(month);
  const list = await ghApi(`repos/${repo}/issues?labels=trending-report&state=all&per_page=100&sort=created&direction=desc`, {}, ghImpl);
  const found = (Array.isArray(list) ? list : []).filter((i) => !i.pull_request).find((i) => i.title === title);
  if (found) {
    if (found.state === 'closed') {
      await ghApi(`repos/${repo}/issues/${found.number}`, { method: 'PATCH', body: { state: 'open' } }, ghImpl);
      console.error(`  🔓 月度 issue #${found.number} 已关闭，自动重开`);
    }
    return { number: found.number, state: found.state, created: false };
  }
  if (!create) return null;
  const made = await ghApi(`repos/${repo}/issues`, { method: 'POST', body: { title, body: renderIssueBody(month), labels: ['trending-report'] } }, ghImpl);
  console.error(`  🆕 已创建月度 issue #${made.number}：${title}`);
  return { number: made.number, state: 'open', created: true };
}

const loadComments = async ({ repo, number, ghImpl }) =>
  (await ghApi(`repos/${repo}/issues/${number}/comments?per_page=100`, {}, ghImpl)).map((c) => c.body ?? '');

const postComment = async ({ repo, number, body, ghImpl }) => {
  await ghApi(`repos/${repo}/issues/${number}/comments`, { method: 'POST', body: { body } }, ghImpl);
};

// ---------- 周度候选（发帖后的合并历史里挑 7 天窗口 🔴，候选缺 meta 的补探测） ----------
async function produceCandidates({ merged, date, windowDays, noApi, ghImpl, fetchImpl, weeklyCandidates, issueNumber, cache }) {
  const picked0 = pickWeeklyCandidates(merged, { today: date, windowDays });
  const reposMeta = new Map();
  for (const c of picked0) {
    // 当日扫描已探测过的仓直接复用（省一次 repos+trees API）；--no-api 全走空 meta
    const known = cache?.get(c.repo);
    reposMeta.set(c.repo, known ?? (noApi ? {} : await probeRepo(c.repo, { ghImpl, fetchImpl, checkHomepage: true })));
  }
  const candidates = pickWeeklyCandidates(merged, { today: date, windowDays, reposMeta });
  const payload = { generatedAt: new Date().toISOString(), date, windowDays, issueNumber, candidates };
  writeFileSync(weeklyCandidates, `${JSON.stringify(payload, null, 1)}\n`);
  console.error(`  📋 周度候选 ${candidates.length} 仓（近 ${windowDays} 天）→ ${weeklyCandidates}`);
  return candidates;
}

// ---------- 每日扫描主流程 ----------
// 返回 {mode: 'full'|'no-new'|'dup', body?, items, source, issueNumber?, posted, candidatesPath?}
export async function runDailyScan(opts) {
  const { since, limit, minStars, date, month, repo, dryRun, force, noApi, out } = opts;
  const sites = JSON.parse(readFileSync(opts.sitesFile, 'utf8'));
  const siteMap = indexSitesByRepo(sites);

  opts.stage = '抓取 trending 页';
  const { repos, source } = await scanTrending({ since, limit, minStars, today: date, fixture: opts.fixture, noFallback: opts.noFallback, fetchHtmlImpl: opts.fetchHtmlImpl, ghImpl: opts.ghImpl });

  opts.stage = '对账 + 逐仓判定';
  const items = [];
  const seen = new Set();
  for (const r of repos) {
    const key = repoKey(r.full_name);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    let item;
    if (siteMap.has(key)) {
      item = { repo: key, url: r.url, desc: r.desc, language: r.language, stars: r.stars, periodStars: r.periodStars ?? null, verdict: 'collected' };
    } else if (noApi) {
      item = { repo: key, url: r.url, desc: r.desc, language: r.language, stars: r.stars, periodStars: r.periodStars ?? null, verdict: 'unknown', unknownReason: '--no-api：未对账收录，API 检测被跳过' };
    } else {
      const probed = await probeRepo(key, { ghImpl: opts.ghImpl, fetchImpl: opts.fetchImpl, checkHomepage: true });
      item = { ...probed, periodStars: r.periodStars ?? null };
    }
    items.push(item);
  }
  console.error(`  对账 ${items.length} 仓：${['collected', 'upstream-zh', 'unknown', 'no-zh'].map((v) => `${v}=${items.filter((i) => i.verdict === v).length}`).join(' ')}`);

  let issueNumber = null;
  let bodies = [];
  let history = { dates: [], byRepo: new Map() };
  if (!dryRun) {
    opts.stage = '定位月度 issue';
    const issue = await loadMonthlyIssue({ repo, month, create: true, ghImpl: opts.ghImpl, issueOverride: opts.issueOverride });
    issueNumber = issue.number;
    opts.stage = '读取月度 issue 历史';
    bodies = await loadComments({ repo, number: issueNumber, ghImpl: opts.ghImpl });
    history = parseScanHistory(bodies);
    if (bodies.some((b) => b.includes(dailyAnchor(date))) && !force) {
      console.error(`  ↩️ ${date} 已报过（同日幂等跳过，--force 强制重发）`);
      if (out) writeOut(out, { date, month, since, source, audited: items.length, items, issueNumber, posted: false, mode: 'dup' });
      return { mode: 'dup', items, source, issueNumber, posted: false };
    }
    // 历史合流：本月已报过的 🔴 不再全量重报（repeat 标记 + 连击/首见回填）。
    // 连击把「今天」计入（今日在场 = 仍在榜，真实连击含今天），否则永远只报到昨天
    const latest = history.dates.length && history.dates[history.dates.length - 1] > date ? history.dates[history.dates.length - 1] : date;
    for (const it of items) {
      if (it.verdict !== 'no-zh') continue;
      const entries = history.byRepo.get(it.repo) ?? [];
      it.repeat = entries.some((e) => e.verdict === 'no-zh');
      const entriesToday = entries.some((e) => e.date === date) ? entries : entries.concat([{ date, verdict: it.verdict }]);
      it.streakDays = streakDays(entriesToday, latest);
      it.firstSeen = firstSeenOf(entriesToday.filter((e) => e.verdict === 'no-zh'));
    }
  }

  const noZh = items.filter((i) => i.verdict === 'no-zh');
  const hasNew = noZh.some((i) => !i.repeat);
  const body = hasNew
    ? renderDailyReport({ date, source, since, limit, minStars, items, siteMap })
    : renderNoNew({ date, audited: items.length, source, repeats: noZh.filter((i) => i.repeat) });

  let posted = false;
  if (!dryRun) {
    opts.stage = '回帖月度 issue';
    await postComment({ repo, number: issueNumber, body, ghImpl: opts.ghImpl });
    posted = true;
    console.error(`  💬 已回帖 #${issueNumber}（${hasNew ? '完整报告' : '无新增轻量帖'}）`);
  }
  if (out) {
    writeOut(out, { date, month, since, source, audited: items.length,
      stats: Object.fromEntries(['collected', 'upstream-zh', 'unknown', 'no-zh'].map((v) => [v, items.filter((i) => i.verdict === v).length])),
      items, issueNumber, posted, mode: hasNew ? 'full' : 'no-new' });
  }

  // 周度候选：发完当日帖后把当日报告并入历史再挑（今天的 🔴 也要进 7 天窗口）
  let candidatesPath;
  if (opts.weeklyCandidates) {
    opts.stage = '产出周度候选';
    const merged = parseScanHistory(dryRun ? bodies : bodies.concat([body]));
    const cache = new Map(items.filter((i) => i.verdict === 'no-zh').map((i) => [i.repo, i]));
    await produceCandidates({ merged, date, windowDays: opts.windowDays, noApi, ghImpl: opts.ghImpl, fetchImpl: opts.fetchImpl, weeklyCandidates: opts.weeklyCandidates, issueNumber, cache });
    candidatesPath = opts.weeklyCandidates;
  }
  return { mode: hasNew ? 'full' : 'no-new', body, items, source, issueNumber, posted, candidatesPath };
}

// ---------- 只产周度候选（--no-scan：不发当日帖，从月度 issue 历史挑） ----------
export async function runWeeklyCandidatesOnly(opts) {
  const { repo, month, date, windowDays, noApi } = opts;
  const issue = await loadMonthlyIssue({ repo, month, create: false, ghImpl: opts.ghImpl, issueOverride: opts.issueOverride });
  if (!issue) throw new Error(`找不到月度 issue（${renderIssueTitle(month)}，label trending-report）——先跑一次每日扫描`);
  const bodies = await loadComments({ repo, number: issue.number, ghImpl: opts.ghImpl });
  const merged = parseScanHistory(bodies);
  return produceCandidates({ merged, date, windowDays, noApi, ghImpl: opts.ghImpl, fetchImpl: opts.fetchImpl, weeklyCandidates: opts.weeklyCandidates, issueNumber: issue.number });
}

// ---------- 周度评估帖发布（校验锚点 + 同周幂等） ----------
const WEEKLY_ANCHOR_RE = /<!--\s*trending-weekly:(\d{4}-W\d{2})\s*-->/;

export async function postWeeklyEval({ repo, month, file, dryRun, ghImpl, issueOverride, readImpl } = {}) {
  const content = await (readImpl ?? ((p) => readFileSync(p, 'utf8')))(file);
  const week = WEEKLY_ANCHOR_RE.exec(content)?.[1];
  if (!week) {
    throw Object.assign(new Error('周度评估产物缺少锚点 <!-- trending-weekly:YYYY-Www -->，拒绝发布'), { code: 2 });
  }
  const issue = await loadMonthlyIssue({ repo, month, create: false, ghImpl, issueOverride });
  if (!issue) throw Object.assign(new Error(`找不到月度 issue（${renderIssueTitle(month)}，label trending-report）`), { code: 1 });
  const bodies = await loadComments({ repo, number: issue.number, ghImpl });
  if (bodies.some((b) => b.includes(weeklyAnchor(week)))) {
    console.error(`  ↩️ ${week} 周度评估已发过（幂等跳过）`);
    return { mode: 'dup', week, issueNumber: issue.number, posted: false };
  }
  if (dryRun) {
    console.error(`  🧪 dry-run：锚点校验通过（${week}，将帖到 #${issue.number}），未发布`);
    return { mode: 'dry', week, issueNumber: issue.number, posted: false };
  }
  await postComment({ repo, number: issue.number, body: `${content.trim()}\n`, ghImpl });
  console.error(`  💬 周度评估 ${week} 已帖到 #${issue.number}`);
  return { mode: 'posted', week, issueNumber: issue.number, posted: true };
}

// ---------- 失败回帖（运行必有回帖；发帖本身失败则只退出非零） ----------
async function failLoudly({ repo, month, date, stage, error, ghImpl, issueOverride }) {
  try {
    const issue = await loadMonthlyIssue({ repo, month, create: true, ghImpl, issueOverride });
    await postComment({ repo, number: issue.number, body: renderFailure({ date, error: String(error?.message ?? error), stage }), ghImpl });
    console.error(`  ⚠️ 失败回帖已发到 #${issue.number}`);
  } catch (e2) {
    console.error(`  ⚠️ 失败回帖也没发出去：${e2.message}`);
  }
}

function writeOut(path, data) {
  writeFileSync(path, `${JSON.stringify(data, null, 1)}\n`);
}

// ---------- main ----------
async function main() {
  const repo = OPTS.repo ?? GH_REPO_DEFAULT();
  const month = OPTS.date.slice(0, 7);
  const common = { repo, month, date: OPTS.date, windowDays: OPTS.windowDays, issueOverride: OPTS.issue };

  if (OPTS.postWeekly) {
    await postWeeklyEval({ ...common, file: OPTS.weeklyFile, dryRun: OPTS.dryRun });
    return 0;
  }
  if (OPTS.weeklyNote) {
    if (OPTS.dryRun) {
      console.error(`  🧪 dry-run：将帖到月度 issue：${OPTS.message.slice(0, 120)}`);
      return 0;
    }
    const issue = await loadMonthlyIssue({ ...common, create: false });
    if (!issue) throw new Error('找不到月度 issue（label trending-report）');
    await postComment({ repo, number: issue.number, body: OPTS.message });
    console.error(`  💬 已帖到 #${issue.number}`);
    return 0;
  }
  try {
    if (OPTS.noScan) {
      await runWeeklyCandidatesOnly({ ...common, weeklyCandidates: OPTS.weeklyCandidates, noApi: OPTS.noApi });
      return 0;
    }
    const r = await runDailyScan({
      ...common, since: OPTS.since, limit: OPTS.limit, minStars: OPTS.minStars,
      dryRun: OPTS.dryRun, sitesFile: OPTS.sitesFile, fixture: OPTS.fixture,
      noFallback: OPTS.noFallback, noApi: OPTS.noApi, out: OPTS.out,
      weeklyCandidates: OPTS.weeklyCandidates, force: OPTS.force,
    });
    if (r.body) process.stdout.write(`${r.body}\n`);
    return 0;
  } catch (e) {
    if (e?.code === 2) {
      console.error(`❌ ${e.message}`);
      return 2;
    }
    console.error(`❌ 扫描失败（阶段：${OPTS.stage ?? '初始化'}）：${e.message}`);
    if (!OPTS.dryRun) {
      await failLoudly({ repo, month, date: OPTS.date, stage: OPTS.stage ?? '初始化', error: e, issueOverride: OPTS.issue });
    }
    return 1;
  }
}

if (isMain) {
  main().then((code) => process.exit(code)).catch((e) => {
    if (e?.code === 2) {
      console.error(`❌ ${e.message}`);
      process.exit(2);
    }
    console.error(`❌ 未预期异常：${e?.stack ?? e}`);
    process.exit(1);
  });
}
