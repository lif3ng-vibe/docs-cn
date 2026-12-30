// lib-seg.mjs — HTML 分段共享逻辑（extract 与 apply 共用，保证确定性一致）
export const PROTECT = [
  /<script\b[^>]*>[\s\S]*?<\/script>/gi,
  /<style\b[^>]*>[\s\S]*?<\/style>/gi,
  /<code\b[^>]*>[\s\S]*?<\/code>/gi,
  /<pre\b[^>]*>[\s\S]*?<\/pre>/gi,
  /<samp\b[^>]*>[\s\S]*?<\/samp>/gi,
  /<kbd\b[^>]*>[\s\S]*?<\/kbd>/gi,
  /<var\b[^>]*>[\s\S]*?<\/var>/gi,
  /<textarea\b[^>]*>[\s\S]*?<\/textarea>/gi,
  /<template\b[^>]*>[\s\S]*?<\/template>/gi,
  /<svg\b[^>]*>[\s\S]*?<\/svg>/gi,
  /<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi,
  /<math\b[^>]*>[\s\S]*?<\/math>/gi,
  /<!--[\s\S]*?-->/g,
];

export function protect(html) {
  const saved = [];
  let out = html;
  for (const re of PROTECT) {
    out = out.replace(re, (m) => {
      saved.push(m);
      return `\x00${saved.length - 1}\x00`;
    });
  }
  return { out, saved };
}

export function unprotect(masked, saved) {
  return masked.replace(/\x00(\d+)\x00/g, (_, i) => saved[Number(i)]);
}

export const BOUNDARY = new Set(['p','li','h1','h2','h3','h4','h5','h6','td','th','dt','dd','figcaption','blockquote','div','section','article','header','footer','nav','aside','main','tr','table','ul','ol','dl','figure','button','summary','label','option','title','body','html','form','fieldset','details','head','hr','br']);

// 按标签切开：边界标签为分隔，inline 标签记为占位段，其余为文本段
export function segmentsOf(masked) {
  const segs = [];
  let buf = '';
  let inlineN = 0;
  let i = 0;
  const flush = () => { if (buf) { segs.push({ kind: 'text', s: buf }); buf = ''; } };
  while (i < masked.length) {
    if (masked[i] === '<') {
      const close = masked[i + 1] === '/';
      const gt = masked.indexOf('>', i);
      if (gt === -1) { buf += masked[i]; i++; continue; }
      const name = (close ? masked.slice(i + 2, gt) : masked.slice(i + 1, gt)).trim().split(/[\s/]/)[0].toLowerCase();
      flush();
      if (BOUNDARY.has(name)) segs.push({ kind: 'bound', tag: name, close, raw: masked.slice(i, gt + 1) });
      else segs.push({ kind: 'inline', open: !close, token: inlineN++, raw: masked.slice(i, gt + 1) });
      i = gt + 1;
    } else {
      buf += masked[i];
      i++;
    }
  }
  flush();
  return segs;
}

// 连续 text/inline 段合成 block（跨边界不合并）
export function blocksOf(segs) {
  const blocks = [];
  let cur = [];
  for (const s of segs) {
    if (s.kind === 'bound') {
      if (cur.length) { blocks.push(cur); cur = []; }
      continue;
    }
    cur.push(s.kind === 'inline' ? { t: 'ph', v: s.raw } : { t: 'x', v: s.s });
  }
  if (cur.length) blocks.push(cur);
  return blocks;
}

export function blockText(block) {
  return block.map((p, i) => (p.t === 'ph' ? `\u27E6${i}\u27E7` : p.v)).join('');
}

// 是否值得翻译：剥占位符后至少含一个英文词
export function translatable(block) {
  const s = blockText(block).replace(/\u27E6\d+\u27E7/g, ' ');
  if (!/[A-Za-z]{2,}/.test(s)) return false;
  if (!/[^\s\p{P}\p{S}\d]/u.test(s)) return false;
  return true;
}
