import type { ComparisonExample } from "../types";
import { FinanceScene } from "./FinanceScene";

/* Dashboards: the plain-text answer against the Finance board from the
   Dashboards page hero. The text tells only what the board shows, with the
   board's own numbers. */
export const FINANCE_DASHBOARD: ComparisonExample = {
  prompt: "为第四季度预算做一个财务仪表盘",
  leftOnPhonesOnly: true,
  left: {
    label: "不使用",
    follow: true,
    blocks: [
      { type: "heading", text: "第四季度预算概览" },
      {
        type: "paragraph",
        text: "第四季度预算现状如下。收入季度累计达 $1.26M，增长 8.1%；运营支出 $822K，低于预算 4.0%。毛利率提升至 62.7%，较第三季度上升 1.2 个百分点；按当前消耗速度，资金跑道延长至 23 个月。",
      },
      {
        type: "bullets",
        items: [
          "收入：$1.26M（季度累计 +8.1%）",
          "运营支出：$822K（低于预算 4.0%）",
          "毛利率：62.7%（较 Q3 +1.2 个百分点）",
          "资金跑道：23 个月（+2 个月）",
        ],
      },
      { type: "subheading", text: "现金流" },
      {
        type: "paragraph",
        text: "从 8 月到 11 月，每周现金流入都超过流出，整个季度始终保持正向现金流。",
      },
      { type: "subheading", text: "预算与实际对比" },
      {
        type: "bullets",
        items: [
          "工程：预算 $430K，已用 $414K",
          "销售：预算 $252K，已用 $245K",
          "市场：预算 $176K，已用 $163K",
        ],
      },
      { type: "subheading", text: "近期发票" },
      {
        type: "bullets",
        items: [
          "Vercel：$84.2K，11 月 14 日到期，已支付",
          "Snowflake：$36.8K，11 月 18 日到期，已排期",
          "Figma：$9.4K，11 月 21 日到期，已逾期",
          "Datadog：$21.6K，11 月 28 日到期，已支付",
        ],
      },
    ],
  },
  /* The real board from the Dashboards hero, not a rebuild: it carries its
     own title, KPIs, charts and invoices, and animates itself in. */
  right: {
    label: "使用 OpenUI",
    bare: true,
    blocks: [{ type: "custom", node: <FinanceScene /> }],
  },
};
