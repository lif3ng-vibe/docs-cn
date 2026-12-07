import { createMDX } from "fumadocs-mdx/next";
import { UPSTREAM_REDIRECTS } from "./lib/cn-redirects.mjs";
import { dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const withMDX = createMDX();

// Demos deployed as their own Vercel projects, served under openui.com/demo/<path>. Each app sets
// NEXT_PUBLIC_BASE_PATH to the same path, so its pages, assets and API routes all live under it.
const proxiedDemos = {
  "f1-dashboard": "https://openui-f1-dashboard.vercel.app",
  "trip-planner": "https://openui-trip-planner.vercel.app",
  "intelligent-ui": "https://open-intelligent-ui.vercel.app",
  "sales-dashboard": "https://openui-sales-dashboard.vercel.app",
};

// The demo gateway (a private app) serves every hosted demo under /demo, with login and daily
// limits. Set DEMO_GATEWAY_ORIGIN to send /demo/* there. /chat, /compare and /openui-vs-json live
// only on the gateway, so they always redirect.
const demoGatewayOrigin = process.env.DEMO_GATEWAY_ORIGIN?.replace(/\/+$/, "");

// 中文镜像（GitHub Pages 托管）静态导出模式：NEXT_OUTPUT=export 启用。
//   NEXT_BASE_PATH                镜像子路径，如 /docs-cn/openui（Next 自动给资源与 <Link> 加前缀）
//   NEXT_PUBLIC_SITE_URL          规范地址（canonical/sitemap/OG/llms.txt），含子路径
//   NEXT_PUBLIC_DEMOS_DISABLED=1  托管 demo 离线（静态站无私有网关），demo 路径出桩页跳 demo-unavailable
// 不设 NEXT_OUTPUT 时保持上游服务器构建，本地 dev 不受影响。
const isExport = process.env.NEXT_OUTPUT === "export";
const basePath = process.env.NEXT_BASE_PATH || undefined;

const demoGatewayRedirects = [
  { source: "/chat", destination: "/demo/chat", permanent: false },
  { source: "/chat/:path*", destination: "/demo/chat/:path*", permanent: false },
  { source: "/compare", destination: "/demo/compare", permanent: false },
  { source: "/openui-vs-json", destination: "/demo/openui-vs-json", permanent: false },
];

/** @type {import('next').NextConfig} */
const config = {
  // 静态导出：目录式 URL（/docs/foo/ → index.html，GitHub Pages 直服）+ 关闭图片优化
  ...(isExport ? { output: "export", trailingSlash: true, images: { unoptimized: true } } : {}),
  ...(basePath ? { basePath } : {}),
  serverExternalPackages: ["@takumi-rs/image-response"],
  // OG metadata and images read artwork from public/ by path, so tracing would otherwise
  // bundle every video into each function. Media is served from the CDN, never read at runtime.
  outputFileTracingExcludes: {
    "/**": ["./public/**/*.{mp4,webm,mov,gif}"],
  },
  images: {
    /* Dense product screenshots contain small UI text and one-pixel rules.
       Keep the default for general imagery, but allow the illustration pair
       components to request a sharper responsive derivative. */
    qualities: [75, 95],
  },
  turbopack: {
    root: dirname(dirname(__dirname)),
  },

  reactStrictMode: true,
  async headers() {
    // 响应头是服务器能力，静态导出不支持（构建会报错）。
    if (isExport) return [];
    return [
      {
        source: "/:path*.mp4",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, immutable",
          },
        ],
      },
      // Keep build chunks crawlable (Google needs them to render pages) but out of the index.
      {
        source: "/_next/static/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  async redirects() {
    // redirects 是服务器能力，静态导出不支持；导出后由 scripts/export-stubs.mjs
    // 把下列跳转生成 meta-refresh 桩页落地（列表单一数据源 lib/cn-redirects.mjs）。
    if (isExport) return [];
    return [...demoGatewayRedirects, ...UPSTREAM_REDIRECTS];
  },
  async rewrites() {
    // rewrites 是服务器能力，静态导出不支持（.mdx 原文端点与 demo 代理随之离线）。
    if (isExport) return [];
    const docsRewrites = [
      {
        source: "/docs/:path*.mdx",
        destination: "/llms.mdx/docs/:path*",
      },
      {
        source: "/:section(cookbooks|demos)/:path*.mdx",
        destination: "/llms.mdx/docs/:section/:path*",
      },
      {
        source: "/demos.mdx",
        destination: "/llms.mdx/docs/demos",
      },
    ];

    if (!demoGatewayOrigin) {
      return [
        ...Object.entries(proxiedDemos).flatMap(([path, origin]) => [
          { source: `/demo/${path}`, destination: `${origin}/demo/${path}` },
          { source: `/demo/${path}/:rest*`, destination: `${origin}/demo/${path}/:rest*` },
        ]),
        ...docsRewrites,
      ];
    }

    // beforeFiles, so the gateway also wins over the docs app's own /demo/github page.
    return {
      beforeFiles: [
        { source: "/demo", destination: `${demoGatewayOrigin}/demo` },
        { source: "/demo/:path*", destination: `${demoGatewayOrigin}/demo/:path*` },
      ],
      afterFiles: docsRewrites,
    };
  },
};

export default withMDX(config);
