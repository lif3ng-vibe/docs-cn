#!/usr/bin/env node
// 投放脚本：上游 md → src/content/docs/<slug>.md，链接按映射改写为本站绝对路径/上游 blob URL
// 用法：node scripts/place.mjs <upstreamDir>
import fs from 'node:fs';
import path from 'node:path';

const UP = path.resolve(process.argv[2] || '/tmp/cinetic-upstream');
const ROOT = path.resolve(import.meta.dirname, '..');
const DOCS = path.join(ROOT, 'src/content/docs');
const PUB = path.join(ROOT, 'public');

// —— 页面映射（repo 根相对路径 → 本站路径）——
const PAGE_MAP = {
  'README.md': '/',
  'docs/setup.md': '/guides/setup',
  'docs/studio.md': '/guides/studio',
  'docs/studio-previews.md': '/guides/studio-previews',
  'docs/evaluation.md': '/guides/evaluation',
  'docs/brand/README.md': '/guides/brand',
  'docs/release/README.md': '/guides/release',
  'skills/cinetic-studio/SKILL.md': '/studio/skill',
  'skills/cinetic/SKILL.md': '/v2/skill',
  'skills/cinetic/references/INDEX.md': '/v2/index',
  'examples/jump/README.md': '/examples/jump',
  'examples/launch/README.md': '/examples/launch',
  'examples/loop/README.md': '/examples/loop',
};
function pageFor(rp) {
  if (PAGE_MAP[rp]) return PAGE_MAP[rp];
  if (rp === 'skills/cinetic') return '/v2/skill'; // 目录指向（无 README）
  if (rp === 'skills/cinetic-studio') return '/studio/skill';
  let m = rp.match(/^skills\/cinetic-studio\/references\/(.+)\.md$/);
  if (m) return `/studio/${m[1]}`;
  m = rp.match(/^skills\/cinetic\/references\/motion\/(.+)\.md$/);
  if (m) return `/v2/motion-${m[1]}`;
  m = rp.match(/^skills\/cinetic\/references\/(.+)\.md$/);
  if (m) return `/v2/${m[1]}`;
  return null;
}

// —— 需要投放的 46 个内容页 ——
const SRC_FILES = Object.keys(PAGE_MAP).concat([
  'skills/cinetic-studio/references/directing.md',
  'skills/cinetic-studio/references/effects.md',
  'skills/cinetic-studio/references/graphic-tools.md',
  'skills/cinetic-studio/references/launch.md',
  'skills/cinetic-studio/references/motion-design.md',
  'skills/cinetic-studio/references/tools.md',
  'skills/cinetic-studio/references/type-and-vfx.md',
  'skills/cinetic/references/assets.md',
  'skills/cinetic/references/film-grammar.md',
  'skills/cinetic/references/formats.md',
  'skills/cinetic/references/kit.md',
  'skills/cinetic/references/library.md',
  'skills/cinetic/references/library-camera.md',
  'skills/cinetic/references/library-designs.md',
  'skills/cinetic/references/library-fx.md',
  'skills/cinetic/references/library-grounds.md',
  'skills/cinetic/references/library-hosts.md',
  'skills/cinetic/references/library-objects.md',
  'skills/cinetic/references/library-turns.md',
  'skills/cinetic/references/library-type.md',
  'skills/cinetic/references/library-ui.md',
  'skills/cinetic/references/rendering.md',
  'skills/cinetic/references/sound-design.md',
  'skills/cinetic/references/taste.md',
  'skills/cinetic/references/type.md',
  'skills/cinetic/references/worlds.md',
  'skills/cinetic/references/motion/camera.md',
  'skills/cinetic/references/motion/cards-ui.md',
  'skills/cinetic/references/motion/effects.md',
  'skills/cinetic/references/motion/entrances.md',
  'skills/cinetic/references/motion/exits.md',
  'skills/cinetic/references/motion/imagery.md',
  'skills/cinetic/references/motion/text.md',
  'skills/cinetic/references/motion/turns.md',
]);

const BLOB = 'https://github.com/Leonxlnx/cinetic/blob/main/';
const BLOB_RAW = 'https://raw.githubusercontent.com/Leonxlnx/cinetic/main/';
const IMAGE_RE = /\.(webp|png|jpe?g|gif|svg|avif)$/i;

function ensureDir(p) { fs.mkdirSync(p, { recursive: true }); }

// 复制图片等静态资源：repo 路径 → public/media/<repo 路径>，返回本站 URL 或 null(非站内资源)
const copied = new Set();
function assetUrl(repoPath) {
  const abs = path.join(UP, repoPath);
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) return null;
  const destRel = `media/${repoPath}`;
  const dest = path.join(PUB, destRel);
  if (!copied.has(repoPath)) { ensureDir(path.dirname(dest)); fs.copyFileSync(abs, dest); copied.add(repoPath); }
  return `/${destRel}`;
}

// studio 交互 HTML（studies/phrasing 等）整目录拷 public/studio-assets/
function studioAssetUrl(repoPath) {
  const m = repoPath.match(/^skills\/cinetic-studio\/assets\/(.+)$/);
  if (!m) return null;
  const abs = path.join(UP, repoPath);
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) return null;
  const dest = path.join(PUB, 'studio-assets', m[1]);
  ensureDir(path.dirname(dest));
  fs.copyFileSync(abs, dest);
  return `/studio-assets/${m[1]}`;
}

// 解析一个链接目标（相对某个源文件目录）→ {href, anchor} 或 null（不动）
function rewriteTarget(target, srcRepoDir) {
  // 拆锚点
  let anchor = '';
  let t = target;
  const hash = t.indexOf('#');
  if (hash >= 0) { anchor = t.slice(hash); t = t.slice(0, hash); }
  if (!t) return { href: null, anchor }; // 纯页内锚点：href 不动
  if (/^(https?:|mailto:)/i.test(t)) return { href: t, anchor };

  // 解析为 repo 根相对路径
  let rp = path.posix.normalize(path.posix.join(srcRepoDir, t).replaceAll('\\', '/'));
  if (rp.startsWith('..') || path.isAbsolute(rp)) return { href: t, anchor };

  // 目录 → 尝试 README（无 README 的目录保持原路径走 blob）
  if (fs.existsSync(path.join(UP, rp)) && fs.statSync(path.join(UP, rp)).isDirectory()) {
    if (fs.existsSync(path.join(UP, rp, 'README.md'))) rp = path.posix.join(rp, 'README.md');
  }

  const page = pageFor(rp);
  if (page) return { href: page === '/' ? '/' : page, anchor };

  // studio 交互 HTML
  const sa = studioAssetUrl(rp);
  if (sa) return { href: sa, anchor };

  // 图片
  if (IMAGE_RE.test(rp)) {
    const u = assetUrl(rp);
    if (u) return { href: u, anchor };
  }

  // 其余文件（.py/.zip/CHANGELOG/LICENSE/kit…）→ 上游 blob
  if (fs.existsSync(path.join(UP, rp))) return { href: BLOB + rp, anchor: '' };
  return { href: t, anchor }; // 未知目标：原样保留
}

const MD_LINK = /(\[[^\]]*\]\()([^)\s]+)((?:\s+"[^"]*")?\))/g;
const HTML_HREF = /\b(href|src)=("|')([^"']+)\2/g;

function placeFile(rp) {
  const site = pageFor(rp);
  if (!site) throw new Error(`no mapping for ${rp}`);
  const srcDir = path.posix.dirname(rp);
  let text = fs.readFileSync(path.join(UP, rp), 'utf8');

  // markdown 链接
  text = text.replace(MD_LINK, (all, head, target, tail) => {
    const r = rewriteTarget(target, srcDir);
    if (r.href === null) return head + target + (r.anchor || '') + tail;
    return head + r.href + (r.anchor || '') + tail;
  });
  // HTML href/src（<a href> <img src> <code> 里不会有）
  text = text.replace(HTML_HREF, (all, attr, q, target) => {
    if (/^(https?:|mailto:|#|data:)/i.test(target)) return all;
    const r = rewriteTarget(target, srcDir);
    if (r.href === null) return `${attr}=${q}${target}${(r.anchor || '')}${q}`;
    return `${attr}=${q}${r.href}${(r.anchor || '')}${q}`;
  });

  // 提取首个标题作英文 title
  let title = '';
  const h = text.match(/^#{1,3}\s+(.+?)\s*$/m) || text.match(/<h1[^>]*>\s*([\s\S]*?)\s*<\/h1>/);
  if (h) title = h[1].replace(/<[^>]+>/g, '').replace(/[*`]/g, '').trim();
  if (!title) title = path.basename(rp, '.md');

  const fm = `---\ntitle: ${JSON.stringify(title)}\n---\n\n`;
  const dest = path.join(DOCS, site === '/' ? 'index.md' : site.replace(/^\//, '') + '.md');
  ensureDir(path.dirname(dest));
  fs.writeFileSync(dest, fm + text);
  return dest;
}

// —— 执行 ——
fs.rmSync(DOCS, { recursive: true, force: true });
fs.rmSync(path.join(PUB, 'media'), { recursive: true, force: true });
fs.rmSync(path.join(PUB, 'studio-assets'), { recursive: true, force: true });
ensureDir(DOCS); ensureDir(PUB);

const out = [];
for (const rp of SRC_FILES) out.push(placeFile(rp));

// 赞助按钮 svg（README 引用 .github/sponsor.svg）
{
  const abs = path.join(UP, '.github/sponsor.svg');
  if (fs.existsSync(abs)) { ensureDir(path.join(PUB, 'media/.github')); fs.copyFileSync(abs, path.join(PUB, 'media/.github/sponsor.svg')); }
}
console.log(`placed ${out.length} pages, ${copied.size} media assets`);
