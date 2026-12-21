"use client";

import { CompletionByModel, CostPerPass, TokenMatrix } from "@/components/charts/benchmark-charts";
import { BlankScreensPanels } from "@/components/charts/blank-screens-panels";
import { CompletionByDensity } from "@/components/charts/completion-by-density";
import { VizSkin } from "@/components/charts/primitives";
import { ReliabilityByModel } from "@/components/charts/reliability-by-model";
import { RenderSplit } from "@/components/charts/render-split";
import { RepairFunnelFlow } from "@/components/charts/repair-funnel-flow";
import { SpeedTokens } from "@/components/charts/speed-tokens";
import {
  blankScreens,
  BRIEFS,
  completionByDensity,
  completionOver,
  COST_MODELS,
  costPerPass,
  FORMAT_ORDER,
  LINKS,
  MODEL_BOARD_SIZE,
  MODELS,
  production,
  repairedShare,
  RUNS_PER_FORMAT,
} from "@/lib/benchmark-data";
import { ChartLineUp, CurrencyDollarSimple, ShieldCheck, Wrench } from "@phosphor-icons/react";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { CloudCtaSection } from "../cloud/CloudCtaSection";
import { BevelButton } from "../components/Button/BevelButton";
import { InsightBar } from "../components/InsightBar/InsightBar";
import {
  FeatureGridSection,
  type GridFeature,
} from "../sections/FeatureGridSection/FeatureGridSection";
import s from "./benchmarks.module.css";

const ALL_MODELS = MODELS.map((model) => model.id);
const BLOG_HREF = "/blog/generative-ui-benchmark";

const BLANK_RATE = (1 - blankScreens.openui / RUNS_PER_FORMAT) * 100;

const costRatios = COST_MODELS.flatMap((model) =>
  (["a2ui", "jsonRender"] as const).map(
    (format) => costPerPass[model]![format] / costPerPass[model]!.openui,
  ),
);
const CHEAPER_LOW = Math.min(...costRatios);
const CHEAPER_HIGH = Math.max(...costRatios);

const HARDEST_SCREENS = completionByDensity[completionByDensity.length - 1];

/* The four headline results, written for someone who has never read a
   benchmark. Every number is derived above, never typed. */
const HEADLINE_FEATURES: GridFeature[] = [
  {
    Icon: ShieldCheck,
    title: `${BLANK_RATE.toFixed(1)}% 渲染成功率`,
    description: `${RUNS_PER_FORMAT.toLocaleString()} 块屏幕中只有 ${blankScreens.openui} 块渲染成了空白。`,
  },
  {
    Icon: ChartLineUp,
    title: `${completionOver("openui").toFixed(1)}% 结构有效`,
    description: "成功解析、产出根节点，并通过全部结构检查。",
  },
  {
    Icon: CurrencyDollarSimple,
    title: `成本降低 ${CHEAPER_LOW.toFixed(1)}–${CHEAPER_HIGH.toFixed(1)}×`,
    description: "Token 少一半：成本更低，流式更快。",
  },
  {
    Icon: Wrench,
    title: `${repairedShare().toFixed(0)}% 生成途中即被修复`,
    description: "由一个消毒模型只修补出错的行，全程采用增量编辑。",
  },
];

function Section({
  id,
  title,
  question,
  description,
  insight,
  band,
  hideChartHead = false,
  spacious = false,
  children,
}: {
  id: string;
  title: string;
  question?: string;
  description: ReactNode;
  insight: ReactNode;
  band?: string;
  hideChartHead?: boolean;
  spacious?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`${s.section} ${hideChartHead ? s.sectionBare : ""} ${
        spacious ? s.sectionSpacious : ""
      }`}
      aria-labelledby={`${id}-heading`}
    >
      <div className={s.sectionHeader}>
        <div className={s.sectionHeading}>
          {band ? <p className={s.bandLabel}>{band}</p> : null}
          <h2 id={`${id}-heading`} className={s.sectionTitle}>
            {title}
          </h2>
          {question ? <p className={s.sectionQuestion}>{question}</p> : null}
        </div>
        <div className={s.sectionAside}>
          <p>{description}</p>
        </div>
      </div>
      <InsightBar>{insight}</InsightBar>
      <div className={s.sectionBody}>{children}</div>
    </section>
  );
}

export function BenchmarksContent() {
  return (
    <main id="benchmark-content" className={s.page}>
      <VizSkin vivid>
        <header className={s.hero}>
          <div className={s.heroLockup}>
            <p className={s.heroAside}>
              OpenUI 收录 {MODEL_BOARD_SIZE} 个模型，另附 6 模型在 3 种生成式 UI（generative UI）
              格式间的对比
            </p>
            <div className={s.heroCopy}>
              <p className={s.heroEyebrow}>
                <span>OpenUI</span>
                <span className={s.heroTag}>基准测试</span>
              </p>
              <h1 className={s.heroTitle}>
                <span>生成式 UI</span> <span>基准测试</span>
              </h1>
            </div>
            <div className={s.heroActions}>
              <BevelButton
                href="/benchmarks/methodology"
                label="评测方法"
                variant="primary"
                className={s.heroButton}
                badge={
                  <ArrowUpRight className={s.actionIcon} strokeWidth={2.25} aria-hidden="true" />
                }
              />
              <BevelButton
                href={LINKS.rawData}
                label="原始数据"
                variant="secondary"
                className={s.heroButton}
                external
                badge={
                  <ArrowUpRight className={s.actionIcon} strokeWidth={2.25} aria-hidden="true" />
                }
              />
            </div>
          </div>
        </header>

        <section className={s.heroGrid} aria-label="基准概览">
          <ReliabilityByModel models={ALL_MODELS} formats={FORMAT_ORDER} />
        </section>

        <div className={s.featureBand} aria-labelledby="headline-results-heading">
          <h2 id="headline-results-heading" className={s.srOnly}>
            核心结果
          </h2>
          <FeatureGridSection
            features={HEADLINE_FEATURES}
            showHeader={false}
            showCompat={false}
            showBottomSeparator={false}
            showTopSeparator
            desktopColumns={4}
          />
        </div>

        <div className={s.column}>
          <Section
            id="blank-screens"
            title="空白屏幕 vs. 成功渲染"
            question="生成结果真的渲染出来了吗？"
            description={
              <>
                6 个模型、每种格式 1,104 次生成。<br />
                按各家 SDK 自带渲染器的实际输出统计。
              </>
            }
            insight={
              <>
                OpenUI 在 {RUNS_PER_FORMAT.toLocaleString()} 次生成中只出现 {blankScreens.openui} 次
                空白屏幕，A2UI 为 {blankScreens.a2ui} 次，json-render 为 {blankScreens.jsonRender}{" "}
                次。
              </>
            }
            hideChartHead
          >
            <BlankScreensPanels models={ALL_MODELS} formats={FORMAT_ORDER} />
          </Section>

          <Section
            id="render-split"
            title="结构有效性 vs. 渲染成功率"
            question="输出是否有效？页面上是否有东西渲染出来？"
            description={
              <>
                有效：引用的每个组件都存在，且每项设置都是真实取值。渲染成功：页面上至少出现了内容。
                每种格式 1,104 次生成。
              </>
            }
            insight={
              <>OpenUI 两项均领先；A2UI 与 json-render 则各以一项换另一项。</>
            }
            hideChartHead
          >
            <RenderSplit models={ALL_MODELS} formats={FORMAT_ORDER} />
          </Section>

          <Section
            id="completion"
            title="各模型的结构有效性"
            question="组件图保持完整的频率有多高"
            description={
              <>
                只有不留悬空引用、不凭空捏造组件、且每项设置都有效时才通过。每个模型、每种格式各 184
                次生成。
              </>
            }
            insight={
              <>
                OpenUI 总体领先：{completionOver("openui").toFixed(1)}% 对 A2UI 的{" "}
                {completionOver("a2ui").toFixed(1)}%。领先幅度因模型而异，其中两次打平。
              </>
            }
            hideChartHead
          >
            <CompletionByModel
              models={ALL_MODELS}
              formats={FORMAT_ORDER}
              sub="由各格式自带 SDK 判定：组件图可解析、引用可解析并通过校验的生成。"
              note={null}
            />
          </Section>

          <Section
            id="cost"
            title="Token 消耗与成本"
            question="对 LLM 而言，JSON 和紧凑 UI 语言哪个生成起来更便宜？"
            description={
              <>
                46 块屏幕，<br />
                按各厂商牌价计价。
              </>
            }
            insight={
              <>
                OpenUI 用得更少，在所有可计价模型上便宜 {CHEAPER_LOW.toFixed(1)}–
                {CHEAPER_HIGH.toFixed(1)}×。
              </>
            }
            spacious
          >
            <TokenMatrix
              formats={FORMAT_ORDER}
              sub="单块屏幕的系统提示词 + 输出"
              note={null}
            />
            <CostPerPass
              models={ALL_MODELS}
              formats={FORMAT_ORDER}
              sub={`同样 ${BRIEFS} 块屏幕，按牌价计价`}
              note={null}
            />
          </Section>

          <Section
            id="speed"
            title="流式速度"
            question="一块屏幕要多久才能渲染出来"
            description={
              <>
                每块屏幕的平均输出量，<br />
                按每秒 50 个 Token 的解码速度折算。
              </>
            }
            insight="一块屏幕的流式时间大约缩短一半，因为要写的内容也大约只有一半。"
            hideChartHead
          >
            <SpeedTokens note={null} />
          </Section>

          <Section
            id="density"
            title="不同复杂度屏幕下的结构有效性"
            question="需求变多之后，有效性如何变化"
            description={
              <>
                46 份界面需求稿分布在 5 个复杂度档位，<br />
                每档约 9 份。
              </>
            }
            insight={
              <>
                屏幕越难，OpenUI 与 A2UI 仍保持在 90% 以上；json-render 则跌至{" "}
                {HARDEST_SCREENS.jsonRender.toFixed(0)}%。
              </>
            }
            hideChartHead
          >
            <CompletionByDensity models={ALL_MODELS} formats={FORMAT_ORDER} note={null} />
          </Section>
        </div>

        <div className={s.productionBand}>
          <div className={s.column}>
            <Section
              id="production"
              title="生产环境修复"
              question="在用户看到之前，有哪些问题已被修好"
              description={
                <>
                  基于真实生产数据：<br />
                  OpenUI Cloud 流量，而非基准测试运行。
                </>
              }
              insight={
                <>
                  只有 {production.userVisibleShare}% 的生成结果带着问题到达用户眼前。在校验失败的生成中，{repairedShare().toFixed(0)}% 通过增量编辑完成修复。
                </>
              }
              hideChartHead
            >
              <RepairFunnelFlow />
            </Section>
          </div>
        </div>

        <CloudCtaSection
          title="用 OpenUI Gateway 提升生成式 UI 的可靠性。"
          primary={{
            label: "获取 OpenUI Gateway",
            href: "https://console.thesys.dev/keys",
            external: true,
          }}
          secondary={{ label: "了解 Gateway", href: "/cloud/gateway" }}
        />
      </VizSkin>
    </main>
  );
}
