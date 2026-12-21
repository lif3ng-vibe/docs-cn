import {
  FaqSection as MarketingFaqSection,
  type MarketingFaq,
} from "../sections/FaqSection/FaqSection";

// Sources: thesysdev/appless README (Quick start, How it works, and
// Fork it and make it yours), and Rabi's New Marketing Pages document.
const faqs: MarketingFaq[] = [
  {
    question: "AppLess 是什么？",
    answer: [
      "AppLess 是一项关于“没有 App 的手机”的开源实验。描述一个任务，它就会生成原生界面；点按任意一行、一张卡片或一个按钮，即可生成下一屏。",
    ],
  },
  {
    question: "它能下单、订行程或付款吗？",
    answer: [
      "这些操作都是模拟的，AppLess 背后还没有接入真实服务。你可以 fork 该项目并接入自己的工具，让生成的界面变成真正可用的服务。",
    ],
  },
  {
    question: "OUI-1 运行在我的手机上吗？",
    answer: [
      "原生应用通过 vLLM 连接到运行在 GPU 主机上的 OUI-1。手机只负责渲染界面，模型并不在应用内运行。",
    ],
  },
  {
    question: "AppLess 会使用真实信息吗？",
    answer: [
      "可选的网页与图片工具能把真实的地点、价格、新闻和照片带入界面；不启用这些工具时，模型会生成示例内容。在你接入集成之前，操作始终保持模拟状态。",
    ],
  },
  {
    question: "它能在 iOS 和 Android 上运行吗？",
    answer: [
      "可以。同一套组件契约在 iOS 上渲染为 Cupertino 风格，在 Android 上渲染为 Material 3，同一份生成的界面会使用各平台的原生设计系统。",
    ],
  },
  {
    question: "可以自定义吗？",
    answer: [
      "可以。AppLess 采用 MIT 许可证。你可以 fork 该项目、在组件契约中添加组件，并接入工具以获得自己的数据和操作。README 中附有配置说明与集成思路。",
    ],
  },
];

export function FaqSection() {
  return <MarketingFaqSection faqs={faqs} titleId="appless-faq" />;
}
