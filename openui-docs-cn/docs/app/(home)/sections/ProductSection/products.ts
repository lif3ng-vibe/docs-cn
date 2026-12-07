import {
  ArrowsClockwise,
  ArrowsLeftRight,
  CursorClick,
  Key,
  MagnifyingGlass,
  PlayCircle,
  WarningDiamond,
  Wrench,
} from "@phosphor-icons/react/dist/ssr";
import type { ProductSectionProps } from "./ProductSection";

/* The product bands. The open-source band's copy now opens the "What it does"
   fold (WhatItDoesSection); Gateway is the one band left on the home page.

   OBSERVABILITY_PRODUCT is still defined but no longer rendered: while it is in
   early access the home page gives it a line rather than a band. Its props are
   kept here so promoting it back is a one-line change in CloudSection.
 *
 * ARTWORK. Each band's `shot` is a basename; ProductSection appends
 * -light.webp and -dark.webp. The suffix is the picture's own tone, not the
 * page theme: the stylesheet picks the one that suits whatever the band's
 * background happens to be, which for the dark band is black in light theme
 * and white in dark theme. The export these came from names its folders the
 * other way round, so Gateway's and Observability's are swapped relative to it.
 * Every file is 1120x440 at 1x with its own transparent margin baked in, so
 * all three set fullBleedArt and sit directly on the section rather than
 * inside a stage frame.
 *
 * Homepage labels use the same outlined product-name chips as the product pages.
 *
 * HREFS: Gateway points at its own page. Observability's still points at the
 * nearest real destination; repoint it if that band comes back. */

export const GATEWAY_PRODUCT: ProductSectionProps = {
  name: "OpenUI",
  tag: "Gateway",
  headline: "生产环境中的 OpenUI",
  description:
    "让智能体响应在生产环境中更可靠。Gateway 会在用户看到之前捕获并修复无效输出。",
  primaryCta: {
    label: "获取 API 密钥",
    href: "https://console.thesys.dev/keys",
    external: true,
  },
  secondaryCta: { label: "探索 Gateway", href: "/cloud/gateway" },
  tone: "dark",
  shot: "/homepage/gateway",
  fullBleedArt: true,
  /* No mobile override: the artwork is drawn at this ratio, and cropping it to
     a squarer one on phones cuts into the content. */
  stageAspectRatio: "1120 / 440",
  /* The phone artwork is a different drawing, at 1440x1200. */
  stageMobileAspectRatio: "1440 / 1200",
  cards: [
    {
      Icon: ArrowsLeftRight,
      icon: "swap",
      title: "沿用现有 SDK",
      description: "Chat Completions 与 Responses 端点兼容现有 SDK。",
    },
    {
      Icon: Wrench,
      icon: "repair",
      title: "在用户看到之前修复",
      description: "在无效输出流式传输的过程中就完成修复，不让它到达用户眼前。",
    },
    {
      Icon: ArrowsClockwise,
      icon: "refresh",
      title: "故障期间依然在线",
      description: "某个提供商故障时，Gateway 会切换提供商，模型保持不变。",
    },
    {
      Icon: Key,
      icon: "key",
      title: "复用现有 LLM 支出",
      description: "使用你现有的模型提供商凭证与合约额度。",
    },
  ],
};

export const OBSERVABILITY_PRODUCT: ProductSectionProps = {
  name: "OpenUI Observability",
  headline: "\u9762\u5411\u751f\u6210\u5f0f UI \u7684\u4ea7\u54c1\u5206\u6790\u3002",
  description:
    "\u67e5\u770b\u667a\u80fd\u4f53\u751f\u6210\u4e86\u4ec0\u4e48\u3001\u7528\u6237\u4f53\u9a8c\u5230\u4e86\u4ec0\u4e48\uff0c\u4ee5\u53ca\u4ea7\u54c1\u8fd8\u6709\u54ea\u4e9b\u5730\u65b9\u9700\u8981\u6539\u8fdb\u3002",
  secondaryCta: { label: "\u67e5\u770b\u6587\u6863", href: "/docs/agent/getting-started/quickstart" },
  tone: "dark",
  shot: "/homepage/observability",
  fullBleedArt: true,
  stageAspectRatio: "1120 / 440",
  /* The phone artwork is a different drawing, at 1440x1200. */
  stageMobileAspectRatio: "1440 / 1200",
  cards: [
    {
      Icon: PlayCircle,
      icon: "replay",
      title: "\u56de\u653e\u4f1a\u8bdd",
      description: "\u67e5\u770b\u7528\u6237\u7ecf\u5386\u7684\u6bcf\u4e00\u5e27 UI \u4e0e\u6bcf\u4e00\u6b21\u4ea4\u4e92\u3002",
    },
    {
      Icon: WarningDiamond,
      icon: "warning",
      title: "\u8ffd\u8e2a\u6bcf\u4e00\u6b21\u5931\u8d25",
      description: "\u6355\u83b7\u9519\u8bef\u3001\u4fee\u6b63\u3001\u56de\u9000\u4e0e\u5931\u8d25\u7684\u751f\u6210\u3002",
    },
    {
      Icon: CursorClick,
      icon: "interaction",
      title: "\u7406\u89e3\u7528\u6237",
      description: "\u770b\u5230\u7528\u6237\u5728\u7528\u4ec0\u4e48\u3001\u5728\u54ea\u91cc\u5361\u4f4f\u3001\u4ec0\u4e48\u771f\u6b63\u6709\u6548\u3002",
    },
    {
      Icon: MagnifyingGlass,
      icon: "search",
      title: "\u53d1\u73b0\u7f3a\u5931\u4e4b\u5904",
      description: "\u6d6e\u73b0\u672a\u88ab\u6ee1\u8db3\u7684\u9700\u6c42\u3001\u65b0\u5174\u8bc9\u6c42\u4e0e\u6539\u8fdb\u673a\u4f1a\u3002",
    },
  ],
};

/* The open-source band ("OpenUI" / "Open Source"), restored under the logo
   carousel on the home page. */
export const LANG_PRODUCT: ProductSectionProps = {
  name: "OpenUI",
  tag: "开源",
  headline: "面向智能体驱动界面的框架。",
  /* No description: the headline stands alone. */
  secondaryCta: { label: "查看文档", href: "/docs/openui-lang" },
  tone: "light",
  /* The stage is live HTML (LangShowcase, passed as art from page.tsx): the
     KALLAX answer streams as OpenUI Lang beside its rendered preview. */
  fullBleedArt: true,
  bareStage: true,
  stageAspectRatio: "1120 / 560",
  /* Taller on a phone, where the three agent panels stack (the closed two
     are thin rows, so the open one still gets most of the height). */
  stageMobileAspectRatio: "3 / 4",
  cards: [],
};
