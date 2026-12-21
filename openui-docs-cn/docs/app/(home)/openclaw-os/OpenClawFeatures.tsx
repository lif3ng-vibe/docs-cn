"use client";

import {
  Bell,
  Eye,
  MagicWand,
  PushPin,
  SlidersHorizontal,
  SquaresFour,
} from "@phosphor-icons/react";
import {
  FeatureGridSection,
  type GridFeature,
} from "../sections/FeatureGridSection/FeatureGridSection";

// OpenClaw OS product features, rendered through the home page's FeatureGridSection
// grid treatment (no benchmark header / compatibility band — those are OpenUI-specific).
const OPENCLAW_FEATURES: GridFeature[] = [
  {
    Icon: MagicWand,
    title: "生成式 UI",
    description: "按需构建应用、仪表盘与工件。",
  },
  {
    Icon: PushPin,
    title: "持久化应用",
    description: "应用保持在原位，并随实时数据自动刷新。",
  },
  {
    Icon: SquaresFour,
    title: "结构化工作区",
    description: "智能体、会话、工件与应用，同处一个有序空间。",
  },
  {
    Icon: Eye,
    title: "全程可见",
    description: "实时查看工具调用、上下文与智能体动作。",
  },
  {
    Icon: SlidersHorizontal,
    title: "直接掌控",
    description: "权限、计划与执行，集于同一界面。",
  },
  {
    Icon: Bell,
    title: "实时通知",
    description: "借助定时任务（cron job）与智能体通知随时掌握动态。",
  },
];

export function OpenClawFeatures() {
  return (
    <FeatureGridSection
      features={OPENCLAW_FEATURES}
      showHeader={false}
      showCompat={false}
      header="一个为 OpenClaw 智能体打造的强力工作区，可为各种用例生成应用。"
      showBottomSeparator={false}
      fadeColumnLines
    />
  );
}
