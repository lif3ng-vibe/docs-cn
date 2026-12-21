import type { PageMetadataInput } from "@/lib/page-metadata";

export default {
  pathname: "/debug",
  title: "OpenUI 调试",
  description:
    "针对任意已发布的 @openuidev/lang-core 版本试用 OpenUI Lang，把它当作模拟的 LLM 流来重放，看看渲染出什么。",
} satisfies PageMetadataInput;
