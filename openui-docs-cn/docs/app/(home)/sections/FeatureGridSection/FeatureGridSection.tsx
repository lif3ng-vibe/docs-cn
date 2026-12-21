"use client";

import {
  ArrowsClockwise,
  ArrowsLeftRight,
  ArrowUpRight,
  Broadcast,
  ChartLineUp,
  CloudArrowUp,
  CursorClick,
  Database,
  Devices,
  Handshake,
  Key,
  MagnifyingGlass,
  PlayCircle,
  Plugs,
  Pulse,
  PuzzlePiece,
  ShieldCheck,
  WarningDiamond,
  Wrench,
  type Icon,
} from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { BevelButton } from "../../components/Button/BevelButton";
import { ExpandChevron } from "../../components/ExpandChevron";
import { useSingleOpenAccordion } from "../../components/MobileAccordion/useSingleOpenAccordion";
import { SectionHeader } from "../../components/SectionHeader/SectionHeader";
import { CompatibilitySection } from "../CompatibilitySection/CompatibilitySection";
import { TokenRace } from "../TokenRace/TokenRace";
import styles from "./FeatureGridSection.module.css";

export type GridFeature = {
  Icon?: Icon;
  icon?: GridFeatureIcon;
  title: string;
  description: ReactNode;
};

const FEATURES: GridFeature[] = [
  {
    Icon: Plugs,
    title: "实时数据",
    description:
      "界面在运行时查询你的工具与 MCP 服务器，数据始终是最新的。",
  },
  {
    Icon: Devices,
    title: "跨平台",
    description:
      "一份响应可渲染到 React、Vue、Svelte、React Native、邮件和 script 标签。",
  },
  {
    Icon: Broadcast,
    title: "流式优先",
    description: "模型边响应，UI 边渐进渲染，而非等全部输出结束后才显示。",
  },
  {
    Icon: CursorClick,
    title: "可交互",
    description: "生成的 UI 会随用户的点击、选择和输入做出响应。",
  },
  {
    Icon: ShieldCheck,
    title: "默认安全",
    description: "模型只负责组合你的组件，绝不执行任意代码。",
  },
  {
    Icon: PuzzlePiece,
    title: "自带组件",
    description: "基于你已有的组件和设计系统来构建。",
  },
];

const FEATURE_ICONS = {
  chart: ChartLineUp,
  cloud: CloudArrowUp,
  /* Keys, not components: a server component can name one of these, but cannot
     pass a component across the boundary into this client module. */
  refresh: ArrowsClockwise,
  replay: PlayCircle,
  repair: Wrench,
  search: MagnifyingGlass,
  swap: ArrowsLeftRight,
  warning: WarningDiamond,
  database: Database,
  devices: Devices,
  handshake: Handshake,
  interaction: CursorClick,
  key: Key,
  pulse: Pulse,
  shield: ShieldCheck,
  signal: Broadcast,
} as const;

export type GridFeatureIcon = keyof typeof FEATURE_ICONS;

export function FeatureGridSection({
  features = FEATURES,
  lead,
  showHeader = true,
  showHeaderSeparator = true,
  showCompatSeparator = true,
  showCompat = true,
  compatFirst = false,
  gridFirst = false,
  header,
  showBottomSeparator = true,
  fadeColumnLines = false,
  showTopSeparator = false,
  flushOuterCards = false,
  flushSectionPadding = false,
  balanceLastRow = false,
  desktopColumns = 3,
  mobileAccordion = true,
}: {
  features?: GridFeature[];
  /** Optional content rendered as the first cell in the feature grid. */
  lead?: ReactNode;
  /** The benchmark header + CTA (OpenUI-specific). Off for sub-product pages. */
  showHeader?: boolean;
  /** The rule under that header. Off when there is no grid for it to divide. */
  showHeaderSeparator?: boolean;
  /** The rule above the compatibility band when it follows the grid. */
  showCompatSeparator?: boolean;
  /** The "Works with your stack" compatibility band (OpenUI-specific). */
  showCompat?: boolean;
  /** Put that band above the header instead of below the grid. */
  compatFirst?: boolean;
  /** Render the feature grid above the benchmark header instead of below it. */
  gridFirst?: boolean;
  /** Custom headline above the grid (with a separator below it), e.g. a page tagline. */
  header?: ReactNode;
  /** The full-width separator at the very bottom of the section (default on). */
  showBottomSeparator?: boolean;
  /** Fade the grid's vertical column dividers out toward the bottom. */
  fadeColumnLines?: boolean;
  /** Show a full-width rule above the grid. */
  showTopSeparator?: boolean;
  /** Remove the outside padding from the edge cells in a two-row, three-column grid. */
  flushOuterCards?: boolean;
  /** Remove this section's page gutter when it is nested inside an already padded section. */
  flushSectionPadding?: boolean;
  /** Let the final two cards split the full grid width evenly. */
  balanceLastRow?: boolean;
  /** Number of columns used by the feature grid on desktop. */
  desktopColumns?: 3 | 4;
  /** Keep short, essential descriptions visible without tapping on mobile. */
  mobileAccordion?: boolean;
} = {}) {
  // Mobile-only: all rows collapsed by default; one expands at a time and the
  // open one can be tapped to collapse. Desktop ignores this (CSS shows all).
  const accordion = useSingleOpenAccordion();

  const compatBand = showCompat ? (
    <div className={styles.compat}>
      <CompatibilitySection />
    </div>
  ) : null;

  /* An empty feature list drops the grid, leaving only the benchmark header
     (the home page keeps the speed proof without the six-feature grid). */
  const gridBlock =
    features.length === 0 && !lead ? null : (
      <div
        className={`${styles.grid} ${fadeColumnLines ? styles.gridFadeLines : ""} ${
          features.length <= desktopColumns ? styles.gridSingleRow : ""
        } ${flushOuterCards ? styles.gridFlushOuterCards : ""} ${
          balanceLastRow ? styles.gridBalancedLastRow : ""
        } ${desktopColumns === 4 ? styles.gridFourColumns : ""}`.trim()}
      >
        {lead && <div className={styles.lead}>{lead}</div>}
        {features.map(({ Icon, icon, title, description }, index) => {
          const FeatureIcon = Icon ?? (icon ? FEATURE_ICONS[icon] : undefined);

          return (
            <div
              className={`${styles.feature} ${FeatureIcon ? "" : styles.featureWithPlaceholder}`.trim()}
              key={title}
              {...(mobileAccordion ? accordion.getToggleProps(index) : {})}
            >
              <span
                className={`${styles.icon} ${FeatureIcon ? "" : styles.iconPlaceholder}`.trim()}
                aria-hidden="true"
              >
                {FeatureIcon && <FeatureIcon size={28} weight="light" />}
              </span>
              <h3 className={styles.featureTitle}>{title}</h3>
              <ExpandChevron className={styles.chevron} />
              <p className={styles.featureDescription}>
                <span className={styles.featureDescriptionInner}>{description}</span>
              </p>
            </div>
          );
        })}
      </div>
    );

  return (
    <section
      className={`${styles.section} ${flushSectionPadding ? styles.sectionFlushPadding : ""} ${!mobileAccordion ? styles.sectionStatic : ""}`.trim()}
    >
      {gridFirst && gridBlock && <div className={styles.gridLead}>{gridBlock}</div>}
      {compatFirst && compatBand && (
        /* No rule here: the space below the band separates it from the header,
           which reads quieter than a line across the page. */
        <div className={styles.compatLead}>{compatBand}</div>
      )}
      {showHeader && (
        <>
          <div className={styles.header}>
            {/* Plain words first, numbers second. The figures are the speed
                benchmark's contact-form screen against json-render
                (lib/benchmark-data.ts), which TokenRace draws. */}
            <SectionHeader
              title="界面呈现快 3 倍"
              subtitle="Token 减少 67%。"
              caption={
                /* Narrow and quiet, like the captions under the fold headlines. */
                <span className={styles.speedCaption}>
                  Token 更少，意味着界面出现得更快，生成成本也更低。
                </span>
              }
            >
              <TokenRace />
              <div className={styles.ctaWrap}>
                <BevelButton
                  /* The format view, not the model board: this claim is about how OpenUI
                     compares with other formats, and the chart reads that param on load. */
                  href="/benchmarks?view=formats"
                  label="查看基准测试"
                  badge={<ArrowUpRight size={16} weight="bold" />}
                />
              </div>
            </SectionHeader>
          </div>
          {showHeaderSeparator && <div className={styles.separator} />}
        </>
      )}
      {header && (
        <>
          <p className={styles.taglineHeader}>{header}</p>
          <div className={styles.separator} />
        </>
      )}
      {showTopSeparator && <div className={styles.separator} />}
      {!gridFirst && gridBlock}
      {!compatFirst && compatBand && (
        <>
          {showCompatSeparator && <div className={styles.separator} />}
          {compatBand}
        </>
      )}
      {showBottomSeparator && <div className={`${styles.separator} ${styles.separatorBottom}`} />}
    </section>
  );
}
