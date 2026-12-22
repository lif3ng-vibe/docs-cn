#!/usr/bin/env node
// 源站更新检查主脚本。纯函数在 ./check-upstream-lib.mjs。
// 用法：
//   node scripts/check-upstream.mjs --site <slug|all> [--init] [--out <report.json>]
//     检查并打印 step summary markdown；--init 顺带为缺清单的 HTML 站生成基线；
//     --out 写 changes-report.json（未来增量重译的消费接口）
//   node scripts/check-upstream.mjs --post-delivery --site <slug>
//     翻译交付后写基线：git 站写 upstreamSha/updatedAt；HTML 站生成清单；一律写 translatedAt
//   node scripts/check-upstream.mjs --accept-baseline --site <slug>（只推基线不写 translatedAt——上游改了但不跟进时止血噪音）
// 退出码：任一站得出 clean/updated → 0；全部站无法检查或运行失败（含 sites.json 缺失/损坏等基础设施故障）→ 1
//         参数错误 → 2
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import * as lib from './check-upstream-lib.mjs';

const execFileP = promisify(execFile);

// ---------- CLI 解析（参数校验只在 CLI 直跑时生效；测试以 ESM 导入本模块不应被 exit 打断） ----------
const argv = process.argv.slice(2);
const flag = (name) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : undefined;
};
const SITE = flag('--site');
const INIT = argv.includes('--init');
const OUT = flag('--out');
const POST = argv.includes('--post-delivery');
const ACCEPT = argv.includes('--accept-baseline');
const isMain = import.meta.url === pathToFileURL(process.argv[1] || '').href;
if (isMain && (!SITE || (POST && INIT) || (POST && SITE === 'all') || (POST && ACCEPT) || (INIT && ACCEPT))) {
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

async function upstreamHead(repo, gh = ghApi) {
  const info = await gh(`repos/${repo}`);
  const head = await gh(`repos/${repo}/commits/${info.default_branch}`);
  return { sha: head.sha, date: head.commit.committer.date };
}

// 两时点 tree 快照 → path→blobsha 映射。compare API files 上限 300 且按路径字母序截断
// （impeccable 实录：窗口全被 .agent/.claude 等点前缀 skill 副本目录吃光，skill/ 核心
// 变更全在窗外，且基线推进会把这些窗口外变更永久吞掉）——主路径用 git trees API 拿全量
// 文件清单做快照对比；renamed 在 tree 视角天然拆成 removed+added，classifyCompareFiles
// 既有语义兼容。tree API 响应超限（>100k 条目，如 aaskill 上游 3873 技能页仓库）不再抛错——
// 抛错会让该类仓库的 sync 永久 verdict=error（#26 实录每次重试都红）——返回 truncated=true
// 由 checkGitSite 降级回落 compare API
async function treeFileMap(repo, sha, gh = ghApi) {
  const c = await gh(`repos/${repo}/commits/${sha}`);
  const t = await gh(`repos/${repo}/git/trees/${c.commit.tree.sha}?recursive=1`);
  const m = new Map();
  for (const e of t.tree || []) {
    if (e.type === 'blob') m.set(e.path, e.sha);
  }
  return { map: m, truncated: Boolean(t.truncated) };
}

// 降级路径：compare API 直接出 files（status 含 added/removed/modified/renamed，
// classifyCompareFiles 既有语义兼容——renamed 旧路径按删除计）
async function compareFiles(repo, base, head, gh = ghApi) {
  const c = await gh(`repos/${repo}/compare/${base}...${head}`);
  return Array.isArray(c.files) ? c.files : [];
}

// 可注入 gh API 的 git 站检查核心（测试走 checkGitSiteForTest；生产 checkGitSite 直连 ghApi）
async function checkGitSiteCore(site, gh) {
  const repo = repoSlug(site);
  if (!repo) return { verdict: 'error', note: `repo 非 GitHub 仓库：${site.repo}` };
  let head;
  try {
    head = await upstreamHead(repo, gh);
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
  let files, truncated;
  try {
    const [oldT, newT] = [await treeFileMap(repo, base, gh), await treeFileMap(repo, head.sha, gh)];
    if (oldT.truncated || newT.truncated) {
      // 超限仓库全量快照不可得 → compare API 降级。清单按 compare 口径（files 上限 300、
      // 超窗即 truncated）——但 tree 超限本身就意味着两时点全量对比不可证全，一律置
      // truncated=true 走 sync 管线的 OVER_THRESHOLD=1 分批确认流程，不做静默出全
      //（宁可多一轮分批确认，不让窗口外变更被基线推进吞掉）
      files = await compareFiles(repo, base, head.sha, gh);
      truncated = true;
    } else {
      files = [];
      for (const [p, s] of newT.map) {
        const os = oldT.map.get(p);
        if (os === undefined) files.push({ status: 'added', filename: p });
        else if (os !== s) files.push({ status: 'modified', filename: p });
      }
      for (const p of oldT.map.keys()) {
        if (!newT.map.has(p)) files.push({ status: 'removed', filename: p });
      }
      truncated = false; // tree 快照对比拿全量，无 compare API 的 300 截断
    }
  } catch (e) {
    return { verdict: 'error', note: `快照对比失败（基线 ${base.slice(0, 7)}）：${String(e.message).split('\n')[0]}` };
  }
  const mdCount = files.filter((f) => /\.(md|mdx|mdoc)$/i.test(f.filename)).length;
  const { added, changed, removed } = lib.classifyCompareFiles(files);
  return {
    verdict: 'updated', currentSha: head.sha, truncated, mdCount, files,
    added, changed, removed,
  };
}

const checkGitSiteForTest = (site, gh) => checkGitSiteCore(site, gh);
const checkGitSite = (site) => checkGitSiteCore(site, ghApi);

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
      const failedKids = children.filter(a => !Array.isArray(a)).length;
      // 子 sitemap 抓取失败不能静默：页面清单会不完整，漏报新增页
      if (failedKids) console.error(`[sitemap] sitemapindex 子抓取失败 ${failedKids} 个（页面清单可能不完整）`);
      locs = children.flatMap(a => (Array.isArray(a) ? a : []));
    }
    // 归一化以被抓站自身为 base：上游与镜像（/docs-cn/<slug>/ 前缀）才能落到同一路径坐标系
    const pages = new Set(locs.map(l => lib.normalizePagePath(l, orig)).filter(Boolean));
    // 空 sitemap（HTTP 200 但 0 loc，如 SPA 壳 HTML）按不可用处理：继续试下一候选；全部落空则视同无 sitemap
    if (pages.size === 0) continue;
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

// 本地产物枚举（sitemap 双缺失时的最后兜底；html 镜像站目录即产物）
function localMirrorPathsForTest(dir) {
  const out = [];
  const walk = (d) => {
    let entries;
    try {
      entries = readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name === 'node_modules' || e.name === '.git' || e.name === '.translation-state') continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.html?$/i.test(e.name)) out.push(p);
    }
  };
  walk(dir);
  const paths = new Set();
  for (const f of out) {
    const rel = path.relative(dir, f).split(path.sep).join('/');
    const np = lib.normalizePagePath(`https://local/${rel}`);
    if (np) paths.add(np); // 根 index.html 归一化为空串被弃（已知口径：首页不入清单）
  }
  return paths;
}
const localMirrorPaths = (slug) => {
  const dir = siteDir(slug);
  return dir ? localMirrorPathsForTest(dir) : null;
};

async function buildManifest(site) {
  const up = await fetchSitemapPages(site.orig);
  let rawUrls = up.rawUrls;
  if (!up.pages) {
    const origin = site.orig.endsWith('/') ? site.orig : `${site.orig}/`;
    const mirror = site.slug.startsWith('http') ? site.slug : HUB_MIRROR(site.slug);
    const mp = await fetchSitemapPages(mirror);
    if (mp.pages && mp.pages.size) {
      rawUrls = [...mp.pages].map((p) => joinUrl(origin, p));
    } else {
      const local = localMirrorPaths(site.slug);
      if (!local || !local.size) throw new Error('上游/镜像 sitemap 与本地产物枚举均不可用，无法确定页面清单');
      rawUrls = [...local].map((p) => joinUrl(origin, p));
      console.error(`[manifest] ${site.slug}: sitemap 双缺失，按本地产物枚举 ${local.size} 页`);
    }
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

// ---------- main ----------
async function main() {
  let sites;
  try {
    sites = JSON.parse(readFileSync('sites.json', 'utf8'));
  } catch (e) {
    // sites.json 缺失/损坏属基础设施故障（退出码 1），不是参数错误（2）
    console.error(`::error::无法读取/解析 sites.json：${String(e.message || e).split('\n')[0]}`);
    process.exit(1);
  }
  const checkable = lib.filterCheckableSites(sites);
  if (POST) return postDeliveryMain(sites, SITE);
  if (ACCEPT) return postDeliveryMain(sites, SITE, { acceptOnly: true });
  const targets = SITE === 'all' ? checkable : (() => {
    const s = sites.find(x => x.slug === SITE);
    if (!s) {
      console.error(`site=${SITE} 不在 sites.json。合法值：\nall\n${checkable.map(x => x.slug).join('\n')}`);
      process.exit(2);
    }
    return [s];
  })();

  const results = [];
  let metaDirty = false;
  for (const s of targets) {
    const mode = lib.resolveMode(s);
    let r;
    try {
      r = mode === 'git' ? await checkGitSite(s) : await checkHtmlSite(s);
      if (INIT && mode === 'html' && r.verdict === 'manifest-missing' && !r.initGenerated) {
        try {
          const man = await buildManifest(s);
          const dir = siteDir(s.slug);
          if (dir) {
            const d = path.join(dir, '.translation-state');
            mkdirSync(d, { recursive: true });
            writeFileSync(path.join(d, 'upstream-manifest.json'), JSON.stringify(man, null, 2) + '\n');
            if (!s.meta) s.meta = {};
            s.meta.updatedAt = man.generatedAt; // 清单基线时点=字段口径，不再说谎
            metaDirty = true;
            r.initGenerated = true;
            r.note = `已生成基线（${Object.keys(man.pages).length} 页${man.failed ? `，${man.failed} 页抓取失败未入` : ''}），下次运行起可比对`;
          } else {
            r.note = '站点目录不在 hub 仓库内，无法生成清单';
          }
        } catch (e) {
          r.note = `清单初始化失败：${String(e.message || e).split('\n')[0]}`;
        }
      }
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

  const updatedSites = results.filter((r) => r.verdict === 'updated');
  if (updatedSites.length) {
    console.log('\n## 一键开单（增量同步）\n');
    console.log('对下面的站点执行命令即可开同步单（命令自带 sync label，开单即触发增量 CI）：\n');
    console.log('```bash');
    for (const r of updatedSites) console.log(lib.syncIssueCommand(r));
    console.log('```');
  }

  if (metaDirty) writeFileSync('sites.json', JSON.stringify(sites, null, 2) + '\n');
  if (OUT) {
    writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), sites: results }, null, 2) + '\n');
  }
  return lib.evaluateRunOutcome(results) === 'ok' ? 0 : 1;
}

// ---------- post-delivery ----------
// git 站交付元数据写入（纯函数便于测试）
// snap=入口页展示的「快照 日」——交付即内容对齐上游 head，必须随之推进；
// 漏写会导致镜像站快照停在首次交付日期（impeccable-mirror/aihero 实录）
function applyDeliveryMeta(site, head, today, { markTranslated = true } = {}) {
  if (!site.meta) site.meta = {};
  site.meta.upstreamSha = head.sha;
  site.meta.updatedAt = head.date.slice(0, 10);
  if (markTranslated) {
    site.meta.translatedAt = today;
    site.meta.snap = head.date.slice(0, 10);
  }
}

async function postDeliveryMain(sites, slug, { acceptOnly = false } = {}) {
  const s = sites.find(x => x.slug === slug);
  if (!s) {
    console.error(`site=${slug} 不在 sites.json`);
    process.exit(2);
  }
  if (acceptOnly) console.log(`[post-delivery] ${slug} accept-baseline：只推基线，不写 translatedAt`);
  const mode = lib.resolveMode(s);
  const today = new Date().toISOString().slice(0, 10);
  if (!s.meta) s.meta = {};
  if (mode === 'git') {
    const repo = repoSlug(s);
    if (!repo) throw new Error(`repo 非 GitHub 仓库：${s.repo}`);
    const head = await upstreamHead(repo);
    applyDeliveryMeta(s, head, today, { markTranslated: !acceptOnly });
    // updatedAt 打印实际写入值（applyDeliveryMeta 写的是上游 head 日期，非当天）
    console.log(`[post-delivery] ${slug} [git] upstreamSha=${head.sha.slice(0, 7)} updatedAt=${head.date.slice(0, 10)} translatedAt=${acceptOnly ? '不写' : today}`);
  } else {
    const dir = siteDir(slug);
    if (!dir) throw new Error('站点目录不在 hub 仓库内，无法写清单');
    const man = await buildManifest(s);
    const d = path.join(dir, '.translation-state');
    mkdirSync(d, { recursive: true });
    writeFileSync(path.join(d, 'upstream-manifest.json'), JSON.stringify(man, null, 2) + '\n');
    s.meta.updatedAt = today;
    if (!acceptOnly) {
      s.meta.translatedAt = today;
      s.meta.snap = today;
      // pages 仅在纯「N 页」形态时机械刷新为清单页数；富描述文本（含括号注记）留给人工维护
      const pm = /^(\d+)\s*页$/.exec(s.meta.pages || '');
      if (pm) s.meta.pages = `${Object.keys(man.pages).length} 页`;
    }
    console.log(`[post-delivery] ${slug} [html] 清单 ${Object.keys(man.pages).length} 页（${man.failed} 失败） updatedAt=${today} translatedAt=${acceptOnly ? '不写' : today} snap=${acceptOnly ? '不写' : s.meta.snap} pages=${s.meta.pages || '-'}`);
  }
  writeFileSync('sites.json', JSON.stringify(sites, null, 2) + '\n');
  return 0;
}

export { buildManifestFromUrls, checkHtmlSiteForTest, checkGitSiteForTest, applyDeliveryMeta, localMirrorPathsForTest };

if (isMain) {
  main().then(code => process.exit(code)).catch(e => {
    console.error(e);
    // 运行期异常（网络/API/IO）属基础设施故障 → 1；参数错误只在 CLI 校验处 → 2
    process.exit(1);
  });
}
