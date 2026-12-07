"use client";

import { SITE_NAV_LINKS } from "@/lib/site-nav-links";
import { ArrowUpRight } from "@phosphor-icons/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BevelButton } from "../Button/BevelButton";
import { FadedDither } from "../FadedDither/FadedDither";
import styles from "./LangShowcase.module.css";

/* The "framework for agent-driven interfaces" showcase: three agents as
   parallel panels, one open at a time. Each sits on the stages' Faded Dither,
   lightly tinted (from its Shiro; F1 from its answer's teal), and the open one shows the agent's
   answer on a white card. A panel without a recording yet shows an empty card.
   (The earlier live-HTML answers are parked in _saved/lang-showcase-live.) */

type Agent = {
  id: string;
  label: string;
  /* A Shiro mascot under /public, drawn as supplied: never recoloured. */
  mascot: string;
  mascotAlt: string;
  /* Where the panel's call to action goes, and what it says. */
  demo: string;
  cta?: string;
  /* playMs: how long the recording runs before holding its last frame. */
  answer?: { src: string; alt: string; width: number; height: number; playMs: number };
};

const AGENTS: Agent[] = [
  {
    id: "f1",
    label: "F1 AI Insights",
    mascot: "/docs-cn/openui/homepage/shiro/shiro-f1.svg",
    mascotAlt: "戴着赛车头盔的 Shiro",
    demo: SITE_NAV_LINKS.f1Dashboard.href,
    answer: {
      src: "/docs-cn/openui/homepage/agents/f1-answer.mp4",
      playMs: 10920,
      alt: "F1 智能体的回答：Antonelli 与 Russell 的积分、胜场与登台数对比，Mercedes 车手积分榜，以及后续追问。",
      width: 1100,
      height: 1183,
    },
  },
  {
    id: "travel",
    label: "旅行管家",
    mascot: "/docs-cn/openui/homepage/shiro/shiro-travel.svg",
    mascotAlt: "戴着渔夫帽的 Shiro",
    demo: SITE_NAV_LINKS.tripPlanner.href,
    answer: {
      src: "/docs-cn/openui/homepage/agents/travel-kyoto-november.mp4",
      playMs: 4680,
      alt: "旅行智能体的回答流式输出中：十一月去京都慢慢游，含寺庙与庭园推荐，以及三个可选的十一月出行时段。",
      width: 1100,
      height: 2138,
    },
  },
  {
    id: "intelligent-ui",
    label: "Intelligent UI",
    mascot: "/docs-cn/openui/homepage/shiro/shiro-woodworker.svg",
    mascotAlt: "木匠 Shiro",
    demo: SITE_NAV_LINKS.openIntelligentUi.href,
    answer: {
      src: "/docs-cn/openui/homepage/agents/ikea-kallax.mp4",
      playMs: 14250,
      alt: "Intelligent UI 的回答流式输出中：KALLAX 分步安装指南，附书架分解图，以及视图切换开关和分离零件的滑块。",
      width: 1100,
      height: 1200,
    },
  },
];

const HOLD_MS = 3000;

export function LangShowcase() {
  const [open, setOpen] = useState("f1");
  /* Counts openings, so a recording starts from its first frame each time its
     panel opens: the recordings play once and hold on their last frame. */
  const [plays, setPlays] = useState(0);
  /* The recordings load only once the band is on screen, so the first one
     plays where it can be seen rather than finishing above the fold. */
  const [seen, setSeen] = useState(false);
  const [inView, setInView] = useState(false);
  /* The panels take turns on their own while the band is on screen: each
     recording plays, holds its last frame for HOLD_MS, then the next panel
     opens. Hovering pauses that; picking a panel stops it for good. */
  const [auto, setAuto] = useState(true);
  const [hovering, setHovering] = useState(false);
  const startedAt = useRef(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setSeen(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.3 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // A panel's turn starts when it opens, or when the band first comes into view.
  useEffect(() => {
    if (seen) startedAt.current = Date.now();
  }, [seen, open, plays]);

  useEffect(() => {
    if (!auto || hovering || !inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const index = AGENTS.findIndex((agent) => agent.id === open);
    const turn = (AGENTS[index].answer?.playMs ?? 0) + HOLD_MS;
    const left = Math.max(HOLD_MS / 2, turn - (Date.now() - startedAt.current));
    const id = window.setTimeout(() => {
      setOpen(AGENTS[(index + 1) % AGENTS.length].id);
      setPlays((n) => n + 1);
    }, left);
    return () => window.clearTimeout(id);
  }, [auto, hovering, inView, open, plays]);

  return (
    <div
      ref={ref}
      className={styles.showcase}
      onPointerEnter={(event) => {
        // A touch has no "leave", so only a mouse pauses the rotation.
        if (event.pointerType === "mouse") setHovering(true);
      }}
      onPointerLeave={() => setHovering(false)}
    >
      {AGENTS.map((agent) => {
        const isOpen = open === agent.id;
        return (
          <section
            key={agent.id}
            className={`${styles.panel} ${isOpen ? styles.panelOpen : ""}`.trim()}
            data-agent={agent.id}
          >
            <FadedDither band="light" className={styles.dither} />
            <span className={styles.tint} aria-hidden="true" />

            <div className={styles.headRow}>
              <button
                type="button"
                className={styles.head}
                aria-expanded={isOpen}
                aria-controls={`agent-${agent.id}`}
                onClick={() => {
                  if (isOpen) return;
                  setAuto(false);
                  setOpen(agent.id);
                  setPlays((n) => n + 1);
                }}
              >
                <Image
                  className={styles.mascot}
                  src={agent.mascot}
                  alt={agent.mascotAlt}
                  width={64}
                  height={64}
                  unoptimized
                />
                <span className={styles.label}>{agent.label}</span>
              </button>
            </div>

            <div id={`agent-${agent.id}`} className={styles.card} aria-hidden={!isOpen}>
              {seen && isOpen && agent.answer && (
                <div className={styles.answerClip}>
                  {/* Remounting on each opening restarts the recording from its
                      first frame, served from the browser cache: no new download. */}
                  <video
                    key={plays}
                    className={styles.answer}
                    src={agent.answer.src}
                    aria-label={agent.answer.alt}
                    width={agent.answer.width}
                    height={agent.answer.height}
                    autoPlay
                    muted
                    playsInline
                    preload="auto"
                  />
                </div>
              )}
            </div>
            {isOpen && (
              <div className={styles.demo}>
                {/* Inverts with the theme: black on light pages, white on dark. */}
                <BevelButton
                  variant="primary"
                  href={agent.demo}
                  label={agent.cta ?? "查看演示"}
                  external
                  badge={<ArrowUpRight size={16} weight="bold" />}
                />
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
