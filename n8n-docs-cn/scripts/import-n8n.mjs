#!/usr/bin/env node
// 导入 docs.n8n.io 官方 .md 导出快照 → Starlight 内容树（tailscale 先例同款管线）。
// 用法：node scripts/import-n8n.mjs <rawDir> <llms.txt> [integrationsPaths.txt]
//   rawDir：快照目录，文件名 = 站点路径把 `/` 换成 `__`，前缀 raw__（如 raw__deploy__host-n8n.md）
//   llms.txt：官方全站索引（提供分组、页题、描述、层级）
//
// 行为：
//   1. llms.txt 条目（含缩进层级）→ frontmatter（title/description）+ 侧边栏树 + 目录 landing 重定向
//   2. GitBook 扩展语法 → Markdown（hint→aside、tabs→小节、stepper→步骤标签、
//      code title→加粗题注、file→下载链接、embed→外链、columns→平铺）；漏网 {% %} 上报
//   3. 标题行尾 GitBook 锚点 `<a href="#x" id="x"></a>` → 保留 `<a id="x"></a>`（英文锚点不丢）
//   4. 内链改写（围栏与行内代码不碰）：https://docs.n8n.io/x.md → /x/；不在页面集 → 留原站绝对外链
//   5. GitBook CDN 图片全量下载到 public/img/<name> 并改写为根绝对 /img/…（构建期 base-links 插件补前缀）
//   6. 剥正文首个 H1（frontmatter title 由 Starlight 渲染页首 h1）；welcome → index.md

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const [, , rawDir, llmsPath] = process.argv;
if (!rawDir || !llmsPath) {
  console.error('用法: node scripts/import-n8n.mjs <rawDir> <llms.txt>');
  process.exit(2);
}
const root = dirname(fileURLToPath(import.meta.url)); // scripts/
const proj = dirname(root);
const docsDir = join(proj, 'src', 'content', 'docs');
const imgDir = join(proj, 'public', 'img');

// ---------- llms.txt 解析（## 板块 + 缩进树） ----------
const llms = readFileSync(llmsPath, 'utf8');
const sections = []; // { title, items: [{title, path, desc, level}] }
let cur = null;
for (const line of llms.split('\n')) {
  const h = line.match(/^##\s+(.+?)\s*$/);
  if (h) {
    cur = { title: h[1], items: [] };
    sections.push(cur);
    continue;
  }
  const m = line.match(/^(\s*)-\s+\[([^\]]+)\]\(([^)\s]+)\)(?::\s*(.*))?$/);
  if (!m || !cur) continue;
  const [, indent, title, url, desc] = m;
  const path = url.replace(/^https:\/\/docs\.n8n\.io\//, '').replace(/\.md$/, '');
  cur.items.push({ title: title.trim(), path, desc: (desc || '').trim(), level: indent.length / 2 });
}

const flat = []; // llms 出现顺序
for (const s of sections) for (const it of s.items) flat.push({ ...it, section: s.title });
const seen = new Map();
for (const it of flat) {
  if (seen.has(it.path)) console.error(`[warn] llms 重复条目: ${it.path}`);
  seen.set(it.path, it);
}
console.log(`llms 条目: ${flat.length}（唯一 ${seen.size}），板块 ${sections.length}`);

// ---------- 集成节点参考页（sitemap 集合，不在 llms 索引；arg 4 可选） ----------
const extras = [];
if (process.argv[4]) {
  const intPaths = readFileSync(process.argv[4], 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
  for (const p of intPaths) {
    if (seen.has(p)) continue;
    const item = { title: '', path: p, desc: '', level: -9, extra: true, section: '__extra__' };
    seen.set(p, item);
    extras.push(item);
  }
  console.log(`集成页（sitemap 补集，去重后新增）: ${extras.length}`);
}

// ---------- 路径归一：Astro slug 会剥 `.`，导入时统一 `.`→`-`（文件名/内链/侧边栏一致） ----------
const fsPath = (p) => p.split('/').map((seg) => seg.replaceAll('.', '-')).join('/');

// ---------- GitBook 语法转换（围栏感知；标签行处理 + 漏网上报） ----------
const ASIDE = { info: 'note', note: 'note', tip: 'tip', success: 'tip', warning: 'caution', caution: 'caution', danger: 'danger', default: 'note' };
const leftTag = /\{%\s*(hint|endhint|endembed|tabs|tab|stepper|step|endstep|endcode|endtabs|endtab|endstepper|code|file|embed|columns|column|endcolumn|endcolumns|content|endcontent|endfile|@github-files\/github-code-block|@n8n-blocks\/n8n-workflow-demo)\b([^}]*)\}/;
const anyTag = /\{%[^}]*%\}/;

function convertTags(lines, report) {
  const out = [];
  let stepN = 0;
  for (const raw of lines) {
    const m = raw.match(leftTag);
    if (!m) {
      if (anyTag.test(raw)) report.leftover.push(raw.slice(0, 120));
      out.push(raw);
      continue;
    }
    const [, tag, rest] = m;
    const indent = raw.slice(0, raw.indexOf('{%'));
    switch (tag) {
      case 'hint': {
        const style = (rest.match(/style="([^"]*)"/) || [])[1] || 'default';
        out.push(`${indent}:::${ASIDE[style] || 'note'}`);
        break;
      }
      case 'endhint':
        out.push(`${indent}:::`);
        break;
      case 'tabs':
      case 'endtabs':
      case 'columns':
      case 'endcolumns':
      case 'content':
      case 'endcontent':
      case 'stepper':
      case 'endstepper':
        break;
      case 'tab': {
        const t = (rest.match(/title="([^"]*)"/) || [])[1] || '';
        if (out.length && out.at(-1).trim() !== '') out.push('');
        out.push(`${indent}**${t}**`);
        out.push('');
        break;
      }
      case 'endtab':
        if (out.length && out.at(-1).trim() !== '') out.push('');
        break;
      case 'step':
        stepN += 1;
        if (out.length && out.at(-1).trim() !== '') out.push('');
        out.push(`${indent}**Step ${stepN}**`);
        out.push('');
        break;
      case 'endstep':
        break;
      case 'code': {
        const t = (rest.match(/title="([^"]*)"/) || [])[1] || '';
        if (out.length && out.at(-1).trim() !== '') out.push('');
        out.push(`${indent}**${t}**`);
        out.push('');
        break;
      }
      case 'endcode':
      case 'endfile':
      case 'endembed':
        break;
      case 'file': {
        const src = (rest.match(/src="([^"]*)"/) || [])[1] || '';
        report.fileBlocks.push({ src });
        out.push(`${indent}__FILE_BLOCK__${src}__`); // 内容行在后续处理中并入
        break;
      }
      case 'embed': {
        const url = (rest.match(/url="([^"]*)"/) || [])[1] || '';
        report.embeds.push(url);
        out.push(`${indent}[▶ Embedded video / content](${url.replace(/^<|>$/g, '')})`);
        break;
      }
      case 'column':
      case 'endcolumn':
        break;
      case '@github-files/github-code-block': {
        const url = (rest.match(/url="([^"]*)"/) || [])[1] || '';
        const clean = url.replace(/^<|>$/g, '');
        const name = clean.split('/').pop() || 'file';
        out.push(`${indent}[📄 ${name}（GitHub 上的源文件）](${clean})`);
        break;
      }
      case '@n8n-blocks/n8n-workflow-demo': {
        const content = (rest.match(/content="([^"]*)"/) || [])[1] || '';
        const url = ((rest.match(/url="([^"]*)"/) || [])[1] || '').replace(/^<|>$/g, '');
        if (out.length && out.at(-1).trim() !== '') out.push('');
        if (url) out.push(`${indent}**可导入的工作流模板**：[在 n8n 模板库查看](${url})${content ? '，或复制下方 JSON 后在 n8n 画布粘贴导入：' : ''}`);
        else out.push(`${indent}**可导入的工作流模板**：复制下方 JSON 后在 n8n 画布粘贴导入：`);
        out.push('');
        if (content) {
          try {
            let text;
            try {
              text = JSON.stringify(JSON.parse(decodeURIComponent(content)), null, 2);
            } catch {
              // 上游内嵌 JSON 有非法转义（GitBook 数据质量问题）：解码后的原文照放，不再格式化
              text = decodeURIComponent(content);
            }
            out.push('```json');
            out.push(text);
            out.push('```');
          } catch (e) {
            report.leftover.push(`workflow-demo URI 解码失败: ${rest.slice(0, 80)}`);
          }
        }
        out.push('');
        break;
      }
      default:
        report.leftover.push(raw.slice(0, 120));
        out.push(raw);
    }
  }
  return out;
}

// {% file %} 块：`__FILE_BLOCK__<src>__` 后跟描述行到 `{% endfile %}`（已转空）→ 单行下载链接
function foldFileBlocks(lines, report) {
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(\s*)__FILE_BLOCK__([^_]*)__$/);
    if (!m) {
      out.push(lines[i]);
      continue;
    }
    const [, indent, src] = m;
    const desc = [];
    let j = i + 1;
    for (; j < lines.length; j++) {
      if (lines[j].trim() === '' && desc.length === 0) continue;
      if (leftTag.test(lines[j])) break;
      desc.push(lines[j].trim());
      // 描述一般 1-2 行，遇空行结束
      if (lines[j + 1] === undefined || lines[j + 1].trim() === '') break;
    }
    const full = src.startsWith('http') ? src : `https://docs.n8n.io${src}`;
    out.push(`${indent}[📎 ${desc.join(' ') || 'Download file'}](${full})`);
    out.push('');
    i = j;
  }
  return out;
}

// ---------- 行内代码感知的链接改写 ----------
function mapSpans(line, fn) {
  // 按反引号分段：偶数段在行内代码外
  const parts = line.split(/(`[^`]*`)/);
  return parts.map((p, i) => (i % 2 === 1 ? p : fn(p))).join('');
}

function rewriteLinks(text, pageSet, report) {
  return mapSpans(text, (seg) => {
    // 内链 .md → 根绝对路径
    seg = seg.replace(/https:\/\/docs\.n8n\.io\/([^)\s"'<]+?)\.md(#[^)\s"'<]*)?/g, (all, path, anchor) => {
      if (path === 'llms' || path === 'llms-full') return all; // 索引本身不镜像
      if (!pageSet.has(path)) {
        report.extLinks.push(all);
        return all;
      }
      const base = path === 'welcome' ? '' : `/${fsPath(path)}/`;
      return `${base}${anchor || ''}`;
    });
    // GitBook CDN 图片在图片语法内 → 本地 /img/（下载阶段准备好的映射）
    return seg;
  });
}

function rewriteImages(text, imgMap, report) {
  return mapSpans(text, (seg) =>
    seg.replace(/(\]\()((?:https?:\/\/)[^)\s]+?(?:gitbook\.io|gitbook)[^)\s]*?)(\?[^)\s]*)?(\))/gi, (all, lead, url, q, tail) => {
      const hit = imgMap.get(url);
      if (!hit) {
        report.imgMiss.push(url);
        return all;
      }
      return `${lead}/${hit}${tail}`;
    }),
  );
}

// ---------- 图片下载（并发 8，幂等缓存） ----------
async function downloadImages(urls) {
  const imgMap = new Map(); // url（去 query）-> public 相对路径
  const list = [...new Set(urls)];
  mkdirSync(imgDir, { recursive: true });
  let done = 0;
  async function worker(queue) {
    while (queue.length) {
      const url = queue.shift();
      const name = sanitizeImgName(url);
      const dest = join(imgDir, name);
      if (!existsSync(dest)) {
        try {
          const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const buf = Buffer.from(await res.arrayBuffer());
          if (buf.length < 100) throw new Error('too small');
          writeFileSync(dest, buf);
        } catch (e) {
          report.imgFail.push(`${url} → ${e.message}`);
          done++;
          continue;
        }
      }
      imgMap.set(urlWithoutQuery(url), `img/${name}`);
      done++;
      if (done % 50 === 0) console.log(`  图片 ${done}/${list.length}`);
    }
  }
  const report = { imgFail: [], imgMiss: [] };
  const queues = Array.from({ length: 8 }, () => []);
  list.forEach((u, i) => queues[i % 8].push(u));
  await Promise.all(queues.map(worker));
  return { imgMap, report };
}

function urlWithoutQuery(url) {
  return url.replace(/\?.*$/, '');
}

function sanitizeImgName(url) {
  const u = new URL(url);
  const path = decodeURIComponent(u.pathname);
  let base = path.split('/').pop() || 'image';
  base = base.replace(/\?.*$/, '');
  if (!/\.[a-z0-9]{2,5}$/i.test(base)) base += '.png';
  const slug = base.toLowerCase().replace(/[^a-z0-9._-]/g, '-');
  // 同名冲突保护：加路径哈希前缀
  const h = Buffer.from(u.pathname).toString('base64url').slice(-10);
  return `${h}-${slug}`;
}

// ---------- 主流程 ----------
mkdirSync(docsDir, { recursive: true });
const report = { leftover: [], extLinks: [], imgMiss: [], imgFail: [], embeds: [], fileBlocks: [], h1Mismatch: [], missingRaw: [] };

// 先收集图片 URL（围栏不感知没关系——围栏里的 CDN URL 极少，抓多了也只是多下载）
const imgUrlRe = /!?\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/g;
const imgUrls = [];
for (const it of [...flat, ...extras]) {
  const f = join(rawDir, `raw__${it.path.replaceAll('/', '__')}.md`);
  if (!existsSync(f)) {
    report.missingRaw.push(it.path);
    continue;
  }
  const text = readFileSync(f, 'utf8');
  for (const m of text.matchAll(imgUrlRe)) {
    const u = m[1];
    if (/gitbook/i.test(u) && !u.endsWith('.md') && !u.includes('~gitbook') && !/docs\.n8n\.io/.test(u)) imgUrls.push(u);
  }
}
console.log(`GitBook CDN 图片: ${new Set(imgUrls).size} 张唯一`);
const { imgMap, report: imgReport } = await downloadImages(imgUrls);
report.imgFail = imgReport.imgFail;
console.log(`图片下载成功: ${imgMap.size}${report.imgFail.length ? `，失败 ${report.imgFail.length}` : ''}`);

// 建树（section → 嵌套 entries）
function buildTree(items) {
  // items 平铺带 level；转成嵌套
  const rootKids = [];
  const stack = [{ level: -1, children: rootKids }];
  for (const it of items) {
    const node = { ...it, children: [] };
    while (stack.at(-1).level >= it.level) stack.pop();
    stack.at(-1).children.push(node);
    stack.push({ level: it.level, children: node.children });
  }
  return rootKids;
}

const redirectPairs = []; // ['/deploy', '/deploy/readme']
const groupLabelKeys = []; // 侧边栏组键（供 group-labels.json 填中文）
const written = [];

function sidebarEntry(node) {
  // 首页（welcome→index）不进侧边栏：组内 items 的 union 不含 link；站点标题已链回首页
  if (node.path === 'welcome') return null;
  return `{ slug: '${fsPath(node.path)}' }`;
}

function emitGroup(node, depth, out, indent) {
  const key = node.children.length > 0;
  if (key) {
    groupLabelKeys.push(fsPath(node.path));
    out.push(`${indent}{`);
    out.push(`${indent}  label: labelFor(${JSON.stringify(node.path)}, ${JSON.stringify(node.title)}),`);
    out.push(`${indent}  items: [`);
    for (const c of node.children) emitNode(c, depth + 1, out, `${indent}    `);
    out.push(`${indent}  ],`);
    out.push(`${indent}},`);
  } else {
    const entry = sidebarEntry(node);
    if (entry) out.push(`${indent}${entry},`);
  }
}
function emitNode(node, depth, out, indent) {
  emitGroup(node, depth, out, indent);
}

// 无 raw 文件的条目（如 llms 自引用链接）不进侧边栏
const rawExists = new Set();
for (const it of [...flat, ...extras]) {
  if (existsSync(join(rawDir, `raw__${it.path.replaceAll('/', '__')}.md`))) rawExists.add(it.path);
}
const rawFilter = (items) => items.filter((it) => rawExists.has(it.path));

const sb = [];
sb.push(`// 自动生成：node scripts/import-n8n.mjs — llms.txt 层级 1:1 镜像侧边栏。`);
sb.push(`// 页面条目不带 label（Starlight 自动取各页 frontmatter title，译文随批次生效）。`);
sb.push(`// 组 label 中文走 scripts/group-labels.json（键 = 目录路径或板块名），未覆盖回退英文。`);
sb.push(`import { readFileSync } from 'node:fs';`);
sb.push(``);
sb.push(`let overrides = {};`);
sb.push(`try {`);
sb.push(`  overrides = JSON.parse(readFileSync(new URL('./scripts/group-labels.json', import.meta.url), 'utf8'));`);
sb.push(`} catch {}`);
sb.push(``);
sb.push(`export function labelFor(key, en) {`);
sb.push(`  return overrides[key] ?? en;`);
sb.push(`}`);
sb.push(``);
sb.push(`export const sidebar = [`);
for (const s of sections) {
  if (!s.items.length) continue;
  groupLabelKeys.push(`__section__${s.title}`);
  sb.push(`  {`);
  sb.push(`    label: labelFor(${JSON.stringify(`__section__${s.title}`)}, ${JSON.stringify(s.title)}),`);
  sb.push(`    items: [`);
  const tree = buildTree(rawFilter(s.items));
  for (const n of tree) emitNode(n, 1, sb, '      ');
  sb.push(`    ],`);
  sb.push(`  },`);
}
if (extras.length) {
  groupLabelKeys.push('__dir__integrations');
  sb.push(`  // 集成节点参考页子树（按目录自动生成）`);
  sb.push(
    `  { label: labelFor('__dir__integrations', 'Integrations'), collapsed: true, items: [{ autogenerate: { directory: 'integrations' } }] },`,
  );
}
sb.push(`];`);
sb.push(``);

for (const it of [...flat, ...extras]) {
  const f = join(rawDir, `raw__${it.path.replaceAll('/', '__')}.md`);
  if (!existsSync(f)) continue;
  let lines = readFileSync(f, 'utf8').split('\n');

  // 1. 剥 llms 序言
  if (lines[0]?.startsWith('> For the complete documentation index')) {
    lines = lines.slice(1);
    while (lines.length && lines[0].trim() === '') lines = lines.slice(1);
  }

  // 2. GitBook 语法 → Markdown
  lines = foldFileBlocks(convertTags(lines, report), report);

  // 3. 标题显式锚点保留 id
  lines = lines.map((l) => l.replace(/^(#{1,6} .*?)\s*<a href="#([^"]*)" id="[^"]*"><\/a>\s*$/, '$1 <a id="$2"></a>'));

  // 4. 链接改写 + 图片本地化（围栏/行内代码感知）
  const isFence = (() => {
    let inFence = false;
    return (line) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      return inFence;
    };
  })();
  lines = lines.map((l) => {
    if (isFence(l)) return l;
    let out = rewriteLinks(l, seen, report);
    out = rewriteImages(out, imgMap, report);
    return out;
  });

  // 5. 剥首个 H1；title 取 llms（集成页取 H1 本身）
  const h1Idx = lines.findIndex((l) => /^#\s/.test(l));
  let h1Text = '';
  if (h1Idx !== -1) {
    h1Text = lines[h1Idx].replace(/^#\s+/, '').replace(/\s*<a id="[^"]*"><\/a>\s*$/, '').trim();
    lines.splice(h1Idx, 1);
    if (!it.extra && h1Text && h1Text !== it.title) report.h1Mismatch.push(`${it.path}: llms="${it.title}" h1="${h1Text}"`);
  }
  const pageTitle = it.extra ? h1Text || it.path : it.title;

  // 6. frontmatter
  const fm = ['---', `title: ${JSON.stringify(pageTitle)}`];
  if (it.desc) fm.push(`description: ${JSON.stringify(it.desc)}`);
  fm.push('---', '');

  const md = [...fm, ...lines.join('\n').split('\n')];
  // 收尾：压缩 >2 连续空行
  const body = [];
  for (const l of md) {
    if (l.trim() === '' && body.at(-1)?.trim() === '' && body.at(-2)?.trim() === '') continue;
    body.push(l);
  }

  const dest = it.path === 'welcome' ? join(docsDir, 'index.md') : join(docsDir, ...`${fsPath(it.path)}.md`.split('/'));
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, body.join('\n').replace(/\n{3,}---/g, '\n\n---') + '\n');
  written.push(it.path);
}

// 目录 landing 重定向：有 <dir>/readme 页面的目录
for (const p of seen.keys()) {
  if (p.endsWith('/readme')) {
    const dir = p.slice(0, -'/readme'.length);
    if (dir) redirectPairs.push([`/${fsPath(dir)}/`, `/${fsPath(p)}/`]);
  }
}

writeFileSync(join(proj, 'sidebar.generated.mjs'), sb.join('\n'));
writeFileSync(
  join(proj, 'redirects.generated.json'),
  JSON.stringify(Object.fromEntries(redirectPairs.map(([a, b]) => [a, b])), null, 2) + '\n',
);
const labelTemplate = {};
for (const k of groupLabelKeys) labelTemplate[k] = k.startsWith('__section__') ? k.replace('__section__', '') : k.split('/').pop();
if (!existsSync(join(root, 'group-labels.json'))) {
  writeFileSync(join(root, 'group-labels.json'), JSON.stringify(labelTemplate, null, 2) + '\n');
}

// ---------- post-import-fixes（HTML CDN 图 / 图标 token / 非 .md 内链） ----------
await import('./post-import-fixes.mjs');

// ---------- 汇报 ----------
console.log(`\n写入页面: ${written.length} → src/content/docs/`);
console.log(`重定向: ${redirectPairs.length}，侧边栏组: ${groupLabelKeys.length}`);
if (report.missingRaw.length) console.log(`缺 raw 文件: ${report.missingRaw.length} → ${report.missingRaw.slice(0, 5).join(', ')}`);
if (report.leftover.length) console.log(`漏网 GitBook 标签 ${report.leftover.length} 处:\n  ${report.leftover.slice(0, 10).join('\n  ')}`);
if (report.h1Mismatch.length) console.log(`H1/llms 题不一致 ${report.h1Mismatch.length} 页（前 5）:\n  ${report.h1Mismatch.slice(0, 5).join('\n  ')}`);
if (report.extLinks.length) console.log(`未收录内链（保留原站外链）${report.extLinks.length} 个: ${report.extLinks.slice(0, 5).join(' | ')}`);
if (report.imgMiss.length) console.log(`图片改写未命中 ${report.imgMiss.length}`);
if (report.imgFail.length) console.log(`图片下载失败 ${report.imgFail.length}:\n  ${report.imgFail.slice(0, 8).join('\n  ')}`);
console.log(`embeds: ${report.embeds.length}, file 下载块: ${report.fileBlocks.length}`);
