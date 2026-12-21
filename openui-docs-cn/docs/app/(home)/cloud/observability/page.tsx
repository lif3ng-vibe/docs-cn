/* ssr entry: this page is a server component. */
import { createPageMetadata } from "@/lib/page-metadata";
import { Gift } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import { ExternalTextLink } from "../../components/ExternalTextLink/ExternalTextLink";
import { FadedDither } from "../../components/FadedDither/FadedDither";
import styles from "../../page.module.css";
import type { GridFeature } from "../../sections/FeatureGridSection/FeatureGridSection";
import { Footer } from "../../sections/Footer/Footer";
import { HeroSection } from "../../sections/HeroSection/HeroSection";
import { EnterpriseSection } from "../EnterpriseSection";
import { CloudCtaSection } from "./CloudCtaSection";
import { EarlyAccessForm } from "./EarlyAccessForm";
import { FaqSection } from "./FaqSection";
import { FeaturesSection } from "./FeaturesSection";
import { IntegrateSection } from "./IntegrateSection";
import page from "./metadata";
import cloudStyles from "./page.module.css";
import { WhySection } from "./WhySection";

/* Three rows, not seven. An earlier version walked through capture modes, the
   beforeSend hook and sampling one at a time, which is a docs page wearing a
   marketing page's clothes. What a reader needs here is that it is secure,
   compliant, and that they decide what is sent; the API that makes the third
   one true belongs in the SDK reference. */
const TRUST_ITEMS: GridFeature[] = [
  {
    icon: "key",
    title: "数据控制",
    description: "让响应留在浏览器里，只采集你需要的元数据。",
  },
  {
    icon: "shield",
    title: "数据归你所有",
    description:
      "你的数据保持私密，绝不会被用于训练模型。可部署在你的 VPC 中或自行托管。",
  },
  {
    icon: "database",
    title: "合规",
    description: (
      <>
        在
        <ExternalTextLink href="https://trust.thesys.dev">信任中心</ExternalTextLink>
        查阅 GDPR、SOC 2 与 ISO 27001 的证明材料
        。
      </>
    ),
  },
];

export const metadata = createPageMetadata(page);

/* A structural copy of the OpenUI Cloud page with its copy and artwork removed.
   Every section component beside this file is a local copy too, so editing one
   here cannot affect /cloud.

   Fill it in a section at a time: each section's copy lives in its own file, and
   the order below is the page order. Sections you decide against can be deleted
   from this list and their file removed.

   LogoStrip is dropped for now; add it back beside the hero if this page wants
   one. */
export default function ObservabilityPage() {
  return (
    <div className={styles.page}>
      <div className={`${styles.heroShell} ${cloudStyles.sectionRhythm}`}>
        <HeroSection
          align="left"
          desktopFromTablet
          title={
            <span className={cloudStyles.titleBlock}>
              {/* The same lockup Cloud uses, with the product name in the tag. */}
              <span className={cloudStyles.eyebrow}>
                OpenUI <span className={cloudStyles.cloudTag}>Observability</span>
              </span>
              {/* The break is real markup but only takes effect on the desktop
                  lockup; the mobile one shares this node and wraps on its own. */}
              <span className={cloudStyles.title}>
                面向 AI 智能体的 <br className={cloudStyles.titleBreak} />
                用户分析
              </span>
            </span>
          }
          subtitle={
            <span className={cloudStyles.subtitle}>
              看清用户看到并做了什么、你的智能体在哪里有所不足，以及接下来该构建什么。
              <span className={cloudStyles.subtitleTerms}>
                <span className={cloudStyles.subtitleTermsInner}>
                  <Gift aria-hidden="true" size={20} weight="bold" />
                  早享访问期间免费
                </span>
              </span>
            </span>
          }
          smallSubtitle
          tightDesktopSpacing={false}
          splitLockup
          flushInnerInlinePadding
          commandSlot={<EarlyAccessForm />}
          showPlaygroundButton={false}
          showGitHubBanner={false}
          showTagline={false}
          desktopPreviewSlot={
            /* Shader behind, artwork on top, the same stage the feature shots
               use. band="light" because the hero sits straight on the page. */
            <div className={cloudStyles.heroStage}>
              <FadedDither band="light" className={cloudStyles.heroShader} />
              <Image
                className={`${cloudStyles.heroImage} ${cloudStyles.heroImageLight}`}
                src="/docs-cn/openui/openui-observability/hero-light.webp"
                alt="OpenUI Observability 洞察预览"
                width={1280}
                height={600}
                unoptimized
                priority
              />
              <Image
                className={`${cloudStyles.heroImage} ${cloudStyles.heroImageDark}`}
                src="/docs-cn/openui/openui-observability/hero-dark.webp"
                alt="OpenUI Observability 仪表盘"
                aria-hidden="true"
                width={1280}
                height={600}
                unoptimized
                priority
              />
            </div>
          }
          mobilePreviewSlot={
            /* No stage on a phone: no shader, no fill, no rounded corners. The
               art just dissolves into the page at its lower edge. */
            <>
              <Image
                className={`${cloudStyles.heroImage} ${cloudStyles.heroImageMobile} ${cloudStyles.heroImageLight}`}
                src="/docs-cn/openui/openui-observability/hero-mobile-light.webp"
                alt="OpenUI Observability 洞察预览"
                width={924}
                height={1040}
                unoptimized
                priority
              />
              <Image
                className={`${cloudStyles.heroImage} ${cloudStyles.heroImageMobile} ${cloudStyles.heroImageDark}`}
                src="/docs-cn/openui/openui-observability/hero-mobile-dark.webp"
                alt="OpenUI Observability 仪表盘"
                aria-hidden="true"
                width={924}
                height={1040}
                unoptimized
                priority
              />
            </>
          }
        />

        {/* Problem, then the features that answer it, then the data question the
            features raise, and only then what it costs to adopt. */}
        <WhySection />
        <FeaturesSection />

        {/* Directly under Insights: the feature flow ends on what the product
            learns from a session, which is the point a reader starts wondering
            where that data goes. */}
        <EnterpriseSection
          titleId="observability-trust"
          title="安全、合规，且尽在你的掌控之中"
          className={cloudStyles.trustSection}
          features={TRUST_ITEMS}
        />

        <IntegrateSection />

        {/* Straight after the trust block rather than below the FAQ: the ask
            lands while the reader is still on the reasons to say yes. */}
        <CloudCtaSection />

        <div className={cloudStyles.faqBand}>
          <FaqSection />
        </div>
      </div>
      <Footer />
    </div>
  );
}
