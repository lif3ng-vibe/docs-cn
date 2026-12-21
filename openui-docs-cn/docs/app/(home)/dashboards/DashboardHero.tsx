"use client";

import { ArrowUp, Pause, Play, User, X } from "lucide-react";
import { type CSSProperties, type ReactNode, useRef, useState } from "react";
import gatewayStyles from "../cloud/gateway/page.module.css";
import { FadedDither } from "../components/FadedDither/FadedDither";
import {
  type ProofItem,
  RendererProofLine,
} from "../components/RendererProofLine/RendererProofLine";
import tabStyles from "../components/StreamingComparison/StreamingComparison.module.css";
import styles from "./DashboardHero.module.css";
import { SCENES, useLoop } from "./HeroScenes";
import { focus, pop } from "./story/motion";

/* The models beside the hero CTAs, in the homepage's "rendered in" line. */
const MODELS: ProofItem[] = [
  { name: "Anthropic", logo: "/docs-cn/openui/brand-icons/anthropic.svg", shimmer: "#d97757" },
  { name: "Gemini", logo: "/docs-cn/openui/brand-icons/gemini.svg", shimmer: "#4285f4" },
  { name: "OpenAI", logo: "/docs-cn/openui/brand-icons/openai.svg", shimmer: "#10a37f", large: true },
  { name: "DeepSeek", logo: "/docs-cn/openui/brand-icons/deepseek.svg", shimmer: "#4d6bfe" },
];

export function ModelProof() {
  return (
    <RendererProofLine
      lead="由以下模型生成"
      items={MODELS}
      href="/cloud/gateway/models"
      more="以及数百款其他模型"
      logosOnly
    />
  );
}

/* ---------- Hero: four use cases, each where it lives in a product ---------- */

const CASES = [
  {
    id: "finance",
    label: "财务",
    form: "chat",
    notch: "你的智能体",
    where: "作为聊天中的一句回答",
  },
  { id: "sales", label: "销售", form: "page", notch: "你的应用", where: "作为仪表盘页面" },
  {
    id: "support",
    label: "客服",
    form: "copilot",
    notch: "你的 Copilot",
    where: "在 Copilot 旁边",
  },
  {
    id: "logistics",
    label: "物流",
    form: "mobile",
    notch: "你的应用",
    where: "在移动应用里",
  },
] as const;

/* A turn in the copilot thread: who is speaking, in small caps above the
   bubble, in place of an avatar. */
function Said({
  who,
  style,
  children,
}: {
  who: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <span className={styles.said} style={style}>
      <span className={styles.saidWho}>{who}</span>
      {children}
    </span>
  );
}

/* The user's question, drawn like the homepage comparison's prompt: a plain
   tinted bubble. */
function Ask({
  text,
  style,
  avatar = false,
}: {
  text: string;
  style?: CSSProperties;
  /* A user avatar to the bubble's left. */
  avatar?: boolean;
}) {
  if (!avatar)
    return (
      <span className={styles.ask} style={style}>
        {text}
      </span>
    );
  return (
    <span className={styles.askRow} style={style}>
      <i>
        <User />
      </i>
      <span className={styles.ask}>{text}</span>
    </span>
  );
}

/* The assistant's answer: a white bubble on a hairline. */
function Reply({ text }: { text: string }) {
  return <span className={styles.reply}>{text}</span>;
}

export function DashboardHeroStage() {
  const host = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const item = CASES[active];
  const go = (index: number) => {
    setActive(index);
    // On narrow screens the tab row scrolls; bring the opened tab to the middle.
    const tab = tabRefs.current[index];
    const row = tab?.parentElement;
    if (tab && row && row.scrollWidth > row.clientWidth)
      row.scrollTo({
        left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2,
        behavior: "smooth",
      });
  };
  const T = useLoop(item.id, host);
  const Scene = SCENES[item.id];
  const notch = <span className={styles.notch}>{item.notch}</span>;
  return (
    <div
      ref={host}
      className={tabStyles.tabsHost}
      // The active tab's fill drives rotation; pausing holds it.
      style={{ "--tab-fill-play": paused ? "paused" : "running" } as CSSProperties}
    >
      <div
        className={`${gatewayStyles.heroArtSpace} ${styles.stage}`}
        role="img"
        aria-label={`由产品自身组件构建的实时${item.label}仪表盘，${item.where}`}
      >
        <FadedDither band="light" className={gatewayStyles.heroShader} />
        <div className={gatewayStyles.heroArtwork}>
          <div className={styles.scene} data-form={item.form} aria-hidden="true">
            {item.form === "mobile" ? (
              <div className={styles.phone}>
                <div className={styles.phoneScreen}>
                  {notch}
                  <Scene
                    T={T}
                    ask={<Ask text="今天的配送情况怎么样？" style={pop(T, 0.05)} avatar />}
                  />
                </div>
              </div>
            ) : (
              <div className={styles.device}>
                <div className={styles.screen}>
                  {notch}
                  {item.form === "page" ? <Scene T={T} /> : null}
                  {item.form === "copilot" ? (
                    <div className={styles.split}>
                      <div className={styles.pane}>
                        <Scene T={T} />
                      </div>
                      <aside className={styles.copilot}>
                        <span className={styles.copilotHead}>
                          Copilot
                          <X />
                        </span>
                        <div className={styles.thread}>
                          <Said who="用户" style={pop(T, 0.2)}>
                            <Ask text="我们在哪些地方没有达成 SLA？" />
                          </Said>
                          <Said who="助手" style={focus(T, 0.55)}>
                            <Reply text="主要是下午 6 点之后的紧急账单工单。我已把它们加到你的看板里。" />
                          </Said>
                        </div>
                        <span className={styles.composer}>
                          要求修改
                          <i>
                            <ArrowUp />
                          </i>
                        </span>
                      </aside>
                    </div>
                  ) : null}
                  {item.form === "chat" ? (
                    <>
                      <div className={styles.turn}>
                        <Ask
                          text="本季度的预算执行情况怎么样？"
                          style={pop(T, 0.05)}
                          avatar
                        />
                      </div>
                      <div className={styles.answer}>
                        <Scene T={Math.max(0, T - 0.5)} />
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* The homepage comparison's toggle: stops the tabs rotating, while the
          open scene keeps playing. */}
      <button
        type="button"
        className={`${tabStyles.playToggle} ${styles.playToggle}`}
        aria-label={paused ? "继续轮播用例" : "停止轮播用例"}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? (
          <Play size={12} strokeWidth={0} fill="currentColor" aria-hidden="true" />
        ) : (
          <Pause size={12} strokeWidth={0} fill="currentColor" aria-hidden="true" />
        )}
      </button>
      <div className={`${tabStyles.tabsBar} ${styles.tabsBar}`}>
        <div className={tabStyles.tabs} role="tablist" aria-label="用例">
          {CASES.map((c, i) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={i === active}
              ref={(node) => {
                tabRefs.current[i] = node;
              }}
              className={`${tabStyles.tab} ${i === active ? tabStyles.tabActive : ""}`.trim()}
              onClick={() => go(i)}
              // The active tab's fill (the only animation on these buttons) ran out.
              onAnimationEnd={() => go((i + 1) % CASES.length)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
