"use client";

import svgPaths from "@/imports/svg-urruvoh2be";
import { PillLink } from "../../components/Button/Button";
import { FeatureList, type FeatureListItem } from "../../components/FeatureList/FeatureList";
import styles from "./FeaturesSection.module.css";

function SvgPathIcon({ path, index }: { path: string; index: number }) {
  const clipId = `clip_feat_${index}`;
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g clipPath={`url(#${clipId})`}>
        <path d={path} fill="currentColor" />
      </g>
      <defs>
        <clipPath id={clipId}>
          <rect fill="white" height="18" width="18" />
        </clipPath>
      </defs>
    </svg>
  );
}

const DEFAULT_FEATURES: FeatureListItem[] = [
  {
    title: "实时数据",
    description: "运行时查询你的工具与 MCP 服务器",
    icon: <SvgPathIcon path={svgPaths.p10e86100} index={0} />,
  },
  {
    title: "跨平台可用",
    description: "支持 React、React Native、Vue 等",
    icon: <SvgPathIcon path={svgPaths.p2cbb5d00} index={1} />,
  },
  {
    title: "原生流式",
    description: "UI 实时渲染",
    icon: <SvgPathIcon path={svgPaths.p33780400} index={2} />,
  },
  {
    title: "可交互",
    description: "响应式状态、输入控件，以及连接工具的操作",
    icon: <SvgPathIcon path={svgPaths.p17c7f700} index={3} />,
  },
  {
    title: "默认安全",
    description: "不执行任意代码",
    icon: <SvgPathIcon path={svgPaths.p16eec200} index={4} />,
  },
];

export function FeaturesSection({
  features = DEFAULT_FEATURES,
  showCta = true,
}: {
  features?: FeatureListItem[];
  showCta?: boolean;
} = {}) {
  return (
    <div className={styles.section}>
      <div className={styles.container}>
        {showCta && (
          <div className={styles.header}>
            <h2 className={styles.title}>渲染速度快 3 倍</h2>
            <p className={styles.subtitle}>Token 减少 67%</p>
            <p className={styles.caption}>对比 JSON-Render</p>
            <div className={styles.ctaWrap}>
              <PillLink
                href="/docs/openui-lang/benchmarks"
                className={`${styles.ctaLink} ${styles.ctaButton}`}
              >
                <span>查看基准测试</span>
              </PillLink>
            </div>
          </div>
        )}

        <FeatureList items={features} />
      </div>
    </div>
  );
}
