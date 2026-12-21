import { BRIEFS, tokens } from "@/lib/benchmark-data";
import type { ReactNode } from "react";
import styles from "./FaqSection.module.css";

export type MarketingFaq = {
  question: string;
  /* One entry per paragraph. */
  answer: string[];
};

const fewerOutputTokensThan = (format: "jsonRender" | "a2ui") =>
  Math.round((1 - tokens.outputPerScreen.openui / tokens.outputPerScreen[format]) * 100);

export const FAQS: MarketingFaq[] = [
  {
    question: "构建生成式 UI 应用该用什么？",
    answer: [
      "从 OpenUI 和 OpenUI Gateway 开始。一条命令即可搭出可运行的应用：npx @openuidev/cli@latest create。也可以交给编码智能体来做：首屏的 Setup for agents 会复制一段提示词，引导你的智能体完成同样的搭建流程。",
      "Gateway 提供可免费使用的模型供你开发，并修复无效输出，让损坏的 UI 到不了用户眼前。同一套配置可以直接延续到生产环境。",
    ],
  },
  {
    question: "如何配置编码智能体来使用 OpenUI？",
    answer: [
      "新建项目：点击首屏的 Setup for agents，把复制的提示词粘贴到 Claude Code、Codex、Cursor 或任意其他编码智能体中，它会搭好应用骨架并验证第一个生成响应。",
      "已有项目：运行 npx @openuidev/cli@latest setup-agent。它会把 OpenUI 的使用说明写入 AGENTS.md（文件不存在则创建），让你的智能体知道如何基于 OpenUI 开发；随时可重新运行以刷新说明。用 CLI 创建的项目已自带这些说明。",
    ],
  },
  {
    question: "OpenUI Lang 是什么？",
    answer: [
      "OpenUI Lang 是一门精简、流式优先的语言，由 LLM 书写，用你自己的组件构建界面。",
      "它不是 JSON。每一行定义一个组件，例如 root = Stack([header, chart])，因此响应还在流式传输时界面就已经开始渲染。",
      `在同一基准测试的 ${BRIEFS} 个界面中，OpenUI Lang 平均每屏输出 ${tokens.outputPerScreen.openui.toLocaleString("en-US")} 个 Token：比 json-render 少 ${fewerOutputTokensThan("jsonRender")}%，比 A2UI 少 ${fewerOutputTokensThan("a2ui")}%，后两者均为 JSON 格式。`,
    ],
  },
  {
    /* Asked because people keep reading the hero screenshot as the whole
       product. Stated plainly and near the top: the misunderstanding is common
       enough that it is worth its own question rather than a clause elsewhere. */
    question: "OpenUI 只能做聊天界面吗？",
    answer: [
      "不是。响应描述了什么界面，OpenUI 就渲染什么界面：仪表盘、表单、表格、图表乃至完整的应用页面，而不只是聊天会话里的消息。",
      "同一份响应可以通过 React、Vue、Svelte、React Native、邮件或一个简单的 script 标签来渲染。",
    ],
  },
  {
    question: "OpenUI 免费且开源吗？",
    answer: [
      "是的。OpenUI 完全开源，并且能配合你自己的组件与设计系统使用。",
    ],
  },
  {
    /* The same answer both product pages give, so the advice does not change
       with the door you came in through. */
    question: "Gateway 和 Observability 需要都用吗？",
    answer: [
      "不需要，两者可以独立使用。",
      "我们建议两者都启用：Gateway 让生成的 UI 更可靠，Observability 则呈现用户的真实体验以及功能是否正常。",
    ],
  },
  {
    question: "Thesys 与 OpenUI 是什么关系？",
    answer: [
      "Thesys 是 OpenUI 背后的公司，正如 Vercel 之于 Next.js。",
      "Thesys 维护开源的 OpenUI 框架，并运营 OpenUI Cloud。",
    ],
  },
];

/* Closing FAQ. Title and contact note on the left, the questions on the right.
 *
 * Built on <details>, not a JS accordion, for two reasons: every answer is in
 * the markup whether or not it is open, so crawlers and coding agents reading
 * the page get the full text even while every item is collapsed; and it keeps
 * working with no JavaScript.
 */
export function FaqSection({
  faqs = FAQS,
  title = "常见问题",
  titleId = "faq-title",
  contact,
  firstOpen = false,
}: {
  faqs?: MarketingFaq[];
  title?: string;
  titleId?: string;
  contact?: ReactNode;
  firstOpen?: boolean;
} = {}) {
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <div className={styles.lead}>
        {/* Phones get the short form; both render, the viewport picks one. */}
        <h2 id={titleId} className={styles.title}>
          <span className={styles.titleFull}>{title}</span>
          <span className={styles.titleShort}>
            {title === "常见问题" ? "FAQ" : title}
          </span>
        </h2>
        <p className={styles.note}>
          {contact ?? (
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
          )}
        </p>
      </div>

      <FaqList faqs={faqs} name={`${titleId}-accordion`} firstOpen={firstOpen} />
    </section>
  );
}

/* The questions on their own, for pages that supply their own heading (blog
 * posts). Items sharing `name` open one at a time. */
export function FaqList({
  faqs,
  name,
  firstOpen = false,
}: {
  faqs: { question: string; answer: ReactNode[] }[];
  name: string;
  firstOpen?: boolean;
}) {
  return (
    <div className={styles.list}>
      {faqs.map(({ question, answer }, index) => (
        <details className={styles.item} key={question} name={name} open={firstOpen && index === 0}>
          <summary className={styles.question}>
            <span className={styles.questionText}>{question}</span>
            {/* Two bars making a plus; the upright one collapses when open,
                leaving a minus. */}
            <span className={styles.marker} aria-hidden="true" />
          </summary>
          <div className={styles.answer}>
            {answer.map((paragraph, paragraphIndex) => (
              <p className={styles.paragraph} key={paragraphIndex}>
                {paragraph}
              </p>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
