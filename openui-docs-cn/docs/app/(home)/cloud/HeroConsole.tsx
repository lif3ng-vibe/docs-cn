"use client";

import {
  Activity,
  ArrowDownWideNarrow,
  ArrowUp,
  Blocks,
  Bot,
  Bug,
  ChartColumn,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileCode,
  Gauge,
  House,
  KeyRound,
  LayoutGrid,
  MessageSquareText,
  MessagesSquare,
  Pause,
  Play,
  ReceiptText,
  Settings,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";
import { type ComponentType, type CSSProperties, useState } from "react";
import { FadedDither } from "../components/FadedDither/FadedDither";
import tabStyles from "../components/StreamingComparison/StreamingComparison.module.css";
import dash from "../dashboards/DashboardHero.module.css";
import story from "../dashboards/DashboardStory.module.css";
import { type ErrorsFilter, ErrorsNav } from "./ErrorsNav";
import gatewayStyles from "./gateway/page.module.css";
import styles from "./HeroConsole.module.css";
import { MonitorDashboard } from "./MonitorDashboard";
import { MonitorEvents } from "./MonitorEvents";

/* The hero: the OpenUI Cloud console in the dashboards hero's device, on
   one tab at a time, in the order the page tells it. Monitor finds the
   errors, Autofix repairs most of them as they stream, Debug takes what it
   couldn't fix and the cause behind the ones it did. Every count on the
   three tabs comes from the same 3,382 errors in 30 days. */

const STEPS = [
  {
    id: "monitor",
    label: "Monitor",
    icon: Activity,
    lead: "每一次生成，都在生产环境渲染时接受校验",
    point: "监控每一个错误",
  },
  {
    id: "autofix",
    label: "Autofix",
    icon: Wrench,
    lead: "破损的输出，在流式过程中就地修复",
    point: "随流式输出自动修复",
  },
  {
    id: "debug",
    label: "Debug",
    icon: Bug,
    lead: "Autofix 修不好的，以及其余为何出错",
    point: "排查底层问题",
  },
] as const;

type StepId = (typeof STEPS)[number]["id"];

/* ---------- The numbers the Debug view shares with the page ---------- */

const ERRORS = 3_382;
const FIXED = 2_153;
const UNFIXED = ERRORS - FIXED;

const n = (value: number) => value.toLocaleString("en-US");

/* The five errors behind every count: how many, and how many Autofix fixed.
   They sum to ERRORS and FIXED. */
const ISSUES = [
  {
    code: "unknown-component",
    message: "组件库中没有 PhotoGallery",
    cause: "提示词仍在使用 PhotoGallery",
    fix: "在提示词中把 PhotoGallery 换成 Carousel",
    total: 1_236,
    fixed: 1_226,
  },
  {
    code: "truncated-stream",
    message: "流在语句中途结束",
    cause: "长途行程超出 max_tokens 限制",
    fix: "为长途行程调高 max_tokens",
    total: 1_208,
    fixed: 0,
  },
  {
    code: "missing-prop",
    message: "Card 缺少必需的 title",
    cause: "酒店没有名称时，Card 会丢失标题",
    fix: "酒店没有名称时回退为城市名",
    total: 452,
    fixed: 447,
  },
  {
    code: "type-mismatch",
    message: "BarChart 的数据是字符串，不是数字",
    cause: "图表数值以字符串形式传入",
    fix: "以数字形式发送图表数值",
    total: 280,
    fixed: 277,
  },
  {
    code: "orphaned",
    message: "f1、f2 已定义但从未放置",
    cause: "筛选器已声明但从未放置",
    fix: "把已声明的筛选器放进布局",
    total: 206,
    fixed: 203,
  },
];

/* The open fix's evidence: each a figure and what it shows. */
const EVIDENCE = [
  { value: "1,186 / 1,236", label: "在上下文中包含第 19 行" },
  { value: "11 月 12 日", label: "自 v2.4 发布起出现" },
  { value: "3 / 3", label: "个模型，均匀分布" },
];

/* The Debug view's filters, which sit in the Errors header beside the
   range: everything, what Autofix couldn't fix, and what it fixed. */
const DEBUG_FILTERS: ErrorsFilter[] = [
  { label: "全部", count: String(ISSUES.length) },
  { label: "未修复", count: n(UNFIXED), tone: "error" },
  { label: "Autofix 已修复", count: n(FIXED), tone: "ok" },
];

/* ---------- Pieces ---------- */

function Code({ children }: { children: string }) {
  return <code className={styles.code}>{children}</code>;
}

function Split({ fixed, total }: { fixed: number; total: number }) {
  return (
    <span className={styles.split}>
      {fixed ? <i data-tone="ok" style={{ flexGrow: fixed }} /> : null}
      <i data-tone="error" style={{ flexGrow: total - fixed }} />
    </span>
  );
}

/* The Debug view, solution first: on the left the fixes, the one that
   closes the most errors first; on the right the open one, with what to do
   on top, then an AI summary of why, the evidence, and the change itself. */
function Debug() {
  const open = ISSUES[0];
  return (
    <>
      <div className={styles.debug}>
        <div className={`${styles.card} ${styles.issues}`}>
          {/* The list's title, and how it's ordered: most errors first. */}
          <div className={styles.listHead}>
            <span className={styles.listTitle}>建议修复</span>
            <span className={styles.sort}>
              <ArrowDownWideNarrow />
              错误最多
              <ChevronDown />
            </span>
          </div>
          {ISSUES.map((issue, i) => (
            <div key={issue.code} className={styles.issue} data-open={i === 0}>
              <span className={styles.issueCause}>{issue.fix}</span>
              <span className={styles.issueMeta}>
                <Code>{issue.code}</Code>
                {n(issue.total)} 个错误
              </span>
            </div>
          ))}
        </div>

        <div className={`${styles.card} ${styles.detail}`}>
          {/* The head: the fix, what it acts on and how much, and the one
              action. */}
          <div className={styles.detailHead}>
            <div className={styles.detailHeading}>
              <span className={styles.detailTitle}>{open.fix}</span>
              <span className={styles.detailMeta}>
                <Code>{open.code}</Code>
                <span className={styles.trend}>
                  <ArrowUp />
                  上升
                </span>
              </span>
            </div>
            <span className={styles.button} data-primary="true">
              <Bot />
              用智能体修复
            </span>
          </div>

          {/* The fix's views: Overview open, the rest with their counts. */}
          <div className={styles.detailTabs}>
            <span data-active="true">概览</span>
            <span>
              事件 <i>{n(open.total)}</i>
            </span>
            <span>
              会话 <i>{n(open.total - open.fixed)}</i>
            </span>
            <span>活动</span>
          </div>

          {/* What users saw, then why, with the figure that shows it. */}
          <div className={styles.summary}>
            <span className={styles.summaryHead}>
              <Sparkles />
              AI 摘要
            </span>
            <p>
              用户看到的酒店卡片，画廊是空的。你的系统提示词在示例中仍在使用
              PhotoGallery，但 v2.4 已将它从你的组件库中移除。Autofix 已 {n(open.fixed)}{" "}
              次替换为 Carousel；仍有 {n(open.total - open.fixed)} 张破损卡片到达用户。
            </p>
          </div>

          {/* How much it costs: the count and its share, then how much of it
              Autofix caught and how much reached users. */}
          <section className={styles.section}>
            <span className={styles.label}>影响</span>
            <div className={styles.impact}>
              <span className={styles.impactHead}>
                <span>
                  <b>{n(open.total)}</b> 次失败 · 占全部请求的{" "}
                  {((open.total / 48_320) * 100).toFixed(1)}% · 自 11 月 12 日起
                </span>
                <span className={styles.impactKey}>
                  <span>
                    <i data-tone="ok" />
                    {n(open.fixed)} 个由 Autofix 修复
                  </span>
                  <span>
                    <i data-tone="error" />
                    {n(open.total - open.fixed)} 个到达用户
                  </span>
                </span>
              </span>
              <Split fixed={open.fixed} total={open.total} />
            </div>
          </section>

          {/* Why we think so: three figures in one strip. */}
          <section className={styles.section}>
            <span className={styles.label}>证据</span>
            <div className={styles.evidence}>
              {EVIDENCE.map((e) => (
                <span key={e.label}>
                  <b>{e.value}</b>
                  {e.label}
                </span>
              ))}
            </div>
          </section>

          {/* The change: the prompt's example, line for line. */}
          <section className={styles.section}>
            <span className={styles.label}>修复</span>
            <div className={styles.frame}>
              <span className={styles.frameHead}>
                <FileCode />
                prompts/hotel-search.md
              </span>
              <pre>
                <span>
                  <em>18</em>用 Card 展示每家酒店及其名称。
                </span>
                <span data-line="removed">
                  <em>19</em>在卡片上方放置 PhotoGallery(images)。
                </span>
                <span data-line="added">
                  <em>19</em>在卡片上方放置 Carousel(images)。
                </span>
                <span>
                  <em>20</em>价格放在卡片的页脚。
                </span>
              </pre>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

/* The sidebar, in hairline-split groups without labels: Home, the app's
   pages with Errors open, billing, then the organization. */
const NAV: ([ComponentType, string] | null)[] = [
  [House, "首页"],
  null,
  [ChartColumn, "活动"],
  [Activity, "Errors"],
  [MessagesSquare, "会话"],
  [MessageSquareText, "标注"],
  null,
  [CreditCard, "额度"],
  [Gauge, "限额"],
  [Blocks, "自带密钥"],
  [ReceiptText, "套餐与账单"],
  null,
  [Settings, "组织"],
  [KeyRound, "API 密钥"],
  [LayoutGrid, "应用"],
  [Users, "成员"],
];

const PANELS: Partial<Record<StepId, ComponentType>> = {
  debug: Debug,
};

/* ---------- The stage ---------- */

export function HeroConsole() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const step = STEPS[active];
  const Panel = PANELS[step.id];
  const go = (index: number) => setActive(index);
  return (
    <div
      className={`${tabStyles.tabsHost} ${styles.host}`}
      style={{ "--step-play": paused ? "paused" : "running" } as CSSProperties}
    >
      <div className={styles.stageWrap}>
        <div
          className={`${gatewayStyles.heroArtSpace} ${dash.stage} ${styles.stage}`}
          role="img"
          aria-label={`OpenUI Cloud 控制台的 ${step.label} 标签页：${step.lead.toLowerCase()}`}
        >
          <FadedDither band="light" className={`${gatewayStyles.heroShader} ${styles.shader}`} />
          <div className={gatewayStyles.heroArtwork}>
            <div className={`${dash.scene} ${styles.scene}`} aria-hidden="true">
              <div className={`${dash.device} ${styles.device}`}>
                <div className={`${dash.screen} ${styles.console}`}>
                  <aside className={styles.side}>
                    {/* The console's own header: Shiro and the app's name. */}
                    <span className={styles.brand}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/docs-cn/openui/shiro-logo.svg" alt="" />
                      <span className={styles.switcher}>我的 AI 应用</span>
                    </span>
                    <nav className={styles.nav}>
                      {NAV.map((item, i) =>
                        item ? (
                          <span
                            key={item[1]}
                            className={styles.navItem}
                            data-active={item[1] === "Errors"}
                          >
                            {(() => {
                              const Icon = item[0];
                              return <Icon />;
                            })()}
                            {item[1]}
                          </span>
                        ) : (
                          <span key={`rule-${i}`} className={styles.navRule} />
                        ),
                      )}
                    </nav>
                  </aside>
                  {/* Monitor is the Monitor Dashboard card's events view and
                      Autofix the Autofix SDK card's dashboard; Debug is drawn
                      here. */}
                  <div className={styles.main}>
                    <ErrorsNav
                      active={active}
                      filters={step.id === "debug" ? DEBUG_FILTERS : undefined}
                      className={styles.errorsNav}
                    />
                    {step.id === "monitor" ? (
                      <div key={step.id} className={styles.embed}>
                        <MonitorEvents bare />
                      </div>
                    ) : step.id === "autofix" ? (
                      <div key={step.id} className={styles.embed}>
                        <MonitorDashboard bare />
                      </div>
                    ) : (
                      <div key={step.id} className={styles.body}>
                        {Panel ? <Panel /> : null}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <button
          type="button"
          className={`${tabStyles.playToggle} ${dash.playToggle}`}
          aria-label={paused ? "恢复轮换步骤" : "暂停轮换步骤"}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? (
            <Play size={12} strokeWidth={0} fill="currentColor" aria-hidden="true" />
          ) : (
            <Pause size={12} strokeWidth={0} fill="currentColor" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* The dashboards page's step strip: one point per tab, each under a
          progress rule that runs while its tab is open and moves the console
          on when it fills. Phones show the open point under three segments. */}
      <span className={`${story.stepSegs} ${styles.segs}`} aria-hidden="true">
        {STEPS.map((s, i) => (
          <span key={s.id} className={story.stepSeg}>
            {i < active ? <span className={styles.done} /> : null}
            {i === active ? <span key={`seg-${active}`} className={styles.run} /> : null}
          </span>
        ))}
      </span>
      <ol className={`${story.points} ${styles.points}`}>
        {STEPS.map((s, i) => (
          <li key={s.id} className={story.point} data-active={i === active || undefined}>
            <button
              type="button"
              className={story.pointButton}
              aria-current={i === active ? "step" : undefined}
              onClick={() => go(i)}
            >
              <span className={story.track} aria-hidden="true">
                {i === active ? (
                  <span
                    key={`fill-${active}`}
                    className={`${story.fill} ${styles.run}`}
                    onAnimationEnd={() => go((i + 1) % STEPS.length)}
                  />
                ) : null}
              </span>
              <span className={styles.pointRow}>
                <s.icon
                  className={`${story.pointIcon} ${styles.pointIcon}`}
                  size={20}
                  strokeWidth={2.25}
                  aria-hidden="true"
                />
                <span className={`${story.pointTitle} ${styles.pointTitle}`}>{s.point}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      {/* Phones show one step at a time; these step through them, as on
          the Dashboards page. */}
      <div className={story.stepNav}>
        <button
          type="button"
          className={story.stepNavButton}
          aria-label="上一步"
          onClick={() => go((active + STEPS.length - 1) % STEPS.length)}
        >
          <ChevronLeft size={16} strokeWidth={2.25} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={story.stepNavButton}
          aria-label="下一步"
          onClick={() => go((active + 1) % STEPS.length)}
        >
          <ChevronRight size={16} strokeWidth={2.25} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/* The Debug tab on its own, for the Debug section's card: the console's
   main column without the sidebar, set a size down. */
export function DebugBoard() {
  return (
    <div className={`${styles.console} ${styles.board}`}>
      <div className={styles.main}>
        <ErrorsNav active={2} filters={DEBUG_FILTERS} className={styles.errorsNav} />
        <div className={styles.body}>
          <Debug />
        </div>
      </div>
    </div>
  );
}
