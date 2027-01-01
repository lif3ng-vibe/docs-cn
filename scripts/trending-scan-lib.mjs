// trending-scan 纯函数库：trending HTML 解析（零依赖）/ 实体解码 / sites.json 仓库对账 /
// zh 证据判定（树路径 + 简介/homepage 中文信号 + 站点内容级探测）/ 文档形态探测（引擎特征文件）/
// 评论锚点生成与解析（每日/每仓/周度）/ 连续上榜天数统计 / 每日报告与月度 issue 正文渲染 /
// Search API 兜底结果映射 / 周度候选挑选。CLI 主脚本见 trending-scan.mjs，单测见同名 .test.mjs。
//
// 四档判定口径（与月度 issue 正文说明一致）：
//   ✅ collected   = 仓库命中 sites.json repo 字段（本库已收录 → 已有中文文档）
//   🟡 upstream-zh = 树内 zh 文档路径 / 简介或 homepage 中文信号（附证据）
//   ⚪ unknown     = git 树截断或 API 失败，无从判断（人工复核）
//   🔴 no-zh       = 以上全部不命中（本库收录候选）

// ---------- 通用 ----------
export function decodeEntities(s) {
  return String(s ?? '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function stripTags(html) {
  return decodeEntities(String(html ?? '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

// 'owner/name' 归一键：仅认 GitHub 仓（owner 段不含点——GitHub 用户/组织名只有字母数字与连字符）。
// 非 GitHub URL（闭源站的站点地址等）返回 ''，对账时自然跳过
export function repoKey(raw) {
  if (!raw) return '';
  let s = String(raw).trim().toLowerCase();
  s = s.replace(/^[a-z][a-z0-9+.-]*:\/\//, ''); // https:// git:// …
  s = s.replace(/^(?:www\.)?github\.com[:/]/, '').replace(/^git@github\.com:/, '');
  if (!s.includes('/')) return '';
  const slash = s.indexOf('/');
  const owner = s.slice(0, slash);
  const name = s.slice(slash + 1);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(owner)) return ''; // aihero.dev/… 这类站点域名不是 owner
  const m = /^([a-z0-9][a-z0-9._-]*?)(?:\.git)?(?:\/.*)?$/.exec(name);
  return m ? `${owner}/${m[1]}` : '';
}

// 'owner/name' → 仓库 URL
export function repoUrl(key) {
  const k = repoKey(key);
  return k ? `https://github.com/${k}` : '';
}

// ---------- trending HTML 解析 ----------
// 未文档化页面，GitHub 改版即解析挂——解析结果为空由主脚本回落 Search API（来源标注）
export function parseTrendingHtml(html) {
  const text = String(html ?? '');
  const articles = [...text.matchAll(/<article class="Box-row">([\s\S]*?)<\/article>/g)].map((m) => m[1]);
  const repos = [];
  for (const a of articles) {
    const href = /<h2[^>]*>[\s\S]*?href="\/([^"?#]+)"[\s\S]*?<\/h2>/.exec(a)?.[1];
    if (!href) continue;
    const full_name = href.replace(/\/+$/, '');
    if (!/^[^/]+\/[^/]+$/.test(full_name)) continue;
    const descHtml = /<p class="col-9[^"]*"[^>]*>([\s\S]*?)<\/p>/.exec(a)?.[1];
    const language = /itemprop="programmingLanguage">([^<]+)</.exec(a)?.[1]?.trim() ?? '';
    // 总 star 数：stargazers 链接块尾部数字（捕获必须以数字开头——svg path 数据与节点间
    // 空白里全是数字/空白字符，宽松式会先吃进纯空白再撞 '<'，实测捕出 "\n    "）
    const starsHtml = /href="\/[^"]+\/stargazers"[\s\S]*?(\d[\d,]*)\s*</.exec(a)?.[1];
    const stars = toInt(starsHtml);
    const periodMatch = /(\d[\d,]*)\s*stars?\s+(today|this week|this month)/.exec(a);
    const periodStars = periodMatch ? toInt(periodMatch[1]) : null;
    repos.push({
      full_name,
      url: `https://github.com/${full_name}`,
      desc: descHtml ? stripTags(descHtml) : '',
      language,
      stars,
      periodStars,
    });
  }
  const periodMap = { today: 'daily', 'this week': 'weekly', 'this month': 'monthly' };
  const periodRaw = /\d[\d,]*\s*stars?\s+(today|this week|this month)/.exec(text)?.[1];
  return { repos, period: periodRaw ? periodMap[periodRaw] : null };
}

function toInt(s) {
  if (s == null) return null;
  const n = parseInt(String(s).replace(/[,\s]/g, ''), 10);
  return Number.isFinite(n) ? n : null;
}

// ---------- Search API 兜底（官方接口，不怕 trending 改版；口径不同：新爆仓而非全榜热仓） ----------
export function searchReposQuery({ sinceDate, minStars = 100, perPage = 25 }) {
  const params = new URLSearchParams({
    q: `created:>${sinceDate} stars:>${minStars}`,
    sort: 'stars',
    order: 'desc',
    per_page: String(perPage),
  });
  return `search/repositories?${params.toString()}`;
}

export function mapSearchResults(json) {
  const items = Array.isArray(json?.items) ? json.items : [];
  return {
    repos: items.map((r) => ({
      full_name: r.full_name ?? `${r.owner?.login ?? '?'}/${r.name ?? '?'}`,
      url: r.html_url ?? repoUrl(`${r.owner?.login}/${r.name}`),
      desc: r.description ?? '',
      language: r.language ?? '',
      stars: r.stargazers_count ?? null,
      periodStars: null,
    })),
    period: 'search-fallback',
  };
}

// ---------- sites.json 对账 ----------
// sites 条目 → Map<repoKey, {slugs:[], names:[]}>（一仓多站：orca 与 orca-mirror 同仓）
export function indexSitesByRepo(sites) {
  const map = new Map();
  for (const s of sites ?? []) {
    const key = repoKey(s.repo);
    if (!key) continue;
    if (!map.has(key)) map.set(key, { slugs: [], names: [] });
    const e = map.get(key);
    e.slugs.push(s.slug);
    e.names.push(s.name);
  }
  return map;
}

// ---------- zh 证据判定 ----------
const CJK_RE = /[\u3400-\u9fff\uf900-\ufaff]/;
export const isCjk = (s) => CJK_RE.test(String(s ?? ''));

// README.zh-CN.md / README.zh.md / README_zh.md / README-zh.md / README.zh-tw.md / README-CN.md …
const ZH_README_RE = /(?:^|\/)readme(?:[-_.](?:zh|cn|chinese))(?:[-_.](?:hans|hant|cn|tw|hk|mo|sg))?(?:\.mdx?|\.txt)?$/i;
// 整页翻译文件：intro.zh.md / getting-started.zh-CN.mdx …
const ZH_SUFFIX_FILE_RE = /(?:^|\/)[^/]+\.zh(?:[-_.](?:cn|hans|hant|tw|hk|mo|sg))?\.mdx?$/i;
// docs/zh/、docs/zh-cn/、i18n/zh_Hans/、locales/zh/、website/translated_docs/zh/ …
const ZH_DIR_RE = new RegExp(
  '(?:^|/)(?:docs?|i18n|intl|locales?|langs?|languages?|website|content|translated_docs|manual|handbook|guides?|help|wiki)' +
    '/zh(?:[-_](?:cn|hans|hant|tw|hk|mo|sg))?(?:/|$)',
  'i',
);
// 顶层 zh/ zh-cn/ zh_Hans/ 目录（常见仓库直接用顶层目录放中文文档）
const ZH_TOPDIR_RE = /^zh(?:[-_](?:cn|hans|hant|tw|hk|mo|sg))?(?:\/|$)/i;

// git 树路径列表 → zh 证据字符串数组（去重、截到 8 条）
export function classifyTreeZh(paths) {
  const hits = [];
  for (const p of paths ?? []) {
    if (ZH_README_RE.test(p) || ZH_SUFFIX_FILE_RE.test(p) || ZH_DIR_RE.test(p) || ZH_TOPDIR_RE.test(p)) {
      hits.push(p);
    }
  }
  return [...new Set(hits)].slice(0, 8);
}

// homepage URL 的中文信号：路径含 /zh(-cn…) 段，或 .cn 域名。返回证据串或 null（弱信号，报告标注）
export function classifyHomepageZh(rawUrl) {
  if (!rawUrl) return null;
  let u;
  try {
    u = new URL(String(rawUrl));
  } catch {
    return null;
  }
  if (/(?:^|\.|\/)cn$/i.test(u.hostname) || u.hostname.endsWith('.cn')) {
    return `homepage 域名 .cn（${u.hostname}）`;
  }
  if (/\/zh(?:[-_](?:cn|hans|hant|tw))?(?:\/|$)/i.test(u.pathname)) {
    return `homepage 路径含 zh 段（${u.pathname}）`;
  }
  return null;
}

// 单仓 zh 证据汇总：树路径 + 简介 + homepage。返回证据串数组（空数组 = 无证据）
export function findZhEvidence({ treePaths, description, homepage }) {
  const ev = [];
  for (const p of classifyTreeZh(treePaths)) ev.push(`\`${p}\``);
  if (isCjk(description)) ev.push('简介含中文');
  const hp = classifyHomepageZh(homepage);
  if (hp) ev.push(hp);
  return ev;
}

// ---------- 单仓判定（证据齐活后一步定性） ----------
export function classifyRepo({ collected, zhEvidence, treeTruncated, apiError }) {
  if (collected) return 'collected';
  if (zhEvidence?.length) return 'upstream-zh';
  if (treeTruncated || apiError) return 'unknown';
  return 'no-zh';
}

// ---------- 文档形态探测（针对 🔴 候选：区分 有独立文档站 / 仓库 docs 工程 / README 即文档 / 无文档） ----------
// 引擎特征文件（path 判定；Starlight/Nextra 等需组合条件，见 detectDocsEngine）
const ENGINE_RULES = [
  ['Docusaurus', /(?:^|\/)docusaurus\.config\.(?:js|ts|mjs)$/i],
  ['VitePress', /(?:^|\/)(?:docs\/)?\.vitepress\/config\.(?:js|ts|mjs|mts)$/i],
  ['VuePress', /(?:^|\/)\.vuepress\//i],
  ['Rspress', /(?:^|\/)rspress\.config\.(?:js|ts|mjs)$/i],
  ['MkDocs', /(?:^|\/)mkdocs\.(?:yml|yaml)$/i],
  ['mdBook', /(?:^|\/)book\.toml$/i],
  ['Sphinx', /(?:^|\/)docs?\/conf\.py$/i],
  ['GitBook', /(?:^|\/)\.gitbook\.(?:yaml|yml)$|^\.gitbook\.yaml$/i],
];

// Astro（Starlight）与 Next（Nextra/Fumadocs）特征不够独特，需组合条件降低误报
function detectDocsEngine(paths) {
  for (const [name, re] of ENGINE_RULES) {
    if (paths.some((p) => re.test(p))) return name;
  }
  const astroConfig = paths.some((p) => /(?:^|\/)astro\.config\.(?:mjs|ts|js)$/i.test(p));
  if (astroConfig && paths.some((p) => /^src\/content\/docs(?:\/|\.|$)/i.test(p))) return 'Starlight(Astro)';
  const nextConfig = paths.some((p) => /(?:^|\/)next\.config\.(?:mjs|js|ts)$/i.test(p));
  if (nextConfig && paths.some((p) => /^(?:content\/docs|app\/docs|docs)(?:\/|$)/i.test(p))) return 'Nextra/Fumadocs(Next)';
  return null;
}

// 返回 {form, engine}。form ∈ docs-site(文档引擎)/docs-dir(有 docs/ 工程无引擎特征)/
// readme-only(README 即文档)/none(仓库内无任何文档形态)。homepage 可达性单独报告，不并入 form。
export function detectDocsForm(paths) {
  const engine = detectDocsEngine(paths ?? []);
  if (engine) return { form: 'docs-site', engine };
  const hasDocsDir = (paths ?? []).some((p) => /^(?:docs|content\/docs)(?:\/|$)/i.test(p));
  if (hasDocsDir) return { form: 'docs-dir', engine: null };
  const hasReadme = (paths ?? []).some((p) => /(?:^|\/)readme(?:\.[a-z-]+)?\.?(?:mdx?|txt)?$/i.test(p));
  if (hasReadme) return { form: 'readme-only', engine: null };
  return { form: 'none', engine: null };
}

export const DOC_FORM_LABEL = {
  'docs-site': '有独立文档站',
  'docs-dir': '仓库内 docs 工程',
  'readme-only': 'README 即文档',
  none: '仓库内无文档形态',
};

// ---------- 站点级中文探测（issue #43 修订：文档在独立站点上、源码不在仓库的形态——
// firecrawl 实录：仓库树无 zh 路径、homepage=firecrawl.dev 不带 zh 段，但 docs.firecrawl.dev 有 /zh） ----------
const ZH_LANG_RE = /^(?:zh|cn)(?:[-_](?:cn|hans|hant|tw|hk|mo|sg))?$/i;
// 页面链接里的 zh 语言段：/zh、/zh-CN、/zh-cn、/zh_Hans、/zh-tw…
const ZH_HREF_RE = /(?:^|\/)(?:zh|zh[-_](?:cn|hans|hant|tw|hk|mo|sg))(?:\/|$)/i;

function absoluteUrl(raw, baseUrl) {
  try {
    const u = new URL(raw, baseUrl);
    return u.origin + u.pathname.replace(/\/+$/, '') + u.search;
  } catch {
    return null;
  }
}

function tagAttrs(tag) {
  const attrs = {};
  for (const m of tag.matchAll(/([a-zA-Z-]+)\s*=\s*"([^"]*)"/g)) attrs[m[1].toLowerCase()] = m[2];
  for (const m of tag.matchAll(/([a-zA-Z-]+)\s*=\s*'([^']*)'/g)) attrs[m[1].toLowerCase()] = attrs[m[1].toLowerCase()] ?? m[2];
  return attrs;
}

// hreflang alternate（语言协商标准信号）：hreflang 为 zh*/cn* 的 <link rel="alternate">。
// 属性顺序无关（按标签整体解析），相对 URL 归一。返回 [{hreflang, url}]（去重，≤5 条）
export function extractHreflangZh(html, baseUrl) {
  const out = [];
  const seen = new Set();
  for (const m of String(html ?? '').matchAll(/<link\b[^>]*>/gi)) {
    const a = tagAttrs(m[0]);
    if ((a.rel ?? '').toLowerCase() !== 'alternate' || !a.hreflang || !a.href) continue;
    // RSS/atom 喂源也带 hreflang+alternate，但不是文档页，跳过省一次无谓抓取
    if (/rss|atom/i.test(a.type ?? '')) continue;
    if (!ZH_LANG_RE.test(a.hreflang)) continue;
    const url = absoluteUrl(a.href, baseUrl);
    if (url && !seen.has(url)) {
      seen.add(url);
      out.push({ hreflang: a.hreflang, url });
    }
    if (out.length >= 5) break;
  }
  return out;
}

// <html lang="zh-CN">（入口页直接是中文的形态）
export function htmlLangOf(html) {
  const m = /<html\b[^>]*\blang\s*=\s*["']([^"']+)["']/i.exec(String(html ?? ''));
  return m ? m[1].trim() : null;
}

// 页面里 zh 语言段的链接（语言切换器/导航）：归一去重，≤5 条
export function extractZhLinks(html, baseUrl) {
  const out = [];
  const seen = new Set();
  for (const m of String(html ?? '').matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi)) {
    const url = absoluteUrl(m[1], baseUrl);
    if (!url) continue;
    let path;
    try {
      path = new URL(url).pathname;
    } catch {
      continue;
    }
    if (!ZH_HREF_RE.test(path) || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
    if (out.length >= 5) break;
  }
  return out;
}

// Markdown 版 zh 链接提取（raw README 探测用）：[text](url) 与裸 URL 两种形态。
// 松扫只产候选，后续都要抓页面内容确证，误报只多一次 GET，无害
export function extractZhLinksFromMarkdown(md, baseUrl) {
  const text = String(md ?? '');
  const htmlish = text.replace(/\[[^\]]*\]\(([^)\s]+)[^)]*\)/g, '<a href="$1"></a>');
  const out = extractZhLinks(htmlish, baseUrl);
  const seen = new Set(out);
  for (const m of text.matchAll(/https?:\/\/[^\s)"'<>]+/g)) {
    const url = absoluteUrl(m[0], baseUrl);
    if (!url || seen.has(url)) continue;
    let path;
    try {
      path = new URL(url).pathname;
    } catch {
      continue;
    }
    if (!ZH_HREF_RE.test(path)) continue;
    seen.add(url);
    out.push(url);
    if (out.length >= 5) break;
  }
  return out;
}

// docs 站发现：homepage HTML 里的 docs 子域或 /docs 路径（限同注册域，防外站误抓）。≤3 条
export function extractDocsUrls(html, baseUrl) {
  const out = [];
  const seen = new Set();
  let baseHost;
  try {
    baseHost = new URL(baseUrl).hostname;
  } catch {
    return out;
  }
  const registrable = baseHost.split('.').slice(-2).join('.');
  for (const m of String(html ?? '').matchAll(/(?:href|content|src)\s*=\s*["'](https?:\/\/[^"'\s]+)["']/gi)) {
    let u;
    try {
      u = new URL(m[1]);
    } catch {
      continue;
    }
    if (!u.hostname.endsWith(registrable)) continue;
    const isDocsSub = u.hostname === `docs.${registrable}` || u.hostname.endsWith(`.docs.${registrable}`);
    const isDocsPath = u.hostname === baseHost && /^\/docs(?:\/|$)/i.test(u.pathname);
    if (!isDocsSub && !isDocsPath) continue;
    const norm = u.origin + u.pathname.replace(/\/+$/, '');
    if (seen.has(norm)) continue;
    seen.add(norm);
    out.push(norm);
    if (out.length >= 3) break;
  }
  return out;
}

// CJK 密度：中文字符占比与绝对数（文档页有大量代码/导航拉低占比，firecrawl 实测 2.3%）
export function cjkDensity(text) {
  const clean = String(text ?? '').replace(/\s+/g, '');
  const total = clean.length;
  let cjk = 0;
  for (const ch of clean) {
    const c = ch.codePointAt(0);
    if ((c >= 0x3400 && c <= 0x9fff) || (c >= 0xf900 && c <= 0xfaff)) cjk += 1;
  }
  return { count: cjk, ratio: total ? cjk / total : 0 };
}

// zh 页确证：html lang=zh*（强）或 CJK 绝对数 ≥200 且占比 ≥2%（内容信号，阈值按 firecrawl 实测校准）。
// 仅存在 /zh 链接不算（可能是占位死链），必须抓到页面本体确认
export function confirmZhPage(html) {
  const lang = htmlLangOf(html);
  if (lang && /^zh(?:[-_]|$)/i.test(lang)) return { confirmed: true, signal: `lang=${lang}` };
  const text = String(html ?? '').replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ');
  const { count, ratio } = cjkDensity(text.replace(/<[^>]*>/g, ' '));
  if (count >= 200 && ratio >= 0.02) return { confirmed: true, signal: `CJK ${count} 字（占比 ${(ratio * 100).toFixed(1)}%）` };
  return { confirmed: false, signal: lang ? `lang=${lang}` : `CJK ${count} 字（占比 ${(ratio * 100).toFixed(1)}%）` };
}

// ---------- 日期 / 锚点 ----------
// UTC 日期（扫描按 UTC 口径，与 Actions run 日期一致）
export function utcToday(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

export function isoWeekOf(dateStr) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  // ISO 周：周四所在周；用 UTC 计算避免本地时区漂移
  const day = (d.getUTCDay() + 6) % 7; // 周一=0 … 周日=6
  const thursday = new Date(d);
  thursday.setUTCDate(d.getUTCDate() - day + 3);
  const week1Thu = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 4));
  const w1day = (week1Thu.getUTCDay() + 6) % 7;
  week1Thu.setUTCDate(week1Thu.getUTCDate() - w1day);
  const week = Math.round((thursday - week1Thu) / (7 * 86400000)) + 1;
  return `${thursday.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export const dailyAnchor = (date) => `<!-- trending-scan:${date} -->`;
export const weeklyAnchor = (isoWeek) => `<!-- trending-weekly:${isoWeek} -->`;
export const repoAnchor = (name, verdict) => `<!-- trending-repo:${name} verdict=${verdict} -->`;

const REPO_ANCHOR_RE = /<!--\s*trending-repo:([^\s>]+)\s+verdict=([a-z-]+)\s*-->/g;
const DAILY_ANCHOR_RE = /<!--\s*trending-scan:(\d{4}-\d{2}-\d{2})\s*-->/;

// 月度 issue 全部评论体 → {dates:[日期升序], byRepo: Map<repo, [{date, verdict}]>}
// 一条评论 = 一个扫描日（daily anchor）；周度评估帖只带 weekly anchor，不参与本解析
export function parseScanHistory(bodies) {
  const dates = new Set();
  const byRepo = new Map();
  for (const body of bodies ?? []) {
    const dm = DAILY_ANCHOR_RE.exec(String(body ?? ''));
    if (!dm) continue;
    const date = dm[1];
    dates.add(date);
    for (const m of String(body).matchAll(REPO_ANCHOR_RE)) {
      const [, repo, verdict] = m;
      if (!byRepo.has(repo)) byRepo.set(repo, []);
      byRepo.get(repo).push({ date, verdict });
    }
  }
  return { dates: [...dates].sort(), byRepo };
}

// 该仓的判定记录（全部扫描日里最新一次的 verdict；无记录 = null）
export function latestVerdictOf(history, repo) {
  const entries = history.byRepo.get(repo);
  if (!entries?.length) return null;
  return entries[entries.length - 1].verdict;
}

// 连续上榜天数：从最近扫描日往回数，日期逐日连续才续上（断一天即清零）
export function streakDays(entries, latestDate) {
  if (!entries?.length || !latestDate) return 0;
  const set = new Set(entries.map((e) => e.date));
  let n = 0;
  const d = new Date(`${latestDate}T00:00:00Z`);
  while (set.has(d.toISOString().slice(0, 10))) {
    n += 1;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return n;
}

export function firstSeenOf(entries) {
  if (!entries?.length) return null;
  return entries.map((e) => e.date).sort()[0];
}

// ---------- 周度候选（Claude 周度评估输入） ----------
// 最近 windowDays 天内出现过 verdict=no-zh 的仓库（含今天），按最近一次上榜 star 降序
export function pickWeeklyCandidates(history, { today, windowDays = 7, reposMeta = new Map() }) {
  const cutoff = new Date(`${today}T00:00:00Z`);
  cutoff.setUTCDate(cutoff.getUTCDate() - (windowDays - 1));
  const cutoffStr = cutoff.toISOString().slice(0, 10);
  const out = [];
  for (const [repo, entries] of history.byRepo) {
    const noZh = entries.filter((e) => e.verdict === 'no-zh' && e.date >= cutoffStr && e.date <= today);
    if (!noZh.length) continue;
    const meta = reposMeta.get(repo) ?? {};
    out.push({
      repo,
      url: repoUrl(repo),
      firstSeen: firstSeenOf(entries.filter((e) => e.verdict === 'no-zh')),
      lastSeen: noZh[noZh.length - 1].date,
      streakDays: streakDays(entries, history.dates[history.dates.length - 1] ?? today),
      daysInWindow: noZh.length,
      desc: meta.desc ?? '',
      language: meta.language ?? '',
      stars: meta.stars ?? null,
      homepage: meta.homepage ?? '',
      homepageStatus: meta.homepageStatus ?? null,
      docForm: meta.docForm ?? null,
      engine: meta.engine ?? null,
    });
  }
  out.sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0));
  return out;
}

// ---------- 渲染 ----------
const fmtStars = (n) => (n == null ? '—' : n.toLocaleString('en-US'));

export function renderIssueTitle(month) {
  return `Trending 扫描月报 ${month}`;
}

// 新建月度 issue 的正文（判定口径说明，一次性）
export function renderIssueBody(month) {
  return [
    `## ${renderIssueTitle(month)}`,
    '',
    `每日自动扫描 [GitHub Trending](https://github.com/trending)（workflow \`trending-scan.yml\`，每天北京时间上午），逐仓判断「是否已有中文文档」，按日追加到本 issue；每周一追加 Claude 周度收录推荐榜。跨月自动开新单。`,
    '',
    '**判定口径**：',
    '- ✅ **本库已收录**：仓库命中本库 `sites.json` 的 `repo` 字段（含 EN 镜像与 `-mirror` 站）——已有中文文档',
    '- 🟡 **上游自带中文**：仓库树存在 zh 文档路径（`README.zh-CN.md`、`docs/zh*`、`i18n/zh*`、`locales/zh*` 等）；或简介 / homepage 呈中文信号；或**站点级探测**命中——homepage / docs 子域的 `hreflang` 中文候选 / 语言切换 `/zh` 链接 / raw README 中文站直链，抓页面本体确证（`lang=zh*` 或 CJK ≥200 字且占比 ≥2%）后认定（文档在独立站点、源码不在仓库的形态，如 docs.firecrawl.dev/zh）',
    '- ⚪ **未确定**：git 树截断（>10 万条目）或 API 失败，无从判断——需人工复核',
    '- 🔴 **无中文文档且未收录**：以上全部不命中——本库收录候选（每周一 Claude 周度评估在评论区给出推荐榜）',
    '',
    '同月每日评论去重：已报过的 🔴 仓库不再重列，持续上榜者标注「已连续 N 天」。机器可读锚点：每日 `<!-- trending-scan:YYYY-MM-DD -->`、每仓 `<!-- trending-repo:owner/name verdict=... -->`、周度评估 `<!-- trending-weekly:YYYY-Www -->`。',
    '',
    '数据来源：[GitHub Trending](https://github.com/trending) HTML（解析失败自动回落 GitHub Search API 并在报告标注来源）；本报告只读，不自动打 `request` / `translate` label，收录由人工确认后另开需求单。',
  ].join('\n');
}

function repoLine(item, { withStreak, siteInfo }) {
  const bits = [`**[${item.repo}](${repoUrl(item.repo)})**`];
  const starBits = [`⭐ ${fmtStars(item.stars)}`];
  if (item.periodStars != null) starBits.push(`（本期 +${fmtStars(item.periodStars)}）`);
  bits.push(starBits.join(' '));
  if (item.language) bits.push(item.language);
  if (item.desc) bits.push(item.desc.length > 120 ? `${item.desc.slice(0, 117)}…` : item.desc);
  let extra = '';
  if (item.verdict === 'no-zh') {
    const form = item.docForm ? DOC_FORM_LABEL[item.docForm] + (item.engine ? `（${item.engine}）` : '') : '未知';
    extra = ` —— 文档形态：${form}`;
    if (item.homepage) {
      const hp = item.homepageStatus != null ? `（HTTP ${item.homepageStatus}）` : '（不可达）';
      extra += `；[homepage](${item.homepage})${hp}`;
    }
    if (withStreak && item.streakDays >= 2) extra += `；**已连续 ${item.streakDays} 天上榜**（本月首见 ${item.firstSeen}）`;
  } else if (item.verdict === 'upstream-zh') {
    extra = item.zhEvidence?.length ? ` —— 证据：${item.zhEvidence.join('、')}` : '';
  } else if (item.verdict === 'collected') {
    extra = siteInfo ? ` —— 本库已收录：${siteInfo}` : '';
  } else if (item.verdict === 'unknown') {
    extra = ` —— ${item.unknownReason ?? 'git 树截断或 API 失败，无从判断'}`;
  }
  return `- ${bits.join(' · ')}${extra}`;
}

// 每日报告评论体（首行 daily anchor；分区；全仓带 repo anchor 供去重与连击统计）。
// 🔴 分两档：repeat=false = 本月首报（收录候选正文）；repeat=true = 本月已报过、今日仍上榜
// （紧凑重列并标注连击天数——不重发完整报告，但让「高频上榜」可见）
export function renderDailyReport({ date, source, since, limit, minStars, items, siteMap }) {
  const count = (v) => items.filter((i) => i.verdict === v).length;
  const noZhAll = items.filter((i) => i.verdict === 'no-zh');
  const noZhNew = noZhAll.filter((i) => !i.repeat);
  const noZhRepeat = noZhAll.filter((i) => i.repeat);
  const section = (rows, title, { withStreak = false, compact = false } = {}) => {
    if (!rows.length) return [];
    const lines = [title, ''];
    for (const r of rows) {
      const site = siteMap?.get(r.repo);
      const siteInfo = site ? site.slugs.map((s) => `\`${s}\``).join(' / ') : '';
      lines.push(repoAnchor(r.repo, r.verdict));
      lines.push(compact ? repoCompactLine(r) : repoLine(r, { withStreak, siteInfo }));
    }
    lines.push('');
    return lines;
  };
  const sourceLabel =
    source === 'search-fallback'
      ? '[GitHub Search API](https://docs.github.com/rest/search/search)（兜底——trending 页解析为空，口径为新爆仓而非全榜热仓）'
      : `[GitHub Trending](https://github.com/trending?since=${since}) HTML`;
  const stats = [
    `**结论**：共对账 ${items.length} 仓 → ✅ 已收录 ${count('collected')} · 🟡 上游自带中文 ${count('upstream-zh')} · ⚪ 未确定 ${count('unknown')} · 🔴 无中文文档 ${noZhAll.length}（新增 ${noZhNew.length}${noZhRepeat.length ? ` · 持续上榜 ${noZhRepeat.length}` : ''}）`,
  ];
  const lines = [
    dailyAnchor(date),
    `## 📊 Trending 扫描 ${date}（${since} · 取 ${limit} 仓${minStars ? ` · 最低 ${minStars} star` : ''}）`,
    '',
    `**数据来源**：${sourceLabel}`,
    '',
    stats[0],
    '',
    ...(noZhNew.length || noZhRepeat.length ? section(noZhNew, '### 🔴 无中文文档且未收录（今日新增，收录候选）', { withStreak: true }) : ['**今日无新增 🔴 候选。**', '']),
    ...section(noZhRepeat, '### 🔁 持续上榜（本月已报过，紧凑重列）', { withStreak: true, compact: true }),
    ...section(items.filter((i) => i.verdict === 'upstream-zh'), '### 🟡 上游自带中文文档'),
    ...section(items.filter((i) => i.verdict === 'unknown'), '### ⚪ 未确定（人工复核）'),
    ...section(items.filter((i) => i.verdict === 'collected'), '### ✅ 本库已收录'),
    '<sub>判定口径见 issue 首楼。已报过的 🔴 仓库不重发完整报告，只在「持续上榜」紧凑重列并标注连续天数。</sub>',
  ];
  return lines.filter((l, i) => !(l === '' && lines[i - 1] === '')).join('\n');
}

// 持续上榜紧凑行（单行；不加 anchor——anchor 在 section() 里已按行追加）
function repoCompactLine(item) {
  const streak = item.streakDays >= 2 ? ` · 已连续 ${item.streakDays} 天` : '';
  const doc = item.docForm ? ` · ${DOC_FORM_LABEL[item.docForm]}` : '';
  return `- **[${item.repo}](${repoUrl(item.repo)})** ⭐ ${fmtStars(item.stars)}${doc}${streak}`;
}

// 无新增日的轻量评论：一句总结 + 持续上榜紧凑列（带 repo anchor，连击统计靠它保持逐日连续）。
// 完全无可报（无候选也无持续上榜）时 repeats 为空 → 只剩一句「今日无新增」
export function renderNoNew({ date, audited, source, repeats = [] }) {
  const lines = [
    dailyAnchor(date),
    `**📊 Trending 扫描 ${date}**：今日无新增（已对账 ${audited} 仓${source === 'search-fallback' ? '，数据来源 Search API 兜底' : ''}；持续上榜 ${repeats.length} 仓）。`,
  ];
  for (const r of repeats) {
    lines.push('', repoAnchor(r.repo, 'no-zh'), repoCompactLine(r));
  }
  return lines.join('\n');
}

// 失败回帖（保持「运行必有回帖」：解析挂 / 基础设施故障都落到这里）
export function renderFailure({ date, error, stage }) {
  return [
    `<!-- trending-scan-failed:${date} -->`,
    `**⚠️ Trending 扫描 ${date} 失败**（阶段：${stage}）：`,
    '',
    '```',
    String(error).slice(0, 500),
    '```',
    '',
    '下一轮定时扫描自动重试；持续失败请检查 [GitHub Trending](https://github.com/trending) 页是否改版（解析正则在 `scripts/trending-scan-lib.mjs`）或 API 限流。',
  ].join('\n');
}

// 周度评估帖（Claude 产出的 markdown 由主脚本校验锚点后原样发出——这里只渲染失败/无候选兜底）
export function renderWeeklyFallback({ isoWeek, windowDays, candidates }) {
  return [
    weeklyAnchor(isoWeek),
    `## 🤖 Trending 周度收录推荐（${isoWeek}）`,
    '',
    `过去 ${windowDays} 天无新增 🔴 候选（或候选为空），本周不产出推荐榜。`,
    candidates ? `（候选数：${candidates}）` : '',
  ]
    .filter(Boolean)
    .join('\n');
}
