import Image from "next/image";
import type { ReactNode } from "react";
import { FadedDither } from "../../components/FadedDither/FadedDither";
import { SectionHeader } from "../../components/SectionHeader/SectionHeader";
import styles from "./FeaturesSection.module.css";

/* No docs to point at yet, so the copy column ends at the body text. Cloud's
   version closes with a "Read docs" button; add it back per feature once each
   has somewhere to go. */
function FeatureCopy({
  title,
  headline,
  description,
}: {
  title: string;
  headline: ReactNode;
  description: string;
}) {
  return (
    <div className={styles.content}>
      <div className={styles.headingGroup}>
        <h2 className={styles.primaryHeading}>{title}</h2>
        <p className={styles.secondaryHeading}>{headline}</p>
      </div>
      <div className={styles.bodyGroup}>
        <p className={styles.body}>{description}</p>
      </div>
    </div>
  );
}

/* High-density Figma exports, losslessly compressed as WebP. Intrinsic dimensions
   reserve space while the responsive slots keep the UI's focal content visible. */
function FeatureShot({ shot, alt }: { shot?: string; alt: string }) {
  /* PLACEHOLDER — a step whose art has not been made yet. Dashed rather than a
     filled panel so it reads as missing rather than as a design choice, and
     sized to the same 720x400 slot so the layout does not move when the real
     pair lands. */
  if (!shot) {
    return (
      <div className={styles.shotPlaceholder} aria-hidden="true">
        <p className={styles.shotPlaceholderLabel}>{alt}</p>
      </div>
    );
  }

  const focalClass =
    shot === "session-replay"
      ? styles.featureImageSessionReplay
      : shot.startsWith("triage")
        ? styles.featureImageTriage
        : shot.startsWith("evals")
          ? styles.featureImageEvals
          : "";
  const imageHeight = shot === "session-replay" ? 1804 : 1600;

  return (
    /* Shader behind, artwork on top, the same three-layer stage the home page's
       product bands use. The shots carry a transparent margin, so the texture
       reads around them. band="light" because these cards sit straight on the
       page, which is white on a light theme and black on a dark one. */
    <div className={styles.shot}>
      <FadedDither band="light" className={styles.shotShader} />
      <span className={styles.featureImageWide}>
        <Image
          className={`${styles.featureImage} ${styles.featureImageLight} ${focalClass}`.trim()}
          src={`/docs-cn/openui/openui-observability/${shot}-light.webp`}
          alt={alt}
          width={2880}
          height={imageHeight}
          quality={95}
          unoptimized
          sizes="720px"
        />
        <Image
          className={`${styles.featureImage} ${styles.featureImageDark} ${focalClass}`.trim()}
          src={`/docs-cn/openui/openui-observability/${shot}-dark.webp`}
          alt={alt}
          aria-hidden="true"
          width={2880}
          height={imageHeight}
          quality={95}
          unoptimized
          sizes="720px"
        />
      </span>
      <span className={styles.featureImageCompact}>
        <Image
          className={`${styles.featureImage} ${styles.featureImageLight}`}
          src={`/docs-cn/openui/openui-observability/${shot}-mobile-light.webp`}
          alt={alt}
          width={720}
          height={600}
          quality={95}
          unoptimized
          sizes="calc(100vw - 32px)"
        />
        <Image
          className={`${styles.featureImage} ${styles.featureImageDark}`}
          src={`/docs-cn/openui/openui-observability/${shot}-mobile-dark.webp`}
          alt={alt}
          aria-hidden="true"
          width={720}
          height={600}
          quality={95}
          unoptimized
          sizes="calc(100vw - 32px)"
        />
      </span>
    </div>
  );
}

type Feature = {
  title: string;
  headline: ReactNode;
  description: string;
  /* Basename under /public/openui-observability/, which the light and dark
     files hang off. Omitted while a step's art is still to be made. */
  shot?: string;
};

/* One loop, in order: see it, find the ones worth seeing, mark what is wrong,
   stop it recurring, then decide what to build next. Read as steps rather than
   capabilities, so each one hands to the next.

   Timeline is folded into step one, since following the journey is part of
   seeing what the user saw rather than a separate screen. Insights used to be
   folded into Triage on the same reasoning, but the two answer different
   questions: Triage is which session to open, Insights is what recurs across
   all of them, so it closes the loop instead of sitting inside step two. */
const FEATURES: Feature[] = [
  {
    title: "会话回放",
    shot: "session-replay",
    headline: (
      <>
        看懂每一个
        <br />
        用户会话
      </>
    ),
    description: "回放每位用户实际经历的界面、响应与交互。",
  },
  {
    title: "问题分诊",
    shot: "triage-figma",
    headline: (
      <>
        发现值得深入
        <br />
        排查的会话
      </>
    ),
    description:
      "浮现失败的旅程、未被满足的需求与高影响问题，看清用户在哪里受困。",
  },
  {
    title: "标注",
    shot: "annotations",
    headline: (
      <>
        把糟糕的响应
        <br />
        变成反馈
      </>
    ),
    description: "标记出问题的响应，补充上下文，并把会话分享给你的团队。",
  },
  {
    title: "评测",
    shot: "evals-figma",
    headline: (
      <>
        同一问题
        <br />
        不再出现第二次
      </>
    ),
    description: "把生产环境的失败转化为评测用例，在发布之前捕获回归。",
  },
  {
    title: "洞察",
    shot: "insights",
    headline: (
      <>
        发现接下来
        <br />
        该构建什么
      </>
    ),
    description: "汇总所有会话中的需求，看清哪些需求反复出现、出现频率有多高。",
  },
];

export function FeaturesSection() {
  return (
    <section className={styles.section} aria-labelledby="observability-features">
      <header className={styles.header}>
        <SectionHeader
          titleId="observability-features"
          title="面向 AI 智能体的产品分析"
          subtitle="且不止于链路追踪"
          caption={
            <>
              把每次响应与用户看到的内容、<br className={styles.captionBreak} />
              他们的操作，以及是否满足了需求关联起来。
            </>
          }
        />
      </header>
      <div className={styles.featureList}>
        {FEATURES.map((feature, index) => (
          /* Alternating sides, as on Cloud: art leads the odd cards, copy the
             even ones, so the page does not read as one column. */
          <article key={feature.title} className={styles.card}>
            {index % 2 === 0 ? (
              <>
                <FeatureShot shot={feature.shot} alt={`${feature.title}（OpenUI Observability）`} />
                <FeatureCopy {...feature} />
              </>
            ) : (
              <>
                <FeatureCopy {...feature} />
                <FeatureShot shot={feature.shot} alt={`${feature.title}（OpenUI Observability）`} />
              </>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
