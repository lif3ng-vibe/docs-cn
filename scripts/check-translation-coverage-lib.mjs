// check-translation-coverage 纯函数库：markdown 剥离（frontmatter/代码块/行内代码/链接与标签）/
// 中文占比与英文段落统计 / 分档（intact·half·ok·tiny）/ 白名单 glob 匹配 / 配置校验 / 汇总渲染。
// CLI 主脚本见 check-translation-coverage.mjs，站点内容路由配置见 coverage-sites.json，
// 单测见同名 .test.mjs。
//
// 设计口径（issue #29 方案 1）：扫描器输出的是「疑似」分档报告，供人工复核后动笔，
// 不作为自动判定 —— 字符占比对「型号/表头密集页」有天然误报，报告里附英文段落计数辅助复核。

/** 中文（CJK 统一表意文字 + 扩展 A/兼容）字符正则 */
const CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
const CJK_GLOBAL_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g;
const EN_WORD_RE = /[A-Za-z]{2,}/g;

// ---------- 剥离 ----------

/** 剥离文档起始的 frontmatter（--- 包围，容忍未闭合/`...` 结尾）。返回 { frontmatter, body }。 */
export function stripFrontmatter(text) {
  const m = /^---[^\n]*\n([\s\S]*?)(?:\n---[^\n]*\n?|\n\.\.\.[^\n]*\n?|$)/.exec(text);
  if (m) return { frontmatter: m[1], body: text.slice(m[0].length) };
  return { frontmatter: '', body: text };
}

/** 剥离围栏代码块（``` / ~~~；未闭合的剥到文末），保留一个换行占位维持行结构。 */
export function stripFences(text) {
  // 闭合围栏：起始行到同标记闭合行（闭合行独立成行；内容惰性匹配，绝不越过闭合行）
  text = text.replace(/^([ \t]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\2[^\n]*$/gm, '\n');
  // 未闭合围栏：剩余的起始行剥到文末（$ 无 m 语义在此分支已被 \\n\\s\\S*$ 锚定到串尾）
  text = text.replace(/^([ \t]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*$/gm, '\n');
  return text;
}

/** 剥离行内代码 `…`（不跨行，与 markdown 语义一致）。 */
export function stripInlineCode(text) {
  return text.replace(/`[^`\n]*`/g, ' ');
}

/** 剥离 HTML 注释与 MDX 花括号注释（`{ … }` 包裹的块注释）。 */
export function stripComments(text) {
  return text.replace(/<!--[\s\S]*?-->/g, ' ').replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ');
}

/** 图片整段剥离（含 alt），链接只保留文字、剥掉 URL，裸 URL 一并剥离。 */
export function stripLinksAndImages(text) {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\[[^\]]*\]/g, '$1') // 引用式链接 [text][ref]
    .replace(/^\s*\[[^\]]*\]:\s*\S+.*$/gm, ' ') // 引用定义行 [ref]: url
    .replace(/<https?:\/\/[^>\s]+>/g, ' ') // <https://…> 自动链接
    .replace(/https?:\/\/\S+/g, ' '); // 裸 URL
}

/** 剥离 HTML / MDX JSX 标签与 MDX import/export 行。 */
export function stripMarkup(text) {
  return text
    .replace(/<\/?[A-Za-z][^<>]*>/g, ' ')
    .replace(/^\s*(?:import|export)\s*\{[\s\S]*?\}\s*from\s[^\n]*$/gm, ' ')
    .replace(/^\s*(?:import|export)\s[^;{\n]*(?:;|\sfrom\s.*)$/gm, ' ');
}

/** 归一化空白便于统计。 */
export function normalizeSpace(text) {
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * 全量剥离管线：frontmatter → 注释 → 围栏代码 → 行内代码 → 图片/链接 → 标签 → 空白归一。
 * 返回有效正文文本（用于占比与段落统计）。
 */
export function effectiveText(raw, { keepFrontmatter = false } = {}) {
  const { frontmatter, body } = stripFrontmatter(raw);
  let t = (keepFrontmatter ? frontmatter : '') + '\n' + body;
  t = stripComments(t);
  t = stripFences(t);
  t = stripInlineCode(t);
  t = stripLinksAndImages(t);
  t = stripMarkup(t);
  return normalizeSpace(t);
}

// ---------- 统计 ----------

export function cjkCount(text) {
  return (text.match(CJK_GLOBAL_RE) || []).length;
}

/** 非空白字符数（占比分母）。 */
export function nonSpaceCount(text) {
  return text.replace(/\s/g, '').length;
}

/** 中文占比 = CJK 字符数 / 非空白字符数；分母为 0 时返回 null（调用方按 tiny 处理）。 */
export function cjkRatio(text) {
  const tot = nonSpaceCount(text);
  if (tot === 0) return null;
  return cjkCount(text) / tot;
}

/** 统计「纯英文内容行」数：剥离注释与围栏代码后，无 CJK 且英文词 ≥ minWords 的非空行（近似段落密度）。 */
export function countEnglishParagraphs(rawText, { minWords = 8 } = {}) {
  const noFences = stripFences(stripComments(rawText));
  let n = 0;
  for (const raw0 of noFences.split(/\r?\n/)) {
    const line = normalizeSpace(raw0);
    if (!line || CJK_RE.test(line)) continue;
    const words = line.match(EN_WORD_RE) || [];
    if (words.length >= minWords) n += 1;
  }
  return n;
}

// ---------- 分档 ----------

/**
 * 单文件分档：
 *   keep   —— 命中白名单（刻意保留英文）
 *   intact —— 疑似整页未译（ratio < intactMax 且有效字符 ≥ minChars）
 *   half   —— 半译候选（intactMax ≤ ratio < halfMax）
 *   ok     —— ratio ≥ halfMax
 *   tiny   —— 有效字符 < minChars 或无有效正文，不参与分档
 */
export function gradePage({ ratio, effectiveChars, whitelisted, t }) {
  if (whitelisted) return 'keep';
  if (ratio === null || effectiveChars < t.minChars) return 'tiny';
  if (ratio < t.intactMax) return 'intact';
  if (ratio < t.halfMax) return 'half';
  return 'ok';
}

// ---------- glob ----------

/**
 * 极简 glob → RegExp（相对内容根的 POSIX 路径，/ 分隔）：
 *   `**` 跨任意层级，`*` 不跨 /；`a/b` 精确文件；`a` 或 `a/` 视作目录前缀（= a/**）。
 */
export function globToRegExp(pattern) {
  const p = pattern.replace(/^\.\//, '').replace(/\/+$/, '');
  let re = '';
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (c === '*') {
      if (p[i + 1] === '*') {
        re += '.*';
        i++;
        if (p[i + 1] === '/') i++; // `**/` 也允许零层级
      } else {
        re += '[^/]*';
      }
    } else if (c === '?') {
      re += '[^/]';
    } else {
      re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
    }
  }
  return new RegExp(`^${re}$`);
}

/** 路径是否命中任一 glob；命中返回命中的规则文本，否则 null。 */
export function matchAnyGlob(relPath, patterns) {
  for (const pattern of patterns || []) {
    if (globToRegExp(pattern).test(relPath)) return pattern;
    // 目录前缀语义：`a` 规则命中 `a/b.md`
    if (!/[*?]/.test(pattern) && relPath.startsWith(pattern.replace(/\/+$/, '') + '/')) return pattern;
  }
  return null;
}

// ---------- 配置 ----------

export const DEFAULT_THRESHOLDS = { intactMax: 0.05, halfMax: 0.6, minChars: 120 };

/** 扫描时跳过的目录名（构建产物 / 工具目录 / 状态台账），与站点内容无关。 */
export const SKIP_DIR_NAMES = new Set([
  'node_modules', '.git', '.github', '.translation-state', '.anchor-maps', '.docusaurus',
  '.astro', '.next', '.turbo', '.cache', 'dist', 'build', 'out', '.vercel', '.output',
  'coverage', 'storybook-static',
]);

/**
 * 校验并补全 coverage 配置。返回 { thresholds, sites }；格式错误抛 Error（附站点定位）。
 * 站点条目：{ slug, dir?, content:[{root, exclude?}]?, exclude?, keep?, skip?, reason? }
 */
export function loadCoverageConfig(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('coverage 配置必须是对象');
  const thresholds = { ...DEFAULT_THRESHOLDS, ...(raw.thresholds || {}) };
  for (const k of Object.keys(DEFAULT_THRESHOLDS)) {
    const v = thresholds[k];
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) throw new Error(`thresholds.${k} 必须是非负数字`);
  }
  if (!Array.isArray(raw.sites) || raw.sites.length === 0) throw new Error('sites 必须是非空数组');
  const seen = new Set();
  const sites = raw.sites.map((s, i) => {
    const at = `sites[${i}](slug=${s && s.slug})`;
    if (!s || typeof s !== 'object') throw new Error(`${at} 必须是对象`);
    if (typeof s.slug !== 'string' || !s.slug) throw new Error(`${at} 缺 slug`);
    if (seen.has(s.slug)) throw new Error(`${at} slug 重复`);
    seen.add(s.slug);
    if (s.skip) return { ...s, content: [] };
    if (typeof s.dir !== 'string' || !s.dir) throw new Error(`${at} 缺 dir`);
    if (!Array.isArray(s.content) || s.content.length === 0) throw new Error(`${at} 缺 content`);
    for (const c of s.content) {
      if (!c || typeof c.root !== 'string' || !c.root) throw new Error(`${at} content 条目缺 root`);
    }
    return s;
  });
  return { thresholds, sites };
}

// ---------- 汇总渲染 ----------

export const GRADE_LABEL = { intact: '疑似整页未译', half: '半译候选', ok: '已译', keep: '白名单', tiny: '过短' };
export const GRADE_ORDER = ['intact', 'half', 'ok', 'keep', 'tiny'];

const pct = (r) => (r === null ? '—' : `${Math.round(r * 100)}%`);

export function siteSummaryLine(res) {
  if (res.skip) return `- ${res.slug} — 跳过：${res.reason || res.skip}`;
  const c = res.counts;
  const total = GRADE_ORDER.reduce((a, g) => a + (c[g] || 0), 0);
  return `- ${res.slug} — 共 ${total} 页：intact ${c.intact || 0} / half ${c.half || 0} / ok ${c.ok || 0} / keep ${c.keep || 0} / tiny ${c.tiny || 0}`;
}

/** 单站明细表（只列 grades 里的档；超 maxRows 截断并附省略行数）。 */
export function siteDetailTable(res, grades, { maxRows = 30 } = {}) {
  if (res.skip) return '';
  const rows = res.pages.filter((p) => grades.includes(p.grade));
  if (rows.length === 0) return '';
  rows.sort((a, b) => (a.ratio ?? 1) - (b.ratio ?? 1));
  const head = ['| 文件 | 占比 | 有效字符 | 英文段落 | 备注 |', '|---|---|---|---|---|'];
  const lines = rows.slice(0, maxRows).map((p) => {
    const note = p.keepReason ? `白名单：${p.keepReason}` : '';
    return `| ${p.rel} | ${pct(p.ratio)} | ${p.effectiveChars} | ${p.enParas} | ${note} |`;
  });
  const omitted = rows.length - Math.min(rows.length, maxRows);
  if (omitted > 0) lines.push(`| ……另 ${omitted} 页略 | | | | |`);
  return [...head, ...lines].join('\n');
}

/** 全库汇总 markdown：逐站一览 + 全库合计 + 各站明细（intact / half）。 */
export function renderReport(results, { maxRows = 30, detailGrades = ['intact', 'half'] } = {}) {
  const parts = [];
  const gen = new Date().toISOString().replace('T', ' ').slice(0, 16);
  parts.push(`## 翻译覆盖率扫描报告\n\n生成时间：${gen}（UTC）。分档口径：intact=疑似整页未译 / half=半译候选 / ok=已译 / keep=刻意保留英文白名单 / tiny=有效正文过短。报告是「疑似」清单，动笔前需人工复核（对照各站 README 的保留英文口径）。`);
  parts.push('### 站点一览\n\n' + results.map(siteSummaryLine).join('\n'));
  const tot = {};
  for (const r of results) if (!r.skip) for (const g of GRADE_ORDER) tot[g] = (tot[g] || 0) + (r.counts[g] || 0);
  parts.push('### 全库合计\n\n' + GRADE_ORDER.map((g) => `${GRADE_LABEL[g]} ${tot[g] || 0}`).join(' · '));
  for (const res of results) {
    if (res.skip) continue;
    const table = siteDetailTable(res, detailGrades, { maxRows });
    if (table) parts.push(`### ${res.slug}\n\n${table}`);
  }
  return parts.join('\n\n');
}
