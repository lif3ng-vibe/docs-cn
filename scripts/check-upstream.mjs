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
