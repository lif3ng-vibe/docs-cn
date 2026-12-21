import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import gatewayStyles from "../../cloud/gateway/page.module.css";
import { BevelButton } from "../../components/Button/BevelButton";
import { FadedDither } from "../../components/FadedDither/FadedDither";
import { IllustratedFeatures } from "../../components/IllustratedFeatures/IllustratedFeatures";
import featureStyles from "../../components/IllustratedFeatures/IllustratedFeatures.module.css";
import styles from "../../components/ProductLanding.module.css";
import deviceStyles from "../../dashboards/DashboardHero.module.css";
import homeStyles from "../../page.module.css";
import { Footer } from "../../sections/Footer/Footer";
import { HeroSection } from "../../sections/HeroSection/HeroSection";
import { BuiltWith } from "./BuiltWith";
import page from "./page.module.css";
import { ProblemPair } from "./ProblemPair";
import { RotatingWord } from "./RotatingWord";
import { SurfaceStage } from "./SurfaceStage";
import { UseCaseStage } from "./UseCaseStage";

export const metadata: Metadata = {
  title: "One-shot 助手 | 随输入即时响应的助手",
  description:
    "Intent-1 与 OpenUI 让用户一口气完成预订、下单和购买，界面随他们的输入自行生成。",
  alternates: { canonical: "/labs/one-shot-assistants" },
  openGraph: {
    title: "One-shot 助手 | 随输入即时响应的助手",
    description: "Intent-1 在用户输入时理解他们想要什么，OpenUI 将其呈现为实时 UI。",
    url: "/labs/one-shot-assistants",
    type: "website",
  },
};

/* The words that take turns at the end of the hero title. */
const TITLE_WORDS = ["旅行", "购物", "调研"] as const;

/* The two full-width feature stages under the problem cards. */
const FEATURES = [
  {
    id: "use-case",
    title: "适用于任何场景",
    lead: "为购物、外卖、打车、旅行和票务构建 One-shot 助手。",
    stage: <UseCaseStage />,
  },
  {
    id: "surface",
    title: "适用于任何设备",
    lead: "让 One-shot 助手跑在笔记本电脑、手机、手表等设备上。",
    stage: <SurfaceStage />,
  },
];

/* The live one-shot assistant demo. */
const DEMO = "https://ai-autocomplete.com/demo/openui?demoId=27ab72f5-3bcd-4969-a689-489c716c6ac8";

/* The Intent-1 + OpenUI starter app. */
const STARTER = "https://github.com/magicx-ai/intent-1-openui-starter";

export default function OneShotAssistantsPage() {
  const artwork = (
    <div className={`${gatewayStyles.heroArtSpace} ${deviceStyles.stage} ${page.heroStage}`}>
      <FadedDither band="light" className={gatewayStyles.heroShader} />
      <div className={gatewayStyles.heroArtwork}>
        {/* The Dashboards hero's device, with the Yosemite stay reel on its screen. */}
        <div className={`${deviceStyles.scene} ${page.heroScene}`}>
          <div className={deviceStyles.device}>
            <div className={deviceStyles.screen}>
              <iframe
                src="/docs-cn/openui/one-shot-assistants/hero.html"
                title="输入一句话，每个短语弹出选择器，一场 Yosemite 周末住宿就此订好"
                className={page.reel}
                scrolling="no"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`${homeStyles.page} ${styles.pageFocus} ${page.page}`}>
      <div className={homeStyles.heroShell}>
        <HeroSection
          align="left"
          desktopFromTablet
          smallSubtitle
          tightDesktopSpacing={false}
          splitLockup
          flushInnerInlinePadding
          title={
            <span className={gatewayStyles.titleBlock}>
              <span className={gatewayStyles.eyebrow}>
                {/* One flex item, so the eyebrow's gap doesn't widen the spaces. */}
                <span>
                  由 <span className={page.fade}>OpenUI</span> 与{" "}
                  <span className={page.fade}>Intent-1</span> 驱动
                </span>
              </span>
              <span className={gatewayStyles.title}>
                构建 One-shot
                <br />
                助手，适用于 <RotatingWord words={TITLE_WORDS} />
              </span>
            </span>
          }
          subtitle={
            <span className={`${gatewayStyles.subtitle} ${styles.heroSubtitle}`}>
              别再和助手反复拉扯。{" "}
              <span className={page.nowrap}>One-shot</span> 助手一轮就能办完整件事。
            </span>
          }
          commandSlot={
            <div className={gatewayStyles.ctaGroup}>
              <BevelButton
                href={DEMO}
                external
                variant="primary"
                label="在线演示"
                badge={<ArrowUpRight size={16} strokeWidth={2.25} />}
              />
              <BevelButton
                href={STARTER}
                external
                variant="secondary"
                label="前往 GitHub"
                badge={<ArrowUpRight size={16} strokeWidth={2.25} />}
              />
            </div>
          }
          showPlaygroundButton={false}
          showGitHubBanner={false}
          showTagline={false}
          desktopPreviewSlot={artwork}
          mobilePreviewSlot={artwork}
        />
      </div>
      <main>
        <section
          className={`${styles.statementBand} ${page.problemBand}`}
          aria-label="当今助手的问题"
        >
          <ProblemPair />
        </section>
        <div className={`${styles.featuresBand} ${page.featuresBand}`}>
          <div className={`${styles.featuresInner} ${page.featureList}`}>
            <IllustratedFeatures>
              {FEATURES.map((feature) => (
                <article
                  key={feature.id}
                  className={featureStyles.feature}
                  data-span="full"
                  aria-labelledby={`one-shot-${feature.id}-title`}
                >
                  {/* Title and lead above the stage, at the section-head sizes
                      the Dashboards page uses, not the card's small caption. */}
                  <div className={page.featureHead}>
                    <h2 id={`one-shot-${feature.id}-title`} className={page.featureTitle}>
                      {feature.title}
                    </h2>
                    <p className={page.featureLead}>{feature.lead}</p>
                  </div>
                  {/* A flat fill, no shader behind the artwork. */}
                  <div className={`${featureStyles.stage} ${page.featureStage}`} data-flat>
                    <div className={featureStyles.stageArt}>{feature.stage}</div>
                  </div>
                </article>
              ))}
            </IllustratedFeatures>
          </div>
        </div>
        <section
          className={`${styles.howBand} ${page.builtBand}`}
          aria-labelledby="one-shot-built-title"
        >
          <div className={styles.howInner}>
            <h2 id="one-shot-built-title" className={`${styles.howTitle} ${page.center}`}>
              基于 OpenUI 与 Intent-1 构建。
            </h2>
            <BuiltWith />
          </div>
        </section>

        {/* The closing line and the hero's two actions, as the Cloud pages close. */}
        <div className={`${styles.statementBand} ${styles.closingBand} ${page.closing}`}>
          <h2 className={`${styles.statement} ${styles.statementLarge}`}>
            构建你的第一个 <span className={page.nowrap}>one-shot</span> 助手。
          </h2>
          <div className={`${gatewayStyles.ctaGroup} ${styles.statementActions}`}>
            <BevelButton
              href={DEMO}
              external
              variant="primary"
              label="在线演示"
              badge={<ArrowUpRight size={16} strokeWidth={2.25} />}
            />
            <BevelButton
              href={STARTER}
              external
              variant="secondary"
              label="前往 GitHub"
              badge={<ArrowUpRight size={16} strokeWidth={2.25} />}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
