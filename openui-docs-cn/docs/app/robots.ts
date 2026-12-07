import { BASE_URL } from "@/lib/site-url";
import type { MetadataRoute } from "next";

// 静态导出（中文镜像）要求 metadata 路由显式 force-static。
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
