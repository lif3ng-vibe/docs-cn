import type { ShowcaseItem } from "@/components/showcase/cards";
import { SITE_NAV_LINKS } from "@/lib/site-nav-links";

/** Official demos and playgrounds on the Demos page. */

export const PLAYGROUND: ShowcaseItem[] = [
  {
    name: "Compare",
    tagline: "并排对比",
    description:
      "并排查看同样的回答分别以 Markdown、OpenUI OSS 和 OpenUI Cloud 渲染的效果。",
    image: { light: "/docs-cn/openui/nav/compare-light.webp", dark: "/docs-cn/openui/nav/compare-dark.webp" },
    links: [{ label: "打开演示", href: "/compare" }],
  },
  {
    name: "OpenUI vs JSON",
    tagline: "Token 用量",
    description:
      "从提示词生成 UI，观察 OpenUI Lang 与 JSON 的流式对比，Token 用量最多可省 67%。",
    image: { light: "/docs-cn/openui/nav/vsjson-light.webp", dark: "/docs-cn/openui/nav/vsjson-dark.webp" },
    links: [{ label: "打开演示", href: "/openui-vs-json" }],
  },
];

export const FEATURED_PROJECTS: ShowcaseItem[] = [
  {
    name: "Sales Dashboard",
    tagline: "实时销售数据",
    description:
      "描述一个销售视图，得到一个架在 Postgres 数据库上的实时仪表盘：KPI、图表和表格每次都加载最新数字。在聊天里说一声就能修改它。",
    image: {
      light: "/docs-cn/openui/nav/sales-dashboard-light.webp",
      dark: "/docs-cn/openui/nav/sales-dashboard-dark.webp",
    },
    links: [
      { label: "打开演示", href: SITE_NAV_LINKS.salesDashboard.href },
      {
        label: "GitHub",
        href: "https://github.com/thesysdev/openui-sales-dashboard",
        external: true,
      },
    ],
  },
  {
    name: "Open Intelligent UI",
    tagline: "可交互的回答",
    description:
      "一个开源复刻的 ChatGPT Intelligent UI 体验，带地图、照片和可编辑的行程，全部用 OpenUI 渲染。",
    // The final frame of the homepage KALLAX demo (public/homepage/agents).
    image: {
      light: "/docs-cn/openui/nav/open-intelligent-ui-light.png",
      dark: "/docs-cn/openui/nav/open-intelligent-ui-dark.png",
    },
    links: [
      { label: "打开演示", href: SITE_NAV_LINKS.openIntelligentUi.href, external: true },
      { label: "GitHub", href: "https://github.com/thesysdev/open-intelligent-ui", external: true },
    ],
  },
  {
    name: "AppLess",
    tagline: "手机操作系统概念",
    description:
      "一部没有 App 的实验性手机。说出你需要什么，OpenUI 就在 iOS 和 Android 上为它流式生成原生界面。",
    image: { light: "/docs-cn/openui/nav/appless-light.webp", dark: "/docs-cn/openui/nav/appless-dark.webp" },
    links: [
      { label: "网站", href: SITE_NAV_LINKS.appless.href },
      { label: "GitHub", href: "https://github.com/thesysdev/appless", external: true },
    ],
  },
  {
    name: "F1 Dashboard",
    tagline: "实时比赛数据",
    description:
      "询问任何比赛、车手或车队，得到来自 OpenF1 的图表、表格与计时，旁边还有实时积分榜仪表盘。",
    image: { light: "/docs-cn/openui/nav/f1-dashboard-light.webp", dark: "/docs-cn/openui/nav/f1-dashboard-dark.webp" },
    leadImage: "/docs-cn/openui/demo-unavailable/f1-dashboard-desktop.jpg",
    links: [
      { label: "打开演示", href: SITE_NAV_LINKS.f1Dashboard.href },
      { label: "GitHub", href: "https://github.com/thesysdev/openui-f1-dashboard", external: true },
    ],
  },
  {
    name: "Trip Planner",
    tagline: "旅行顾问",
    description:
      "把旅行规划做成视觉跨页、地图上逐日的行程、一块情绪板和一本旅行日志，酒店价格来自 trivago 实时数据。",
    image: { light: "/docs-cn/openui/nav/trip-planner-light.webp", dark: "/docs-cn/openui/nav/trip-planner-dark.webp" },
    links: [
      { label: "打开演示", href: SITE_NAV_LINKS.tripPlanner.href },
      { label: "GitHub", href: "https://github.com/thesysdev/openui-trip-planner", external: true },
    ],
  },
  {
    name: "The HN Times",
    tagline: "报纸形态的 HN",
    description:
      "替换任意 Hacker News 链接的域名，把讨论串变成一张报纸版面：引语逐条对照评论，还附一张讨论地图。",
    image: { light: "/docs-cn/openui/nav/hntimes-light.webp", dark: "/docs-cn/openui/nav/hntimes-dark.webp" },
    links: [
      { label: "打开演示", href: SITE_NAV_LINKS.hnTimes.href, external: true },
      { label: "GitHub", href: "https://github.com/thesysdev/hntimes", external: true },
    ],
  },
  {
    name: "OpenUI Chat",
    tagline: "聊天助手",
    description:
      "一个由 OpenUI Cloud 驱动的类 ChatGPT 助手。开始一场实时会话，或重放一场精选会话。",
    image: { light: "/docs-cn/openui/nav/chat-light.webp", dark: "/docs-cn/openui/nav/chat-dark.webp" },
    links: [{ label: "打开演示", href: "/chat" }],
  },
];
