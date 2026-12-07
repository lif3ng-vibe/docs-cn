import { CloudFeatureCard } from "../FeaturesSection";
import cloudStyles from "../FeaturesSection.module.css";
import styles from "./sections.module.css";

export function UsageSection() {
  return (
    <section
      className={`${cloudStyles.section} ${styles.usageSection}`}
      aria-label="Gateway 用量、成本与修正报告"
    >
      <CloudFeatureCard
        image="/docs-cn/openui/images/gateway/usage-light.webp"
        imageDark="/docs-cn/openui/images/gateway/usage-dark.webp"
        imageMobile="/docs-cn/openui/images/gateway/usage-mobile-light.webp"
        imageMobileDark="/docs-cn/openui/images/gateway/usage-mobile-dark.webp"
        imageAlt="Gateway 活动仪表盘，展示请求数、Token 用量、预估成本以及按模型划分的使用情况"
        title="用量、成本与修正"
        headline="尽在一个视图"
        description="看清模型开销去向、哪些内容送达了用户，以及 Gateway 在用户看到之前修复无效输出的频率。"
        unoptimized
        withDither
        stackedEditorialOrder
      />
    </section>
  );
}
