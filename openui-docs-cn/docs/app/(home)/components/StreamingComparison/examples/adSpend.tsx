import type { ComparisonExample } from "../types";

/* Charts: the Compare demo's ad spend question, as an essay of numbers versus
   KPI figures, monthly spend against revenue, a share donut and a trend.
   Sample data. */

/* The 11 months of 2025 so far, Jan to Nov. */
const MONTHS = Array.from({ length: 11 }, (_, i) => new Date(Date.UTC(2025, i, 1)));

export const AD_SPEND: ComparisonExample = {
  prompt: "分析一下我们的广告支出和销售额之间的相关性",
  left: {
    label: "不使用",
    follow: true,
    blocks: [
      { type: "heading", text: "广告支出 vs 销售额" },
      {
        type: "paragraph",
        text: "2025 年（年初至今）所有区域合计，广告总支出达 $2.4B，带动 $9.1B 的销售收入。广告支出与销售额整体相关性很强（R² = 0.72）。平均每增加 $1M 广告支出，可带来 $3.8M 销售额。",
      },
      {
        type: "bullets",
        items: [
          "平均活动支出：$4.2M",
          "平均活动销售额：$16.0M",
          "表现最好的 5% 活动：ROI 高于 500%",
          "表现最差的 5% 活动：ROI 低于 120%",
        ],
      },
      { type: "subheading", text: "North America：强劲且稳定" },
      {
        type: "paragraph",
        text: "North America 的活动集中度最高，80% 的活动销售额落在预测值 ±15% 区间内。最突出的离群活动投入 $8M，却带来 $48M 销售额，回报达 6 倍。",
      },
      {
        type: "bullets",
        items: [
          "总支出：$1.05B",
          "总销售额：$4.7B",
          "R²：0.81（所有区域中最高）",
          "平均 ROI：350%",
        ],
      },
      { type: "subheading", text: "Europe：温和但稳定" },
      {
        type: "paragraph",
        text: "Europe 各活动的回报稳定，但斜率比 North America 更平缓。中等投入（$3–5M）的活动往往同时跑赢更低和更高投入档位，说明支出超过 $7M 后回报递减。",
      },
    ],
  },
  right: {
    label: "使用 OpenUI",
    blocks: [
      { type: "heading", text: "广告支出 vs 销售额" },
      {
        type: "muted",
        text: "2025 年（年初至今）所有区域合计，每 $1 广告支出带来 $2.22 销售额",
      },
      {
        type: "metrics",
        layout: "rules",
        metrics: [
          { value: "$7.30Mn", change: "+4.8%", trend: "up", label: "总支出" },
          { value: "$16.19Mn", change: "+10.7%", trend: "up", label: "总销售额" },
          { value: "121.8%", label: "投资回报率" },
        ],
      },
      /* Monthly spend and revenue for 2025 so far, in $M: two waves, with
         spend leading revenue by a month. They sum to the $7.30Mn total
         spend and $16.19Mn total sales above. */
      {
        type: "groupedBars",
        title: "2025 年支出 vs 收入",
        categories: MONTHS.map((month) => month.toISOString().slice(0, 7)),
        labels: MONTHS.map((month) =>
          month.toLocaleString("en-US", { month: "short", timeZone: "UTC" }),
        ),
        min: 0,
        max: 2.4,
        suffix: "M",
        series: [
          {
            name: "支出",
            color: "#a5b4fc",
            values: [0.608, 0.74, 0.718, 0.576, 0.454, 0.474, 0.634, 0.814, 0.874, 0.778, 0.63],
          },
          {
            name: "收入",
            color: "#4f46e5",
            values: [1.0, 1.35, 1.6, 1.58, 1.34, 1.13, 1.18, 1.48, 1.82, 1.94, 1.77],
          },
        ],
      },
      {
        type: "split",
        /* The donut is square; the trend line gets the extra width. */
        ratio: "minmax(0, 1fr) minmax(0, 1.75fr)",
        columns: [
          [
            {
              type: "donut",
              title: "全球支出占比",
              center: { value: "$7.30M", label: "总支出" },
              slices: [
                { label: "USA", value: 28, color: "#4f46e5" },
                { label: "India", value: 18, color: "#6d72f0" },
                { label: "Canada", value: 14, color: "#93b4f8" },
                { label: "Bulgaria", value: 12, color: "#c7d2fe" },
                { label: "其他", value: 28, color: "#e5e7eb" },
              ],
            },
          ],
          [
            /* Yearly sales in $M, 2015 to 2025 (YTD): from below spend to
               3x, ending on the $16.19Mn total above, 10.7% over 2024. */
            {
              type: "area",
              title: "历年销售额与支出",
              name: "销售额",
              values: [5.4, 5.8, 6.6, 7.5, 8.2, 9.0, 10.1, 11.2, 12.6, 14.63, 16.19],
              /* Yearly ad spend in $M: ahead of sales at first, then growing
                 slowly to the $7.30Mn total spend above, 4.8% over 2024. */
              compare: {
                name: "支出",
                values: [6.0, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.75, 6.85, 6.966, 7.3],
              },
              labels: ["2015", "2017", "2019", "2021", "2023", "2025"],
              min: 0,
              max: 20,
              yTicks: ["20M", "15M", "10M", "5M", "0"],
              callout: { index: 10, text: "较 2015 年增长 3 倍" },
            },
          ],
        ],
      },
    ],
  },
};
