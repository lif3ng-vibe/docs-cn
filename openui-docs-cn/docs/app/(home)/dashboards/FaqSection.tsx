import {
  FaqSection as MarketingFaqSection,
  type MarketingFaq,
} from "../sections/FaqSection/FaqSection";

export const DASHBOARD_FAQS: MarketingFaq[] = [
  {
    question: "仪表盘可以出现在我产品的哪些位置？",
    answer: [
      "智能体的聊天里、整页、侧边面板，或移动应用内。同一份响应在每处都能渲染。",
    ],
  },
  {
    question: "数据变化时仪表盘会重新生成吗？",
    answer: [
      "不会。它只生成一次。筛选和自动刷新会调用你的 API，把新数据装进同一套布局。",
    ],
  },
  {
    question: "可以用我自己的设计系统吗？",
    answer: [
      "可以。仪表盘只用你注册的组件渲染，因此能和你的产品保持一致。",
    ],
  },
  {
    question: "需要 BI 工具或语义层吗？",
    answer: ["不需要。仪表盘通过你提供的工具调用你现有的 API。"],
  },
  {
    question: "如果我的 API 没有返回用户需要的数字怎么办？",
    answer: [
      "OpenUI 会写一个脚本，从你的工具返回的数据里算出这些数字，并在安全的解释器中运行。例如，即使没有按年龄分组的接口，它也能把参与者按年龄分组。",
      "你的工具没有返回的字段，它用不了。",
    ],
  },
  {
    question: "仪表盘会不会显示用户不该看到的数据？",
    answer: [
      "不会。工具调用的是你自己的 API 路由，由你现有的鉴权决定每个用户能看到什么。",
    ],
  },
  {
    question: "用户可以编辑仪表盘吗？",
    answer: [
      "可以。他们提出修改要求，比如加一张图表或一个筛选器，定点编辑只更新那一部分。",
    ],
  },
  {
    question: "谁能访问共享的仪表盘？",
    answer: [
      "仪表盘可以共享给单个用户或一个群组。查看者可以打开它，编辑者还能做出修改。数据工具以每个查看者自己的上下文运行。",
    ],
  },
  {
    question: "可以使用哪些模型？",
    answer: ["通过一个 API，使用来自 OpenAI、Anthropic、Google 等机构的数百个模型。"],
  },
  {
    question: "需要替换我现有的智能体吗？",
    answer: [
      "不需要。保留你的智能体框架和工具，加上 OpenUI 的指令，然后在你的产品里渲染响应即可。",
    ],
  },
];

export function FaqSection() {
  return <MarketingFaqSection faqs={DASHBOARD_FAQS} titleId="dashboard-faq" firstOpen />;
}
