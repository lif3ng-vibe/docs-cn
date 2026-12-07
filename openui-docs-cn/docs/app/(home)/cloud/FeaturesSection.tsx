import { Button } from "@/components/button";
import Image from "next/image";
import type { ReactNode } from "react";
import { FadedDither } from "../components/FadedDither/FadedDither";
import {
  FeatureGridSection,
  type GridFeature,
} from "../sections/FeatureGridSection/FeatureGridSection";
import styles from "./FeaturesSection.module.css";

const SUPPORTING_FEATURES: GridFeature[] = [
  {
    icon: "devices",
    title: "生产级渲染",
    description:
      "使用经生产验证的响应式组件进行渲染，在浏览器、设备与屏幕尺寸之间保持一致表现。",
  },
  {
    icon: "interaction",
    title: "有状态体验",
    description: "在多步体验中保留会话上下文、操作、用户输入与界面状态。",
  },
  {
    icon: "signal",
    title: "可观测性",
    description: "通过单一的运维视图，了解模型与渲染界面在生产环境中的表现。",
  },
  {
    icon: "shield",
    title: "默认安全",
    description: "以企业级安全、合规与数据控制保护生产工作负载。",
  },
];

function FeatureCopy({
  title,
  headline,
  description,
  docsHref,
  ctaText = "阅读文档",
}: {
  title: string;
  headline: ReactNode;
  description: ReactNode;
  docsHref?: string;
  ctaText?: string;
}) {
  return (
    <div className={styles.content}>
      <div className={styles.headingGroup}>
        <h2 className={styles.primaryHeading}>{title}</h2>
        <p className={styles.secondaryHeading}>{headline}</p>
      </div>
      <div className={styles.bodyGroup}>
        <p className={styles.body}>{description}</p>
        {docsHref ? <Button href={docsHref} text={ctaText} variant="tertiary" /> : null}
      </div>
    </div>
  );
}

export function CloudFeatureCard({
  image,
  imageDark,
  imageMobile,
  imageMobileDark,
  imageAlt,
  title,
  headline,
  description,
  docsHref,
  ctaText,
  imageFirst = true,
  unoptimized = false,
  withDither = false,
  stackedEditorialOrder = false,
}: {
  image?: string;
  imageDark?: string;
  imageMobile?: string;
  imageMobileDark?: string;
  imageAlt?: string;
  title: string;
  headline: ReactNode;
  description: ReactNode;
  docsHref?: string;
  ctaText?: string;
  imageFirst?: boolean;
  unoptimized?: boolean;
  withDither?: boolean;
  /** When the card stacks, read it as heading, artwork, then description. */
  stackedEditorialOrder?: boolean;
}) {
  const images =
    image && imageDark ? (
      <>
        <span
          className={
            imageMobile && imageMobileDark ? styles.featureImageWide : styles.featureImagePair
          }
        >
          <Image
            className={`${styles.featureImage} ${styles.featureImageLight}`}
            src={image}
            alt={imageAlt ?? ""}
            width={720}
            height={400}
            unoptimized={unoptimized}
          />
          <Image
            className={`${styles.featureImage} ${styles.featureImageDark}`}
            src={imageDark}
            alt={imageAlt ?? title}
            aria-hidden="true"
            width={720}
            height={400}
            unoptimized={unoptimized}
          />
        </span>
        {imageMobile && imageMobileDark ? (
          <span className={styles.featureImageCompact}>
            <Image
              className={`${styles.featureImage} ${styles.featureImageLight}`}
              src={imageMobile}
              alt={imageAlt ?? ""}
              width={720}
              height={600}
              unoptimized={unoptimized}
            />
            <Image
              className={`${styles.featureImage} ${styles.featureImageDark}`}
              src={imageMobileDark}
              alt={imageAlt ?? title}
              aria-hidden="true"
              width={720}
              height={600}
              unoptimized={unoptimized}
            />
          </span>
        ) : null}
      </>
    ) : (
      <div
        className={`${styles.featureImage} ${styles.featureImagePlaceholder}`}
        aria-hidden="true"
      />
    );

  const artwork = withDither ? (
    <div
      className={`${styles.featureStage} ${
        imageMobile && imageMobileDark ? styles.featureStageResponsive : ""
      }`.trim()}
    >
      <FadedDither band="light" className={styles.featureShader} />
      <div className={styles.featureStageArtwork}>{images}</div>
    </div>
  ) : (
    images
  );

  const copy = (
    <FeatureCopy
      title={title}
      headline={headline}
      description={description}
      docsHref={docsHref}
      ctaText={ctaText}
    />
  );

  return (
    <article
      className={`${styles.card} ${stackedEditorialOrder ? styles.cardEditorialStack : ""}`.trim()}
    >
      {imageFirst ? artwork : copy}
      {imageFirst ? copy : artwork}
    </article>
  );
}

export function FeaturesSection() {
  return (
    <>
      <section className={styles.section} aria-label="OpenUI Cloud 功能">
        <CloudFeatureCard
          image="/docs-cn/openui/openui-cloud/validation.svg"
          imageDark="/docs-cn/openui/openui-cloud/validation-dark.svg"
          imageAlt="OpenUI Cloud 校验并修正模型输出"
          title="可靠性"
          headline="破损的模型输出，不应变成破损的 UI"
          description="每条响应都会对照你的组件库进行校验，并在流式路径中直接修正，而不是让用户等待一次重试。"
          docsHref="https://www.openui.com/docs/openui-cloud/production-readiness"
        />

        <CloudFeatureCard
          image="/docs-cn/openui/openui-cloud/llm-gateway.svg"
          imageDark="/docs-cn/openui/openui-cloud/llm-gateway-dark.svg"
          imageAlt="OpenUI Cloud 跨模型提供商路由请求"
          title="托管模型访问"
          headline={
            <>
              所有模型。
              <br />
              一个 API。
            </>
          }
          description="通过单一 API 访问各提供商的领先模型。当某个模型或提供商不可用时，OpenUI Cloud 会自动处理回退。"
          docsHref="https://www.openui.com/docs/openui-cloud/production-readiness"
          imageFirst={false}
        />

        <CloudFeatureCard
          image="/openui-cloud/reports&presentation.png?v=20260723-1444"
          imageDark="/openui-cloud/reports&presentations-dark.png"
          imageAlt="OpenUI Cloud 报告与演示文稿工件"
          title="动态与静态工件"
          headline="能生成的不只是聊天回复"
          description="将模型输出转化为完整、精致的工件（artifact）：从交互式仪表盘与报告，到精美且可编辑的演示文稿。"
          docsHref="https://www.openui.com/docs/openui-cloud/build/slides"
          unoptimized
        />
      </section>

      <div className={styles.supportingFeatures}>
        <FeatureGridSection
          features={SUPPORTING_FEATURES}
          showHeader={false}
          showCompat={false}
          showTopSeparator
          showBottomSeparator={false}
          desktopColumns={4}
        />
      </div>
    </>
  );
}
