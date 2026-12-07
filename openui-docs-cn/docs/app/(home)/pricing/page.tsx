import { createPageMetadata } from "@/lib/page-metadata";
import { ArrowRight } from "lucide-react";
import { GatewayPlans } from "../cloud/gateway/GatewayPlans";
import heroStyles from "../cloud/gateway/page.module.css";
import layout from "../cloud/gateway/sections.module.css";
import { BevelButton } from "../components/Button/BevelButton";
import pageStyles from "../page.module.css";
import { FaqSection, type MarketingFaq } from "../sections/FaqSection/FaqSection";
import {
  FeatureGridSection,
  type GridFeature,
} from "../sections/FeatureGridSection/FeatureGridSection";
import { Footer } from "../sections/Footer/Footer";
import { HeroSection } from "../sections/HeroSection/HeroSection";
import { ProductLabel } from "../sections/ProductSection/ProductSection";
import page from "./metadata";
import styles from "./page.module.css";

export const metadata = createPageMetadata(page);

const BILLING_DETAILS: GridFeature[] = [
  {
    icon: "chart",
    title: "只按供应商费率付费",
    description:
      "零 Token 加价，让模型支出可预测；也可以自带已有的供应商密钥（BYOK）。",
  },
  {
    icon: "shield",
    title: "修复调用永不额外收费",
    description: "每一次校验与修正调用都已包含在 Gateway 套餐内。",
  },
  {
    icon: "database",
    title: "请求保持私密",
    description: "Chat Completions 请求默认采用零数据保留（zero data retention）。",
  },
];

// Existing answers from the homepage and product FAQs; no new pricing policy.
const PRICING_FAQS: MarketingFaq[] = [
  {
    question: "OpenUI 免费且开源吗？",
    answer: [
      "是的。OpenUI 完全开源，可以配合你自己的模型、基础设施、组件与设计系统使用。",
      "OpenUI Gateway 与 OpenUI Observability 是面向在生产环境运行生成式 UI 的团队的托管服务。",
    ],
  },
  {
    question: "修正由哪个模型处理？会单独计费吗？",
    answer: [
      "修正使用一个专为低延迟调优的专用模型，我们会持续改进它。所有修正调用都包含在你的套餐内，不单独计费。",
    ],
  },
  {
    question: "OpenUI Observability 要花多少钱？",
    answer: [
      "OpenUI Observability 在抢先体验阶段免费，正式收费前会公布定价。",
    ],
  },
  {
    question: "Gateway 和 Observability 都需要吗？",
    answer: [
      "不需要，二者可以独立使用。",
      "我们建议两者搭配：Gateway 让生成的 UI 更可靠，Observability 则让你看到用户的真实体验，以及界面是否如预期工作。",
    ],
  },
];

function ProductChips({ points }: { points: string[] }) {
  return (
    <ul className={styles.productChips}>
      {points.map((point) => (
        <li key={point}>{point}</li>
      ))}
    </ul>
  );
}

export default function PricingPage() {
  return (
    <div className={pageStyles.page}>
      <main>
        <div className={styles.hero}>
          <HeroSection
            align="left"
            title={
              <span className={`${heroStyles.titleBlock} ${styles.titleBlock}`}>
                <span className={heroStyles.eyebrow}>定价</span>
                <span className={heroStyles.title}>
                  三种方式
                  <br />
                  使用 OpenUI。
                </span>
              </span>
            }
            subtitle={
              <span className={heroStyles.subtitle}>
                从开源框架开始；再加上 Gateway 获得可靠的生产环境使用体验，用
                Observability 了解用户的真实体验。
              </span>
            }
            smallSubtitle
            tightDesktopSpacing={false}
            splitLockup
            flushInnerInlinePadding
            showCommand={false}
            showPreview={false}
            showPlaygroundButton={false}
            showGitHubBanner={false}
            showTagline={false}
          />
        </div>

        <div className={styles.softBand}>
          <section
            id="open-source-pricing"
            className={`${layout.section} ${styles.productSection} ${styles.compactProductSection}`}
            aria-labelledby="open-source-title"
          >
            <div className={layout.sectionLockup}>
              <div className={styles.productLead}>
                <ProductLabel name="OpenUI" tag="开源" />
                <h2 id="open-source-title" className={layout.heading}>
                  生成式 UI，
                  <br />
                  生而免费。
                </h2>
                <BevelButton
                  href="/docs/openui-lang"
                  variant="primary"
                  label="快速开始"
                  badge={<ArrowRight size={16} />}
                />
              </div>
              <div className={styles.productSupport}>
                <p className={layout.lead}>
                  用任意模型、后端框架、客户端或设计系统构建智能体驱动的界面；想部署在哪里都可以，
                  我们不设使用限制。
                </p>
                <ProductChips
                  points={["永远开源", "随处自托管", "带上你的整套技术栈"]}
                />
              </div>
            </div>
          </section>
        </div>

        <section
          className={`${layout.section} ${styles.productSection}`}
          aria-labelledby="gateway-plans"
        >
          <div className={layout.sectionLockup}>
            <div className={styles.productLead}>
              <ProductLabel name="OpenUI" tag="Gateway" />
              <h2 id="gateway-plans" className={`${layout.heading} ${styles.gatewayTitle}`}>
                为生产环境的生成式 UI
                <br />
                提供可靠性。
              </h2>
            </div>
            <div className={styles.supporting}>
              <p className={layout.lead}>
                交付用户可以信赖的生成式 UI。Gateway 修复无效输出，在供应商故障期间让请求继续
                畅通，并展示用量与支出的去向。
              </p>
              <p className={styles.priceNote}>每月 $0 起</p>
            </div>
          </div>

          <div className={layout.diagram}>
            <GatewayPlans detailed />
          </div>
          {/* Restore the shared <LogoStrip variant="cloud" /> here after Rabi confirms
              which Gateway customer logos are approved for public use. */}
          <div className={styles.billingDetails}>
            <FeatureGridSection
              features={BILLING_DETAILS}
              showHeader={false}
              showCompat={false}
              showBottomSeparator={false}
              flushOuterCards
              flushSectionPadding
              mobileAccordion={false}
            />
          </div>
          <p className={styles.freeModelNote}>
            每个套餐均包含 API 调用。LLM Token 按供应商费率单独计费。按年付费最多可省
            20%。免费模型零 LLM 成本。
          </p>
        </section>

        <div className={styles.softBand}>
          <section
            id="observability-pricing"
            className={`${layout.section} ${styles.productSection} ${styles.compactProductSection}`}
            aria-labelledby="observability-pricing-title"
          >
            <div className={layout.sectionLockup}>
              <div className={styles.productLead}>
                <ProductLabel name="OpenUI" tag="Observability" />
                <h2 id="observability-pricing-title" className={layout.heading}>
                  抢先体验期间免费。
                </h2>
                <BevelButton
                  href="/cloud/observability"
                  variant="primary"
                  label="加入等候名单"
                  badge={<ArrowRight size={16} />}
                />
              </div>
              <div className={styles.productSupport}>
                <p className={layout.lead}>
                  看到用户所见，找出值得打开的会话，把有问题的响应转化为反馈与评估。
                </p>
                <ProductChips
                  points={["会话回放", "AI 辅助分诊", "反馈沉淀为评估集"]}
                />
              </div>
            </div>
          </section>
        </div>

        <div className={`${layout.section} ${styles.faqBand}`}>
          <FaqSection faqs={PRICING_FAQS} titleId="pricing-faq" />
        </div>
      </main>
      <Footer />
    </div>
  );
}
