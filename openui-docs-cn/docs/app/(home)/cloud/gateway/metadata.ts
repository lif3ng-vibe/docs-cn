import type { PageMetadataInput } from "@/lib/page-metadata";

export default {
  pathname: "/cloud/gateway",
  title: { absolute: "OpenUI Gateway | 生成式 UI 的生产级可靠性" },
  description:
    "一个 OpenAI 兼容 API：对照你的组件库校验模型输出，并在流式传输过程中就地修复。",
  openGraph: {
    title: "OpenUI Gateway | 生成式 UI 的生产级可靠性",
    description:
      "通过一个 OpenAI 兼容 API，为 OpenUI 增加生产级可靠性：校验、流式修复、模型路由与供应商回退。",
  },
} satisfies PageMetadataInput;
