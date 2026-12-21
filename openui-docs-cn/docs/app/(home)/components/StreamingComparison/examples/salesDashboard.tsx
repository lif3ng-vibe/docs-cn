import type { ComparisonExample } from "../types";

/* Dashboards: the plain-text answer against the Sales pipeline dashboard
   from the Dashboards page hero, with its KPIs, stage funnel, bookings bars
   and rep leaderboard. Sample data, matching the hero scene's numbers. */
export const SALES_DASHBOARD: ComparisonExample = {
  prompt: "为本季度做一个销售管道仪表盘",
  leftOnPhonesOnly: true,
  left: {
    label: "不使用",
    follow: true,
    blocks: [
      { type: "heading", text: "本季度销售管道" },
      {
        type: "paragraph",
        text: "本季度管道现状如下。商机总额达 $7.0M，较上季度增长 12%，共 219 个进行中商机，赢单率 28%，平均单笔 $32.1K。",
      },
      {
        type: "bullets",
        items: [
          "销售管道：$7.0M（+12%）",
          "进行中商机：219（+6.1%）",
          "赢单率：28%（+2.4%）",
          "平均单笔：$32.1K（−1.2%）",
        ],
      },
      { type: "subheading", text: "各阶段商机" },
      {
        type: "paragraph",
        text: "初步接洽 $3.0M，资格确认 $2.0M，方案报价 $1.3M，商务谈判 $0.7M。全年签单额预计 $1.53M，高于预测 9.4%。",
      },
      { type: "subheading", text: "最佳销售" },
      {
        type: "bullets",
        items: [
          "Maya Chen：管道 $1.68M，占 24%",
          "Leo Park：管道 $1.47M，占 21%",
          "Ana Ruiz：管道 $1.05M，占 15%",
          "Sam Patel：管道 $0.77M，占 11%",
        ],
      },
    ],
  },
  right: {
    label: "使用 OpenUI",
    sectioned: true,
    blocks: [
      { type: "heading", text: "销售管道" },
      {
        type: "muted",
        text: "本季度管道 $7.0M，较上季增长 12%，共 219 个进行中商机",
      },
      {
        type: "metrics",
        layout: "rules",
        metrics: [
          { value: "$7.0M", label: "销售管道" },
          { value: "219", label: "进行中商机" },
          { value: "28%", label: "赢单率" },
          { value: "$32.1K", label: "平均单笔" },
        ],
      },
      {
        type: "split",
        ratio: "1.7fr 1fr",
        columns: [
          [
            {
              type: "barChart",
              title: "签单额 · 预测",
              unit: "K",
              bars: [
                { label: "D", value: 96 },
                { label: "J", value: 104 },
                { label: "F", value: 99 },
                { label: "M", value: 112 },
                { label: "A", value: 118 },
                { label: "M", value: 109 },
                { label: "J", value: 121 },
                { label: "J", value: 127 },
                { label: "A", value: 124 },
                { label: "S", value: 131 },
                { label: "O", value: 141 },
                { label: "N", value: 153 },
              ],
            },
          ],
          [
            {
              type: "funnel",
              title: "各阶段商机",
              steps: [
                { label: "初步接洽", value: 3000000, display: "$3.0M", color: "#4f46e5" },
                { label: "资格确认", value: 2000000, display: "$2.0M", color: "#6d72f0" },
                { label: "方案报价", value: 1300000, display: "$1.3M", color: "#93b4f8" },
                { label: "商务谈判", value: 700000, display: "$0.7M", color: "#c7d2fe" },
              ],
            },
          ],
        ],
      },
      { type: "subheading", text: "本季度最佳销售" },
      {
        type: "table",
        columns: ["销售", "进行中商机", "管道金额", "占比"],
        rows: [
          [
            { text: "Maya Chen", strong: true },
            "52",
            { text: "$1.68M", bar: 1 },
            { text: "24%", badge: "green" },
          ],
          [
            { text: "Leo Park", strong: true },
            "47",
            { text: "$1.47M", bar: 0.88 },
            { text: "21%", badge: "green" },
          ],
          [
            { text: "Ana Ruiz", strong: true },
            "34",
            { text: "$1.05M", bar: 0.63 },
            { text: "15%", badge: "blue" },
          ],
          [
            { text: "Sam Patel", strong: true },
            "26",
            { text: "$0.77M", bar: 0.46 },
            { text: "11%", badge: "amber" },
          ],
        ],
      },
    ],
  },
};
