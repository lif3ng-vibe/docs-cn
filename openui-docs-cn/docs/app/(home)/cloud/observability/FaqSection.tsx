import {
  FaqSection as MarketingFaqSection,
  type MarketingFaq,
} from "../../sections/FaqSection/FaqSection";
import styles from "../../sections/FaqSection/FaqSection.module.css";

const FAQS: MarketingFaq[] = [
  {
    question: "OpenUI Observability 与链路追踪工具有何不同？",
    answer: [
      "链路追踪工具展示你的智能体是如何运行的，而 OpenUI Observability 展示用户的实际体验，包括生成的 UI、交互、错误、修正与回退。",
      "两者可以配合使用。可以把标记出的响应导出为评测用例，发给 Braintrust 或 LangSmith 等工具。",
    ],
  },
  {
    question: "SDK 会采集哪些内容？",
    answer: [
      "SDK 在渲染稳定后从 OpenUI 采集事件，包括时间戳、更新次数、错误次数，以及错误详情（如代码、来源和组件）。",
      "完整采集包含生成的响应，默认开启；最小采集则不包含响应内容和错误消息。",
    ],
  },
  {
    question: "可以控制发送哪些数据吗？",
    answer: [
      "可以。选择最小采集，就只发送元数据、不包含生成的响应。也可以通过 beforeSend Hook，在事件发送到 OpenUI Observability 之前编辑或丢弃事件。",
    ],
  },
  {
    question: "前端 API 密钥公开暴露安全吗？",
    answer: [
      "安全。前端 API 密钥属于可公开（publishable）的密钥，专为在浏览器代码中使用而设计，就像统计分析用的密钥一样。",
    ],
  },
  {
    question: "OpenUI Observability 的价格是多少？",
    answer: [
      "早享访问（early access）期间 OpenUI Observability 免费使用。付费开放之前会公布定价。",
    ],
  },
  {
    question: "需要 OpenUI Gateway 吗？",
    answer: [
      "不需要。OpenUI Observability 与 OpenUI Gateway 相互独立。",
      "我们建议两者搭配使用。Gateway 让生成的 UI 更可靠，Observability 则展示用户的实际体验，以及它是否正常工作。",
    ],
  },
];

export function FaqSection() {
  return (
    <MarketingFaqSection
      faqs={FAQS}
      titleId="observability-faq"
      firstOpen
      contact={
        <>
          还有其他问题？
          <br />
          欢迎加入我们的{" "}
          <a
            className={styles.noteLink}
            href="https://discord.com/invite/Pbv5PsqUSv"
            target="_blank"
            rel="noopener noreferrer"
          >
            Discord
          </a>
          。
        </>
      }
    />
  );
}
