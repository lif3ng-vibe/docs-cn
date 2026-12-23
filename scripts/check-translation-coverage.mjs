#!/usr/bin/env node
// 翻译覆盖率扫描主脚本：按 coverage-sites.json 的站点内容路由范围扫 .md/.mdx，
// 剥离 frontmatter/代码块/行内代码后算中文占比，输出分级报告（疑似整页未译 / 半译候选 /
// 刻意保留白名单）。报告供人工复核后动笔，不作为自动判定。纯函数在 ./check-translation-coverage-lib.mjs。
//
// 用法：
//   node scripts/check-translation-coverage.mjs [--site <slug|all>] [--out report.json] [--md report.md]
//        [--min-chars N] [--intact-max R] [--half-max R] [--max-rows N] [--quiet]
//   默认全站；报告 markdown 打印到 stdout；--out 写 JSON 明细；--md 另存 markdown 报告。
// 退出码：报告生成成功 → 0；配置缺失/损坏等基础设施故障 → 1；参数错误 → 2
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import * as lib from './check-translation-coverage-lib.mjs';

// ---------- CLI 解析（参数校验只在 CLI 直跑时生效；测试以 ESM 导入本模块不应被 exit 打断） ----------
const argv = process.argv.slice(2);
const flag = (name) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : undefined;
};
const numFlag = (name) => {
  const v = flag(name);
  if (v === undefined) return undefined;
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error(`${name} 需要数字，收到：${v}`);
  return n;
};
const SITE = flag('--site') || 'all';
const OUT = flag('--out');
const MD_OUT = flag('--md');
const QUIET = argv.includes('--quiet');
const MAX_ROWS = numFlag('--max-rows') ?? 30;

const ROOT = path.join(new URL('.', import.meta.url).pathname, '..');
const CONFIG_PATH = path.join(ROOT, 'scripts', 'coverage-sites.json');

// ---------- 扫描 ----------

/** 递归收集站点内容根下的 .md/.mdx（相对内容根的 POSIX 路径），跳过隐藏目录/构建产物/排除表。 */
export function collectFiles(baseDir, root, excludes = []) {
  const rootAbs = path.join(baseDir, root);
  if (!existsSync(rootAbs)) return null;
  const files = [];
  const excludeRes = excludes.map(lib.globToRegExp);
  const walk = (abs, rel) => {
    let entries;
    try {
      entries = readdirSync(abs, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const name = e.name;
      const relNext = rel ? `${rel}/${name}` : name;
      if (e.isDirectory()) {
        if (name.startsWith('.') || lib.SKIP_DIR_NAMES.has(name)) continue;
        if (excludeRes.some((re) => re.test(relNext))) continue;
        walk(path.join(abs, name), relNext);
      } else if (e.isFile()) {
        if (!/\.(md|mdx)$/i.test(name)) continue;
        if (excludeRes.some((re) => re.test(relNext))) continue;
        files.push(relNext);
      }
    }
  };
  walk(rootAbs, '');
  files.sort();
  return files;
}

/** 扫描单站：返回 { slug, dir?, skip?, reason?, counts, pages }。 */
export function scanSite(site, { base = ROOT, thresholds } = {}) {
  if (site.skip) return { slug: site.slug, skip: true, reason: site.reason || '配置声明跳过', counts: {}, pages: [] };
  const dir = path.join(base, site.dir);
  const t = thresholds;
  const pages = [];
  const siteKeep = site.keep || [];
  const siteExclude = site.exclude || [];
  let missing = false;
  for (const c of site.content) {
    const files = collectFiles(dir, c.root, [...siteExclude, ...(c.exclude || [])]);
    if (files === null) {
      missing = true;
      continue;
    }
    for (const rel of files) {
      const abs = path.join(dir, c.root, rel);
      let raw;
      try {
        raw = readFileSync(abs, 'utf8');
      } catch {
        continue;
      }
      const eff = lib.effectiveText(raw);
      const body = lib.stripFrontmatter(raw).body;
      const ratio = lib.cjkRatio(eff);
      const enParas = lib.countEnglishParagraphs(body);
      const keepHit = lib.matchAnyGlob(rel, siteKeep) ?? lib.matchAnyGlob(rel, c.keep || []);
      const grade = lib.gradePage({ ratio, effectiveChars: eff.length, whitelisted: Boolean(keepHit), t });
      pages.push({ root: c.root, rel, ratio, effectiveChars: eff.length, enParas, grade, keepReason: keepHit || undefined });
    }
  }
  if (missing && pages.length === 0) {
    return { slug: site.slug, dir: site.dir, skip: true, reason: '内容根目录不存在', counts: {}, pages: [] };
  }
  const counts = {};
  for (const p of pages) counts[p.grade] = (counts[p.grade] || 0) + 1;
  return { slug: site.slug, dir: site.dir, counts, pages };
}

/** 全库扫描：按配置逐站，未知 --site 报错。 */
export function runScan(config, { site = 'all', base = ROOT, thresholds: override } = {}) {
  const { thresholds, sites } = lib.loadCoverageConfig(config);
  const t = { ...thresholds, ...(override || {}) };
  const targets = site === 'all' ? sites : sites.filter((s) => s.slug === site);
  if (targets.length === 0) throw new Error(`未知站点：${site}（可选：${sites.map((s) => s.slug).join(', ')}）`);
  return targets.map((s) => scanSite(s, { base, thresholds: t }));
}

// ---------- 入口 ----------

export async function main() {
  let config;
  try {
    config = JSON.parse(readFileSync(CONFIG_PATH, 'utf8'));
  } catch (e) {
    console.error(`coverage 配置读取失败（${path.relative(ROOT, CONFIG_PATH)}）：${e.message}`);
    process.exit(1);
  }
  let results;
  try {
    results = runScan(config, {
      site: SITE,
      thresholds: {
        ...(process.argv.includes('--min-chars') ? { minChars: numFlag('--min-chars') } : {}),
        ...(process.argv.includes('--intact-max') ? { intactMax: numFlag('--intact-max') } : {}),
        ...(process.argv.includes('--half-max') ? { halfMax: numFlag('--half-max') } : {}),
      },
    });
  } catch (e) {
    console.error(e.message);
    process.exit(SITE !== 'all' ? 2 : 1);
  }
  const report = lib.renderReport(results, { maxRows: MAX_ROWS });
  if (OUT) {
    writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), thresholds: lib.loadCoverageConfig(config).thresholds, results }, null, 2) + '\n');
  }
  if (MD_OUT) writeFileSync(MD_OUT, report + '\n');
  if (!QUIET) console.log(report);
  process.exit(0);
}

const invokedDirectly = process.argv[1] && import.meta.url === new URL(`file://${path.resolve(process.argv[1])}`).href;
if (invokedDirectly) {
  try {
    await main();
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
}
