import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import gatewayStyles from "../cloud/gateway/page.module.css";
import { BevelButton } from "../components/Button/BevelButton";
import { FadedDither } from "../components/FadedDither/FadedDither";
import styles from "../components/ProductLanding.module.css";
import homeStyles from "../page.module.css";
import { Footer } from "../sections/Footer/Footer";
import { HeroSection } from "../sections/HeroSection/HeroSection";
import { FaqSection } from "./FaqSection";
import { OuiFeatures } from "./OuiFeatures";

export const metadata: Metadata = {
  title: "OUI-1 | 为生成式 UI 打造的开放模型",
  description:
    "一个基于 DiffusionGemma 微调、能编写 OpenUI Lang 的开放模型：4B 激活参数，生成式 UI 基准（Generative UI Benchmark）得分 71.7%，权重以 Apache 2.0 发布。",
  alternates: { canonical: "/oui-1" },
  openGraph: {
    title: "OUI-1 | 为生成式 UI 打造的开放模型",
    description:
      "用一个为 OpenUI Lang 打造的开源权重模型，基于你的组件生成界面。",
    url: "/oui-1",
    type: "website",
  },
};
const model = "https://huggingface.co/thesysdev/OUI-1";
const research = "/blog/oui-1";
const guide = "/docs/build-agents/ui-generation";
const steps = [
  {
    title: "运行 OUI-1",
    description: "在你的 GPU 上部署 OUI-1，使用 ",
    descriptionEnd: "。",
    link: model + "#vllm-recommended",
    linkLabel: "vLLM",
    external: true,
  },
  {
    title: "定义你的组件",
    description: "定义你的 ",
    descriptionEnd: "，然后生成对应的系统提示词。",
    link: "/docs-cn/openui/docs/openui-lang/defining-components",
    linkLabel: "组件库",
    external: false,
  },
  {
    title: "渲染界面",
    description: "向 OUI-1 发送请求，并把它的响应流式送入 ",
    descriptionEnd: "。",
    link: "/docs-cn/openui/docs/openui-lang/renderer",
    linkLabel: "渲染器",
    external: false,
  },
];
/* One half of a laurel: leaf pairs set along an arc, outer and inner. */
function LaurelBranch({ mirrored }: { mirrored?: boolean }) {
  const CX = 44;
  const CY = 30;
  const R = 30;
  const nodes = [122, 142, 162, 182, 202, 222];
  const point = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return [CX + R * Math.cos(rad), CY + R * Math.sin(rad)];
  };
  const [x0, y0] = point(112);
  const [x1, y1] = point(232);
  return (
    <svg
      aria-hidden="true"
      className={styles.laurel}
      width="36"
      height="64"
      viewBox="0 0 36 64"
      style={mirrored ? { transform: "scaleX(-1)" } : undefined}
    >
      <path
        className={styles.laurelStem}
        d={`M${x0.toFixed(1)} ${y0.toFixed(1)}A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`}
      />
      {nodes.flatMap((deg) => {
        const [x, y] = point(deg);
        // lean each leaf off the stem's tangent: one outward, one inward
        return [deg + 50, deg + 130].map((turn) => (
          <path
            key={`${deg}-${turn}`}
            d="M0 0C3 -3 8 -3 11 0C8 3 3 3 0 0Z"
            transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn})`}
          />
        ));
      })}
    </svg>
  );
}

export default function OuiOnePage() {
  const artwork = (
    <div className={`${gatewayStyles.heroArtSpace} ${styles.ouiArtStage}`}>
      <FadedDither band="light" className={gatewayStyles.heroShader} />
      <div className={gatewayStyles.heroArtwork}>
        <iframe
          src="/docs-cn/openui/oui-1/hero.html"
          title="同一个问题的两种回答：没有 OpenUI 时是一整面流式文本墙，有 OpenUI 时则是一个渲染好的健康仪表盘"
          className={styles.ouiArtFrame}
          scrolling="no"
        />
      </div>
    </div>
  );
  return (
    <div className={`${homeStyles.page} ${styles.pageFocus} ${styles.ouiPage}`}>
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
                OpenUI <span className={gatewayStyles.cloudTag}>OUI-1</span>
              </span>
              <span className={gatewayStyles.title}>为生成式 UI 打造的开放模型</span>
            </span>
          }
          subtitle={
            <span className={`${gatewayStyles.subtitle} ${styles.heroSubtitle}`}>
              用你自己的组件生成界面。{" "}
              <span className={styles.noWrap}>OUI-1</span> 会写出{" "}
              <span className={styles.noWrap}>OpenUI Lang，</span>随流式输出即可直接渲染。
            </span>
          }
          commandSlot={
            <div className={gatewayStyles.ctaGroup}>
              <BevelButton
                href={model}
                external
                variant="primary"
                label="获取模型"
                badge={<ArrowUpRight size={16} strokeWidth={2.25} />}
              />
              <BevelButton
                href={research}
                variant="secondary"
                label="阅读研究报告"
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
        <div className={styles.statementBand}>
          <p className={styles.statement}>
            通用模型为文本而生。
            <br className={styles.statementBreak} /> OUI-1 则专为界面而生。{" "}
            <span>
              它借助你自己的组件，把自然语言转化为快速、可靠、可交互的界面。
            </span>
          </p>
        </div>
        <div className={styles.featuresBand}>
          <div className={styles.featuresInner}>
            <OuiFeatures />
          </div>
        </div>
        <section className={styles.howBand} aria-labelledby="oui-how-title">
          <div className={styles.howInner}>
            <div className={styles.howHead}>
              <h2 id="oui-how-title" className={styles.howTitle}>
                用 OUI-1 构建。
              </h2>
              <BevelButton
                href={guide}
                variant="tertiary"
                label="阅读接入文档"
                badge={<ArrowRight size={16} strokeWidth={2.25} />}
              />
            </div>
            <ol className={styles.steps}>
              {steps.map((step, index) => (
                <li key={step.title} className={styles.step}>
                  <span className={styles.stepBadge}>{index + 1}</span>
                  <h3 className={styles.stepTitle}>{step.title}</h3>
                  <p className={styles.stepDescription}>
                    {step.description}
                    <a
                      href={step.link}
                      className={styles.stepInlineLink}
                      {...(step.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {step.linkLabel}
                    </a>
                    {step.descriptionEnd}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <div className={styles.productFaqBand}>
          <FaqSection />
        </div>
        <div className={`${styles.statementBand} ${styles.closingBand}`}>
          <div className={styles.openBadge}>
            <LaurelBranch />
            <span className={styles.openLabel}>开源</span>
            <LaurelBranch mirrored />
          </div>
          <h2 className={`${styles.statement} ${styles.statementLarge}`}>
            开放权重，Apache 2.0
          </h2>
          <p className={styles.statementLead}>
            下载、定制、微调，并在自己的基础设施上部署 OUI-1。为所有人而建，没有供应商锁定。
          </p>
          <div className={`${gatewayStyles.ctaGroup} ${styles.statementActions}`}>
            <BevelButton
              href={model}
              external
              variant="primary"
              label="获取模型"
              badge={<ArrowUpRight size={16} strokeWidth={2.25} />}
            />
            <BevelButton
              href={research}
              variant="secondary"
              label="阅读研究报告"
              badge={<ArrowUpRight size={16} strokeWidth={2.25} />}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
