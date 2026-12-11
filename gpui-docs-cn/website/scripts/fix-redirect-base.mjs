// Astro's redirect pages emit <meta http-equiv="refresh" content="0;url=/…">
// with site-absolute destinations and do not honor the `base` config. When the
// docs-cn mirror builds under DOCS_BASE, prefix those destinations so the
// redirect stubs keep working from the /docs-cn/<slug>/ deployment path.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const base = (process.env.DOCS_BASE ?? "/").replace(/\/+$/, "");
if (base === "" || base === "/") {
  console.log("[fix-redirect-base] no DOCS_BASE, nothing to do");
  process.exit(0);
}

const dist = new URL("../dist/", import.meta.url);

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith(".html")) yield path;
  }
}

const refreshPattern = /(<meta[^>]*http-equiv="refresh"[^>]*url=)(\/[^">]+)/gi;
let fixed = 0;
for (const path of await Array.fromAsync(htmlFiles(fileURLToPath(dist)))) {
  const html = await readFile(path, "utf8");
  const updated = html.replace(
    refreshPattern,
    (match, prefix, url) => `${prefix}${base}${url}`,
  );
  if (updated !== html) {
    await writeFile(path, updated);
    fixed += 1;
  }
}
console.log(`[fix-redirect-base] prefixed meta refresh in ${fixed} file(s)`);
