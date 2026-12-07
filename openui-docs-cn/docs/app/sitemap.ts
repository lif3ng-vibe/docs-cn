import { BASE_URL, blog, source } from "@/lib/source";

// 静态导出（中文镜像）要求 metadata 路由显式 force-static。
export const dynamic = "force-static";

// 中文镜像：NEXT_PUBLIC_DEMOS_DISABLED=1（静态托管无私有网关）时不给 /demo/* 生成 sitemap 条目。
const demosOffline = process.env.NEXT_PUBLIC_DEMOS_DISABLED === "1";

const STATIC_PATHS = [
  "/",
  "/dashboards",
  ...(demosOffline
    ? []
    : [
        "/demo/f1-dashboard",
        "/demo/trip-planner/planner",
        "/demo/intelligent-ui",
        "/demo/sales-dashboard",
      ]),
  "/pricing",
  "/champions",
  "/cloud/gateway",
  "/cloud/gateway/models",
  "/cloud/observability",
  "/openclaw-os",
  "/blog",
  "/benchmarks",
  "/benchmarks/language",
  "/docs-cn/openui/benchmarks/language/agent.md",
  "/docs-cn/openui/benchmarks/language/data.json",
  "/docs-cn/openui/benchmarks/language/data.csv",
  "/benchmarks/framework",
  "/docs-cn/openui/benchmarks/framework/agent.md",
  "/docs-cn/openui/benchmarks/framework/data.json",
  "/docs-cn/openui/benchmarks/framework/data.csv",
  "/benchmarks/methodology",
  "/docs-cn/openui/benchmarks/agent.md",
  "/docs-cn/openui/benchmarks/data.json",
  "/docs-cn/openui/benchmarks/data.schema.json",
  "/docs-cn/openui/benchmarks/data.csv",
];

export default async function sitemap() {
  const staticRoutes = STATIC_PATHS.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
  }));

  const docsRoutes = source.getPages().map((page) => ({
    url: `${BASE_URL}${page.url}`,
    lastModified: page.data.lastModified,
    changeFrequency: "weekly" as const,
  }));

  const blogRoutes = blog.getPages().map((page) => ({
    url: `${BASE_URL}${page.url}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
  }));

  return [...staticRoutes, ...docsRoutes, ...blogRoutes];
}
