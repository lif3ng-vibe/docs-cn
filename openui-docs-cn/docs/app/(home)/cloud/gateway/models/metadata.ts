import type { PageMetadataInput } from "@/lib/page-metadata";

export default {
  pathname: "/cloud/gateway/models",
  title: "Gateway 模型",
  description:
    "浏览通过 OpenUI Gateway 可用的模型，含上下文窗口与价格。",
  openGraph: {
    title: "OpenUI Gateway 模型",
    description:
      "浏览通过 OpenUI Gateway 可用的 OpenAI、Anthropic、Gemini 与开放模型。",
  },
} satisfies PageMetadataInput;
