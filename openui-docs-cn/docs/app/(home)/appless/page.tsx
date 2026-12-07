import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import gatewayStyles from "../cloud/gateway/page.module.css";
import { BevelButton } from "../components/Button/BevelButton";
import styles from "../components/ProductLanding.module.css";
import homeStyles from "../page.module.css";
import { AutofixSection } from "../sections/AutofixSection/AutofixSection";
import { Footer } from "../sections/Footer/Footer";
import { HeroSection } from "../sections/HeroSection/HeroSection";
import { ShiroPeek } from "../sections/ShiroPeek/ShiroPeek";
import { AppLessDemo } from "./AppLessDemo";
import demoStyles from "./AppLessDemo.module.css";
import { AppLessFeatures } from "./AppLessFeatures";
import { AppRail } from "./AppRail";
import { FaqSection } from "./FaqSection";

export const metadata: Metadata = {
  title: "AppLess | 如果手机没有 App 会怎样？",
  description:
    "说出你的需求。AppLess 会为该任务生成原生界面；点按一下，下一屏随之而来。",
  alternates: { canonical: "/appless" },
  openGraph: {
    title: "AppLess | 如果手机没有 App 会怎样？",
    description: "一项围绕你的意图生成原生界面的开源实验。",
    url: "/appless",
    type: "website",
  },
};
const github = "https://github.com/thesysdev/appless";
export default function AppLessPage() {
  const demo = <AppLessDemo />;
  return (
    <div
      className={`${homeStyles.page} ${styles.pageFocus} ${styles.applessPage} ${demoStyles.responsiveHero}`}
    >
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
              <span className={gatewayStyles.eyebrow}>AppLess</span>
              <span className={gatewayStyles.title}>如果手机没有 App 会怎样？</span>
            </span>
          }
          subtitle={
            <span className={`${gatewayStyles.subtitle} ${styles.heroSubtitle}`}>
              说出你的需求。AppLess 会为该任务生成原生界面；点按一下，下一屏随之而来。
            </span>
          }
          commandSlot={
            <div className={`${gatewayStyles.ctaGroup} ${styles.appHeroActions}`}>
              <BevelButton
                href={github}
                external
                variant="primary"
                label="前往 GitHub"
                badge={<ArrowUpRight size={16} strokeWidth={2.25} />}
              />
            </div>
          }
          showPlaygroundButton={false}
          showGitHubBanner={false}
          showTagline={false}
          desktopPreviewSlot={demo}
          mobilePreviewSlot={demo}
        />
      </div>
      <main>
        <div className={styles.statementBand}>
          <p className={styles.statement}>
            AppLess 探索这样一个未来：软件围绕你的意图成形。{" "}
            <span>
              它是一项开源实验，你可以 fork、扩展，并接入真实服务。
            </span>
          </p>
        </div>
        <div className={styles.featuresBand}>
          <div className={styles.featuresInner}>
            <AppLessFeatures />
          </div>
        </div>
        <div className={styles.poweredBanner}>
          {/* Shiro peeks over the banner's top edge, as over the Cloud card on the home page. */}
          <div className={styles.poweredPeek}>
            <ShiroPeek />
          </div>
          <AutofixSection
            actionOnRight
            content={{
              title: <>由 OUI-1 驱动</>,
              description: (
                <>
                  OUI-1 是专为生成式 UI（Generative UI）打造的模型。它以 OpenUI Lang 生成界面，
                  OpenUI 在流式输出的同时将其渲染为原生组件。
                </>
              ),
              action: { label: "了解 OUI-1", href: "/oui-1" },
            }}
          />
        </div>
        <section className={styles.howBand} aria-labelledby="appless-how-title">
          <div className={styles.howInner}>
            <div className={styles.howHead}>
              <h2 id="appless-how-title" className={styles.howTitle}>
                亲自运行 AppLess。
              </h2>
              <BevelButton
                href={github + "#quick-start"}
                external
                variant="tertiary"
                label="阅读配置文档"
                badge={<ArrowRight size={16} strokeWidth={2.25} />}
              />
            </div>
            <ol className={styles.steps}>
              <li className={styles.step}>
                <span className={styles.stepBadge}>1</span>
                <h3 className={styles.stepTitle}>获取应用</h3>
                <p className={styles.stepDescription}>
                  克隆{" "}
                  <a
                    className={styles.stepInlineLink}
                    href={github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    仓库
                  </a>{" "}
                  并安装其依赖。
                </p>
              </li>
              <li className={styles.step}>
                <span className={styles.stepBadge}>2</span>
                <h3 className={styles.stepTitle}>启动 OUI-1</h3>
                <p className={styles.stepDescription}>
                  用{" "}
                  <a
                    className={styles.stepInlineLink}
                    href="https://huggingface.co/thesysdev/OUI-1#vllm-recommended"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    vLLM
                  </a>
                  在你的 GPU 上运行 OUI-1。
                </p>
              </li>
              <li className={styles.step}>
                <span className={styles.stepBadge}>3</span>
                <h3 className={styles.stepTitle}>启动并提问</h3>
                <p className={styles.stepDescription}>
                  设置好{" "}
                  <a
                    className={styles.stepInlineLink}
                    href={github + "#quick-start"}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    服务器地址
                  </a>
                  ，在 iOS 或 Android 上启动，然后说出一个想要的界面。
                </p>
              </li>
            </ol>
          </div>
        </section>
        <div className={styles.productFaqBand}>
          <FaqSection />
        </div>
        <div className={`${styles.statementBand} ${styles.closingBand}`}>
          <h2 className={`${styles.statement} ${styles.statementLarge}`}>
            没有 App。只有意图 → 界面。
          </h2>
          <AppRail />
          <p className={styles.statementLead}>
            无需安装 App，无需学习菜单，也没有哪块屏幕被密密麻麻的 App 图标塞满。
          </p>
          <div className={`${gatewayStyles.ctaGroup} ${styles.statementActions}`}>
            <BevelButton
              href={github}
              external
              variant="primary"
              label="前往 GitHub"
              badge={<ArrowUpRight size={16} strokeWidth={2.25} />}
            />
            <BevelButton
              href={github + "#quick-start"}
              external
              variant="secondary"
              label="阅读配置指南"
              badge={<ArrowUpRight size={16} strokeWidth={2.25} />}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
