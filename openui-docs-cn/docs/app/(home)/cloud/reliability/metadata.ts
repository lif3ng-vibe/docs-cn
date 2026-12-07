import type { PageMetadataInput } from "@/lib/page-metadata";

export default {
  pathname: "/cloud/reliability",
  title: { absolute: "OpenUI Cloud | 让你的 OpenUI 应用走向生产环境" },
  description:
    "在开发阶段用 Inspect 和 Debug 捕捉损坏的生成结果，在生产环境用 Gateway 和 Autofix 修复它们。",
  openGraph: {
    title: "OpenUI Cloud | 让你的 OpenUI 应用走向生产环境",
    description: "看清生成结果在哪里损坏，并在你的用户发现之前修好它们。",
  },
} satisfies PageMetadataInput;
