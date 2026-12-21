// 一次性源码改写：给 TSX 里原生（非框架处理）的资源引用加镜像前缀。
// 背景：Next basePath 只自动前缀 next/image、next/link 与 fumadocs 内容链接；
// 原生 <img src>、<source src/srcSet>、<video poster>、<a href> 不加，子路径部署下 404。
// 改写范围：docs/app + docs/components 的 .tsx/.ts
//   src="/x"         → src="<BASE>/x"
//   src={"/x"}       → src={"<BASE>/x"}
//   src={`/${expr}`} → src={`<BASE>/${expr}`}
//   srcSet / poster / 原生 <a href="/x" 同理
// 排除：已带前缀、外部 URL、锚点、data:*。已改过的文件重跑无副作用（幂等）。
import fs from "node:fs";
import path from "node:path";

const BASE = (process.env.NEXT_BASE_PATH || "/docs-cn/openui").replace(/\/+$/, "");
const ROOTS = ["docs/app", "docs/components"];
const ATTRS = ["src", "srcSet", "poster", "href"];

let files = 0;
function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else if (/\.(tsx|ts)$/.test(ent.name) && !ent.name.endsWith(".d.ts")) rewrite(p);
  }
}
function rewrite(p) {
  const before = fs.readFileSync(p, "utf8");
  let t = before;
  for (const a of ATTRS) {
    // 字面量：attr="/x…"（排除已带前缀、//、data:、http、#）
    t = t.replace(
      new RegExp(`\\b${a}="/(?!docs-cn)(?!data:)(?!http)(?!#)([a-z][^"]*)"`, "g"),
      `${a}="${BASE}/$1"`,
    );
    // 对象字符串：attr={"/x…"}
    t = t.replace(
      new RegExp(`\\b${a}=\\{"\\/(?!docs-cn)(?!data:)(?!http)(?!#)([a-z][^"]*)"\\}`, "g"),
      `${a}={"${BASE}/$1"}`,
    );
    // 模板串：attr={`/${expr}`}
    t = t.replace(new RegExp(`\\b${a}=\\{\`\\/(?!docs-cn)`, "g"), `${a}={\`${BASE}/`);
  }
  if (t !== before) {
    fs.writeFileSync(p, t);
    files++;
  }
}
ROOTS.forEach((r) => fs.existsSync(r) && walk(r));
console.log(`prefix-raw-attrs: rewrote ${files} files (BASE=${BASE})`);
