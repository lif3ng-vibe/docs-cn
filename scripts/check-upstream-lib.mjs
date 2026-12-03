// check-upstream 纯函数库：站点分类 / snap 解析 / 路径与 HTML 归一化 / sitemap 提取 /
// 集合差 / 标记区间重写（rewriteMarkedOptions，marker 参数化）/ compare 分类（classifyCompareFiles）/
// 同步页数口径（countSyncPages）/ 一键开单命令（syncIssueCommand）/ 汇总渲染。
// CLI 主脚本见 check-upstream.mjs，单测见同名 .test.mjs。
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

// 重写指定名标记区间（幂等）；marker 如 CHECK_SITE_OPTIONS / SYNC_SITE_OPTIONS；缺失返回 null
export function rewriteMarkedOptions(text, marker, lines) {
  const re = new RegExp(`([ \\t]*#[ \\t]*${marker}:BEGIN[^\\n]*\\n)[\\s\\S]*?([ \\t]*#[ \\t]*${marker}:END[^\\n]*)`);
  if (!re.test(text)) return null;
  return text.replace(re, `$1${lines.join('\n')}\n$2`);
}

// compare files 按状态分类；renamed 旧路径按删除计（旧路径页面已不存在）
export function classifyCompareFiles(files) {
  const added = [];
  const changed = [];
  const removed = [];
  for (const f of files) {
    if (f.status === 'added') added.push(f.filename);
    else if (f.status === 'removed') removed.push(f.filename);
    else {
      changed.push(f.filename);
      if (f.status === 'renamed' && f.previous_filename) removed.push(f.previous_filename);
    }
  }
  return { added, changed, removed };
}

// 同步工作量口径：页数（removed 不计——删除便宜；git 站按 md/mdx/mdoc 过滤为页级）
export function countSyncPages(result) {
  if (!result) return 0;
  const isDoc = (p) => /\.(md|mdx|mdoc)$/i.test(p);
  if (result.mode === 'git') {
    return [...(result.added || []), ...(result.changed || [])].filter(isDoc).length;
  }
  return (result.added || []).length + (result.changed || []).length;
}

// 🔔 站一键开单命令（开单即带 sync label——写权限者自己执行，符合门禁模型）
export function syncIssueCommand(site, repo = 'lif3ng-vibe/docs-cn') {
  const esc = (s) => s.replaceAll('\\', '\\\\').replaceAll("'", "\\'").replaceAll('\n', '\\n');
  const title = `[sync] ${site.name}`;
  const body = `### 站点 slug\n\n${site.slug}\n\n### 上线方式\n\n自动合并上线`;
  return `gh issue create -R ${repo} --label sync -t $'${esc(title)}' -b $'${esc(body)}'`;
}

// 结果数组 → step summary markdown（表格 + 每个有更新站的折叠明细）
export function renderSummary(results) {
  const ICON = { clean: '✅', updated: '🔔', error: '❌', 'baseline-missing': '⚠️', 'manifest-missing': '⚠️' };
  const LABEL = { clean: '无更新', updated: '有更新', error: '检查失败', 'baseline-missing': '基线缺失', 'manifest-missing': '清单缺失' };
  const scaleOf = (r) => {
    if (r.verdict === 'clean') return '—';
    if (r.verdict !== 'updated') return r.note || '—';
    // git 站 changed:[] 是真零（checkGitSite 恒定义三数组）；仅 changed 未定义（html 形态无分类数组）才回退 files 计数
    const cnt = (arr) => (arr && arr.length) || 0;
    const changedCount = r.changed ? r.changed.length : ((r.files && r.files.length) || 0);
    const t = r.truncated ? '（文件清单已截断 ≥300）' : '';
    return `新增 ${cnt(r.added)} · 修改 ${changedCount} · 删除 ${cnt(r.removed)}${t}`;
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
        `变更文件（${r.files.length}${r.truncated ? '，已截断' : ''}，其中 md/mdx ${r.mdCount || 0} 个）：`,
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
