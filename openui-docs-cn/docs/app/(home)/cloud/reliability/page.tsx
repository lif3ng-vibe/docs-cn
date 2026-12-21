import { production } from "@/lib/benchmark-data";
import { createPageMetadata } from "@/lib/page-metadata";
import { ArrowRight, CheckCircle, DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { AgentPicker } from "../../components/AgentPicker/AgentPicker";
import { BevelButton } from "../../components/Button/BevelButton";
import landing from "../../components/ProductLanding.module.css";
import { ShufflingWord } from "../../components/ShufflingWord/ShufflingWord";
import homeStyles from "../../page.module.css";
import { AutofixSection } from "../../sections/AutofixSection/AutofixSection";
import { FaqSection, type MarketingFaq } from "../../sections/FaqSection/FaqSection";
import { Footer } from "../../sections/Footer/Footer";
import { HeroSection } from "../../sections/HeroSection/HeroSection";
import { ProductSection } from "../../sections/ProductSection/ProductSection";
import { CloudPricing } from "../CloudPricing";
import { FixWithAgent } from "../FixWithAgent";
import gatewayStyles from "../gateway/page.module.css";
import { DebugBoard, HeroConsole } from "../HeroConsole";
import { InspectDevtool } from "../InspectDevtool";
import { MonitorDashboard } from "../MonitorDashboard";
import { MonitorEvents } from "../MonitorEvents";
import { ValiditySection } from "../ValiditySection";
import page from "./metadata";
import styles from "./page.module.css";
import { RELIABILITY_SETUP_PROMPT } from "./setup-prompt";

export const metadata = createPageMetadata(page);

const DEMO = "https://zcal.co/t/thesys/demo";

/* What the hero's last word cycles through. Each one is something Cloud
   does: Gateway and Autofix make output reliable and repair it as it streams. */
const OUTCOMES = [{ label: "生产就绪" }, { label: "可靠" }, { label: "自我修复" }];

/* What Cloud does, under the headline: the page's three beats in order. */
const HERO_CHECKS = ["Monitor 监控渲染", "Autofix 修复破损 UI", "Debug 排查失败"];

/* The eight questions a team asks before it turns on Monitor and Autofix:
   setup first, then how Autofix behaves, then what is seen and kept. */
const FAQS: MarketingFaq[] = [
  {
    question: "需要安装什么吗？",
    answer: [
      "使用 Gateway 就不需要。否则，请安装 @openuidev/observability-cloud，并在 OpenUI 控制台创建一个客户端 API 密钥。",
    ],
  },
  {
    question: "我已经在用 OpenUI Gateway，还需要添加 Autofix 吗？",
    answer: [
      "不需要。Gateway 已包含 Autofix 和可靠性监控。独立的 Autofix 用于不经 Gateway 的输出。",
    ],
  },
  {
    question: "Autofix 是如何工作的？",
    answer: [
      "它由规则加 LLM 组成。OpenUI 解析器先校验输出，已经有效的输出会原样通过，绝不会被发送给修复模型。",
      "未通过校验的输出会进入我们的 Autofix 流水线，它把确定性代码与模型结合，每次生成最多尝试两次。Gateway 会在流式传输过程中运行它。",
    ],
  },
  {
    question: "支持流式传输吗？",
    answer: [
      "API 返回一份完整的响应。流式辅助函数会在模型输出到达时原样传递，如果输出无效，则在末尾附加修复结果。OpenUI 渲染器会在客户端替你处理好这一切。",
    ],
  },
  {
    question: "如果修复失败怎么办？",
    answer: [
      "结果会以 fix_failed 状态返回且不带内容，由你选择回退方案，例如纯文本。",
    ],
  },
  {
    question: "在哪里查看结果？",
    answer: [
      "在 OpenUI 控制台的可靠性仪表盘中，地址是 console.thesys.dev/reliability。它展示每个错误、背后的生成结果，以及 Autofix 的运行频率。",
    ],
  },
  {
    question: "如何在不共享数据的情况下使用 Monitor？",
    answer: [
      "把 Monitor 设置为只存储元数据和错误消息，这样你生成的响应就不会被保留。如果想要更方便的调试，也可以选择存储完整的出错响应。",
    ],
  },
  {
    question: "Autofix 会把什么发送给修复模型？",
    answer: [
      "待修复的生成结果加上会话上下文，上限为 20 轮对话和 8,000 个字符。除请求日志外不会另行存储。",
    ],
  },
];

function Actions({ className = "" }: { className?: string }) {
  return (
    <div className={`${gatewayStyles.ctaGroup} ${className}`}>
      <AgentPicker
        command={RELIABILITY_SETUP_PROMPT}
        runner={false}
        className={styles.agentButton}
      />
      <BevelButton
        href={DEMO}
        external
        variant="secondary"
        label="预约演示"
        badge={<ArrowUpRight size={16} strokeWidth={2.25} />}
      />
    </div>
  );
}

/* A product section: the home page's product band (label, headline and
   actions, then a wide stage holding the primary product, its title and
   points inside), then the secondary product as a full-width banner, the
   one the Gateway page gives Autofix. No lead: the cards carry the detail. */
type CardPoint = { label: string; icon?: "install" };

function CloudSection({
  id,
  product,
  title,
  prompt,
  agentLabel,
  docs,
  primary,
  secondary,
}: {
  id: string;
  product: string;
  title: ReactNode;
  prompt: string;
  agentLabel: string;
  docs: string;
  /* Each product's `art` is its picture; until it is drawn, a placeholder
     window holds its place. */
  /* A point is its text, or its text with an icon in place of the check:
     "install" for a setup point. */
  primary: { title: ReactNode; points: (string | CardPoint)[]; art?: ReactNode };
  /* `screen` hangs the banner's window from the card's top edge instead, so
     a whole screen shows with its foot, clipped from above.
     Leave it out and the section is the primary card alone. */
  secondary?: {
    title: ReactNode;
    points: string[];
    docs: string;
    art?: ReactNode;
    screen?: boolean;
    /* `tall` keeps the window at full height when the banner stacks, for a
       picture that must show whole. */
    tall?: boolean;
  };
}) {
  return (
    <div className={styles.cloudSection}>
      <ProductSection
        name="OpenUI"
        tag={product}
        headline={title}
        headingLevel="h2"
        headingId={id}
        actions={
          <>
            <AgentPicker
              command={prompt}
              runner={false}
              label={agentLabel}
              className={styles.agentButton}
            />
            <BevelButton
              href={docs}
              variant="secondary"
              label="查看文档"
              badge={<ArrowRight size={16} weight="bold" />}
            />
          </>
        }
        art={
          /* The primary's card: its title and line inside, top left, and
             its picture under them, running off the card's bottom edge. */
          <div className={styles.card}>
            <div className={styles.cardCopy}>
              <h3 className={styles.cardTitle}>{primary.title}</h3>
              {/* What it gives you, as the hero's checks: one row, wrapping. */}
              <ul className={styles.cardPoints}>
                {primary.points.map((entry) => {
                  const point = typeof entry === "string" ? { label: entry } : entry;
                  return (
                    <li key={point.label}>
                      {point.icon === "install" ? (
                        <span className={styles.pointIcon} aria-hidden="true">
                          <DownloadSimple size={12} weight="bold" />
                        </span>
                      ) : (
                        <CheckCircle size={18} weight="fill" aria-hidden="true" />
                      )}
                      {point.label}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className={styles.cardArt}>
              <div className={styles.window} aria-hidden="true">
                {/* On phones the picture keeps its desktop layout and is
                    scaled down to the window, rather than reflowing. */}
                <div className={styles.fit}>{primary.art}</div>
              </div>
            </div>
          </div>
        }
        fullBleedArt
        shader={false}
        stageAspectRatio="1200 / 560"
        stageMobileAspectRatio="auto"
        cards={[]}
      />
      {/* The secondary: the Gateway page's Autofix banner, in the primary
          card's material, close under it so the two read as a pair. */}
      {secondary ? (
        <div className={styles.bannerSlot}>
          <AutofixSection
            headingLevel="h3"
            content={{
              title: secondary.title,
              /* The banner sets this inside a paragraph, which cannot hold a
               list, so the points are spans with list roles. */
              description: (
                <span className={styles.bannerPoints} role="list">
                  {secondary.points.map((point) => (
                    <span key={point} role="listitem">
                      <CheckCircle size={18} weight="fill" aria-hidden="true" />
                      {point}
                    </span>
                  ))}
                </span>
              ),
              action: { label: "查看文档", href: secondary.docs },
              visual: (
                <div
                  className={`${styles.window} ${styles.bannerWindow} ${
                    secondary.screen ? styles.screenWindow : ""
                  } ${secondary.tall ? styles.tallWindow : ""}`}
                  aria-hidden="true"
                >
                  <div className={`${styles.fit} ${styles.fitBanner}`}>{secondary.art}</div>
                </div>
              ),
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

export default function CloudPage() {
  return (
    <div className={`${homeStyles.page} ${landing.pageFocus} ${styles.page}`}>
      <div className={homeStyles.heroShell}>
        {/* The home page's hero lockup with its two tones swapped: the
            question to an OpenUI user in grey, the answer in black with its
            last word cycling, then what Cloud does as three checks, then the
            CTAs. The eyebrow and both lines sit in the h1, so `compact` sizes
            them together on phones. */}
        <HeroSection
          align="left"
          desktopFromTablet
          compact
          title={
            <>
              {/* The product lockup the Gateway and Observability heroes use. */}
              <span className={`${gatewayStyles.eyebrow} ${styles.heroEyebrow}`}>
                OpenUI <span className={gatewayStyles.cloudTag}>Cloud</span>
              </span>
              <span className={styles.heroAsk}>用 OpenUI 构建的应用？</span>
              <span className={styles.heroAnswer}>
                现在让它{" "}
                <span className={styles.heroShuffle}>
                  <ShufflingWord items={OUTCOMES} />
                </span>
              </span>
            </>
          }
          subtitle={null}
          proofSlot={
            <ul className={styles.heroChecks}>
              {HERO_CHECKS.map((item) => (
                <li key={item}>
                  <CheckCircle size={18} weight="fill" aria-hidden="true" />
                  {item}
                </li>
              ))}
              {/* The payoff for all three, no check: it is what they add up to. */}
              <li className={styles.heroChecksTail}>——这一切都在用户看到之前完成。</li>
            </ul>
          }
          commandSlot={
            <div className={gatewayStyles.ctaGroup}>
              <AgentPicker
                command={RELIABILITY_SETUP_PROMPT}
                runner={false}
                className={styles.agentButton}
              />
              <BevelButton
                href={DEMO}
                external
                variant="secondary"
                label="预约演示"
                badge={<ArrowUpRight size={16} strokeWidth={2.25} />}
              />
            </div>
          }
          showPlaygroundButton={false}
          showGitHubBanner={false}
          showTagline={false}
          desktopPreviewSlot={<HeroConsole />}
          mobilePreviewSlot={<HeroConsole />}
        />
      </div>

      <main>
        <ValiditySection />
        <CloudSection
          id="cloud-monitor-title"
          product="Monitor"
          title={
            <>
              发现你的日志漏掉的渲染<span className={styles.errorPulse}>错误</span>。
            </>
          }
          prompt={RELIABILITY_SETUP_PROMPT}
          agentLabel="配置 Monitor"
          docs="/docs/reliability/dashboard"
          primary={{
            title: (
              <>
                Monitor Dashboard{" "}
                <span className={styles.titleMuted}>用于排查生产环境中的错误</span>
              </>
            ),
            points: [
              { label: "即插即用的 SDK，一次 init 调用", icon: "install" },
              "追踪反复出现的错误",
              "定位其成因",
            ],
            art: <MonitorEvents />,
          }}
          secondary={{
            title: (
              <>
                Monitor DevTool{" "}
                <span className={styles.titleMuted}>在构建时就捕获错误</span>
              </>
            ),
            points: ["在开发模式中运行", "实时观看生成过程", "调试解析错误"],
            docs: "/docs/openui-lang/developer-tools",
            art: <InspectDevtool />,
            screen: true,
          }}
        />

        <CloudSection
          id="cloud-autofix-title"
          product="Autofix"
          title={
            <>
              在用户看到之前，<span className={styles.fixPulse}>修复 {production.repairedShare}%</span> 的错误。
            </>
          }
          prompt={RELIABILITY_SETUP_PROMPT}
          agentLabel="配置 Autofix"
          docs="/docs/autofix"
          primary={{
            title: (
              <>
                Autofix SDK{" "}
                <span className={styles.titleMuted}>修复损坏的生成结果</span>
              </>
            ),
            points: [{ label: "即插即用，一行代码接入", icon: "install" }],
            art: <MonitorDashboard />,
          }}
        />

        <CloudSection
          id="cloud-debug-title"
          product="Debug"
          title={
            <>
              <span className={styles.debugPulse}>解决</span>成因，而不只是症状。
            </>
          }
          prompt={RELIABILITY_SETUP_PROMPT}
          agentLabel="配置 Debug"
          docs="/docs/reliability/optimizing"
          primary={{
            title: (
              <>
                OpenUI Debug{" "}
                <span className={styles.titleMuted}>告诉你该修什么，以及为什么。</span>
              </>
            ),
            points: [
              "调查反复出现的错误",
              "识别其根本原因",
              "按优先级排列的修复清单",
            ],
            art: <DebugBoard />,
          }}
          secondary={{
            title: (
              <>
                用你的智能体修复{" "}
                <span className={styles.titleMuted}>Claude Code、Cursor 或 Codex</span>
              </>
            ),
            points: ["为你的智能体提供完整上下文", "修复直接写进你的代码"],
            docs: "/docs/reliability",
            art: <FixWithAgent />,
            tall: true,
          }}
        />

        <CloudPricing />

        <div className={`${landing.productFaqBand} ${styles.faqBand}`}>
          <FaqSection faqs={FAQS} titleId="cloud-faq" firstOpen />
        </div>

        <div className={`${landing.statementBand} ${landing.closingBand}`}>
          <h2 className={`${landing.statement} ${landing.statementLarge}`}>
            放心发布你的 OpenUI 应用。
          </h2>
          <Actions className={landing.statementActions} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
