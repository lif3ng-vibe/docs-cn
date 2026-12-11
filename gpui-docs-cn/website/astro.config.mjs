import { unified } from "@astrojs/markdown-remark";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, passthroughImageService } from "astro/config";
import pagefind from "astro-pagefind";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import { remarkGpuiDocs } from "./src/lib/gpui-docs.mjs";
import { markdownHeaders } from "./src/lib/markdown-headers.mjs";
import { rehypeHeadingPermalinks } from "./src/lib/rehype-heading-permalinks.mjs";

/** @type {import('rehype-pretty-code').Options} */
const rehypePrettyCodeOptions = {
  theme: { light: "light-plus", dark: "one-dark-pro" },
  keepBackground: false,
};

// Deployment override for the docs-cn hub mirror: when building for
// https://lif3ng-vibe.github.io/docs-cn/gpui/ the CI sets DOCS_SITE + DOCS_BASE.
// Without them the site builds exactly as upstream (gpui.rs at the root).
// Link prefixing itself is centralized in src/lib/gpui-docs.mjs (baseHref).
const rawBase = process.env.DOCS_BASE;
const SITE_BASE = rawBase
  ? (rawBase.startsWith("/") ? rawBase : `/${rawBase}`).replace(/\/+$/, "")
  : "";
const rawSite = process.env.DOCS_SITE;

// https://astro.build/config
export default defineConfig({
  site: rawSite ?? "https://gpui.rs",
  base: SITE_BASE === "" ? "/" : `${SITE_BASE}/`,
  devToolbar: { enabled: false },
  redirects: {
    "/get-started/": { status: 301, destination: "/docs/" },
    "/docs/quick-start/": { status: 301, destination: "/docs/" },
    "/examples/": { status: 301, destination: "/docs/examples/" },
  },
  integrations: [
    react(),
    pagefind({ indexConfig: { include_characters: ["_"] } }),
    markdownHeaders(),
  ],
  image: { service: passthroughImageService() },
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    syntaxHighlight: false,
    processor: unified({
      remarkPlugins: [remarkGpuiDocs],
      rehypePlugins: [
        rehypeSlug,
        rehypeHeadingPermalinks,
        [rehypePrettyCode, rehypePrettyCodeOptions],
      ],
    }),
  },
});
