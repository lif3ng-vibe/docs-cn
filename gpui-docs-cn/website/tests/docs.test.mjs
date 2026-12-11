import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { test } from "node:test";

// docs-cn 镜像终检门：与上游 docs.test.mjs 同构，但断言适配
// DOCS_BASE/DOCS_SITE 子路径部署与中文内容。用与构建相同的 env 运行：
//   DOCS_BASE=/docs-cn/gpui/ DOCS_SITE=https://lif3ng-vibe.github.io pnpm build
//   DOCS_BASE=/docs-cn/gpui/ DOCS_SITE=https://lif3ng-vibe.github.io node --test tests/docs.test.mjs
const BASE = (process.env.DOCS_BASE ?? "/").replace(/\/+$/, "");
const SITE = process.env.DOCS_SITE ?? "https://gpui.rs";
const withBase = (path) => `${BASE}${path}`;
// dist 即部署目录内容：虚拟路径 /docs-cn/gpui/X 对应磁盘文件 dist/X
const fileURL = (vpath) => {
  const rel = BASE && vpath.startsWith(`${BASE}/`) ? vpath.slice(BASE.length + 1) : vpath.replace(/^\//, "");
  return new URL(`.${rel.startsWith("/") ? rel : `/${rel}`}`, dist0);
};
const dist0 = new URL("../dist/", import.meta.url);
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

test("builds the GPUI book with working chapter links, anchors, snippets and images", async () => {
  const pages = new Map();

  async function page(href) {
    if (!pages.has(href)) {
      pages.set(href, await readFile(fileURL(`${href}index.html`), "utf8"));
    }
    return pages.get(href);
  }

  const index = await page(`${withBase("/docs/")}`);
  const chapters = new Set(
    Array.from(
      index.matchAll(
        new RegExp(`href="(${escapeRegExp(withBase("/docs/"))}[^"#]*/)"`, "g"),
      ),
      ([, href]) => href,
    ),
  );
  const sources = await readdir(new URL("../../docs/src/", import.meta.url), {
    recursive: true,
  });
  assert.equal(
    chapters.size + 1,
    sources.filter(
      (path) =>
        path.endsWith(".md") &&
        path !== "SUMMARY.md" &&
        path !== "introduction.md",
    ).length,
  );

  for (const href of [withBase("/docs/"), ...chapters]) {
    const html = await page(href);
    assert.ok(
      !/\{\{#include|\{#[\w-]+\}/.test(html),
      `${href} has raw directives`,
    );
    assert.ok(
      !/href="(?:\.\/|\.\.\/)[^"]+\.md(?:#[^"]*)?"/.test(html),
      `${href} has an unconverted chapter link`,
    );
    const internalLink = new RegExp(
      `href="((?:${escapeRegExp(BASE)}/docs/[^"]*|#[^"]+))"`,
      "g",
    );
    for (const [, link] of html.matchAll(internalLink)) {
      const [rawTarget, anchor] = link.split("#");
      const target =
        BASE && rawTarget.startsWith(`${BASE}/`)
          ? rawTarget.slice(BASE.length)
          : rawTarget;
      const destination = await page(target || href);
      if (anchor) {
        assert.ok(
          destination.includes(`id="${decodeURIComponent(anchor)}"`),
          `${href} → ${link}`,
        );
      }
    }
  }

  assert.ok(chapters.has(withBase("/docs/concepts/focus/")));
  assert.match(
    await page(withBase("/docs/concepts/focus/")),
    /href="https:\/\/github\.com\/zed-industries\/gpui\/blob\/main\/docs\/src\/concepts\/focus\.md"/,
  );

  const entities = await page(withBase("/docs/concepts/entities/"));
  assert.ok(
    /<h2 id="weak-entity"><a href="#weak-entity" class="heading-permalink">用 <code>WeakEntity<\/code> 打破引用循环<\/a><\/h2>/.test(
      entities,
    ),
    "the heading links to its existing custom anchor",
  );
  const code = entities
    .match(/<pre[\s\S]+?<\/pre>/)?.[0]
    .replace(/<[^>]+>/g, "");
  assert.ok(
    code?.includes("subscriber.count += event.increment * 2;"),
    "Entities renders the referenced Rust snippet",
  );
  assert.ok(
    /<h1 id="引言"><a[^>]*>引言<\/a><\/h1>/.test(index),
    "引言 is the tutorial heading",
  );
  assert.ok(
    index.includes('id="create-a-project"'),
    "Introduction starts the tutorial",
  );
  const [, image] =
    index.match(new RegExp(`<img[^>]+src="(${escapeRegExp(BASE)}/[^"]+)"`)) ??
    [];
  assert.ok(image, "Introduction renders the tutorial screenshot");
  assert.ok((await readFile(fileURL(image))).length > 0);
  for (const href of [withBase("/get-started/"), withBase("/docs/quick-start/")]) {
    assert.match(
      await page(href),
      new RegExp(
        `<meta[^>]+http-equiv="refresh"[^>]+url=${escapeRegExp(withBase("/docs/"))}`,
        "i",
      ),
    );
  }
});

test("lists the introductory pages under 快速开始", async () => {
  const links = [
    withBase("/docs/examples/"),
    withBase("/docs/reference/versioning/"),
    withBase("/docs/contributing/"),
    withBase("/community/"),
  ];
  const chapter = await readFile(
    fileURL(`${withBase("/docs/")}index.html`),
    "utf8",
  );
  const gettingStarted = chapter.match(
    /快速开始\s*<\/p>\s*<ul[^>]*>(.*?)<\/ul>/s,
  )?.[1];
  assert.ok(gettingStarted, "快速开始 has a chapter list");
  assert.doesNotMatch(chapter, /<nav aria-label="Docs guides"/);

  for (const href of links) {
    assert.ok(
      gettingStarted.includes(`href="${href}"`),
      `快速开始 links to ${href}`,
    );
    const html = await readFile(fileURL(`${href}index.html`), "utf8");
    assert.ok(html.includes(`href="${href}" aria-current="page"`));
    assert.match(html, /<nav aria-label="章节"/);
    assert.match(html, /<dialog[^>]+aria-labelledby="docs-search-title"/);
    assert.doesNotMatch(html, /<nav aria-label="Site"/);
  }
});

test("keeps the filterable example catalog and docs in one gallery", async () => {
  const html = await readFile(
    fileURL(`${withBase("/docs/examples/")}index.html`),
    "utf8",
  );
  assert.ok(html.includes('type="search"') && html.includes("按名称或描述搜索"));
  assert.ok(html.includes('id="browser-gallery"'));
  assert.ok(html.includes('id="drawing"') && html.includes('id="windows"'));
  assert.equal((html.match(/data-example="hello_world"/g) ?? []).length, 1);
  assert.match(
    html,
    /href="https:\/\/github\.com\/zed-industries\/gpui\/blob\/main\/crates\/gpui\/examples\/hello_world\.rs"/,
  );
  assert.ok(html.includes(`href="${withBase("/examples/patterns/")}"`));
  const old = await readFile(new URL("examples/index.html", dist0), "utf8");
  assert.match(
    old,
    new RegExp(
      `<meta[^>]+http-equiv="refresh"[^>]+url=${escapeRegExp(withBase("/docs/examples/"))}`,
      "i",
    ),
  );
});

test("builds the keyboard search dialog and a search index for book chapters", async () => {
  const chapter = await readFile(
    fileURL(`${withBase("/docs/")}index.html`),
    "utf8",
  );
  const homepage = await readFile(new URL("index.html", dist0), "utf8");
  assert.match(chapter, /<dialog[^>]+aria-labelledby="docs-search-title"/);
  assert.match(chapter, /<article[^>]+data-pagefind-body/);
  assert.doesNotMatch(homepage, /docs-search-title|data-pagefind-body/);
  const index = JSON.parse(
    await readFile(new URL("pagefind/pagefind-entry.json", dist0), "utf8"),
  );
  const docs = new URL("docs/", dist0);
  const pages = await readdir(docs, { recursive: true });
  const rendered = await Promise.all(
    pages
      .filter((path) => path.endsWith("index.html"))
      .map((path) => readFile(new URL(path, docs), "utf8")),
  );
  const community = await readFile(
    fileURL(`${withBase("/community/")}index.html`),
    "utf8",
  );
  assert.match(community, /<article[^>]+data-pagefind-body/);
  assert.match(
    community,
    /<h2 id="talks-title"><a href="#talks-title" class="heading-permalink">讲座与播客<\/a><\/h2>/,
  );
  const language = Object.keys(index.languages)[0];
  assert.match(language, /^zh/, "the index language follows the content");
  assert.equal(
    index.languages[language].page_count,
    rendered.filter((html) => /<article[^>]+data-pagefind-body/.test(html))
      .length + 1,
  );
});

test("shares one social card with page-specific metadata across the docs", async () => {
  const docs = await readdir(new URL("docs/", dist0), {
    recursive: true,
  });
  const paths = [
    "index.html",
    `${withBase("/community/")}index.html`,
    ...docs
      .filter((path) => path.endsWith("index.html"))
      .map((path) => `${withBase("/docs/")}${path}`),
  ];
  const image = `${SITE}${withBase("/og.png")}`;
  const png = await readFile(new URL("og.png", dist0));
  assert.deepEqual(
    [png.readUInt32BE(16), png.readUInt32BE(20)],
    [1200, 630],
    "the published image matches the advertised dimensions",
  );

  for (const path of paths) {
    const html = await readFile(fileURL(path), "utf8");
    if (/<meta[^>]+http-equiv="refresh"/i.test(html)) continue;
    const head = html.split("</head>", 1)[0];
    const meta = new Map(
      Array.from(
        head.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]*)"/g),
        ([, name, content]) => [name, content],
      ),
    );
    const title = head.match(/<title>(.*?)<\/title>/)?.[1];
    const description = meta.get("description");
    assert.ok(title && description, `${path} has a title and description`);
    assert.equal(meta.get("og:title"), title, path);
    assert.equal(meta.get("og:description"), description, path);
    const virtual =
      path === "index.html" ? withBase("/") : path.replace(/index\.html$/, "");
    assert.equal(meta.get("og:url"), `${SITE}${virtual}`, path);
    assert.equal(meta.get("og:image"), image, path);
    assert.equal(meta.get("og:image:width"), "1200", path);
    assert.equal(meta.get("og:image:height"), "630", path);
    assert.equal(meta.get("twitter:card"), "summary_large_image", path);
    assert.equal(meta.get("twitter:image"), image, path);
  }
});

test("serves every docs page as Markdown at its URL plus .md", async () => {
  const docs = await readdir(new URL("docs/", dist0), { recursive: true });
  const pages = docs
    .filter((path) => path.endsWith("index.html"))
    .map((path) => `${withBase("/docs/")}${path.replace(/index\.html$/, "")}`);
  const headers = await readFile(new URL("_headers", dist0), "utf8");

  for (const href of pages) {
    const html = await readFile(fileURL(`${href}index.html`), "utf8");
    if (/<meta[^>]+http-equiv="refresh"/i.test(html)) continue;
    const path = `${href.replace(/\/$/, "")}.md`;
    const markdown = await readFile(fileURL(path), "utf8");
    assert.match(markdown, /^# \S/, `${path} starts with its title`);
    assert.doesNotMatch(markdown, /^---$/m, `${path} has no front matter`);
    assert.ok(
      !/\{\{#include|\{#[\w-]+\}/.test(markdown),
      `${path} has raw directives`,
    );
    const mdLinkPrefix = escapeRegExp(`${BASE}/docs`);
    for (const [, link] of markdown.matchAll(
      /\]\((\/[^)#\s]*)(?:#[^)]*)?\)/g,
    )) {
      assert.match(
        link,
        new RegExp(`^${mdLinkPrefix}(?:/.+)?\\.md$`),
        `${path} → ${link}`,
      );
      await readFile(fileURL(link));
    }
    assert.ok(
      headers.includes(
        `${path.replace(BASE, "")}\n  ! Content-Type\n  Content-Type: text/markdown; charset=utf-8\n`,
      ),
      `${path} is served as UTF-8 Markdown`,
    );
  }

  const introduction = await readFile(new URL("docs.md", dist0), "utf8");
  assert.match(introduction, /^# 引言\n/);
  assert.ok(
    introduction.includes(
      `[你的操作系统所需的系统依赖](${withBase("/docs/installation.md")}#system-dependencies)`,
    ),
  );
  const entities = await readFile(
    new URL("docs/concepts/entities.md", dist0),
    "utf8",
  );
  assert.ok(entities.includes("subscriber.count += event.increment * 2;"));
  assert.ok(entities.includes("## 用 `WeakEntity` 打破引用循环\n"));
});
