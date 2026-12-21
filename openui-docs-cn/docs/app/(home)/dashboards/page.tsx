import { Chip } from "@/components/charts/primitives";
import viz from "@/components/charts/viz.module.css";
import { MarketingTable } from "@/components/marketing-table";
import { Check, X } from "@phosphor-icons/react/dist/ssr";
import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import gatewayStyles from "../cloud/gateway/page.module.css";
import { AgentPicker, DASHBOARDS_SETUP_PROMPT } from "../components/AgentPicker/AgentPicker";
import { BevelButton } from "../components/Button/BevelButton";
import landing from "../components/ProductLanding.module.css";
import homeStyles from "../page.module.css";
import { Footer } from "../sections/Footer/Footer";
import { HeroSection } from "../sections/HeroSection/HeroSection";
import { LogoStrip } from "../sections/LogoStrip/LogoStrip";
import { DashboardFeatures } from "./DashboardFeatures";
import { DashboardForkCards } from "./DashboardForkCards";
import { DashboardHeroStage, ModelProof } from "./DashboardHero";
import { DashboardIntegration } from "./DashboardIntegration";
import { DashboardNumbers } from "./DashboardNumbers";
import { DashboardStory } from "./DashboardStory";
import { FaqSection } from "./FaqSection";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: { absolute: "OpenUI Dashboards | 产品内的实时 AI 仪表盘" },
  description: "由你的智能体用你的组件和 API 构建。不需要 BI 工具，也不需要 iframe。",
  alternates: { canonical: "/dashboards" },
  openGraph: {
    title: "OpenUI Dashboards | 产品内的实时 AI 仪表盘",
    description: "用你的组件和 API 构建的可交互仪表盘。",
    url: "/dashboards",
    type: "website",
  },
};

/* Kept to what the product verifiably includes. The comparison is with
   model-written HTML that has no runtime around it. */
const COMPARISON = [
  { label: "安全性", without: "任意脚本", with: "只调用你的工具" },
  { label: "速度", without: "等待完整标记", with: "实时流式呈现" },
  { label: "可靠性", without: "坏标记就崩", with: "自我修复" },
  { label: "实时数据", without: "一张冻结的快照", with: "始终最新" },
  { label: "设计", without: "内联样式", with: "你的组件" },
];

export default function DashboardsPage() {
  return (
    <div className={`${homeStyles.page} ${landing.pageFocus} ${styles.page}`}>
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
                OpenUI <span className={gatewayStyles.cloudTag}>Dashboards</span>
              </span>
              <span className={gatewayStyles.title}>
                <span className={styles.phoneHidden}>产品内的实时 AI 仪表盘</span>
                <span className={styles.phoneOnly}>产品里的 AI 仪表盘</span>
              </span>
            </span>
          }
          subtitle={
            <span className={`${gatewayStyles.subtitle} ${landing.heroSubtitle}`}>
              由你的智能体用你的组件和 API 构建。
              {/* Breaks on desktop only; on a phone the line flows. */}
              <br className={landing.statementBreak} /> 不需要 BI 工具，也不需要 iframe。
            </span>
          }
          commandSlot={
            <div className={styles.heroActions}>
              <div className={styles.heroCtas}>
                <AgentPicker command={DASHBOARDS_SETUP_PROMPT} runner={false} />
                <BevelButton
                  href="https://zcal.co/t/thesys/demo"
                  external
                  variant="secondary"
                  label="预约会议"
                  badge={<ArrowUpRight size={16} strokeWidth={2.25} />}
                />
              </div>
            </div>
          }
          /* The homepage's proof line, in the same slot, naming the models. */
          proofSlot={<ModelProof />}
          showPlaygroundButton={false}
          showGitHubBanner={false}
          showTagline={false}
          desktopPreviewSlot={<DashboardHeroStage />}
          mobilePreviewSlot={<DashboardHeroStage />}
        />
        <LogoStrip title="正在用 OpenUI 构建的团队" />
        <div className={styles.container}>
          <DashboardForkCards />
        </div>
      </div>

      <main>
        <DashboardStory />

        <DashboardFeatures />

        <DashboardNumbers />

        <DashboardIntegration />

        <section className={styles.section} aria-labelledby="dashboard-compare-title">
          <div className={`${styles.container} ${styles.compare}`}>
            <div className={styles.compareIntro}>
              <h2 id="dashboard-compare-title" className={styles.heading}>
                为什么不直接生成 HTML？
              </h2>
              <p className={styles.lead}>
                生成的 HTML 是一张冻结的页面：它无法流式呈现、无法刷新，也不值得托付你的数据。
                OpenUI 给你的仪表盘会一直跟上。
              </p>
            </div>
            <div className={`${viz.viz} ${viz.vivid} ${styles.compareTable}`}>
              <MarketingTable compact edgeToEdgeMobile className={viz.benchmarkTable}>
                <caption className="sr-only">
                  OpenUI Dashboards 与 LLM 写的 HTML 对比
                </caption>
                <colgroup>
                  <col className={styles.capabilityColumn} />
                  <col />
                  <col />
                </colgroup>
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="sr-only">能力</span>
                    </th>
                    {/* Same fixed block as the cells below, so the titles
                        share the marks' left edge. */}
                    <th scope="col">
                      <span className={styles.cell}>LLM 写的 HTML</span>
                    </th>
                    <th scope="col" className={viz.s1}>
                      <span className={`${viz.colHead} ${styles.cell}`}>
                        <Chip mark="openui" />
                        OpenUI Dashboards
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON.map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      <td className={styles.worse}>
                        <span className={styles.cell}>
                          <span aria-hidden="true" className={`${styles.mark} ${styles.markFail}`}>
                            <X size={13} weight="bold" />
                          </span>
                          {row.without}
                        </span>
                      </td>
                      <td className={viz.s1}>
                        <span className={styles.cell}>
                          <span aria-hidden="true" className={`${styles.mark} ${styles.markPass}`}>
                            <Check size={13} weight="bold" />
                          </span>
                          {row.with}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </MarketingTable>
            </div>

            {/* Phones: the same comparison grouped by column — all of HTML
                first, then all of OpenUI — as label/answer rows. */}
            <div className={styles.compareStacked}>
              <div>
                <span className={styles.compareGroupHead}>LLM 写的 HTML</span>
                {COMPARISON.map((row) => (
                  <div key={row.label} className={styles.compareRow}>
                    <span className={styles.compareRowLabel}>{row.label}</span>
                    <span className={styles.cell}>
                      <span aria-hidden="true" className={`${styles.mark} ${styles.markFail}`}>
                        <X size={13} weight="bold" />
                      </span>
                      {row.without}
                    </span>
                  </div>
                ))}
              </div>
              <div>
                <span className={styles.compareGroupHead}>
                  <Chip mark="openui" />
                  OpenUI Dashboards
                </span>
                {COMPARISON.map((row) => (
                  <div key={row.label} className={styles.compareRow}>
                    <span className={styles.compareRowLabel}>{row.label}</span>
                    <span className={styles.cell}>
                      <span aria-hidden="true" className={`${styles.mark} ${styles.markPass}`}>
                        <Check size={13} weight="bold" />
                      </span>
                      {row.with}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className={styles.faqBand}>
          <FaqSection />
        </div>
      </main>
      <Footer />
    </div>
  );
}
