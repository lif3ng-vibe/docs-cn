import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import nimbus, { defineConfig as defineNimbusConfig } from "@cloudflare/nimbus-docs";
import { tableScroll } from "@cloudflare/nimbus-docs/markdown";
import { showcaseMarkdown } from "./src/lib/showcase-markdown";
import redirects from "./redirects.json" with { type: "json" };

// A preview build (`build:workers`) is served at its branch's alias, such as
// docs-blog.nimbus-docs.com for docs/blog, so the URLs pages print for
// themselves, their share images first, point at the preview rather than at
// pages production doesn't have yet.
const previewBranch = process.env.WWW_NOINDEX === "1" ? process.env.WORKERS_CI_BRANCH : undefined;
const alias = previewBranch?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
// 部署位置可用环境变量覆盖（GitHub Pages 项目页：DOCS_SITE=https://<user>.github.io
// DOCS_BASE=/docs-cn/<slug>/）。缺省保持上游官方站配置。
const site = process.env.DOCS_SITE || (alias && alias !== "main" ? `https://${alias}.nimbus-docs.com` : "https://nimbus-docs.com");
const base = process.env.DOCS_BASE || "/";

const nimbusConfig = defineNimbusConfig({
  site,
  title: "Nimbus",
  description: "Nimbus 是面向 Astro 的文档框架：文档写给人也写给智能体，就在你的仓库里。",
  locale: "zh-CN",
  github: "https://github.com/cloudflare/nimbus",
  socialImageAlt: "Nimbus 文档预览",
  // Upstream renders docs/components per-request for their Cloudflare Worker
  // (Accept: text/markdown + MCP). This mirror deploys to GitHub Pages
  // (static), so collections fall back to the framework default "build" —
  // every docs/components page is prerendered into dist/client.
  rendering: { collections: { docs: "build", components: "build" } },
  // 镜像部署到 GitHub Pages（纯静态）：/mcp 端点需 server adapter，故关闭
  agents: { mcp: false },
  editPattern: "https://github.com/cloudflare/nimbus/edit/main/apps/www/{path}",
  // The sidebar follows the content tree: each top-level folder's index.mdx
  // names its group and its place (sidebar.group, sidebar.order).
  sidebar: {
    indexDisplay: "overview-leaf",
    defaultCollapsed: true,
    items: [
      { autogenerate: { collection: "docs" } },
      { label: "组件", icon: "ph:puzzle-piece", autogenerate: { collection: "components" } },
      // The showcase is an Astro page (src/pages/community-recipes/), so the
      // group is listed here rather than from the content tree.
      {
        label: "社区配方",
        icon: "ph:users-three",
        items: [
          { label: "概览", link: "/community-recipes" },
          { label: "Showcase", link: "/community-recipes/showcase" },
        ],
      },
      // The glossary is an appendix, after the component catalog.
      { label: "术语表", link: "/glossary" },
      { label: "更新日志", link: "/changelog/" },
    ],
  },
});

// `/` is src/home/HomePage.astro, a route of its own so its styles stay off the
// docs pages.
const homepage = {
  name: "www-homepage",
  hooks: {
    "astro:config:setup": ({ injectRoute }: { injectRoute: (route: { pattern: string; entrypoint: string }) => void }) => {
      injectRoute({ pattern: "/", entrypoint: "./src/home/HomePage.astro" });
    },
  },
};

export default defineConfig({
  // 镜像部署到 GitHub Pages（纯静态）：output 必须为 static、不接 adapter。
  // 保留 output:"server"+Cloudflare adapter 会产出 Worker 工程布局（_worker.js/、
  // _routes.json），Pages 部署静默丢弃整个目录（issue #19 线上整目录 404 的根因）。
  output: "static",
  base,
  // redirects.json: pages that moved, plus /about and /contact. Astro serves
  // each with and without a trailing slash; public/_redirects adds the
  // Markdown versions. Static fork previews read the file for the slash forms.
  // Astro 生成静态 redirect 页时不会给 destination 自动加 base（/docs-cn/nimbus/），
  // 目标路径须自行带前缀，否则跳转打到站点根 404。
  redirects: Object.fromEntries(Object.entries(redirects).map(([from, to]) => [from, { status: 301, destination: base.replace(/\/$/, "") + to }])),
  integrations: [homepage, react(), nimbus(nimbusConfig, { markdown: { hastPlugins: [tableScroll()], componentMap: showcaseMarkdown } })],
  vite: {
    define: { "import.meta.env.WWW_NOINDEX": JSON.stringify(process.env.WWW_NOINDEX === "1") },
    // Tailwind v4 via its Vite plugin (replaces the PostCSS plugin, which
    // doesn't build under Astro 7's Vite 8 bundler).
    plugins: [tailwindcss()],
    // Dedupe React across the module graph. In dev, Vite serves modules
    // individually and a separate React instance can sneak in via
    // pre-bundled deps (the @astrojs/react renderer, our card
    // components) — surfaces as "Invalid hook call" in the SSR log. Forcing
    // single resolution fixes it.
    resolve: {
      dedupe: ["react", "react-dom"],
    },
    optimizeDeps: {
      include: ["react", "react-dom", "react-dom/client"],
    },
  },
});
