// 用站点同款 remark 解析器逐行校验 **粗体** 是否真实闭合（CommonMark CJK 陷阱）
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'docs', 'users');
const p = unified().use(remarkParse).use(remarkGfm);
let bad = 0;
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.md'))) {
  const lines = fs.readFileSync(path.join(dir, f), 'utf8').split('\n');
  lines.forEach((line, i) => {
    if (!line.includes('**')) return;
    if (!/\*\*[^*]+\*\*/.test(line)) return;
    const ast = p.parse(line);
    let strong = 0;
    const visit = (n) => { if (n.type === 'strong') strong++; (n.children || []).forEach(visit); };
    visit(ast);
    const starPairs = Math.floor((line.match(/\*\*/g) || []).length / 2);
    // 行内成对 ** 数 >=1 且 strong 数 < 成对数 → 有未闭合字面 **
    if (strong < starPairs) { console.log(`${f}:${i + 1}: ${line.slice(0, 90)}`); bad++; }
  });
}
console.log(bad ? `FAIL: ${bad} lines with literal **` : 'ALL BOLD RENDER OK');
process.exit(bad ? 1 : 0);
