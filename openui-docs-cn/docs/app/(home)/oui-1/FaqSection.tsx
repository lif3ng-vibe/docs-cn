import {
  FaqSection as MarketingFaqSection,
  type MarketingFaq,
} from "../sections/FaqSection/FaqSection";

// Sources: /blog/oui-1, the OUI-1 model card (Intended use, How to use),
// and /docs/openui-lang. No unconfirmed throughput claim is added here.
const faqs: MarketingFaq[] = [
  {
    question: "什么是 OUI-1？",
    answer: [
      "OUI-1 是一个为生成式 UI（Generative UI）打造的开源权重模型。它基于 Google 的 DiffusionGemma 微调而来，能把请求转换为 OpenUI Lang，再由 OpenUI 渲染成可交互的组件。",
    ],
  },
  {
    question: "相比通用模型，为什么选它？",
    answer: [
      "OUI-1 经过专门训练，能生成结构连贯、合法可用的界面。在相同的基准测试协议下，它在生成式 UI 基准（Generative UI Benchmark）上得分为 71.7%，而它的基座模型 DiffusionGemma 只有 13.0%。",
    ],
  },
  {
    question: "可以使用我自己的组件吗？",
    answer: [
      "可以。在系统提示词（system prompt）里给出你的组件签名，OUI-1 就会基于这套组件库生成 OpenUI Lang，输出因此可以直接使用你的组件和设计系统。",
    ],
  },
  {
    question: "需要什么硬件？",
    answer: [
      "OUI-1 总参数量为 26B，每个 Token 激活 4B。FP8 权重约占 25.8 GiB，此外还要加上运行时与缓存内存。请查阅模型卡（model card）了解部署配置，并为你的工作负载预留 GPU 内存。",
    ],
  },
  {
    question: "如何把它接入 OpenUI？",
    answer: [
      "用 vLLM 0.24 或更新版本部署 OUI-1，基于你的组件库生成系统提示词，然后调用它的 OpenAI 兼容端点；再用 OpenUI 渲染器（renderer）渲染流式返回的 OpenUI Lang。",
    ],
  },
  {
    question: "可以商用吗？",
    answer: [
      "权重以 Apache 2.0 协议发布，你可以下载、改编并在自己的基础设施上部署，只需遵守许可条款。",
    ],
  },
];

export function FaqSection() {
  return <MarketingFaqSection faqs={faqs} titleId="oui-1-faq" />;
}
