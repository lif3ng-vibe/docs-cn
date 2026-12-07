import {
  BedDouble,
  Building2,
  CalendarDays,
  Landmark,
  Martini,
  Mountain,
  Sun,
  TramFront,
  TreePalm,
  UtensilsCrossed,
  Waves,
  Wine,
} from "lucide-react";
import type { ComparisonExample } from "../types";

/* Forms: "Help me plan my next vacation" (from the cloud demo's starters).
   Plain text asks a list of questions; OpenUI asks with a form. */
export const TRIP_FORM: ComparisonExample = {
  prompt: "帮我规划下一次度假",
  left: {
    label: "不使用",
    follow: true,
    blocks: [
      { type: "heading", text: "让我们规划你的度假" },
      {
        type: "paragraph",
        text: "很乐意帮你规划下一次度假！为了给出最合适的建议，我需要先了解一些细节。你能回答下面几个问题吗？",
      },
      {
        type: "bullets",
        items: [
          "你想去哪里？心中有明确的目的地，还是需要我推荐几个选择？",
          "你计划什么时候出发，玩几天？",
          "同行有几个人？有没有小孩？",
          "每人预算大概多少（含机票和住宿）？",
          "你对哪类体验感兴趣——比如海滩、美食、文化、探险、夜生活或休闲放松？",
          "住宿有什么偏好吗，比如酒店、度假村或民宿短租？",
        ],
      },
      {
        type: "paragraph",
        text: "等你回复这些信息后，我会整理一份建议行程，包含住宿地点、游玩项目和整趟旅行的预算估算。",
      },
    ],
  },
  right: {
    label: "使用 OpenUI",
    blocks: [
      { type: "heading", text: "规划你的下一次度假" },
      { type: "muted", text: "告诉我一些旅行偏好，我来帮你排出行程。" },
      {
        type: "form",
        submit: "规划我的行程",
        secondary: "稍后保存",
        fields: [
          { kind: "section", label: "行程" },
          {
            kind: "tags",
            label: "目的地",
            tags: [
              {
                label: "Lisbon",
                swatch: "linear-gradient(135deg, #7dd3fc, #2563eb)",
                icon: <TramFront aria-hidden />,
              },
              {
                label: "Porto",
                swatch: "linear-gradient(135deg, #c4b5fd, #7c3aed)",
                icon: <Wine aria-hidden />,
              },
            ],
            placeholder: "添加城市…",
          },
          {
            kind: "row",
            fields: [
              {
                kind: "text",
                label: "入住",
                value: "Tue, May 12",
                icon: <CalendarDays aria-hidden />,
              },
              {
                kind: "text",
                label: "退房",
                value: "Mon, May 18",
                icon: <CalendarDays aria-hidden />,
              },
            ],
          },
          {
            kind: "row",
            fields: [
              { kind: "stepper", label: "成人", value: 2 },
              { kind: "stepper", label: "儿童", value: 0 },
            ],
          },
          { kind: "section", label: "偏好" },
          {
            kind: "row",
            columns: "minmax(0, 1fr) auto",
            wrap: true,
            divided: true,
            fields: [
              {
                kind: "chips",
                label: "兴趣",
                options: [
                  { label: "美食", icon: <UtensilsCrossed aria-hidden /> },
                  { label: "文化", icon: <Landmark aria-hidden /> },
                  { label: "海滩", icon: <Waves aria-hidden /> },
                  { label: "夜生活", icon: <Martini aria-hidden /> },
                  { label: "徒步", icon: <Mountain aria-hidden /> },
                  { label: "放松", icon: <Sun aria-hidden /> },
                ],
                selected: ["美食", "文化"],
                columns: 3,
              },
              {
                kind: "tiles",
                label: "住宿",
                options: [
                  { label: "精品酒店", icon: <BedDouble aria-hidden /> },
                  { label: "公寓", icon: <Building2 aria-hidden /> },
                  { label: "度假村", icon: <TreePalm aria-hidden /> },
                ],
                selected: ["精品酒店", "公寓"],
              },
            ],
          },
          { kind: "section", label: "预算" },
          {
            kind: "range",
            label: "每人预算",
            info: true,
            value: "$1,000 – $2,500",
            from: 0.2,
            to: 0.5,
            min: "$0",
            max: "$5,000+",
          },
        ],
      },
    ],
  },
};
