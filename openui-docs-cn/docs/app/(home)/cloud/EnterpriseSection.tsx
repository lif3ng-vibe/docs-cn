import { Button } from "@/components/button";
import {
  FeatureGridSection,
  type GridFeature,
} from "../sections/FeatureGridSection/FeatureGridSection";
import styles from "./EnterpriseSection.module.css";

const ENTERPRISE_FEATURES: GridFeature[] = [
  {
    icon: "shield",
    title: "企业级安全",
    description: "符合 SOC 2、ISO 27001 与 GDPR 合规要求。",
  },
  {
    icon: "database",
    title: "零训练数据留存",
    description: "你的数据绝不会用于训练模型。",
  },
  {
    icon: "cloud",
    title: "灵活的部署选项",
    description: "可选择全托管云，或部署在你自己的环境中。",
  },
  {
    icon: "chart",
    title: "企业级可观测性",
    description: "跨团队与跨环境监控用量、延迟、失败情况与渲染输出。",
  },
  {
    icon: "pulse",
    title: "企业级支持与可靠性",
    description: "SLA 保障、主动监控与 7×24 小时支持。",
  },
  {
    icon: "handshake",
    title: "深度支持与共建",
    description: "与我们的团队直接协作，设计、构建并上线你的生产级 OpenUI 体验。",
  },
];

export function EnterpriseSection({
  title = "为生产级企业场景而打造",
  titleId = "enterprise-section-title",
  features = ENTERPRISE_FEATURES,
  linkLabel = "查看信任中心",
  className,
}: {
  title?: string;
  titleId?: string;
  features?: GridFeature[];
  linkLabel?: string;
  className?: string;
} = {}) {
  return (
    <section
      className={[styles.section, className].filter(Boolean).join(" ")}
      aria-labelledby={titleId}
    >
      <div className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <Button href="https://trust.thesys.dev/" text={linkLabel} variant="tertiary" external />
      </div>
      <FeatureGridSection
        features={features}
        showHeader={false}
        showCompat={false}
        showBottomSeparator={false}
        flushOuterCards
      />
    </section>
  );
}
