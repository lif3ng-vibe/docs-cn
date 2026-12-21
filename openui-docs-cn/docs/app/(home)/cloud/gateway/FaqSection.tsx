import {
  FaqSection as MarketingFaqSection,
  type MarketingFaq,
} from "../../sections/FaqSection/FaqSection";

const FAQS: MarketingFaq[] = [
  {
    question: "使用 OpenUI 需要 OpenUI Gateway 吗？",
    answer: [
      "不需要。没有 Gateway 也能使用 OpenUI。你可以直接调用任何受支持的 LLM，并用 generatePrompt 创建系统提示词。",
      "对于生产环境应用，OpenUI Gateway 通过 OpenAI 兼容 API，为生成的 UI 提供校验与自动修复，外加模型路由和供应商回退。",
    ],
  },
  {
    question: "我的数据会被如何处理？",
    answer: [
      "你的 Gateway 数据绝不会被用于训练模型。Chat Completions 请求默认零数据保留。",
    ],
  },
  {
    question: "能使用我现有的 OpenAI 或 Anthropic 额度吗？",
    answer: [
      "可以。通过自带密钥（BYOK，bring your own key）使用你现有的 OpenAI 或 Anthropic 额度与合约用量。BYOK 不收取平台费。",
    ],
  },
  {
    question: "我已经在用开源版 OpenUI，如何接入 Gateway？",
    answer: [
      "创建一个 Gateway API 密钥，更新你的 base URL 和模型，并在提示词中启用 Gateway。集成指南覆盖了完整的配置流程。",
      "你也可以把配置提示词交给你的编码智能体，或预约通话获取帮助。",
    ],
  },
  {
    question: "OpenUI Gateway 能搭配 Portkey 或其他网关使用吗？",
    answer: ["可以。OpenUI Gateway 可以运行在任何 OpenAI 兼容网关（包括 Portkey）之后。"],
  },
  {
    question: "我的缓存配置还能生效吗？",
    answer: ["可以。OpenUI Gateway 会遵循你上游的缓存配置。"],
  },
  {
    question: "由哪个模型执行修正？会单独计费吗？",
    answer: [
      "修正由一个为低延迟调优的专用模型执行，我们会持续改进它。所有修正调用都包含在你的套餐内，不单独计费。",
    ],
  },
  {
    question: "使用 Gateway 还需要 OpenUI Observability 吗？",
    answer: [
      "不需要。OpenUI Gateway 与 OpenUI Observability 相互独立，Gateway 不依赖 Observability。",
      "我们建议两者搭配使用。Gateway 让生成的 UI 更可靠，Observability 则展示用户的实际体验，以及它是否正常工作。",
    ],
  },
];

export function FaqSection() {
  return (
    <MarketingFaqSection
      faqs={FAQS}
      titleId="gateway-faq"
      firstOpen
      contact={
        <>
          还有其他问题？欢迎加入我们的{" "}
          <a href="https://discord.com/invite/Pbv5PsqUSv" target="_blank" rel="noopener noreferrer">
            Discord
          </a>
          。
        </>
      }
    />
  );
}
