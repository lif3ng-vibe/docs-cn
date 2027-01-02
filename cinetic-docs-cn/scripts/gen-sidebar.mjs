#!/usr/bin/env node
// 从各页 frontmatter title 机械生成侧栏（保证 sidebar 标题 == 页面标题）
// 用法：node scripts/gen-sidebar.mjs   → 写出 sidebars.generated.mjs
import fs from 'node:fs';
import path from 'node:path';

const DOCS = path.resolve(import.meta.dirname, '../src/content/docs');

// 分组结构（label 是组名；条目 label 一律取页面 frontmatter title）
const STRUCTURE = [
  { label: '开始', slugs: ['guides/studio', 'guides/setup', 'guides/studio-previews', 'guides/evaluation', 'guides/brand', 'guides/release'] },
  {
    label: 'Studio 技能本体',
    slugs: ['studio/skill', 'studio/directing', 'studio/motion-design', 'studio/launch', 'studio/type-and-vfx', 'studio/effects', 'studio/graphic-tools', 'studio/tools'],
  },
  { label: '示例影片', slugs: ['examples/jump', 'examples/launch', 'examples/loop'] },
  {
    label: 'Cinetic 2 · Remotion 工具包',
    slugs: [
      'v2/skill', 'v2/index',
      'v2/film-grammar', 'v2/formats', 'v2/type', 'v2/worlds', 'v2/taste',
      'v2/library',
      ['素材库分册', ['v2/library-camera', 'v2/library-designs', 'v2/library-fx', 'v2/library-grounds', 'v2/library-hosts', 'v2/library-objects', 'v2/library-turns', 'v2/library-type', 'v2/library-ui']],
      ['动态参考', ['v2/motion-camera', 'v2/motion-entrances', 'v2/motion-exits', 'v2/motion-turns', 'v2/motion-text', 'v2/motion-imagery', 'v2/motion-cards-ui', 'v2/motion-effects']],
      'v2/rendering', 'v2/sound-design', 'v2/kit',
    ],
  },
];

function titleOf(slug) {
  const p = path.join(DOCS, slug + '.md');
  if (!fs.existsSync(p)) throw new Error(`missing page: ${slug}`);
  const fm = fs.readFileSync(p, 'utf8').split('---')[1] || '';
  const m = fm.match(/^title:\s*(.*)$/m);
  if (!m) throw new Error(`no title in ${slug}`);
  let t = m[1].trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) t = t.slice(1, -1);
  return t;
}

function item(slug) {
  // glob loader 会把 <dir>/index.md 归一为目录 slug：v2/index → v2
  if (slug === 'v2/index') return { label: titleOf(slug), slug: 'v2' };
  return { label: titleOf(slug), slug };
}

function renderGroup(subLabel, slugs) {
  return { label: subLabel, items: slugs.map(item) };
}

const sidebar = [
  { label: '首页', link: '/' },
  ...STRUCTURE.map((g) => ({
    label: g.label,
    items: g.slugs.map((s) => (Array.isArray(s) ? renderGroup(s[0], s[1]) : item(s))),
  })),
];

const out = `// 由 scripts/gen-sidebar.mjs 机械生成——条目标题与各页 frontmatter title 一致。勿手改。
export default ${JSON.stringify(sidebar, null, 2)};
`;
fs.writeFileSync(path.resolve(import.meta.dirname, '../sidebars.generated.mjs'), out);
console.log(`sidebars.generated.mjs written (${STRUCTURE.reduce((n, g) => n + g.slugs.flat().length, 0) + 1} entries)`);
