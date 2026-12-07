import type { PageMetadataInput } from "@/lib/page-metadata";

export default {
  pathname: "/benchmarks/methodology",
  title: "基准测试方法",
  description:
    "OpenUI 生成式 UI 基准测试如何运行与评分：46 个需求简报、70 个等价组件、受控的生成设置，以及基于 SDK 的校验。",
  openGraph: {
    title: "基准测试方法",
    description: "简述该基准测试的生成与评分方式。",
  },
} satisfies PageMetadataInput;
