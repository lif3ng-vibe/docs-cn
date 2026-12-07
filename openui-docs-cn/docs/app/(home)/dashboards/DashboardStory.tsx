"use client";

import {
  Blocks,
  ChevronLeft,
  ChevronRight,
  Database,
  Pause,
  PencilLine,
  Play,
  RefreshCw,
  SquareFunction,
} from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "./DashboardStory.module.css";
import page from "./page.module.css";
import type { LookId } from "./story/Dashboard";
import { FILM_LENGTH, FILM_STEPS, Film } from "./story/Film";

/* One request, step by step. The film above the steps plays the same request
   through: the query and its missing endpoint, the generated script, the live
   trend refreshing, a theme switch, and a one-chart edit. Each step's progress
   rule tracks the film's clock, and choosing a step jumps the film to it. */
const POINTS = [
  {
    id: "fetch",
    Icon: Database,
    title: "实时数据",
    description: "仪表盘通过你的工具查询你的 API。模型只负责写查询。",
  },
  {
    id: "transform",
    Icon: SquareFunction,
    title: "计算字段",
    description: "缺一个指标？生成的脚本会在安全的解释器里把它算出来。",
  },
  {
    id: "refresh",
    Icon: RefreshCw,
    title: "自动刷新",
    description: "筛选和刷新把新数据装进同一套布局，不会重新生成任何东西。",
  },
  {
    id: "components",
    Icon: Blocks,
    title: "贴合品牌",
    description: "每张图表、每个表格和筛选器，都是你设计系统里的组件。",
  },
  {
    id: "edit",
    Icon: PencilLine,
    title: "定点编辑",
    description: "让它加一张新图表或一个筛选器，只有那一处会变，其余原样不动。",
  },
];

/* Reduced motion rests on this moment until the reader presses play: the
   query read for its data, with the missing endpoint marked. */
const STILL = 7.4;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const readReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;
const subscribeReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/* Five points under one film, advancing with its clock. The film plays only
   while the stage is on screen and not paused. */
export function DashboardStory() {
  const stage = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  /* A reader's own swipe holds the rail where they put it for a few seconds. */
  const railHeldUntil = useRef(0);
  const [time, setTime] = useState(0);
  const [started, setStarted] = useState(false);
  const [look, setLook] = useState<LookId | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    readReducedMotion,
    () => false,
  );
  const [pausedChoice, setPausedChoice] = useState<boolean | null>(null);
  const paused = pausedChoice ?? reducedMotion;
  const [visible, setVisible] = useState(false);
  const running = visible && !paused;
  const T = reducedMotion && !started ? STILL : time;
  const active = FILM_STEPS.findIndex((step) => T < step.start + step.length);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.35,
    });
    if (stage.current) observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      // Cap the step so a background tab doesn't jump the film forward.
      const dt = last === null ? 0 : Math.min(0.1, (now - last) / 1000);
      last = now;
      setTime((t) => (t + dt) % FILM_LENGTH);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  /* Below desktop the points are a swipeable rail. Keep the active point in
     view as the film advances, unless the reader is scrolling it themselves. */
  useEffect(() => {
    const list = rail.current;
    const item = list?.children[active] as HTMLElement | undefined;
    if (!list || !item || !visible || list.scrollWidth <= list.clientWidth) return;
    if (Date.now() < railHeldUntil.current) return;
    const inset = parseFloat(getComputedStyle(list).scrollPaddingLeft) || 0;
    list.scrollTo({ left: item.offsetLeft - inset, behavior: reducedMotion ? "auto" : "smooth" });
  }, [active, visible, reducedMotion]);

  const holdRail = () => {
    railHeldUntil.current = Date.now() + 5000;
  };

  /* Jump to a step and play it from its start. */
  const goTo = (index: number) => {
    setTime(FILM_STEPS[index].start);
    setStarted(true);
    setLook(null);
    setPausedChoice(false);
  };

  return (
    <section
      className={`${page.section} ${page.sectionWide} ${page.afterHero}`}
      aria-labelledby="dashboard-story-title"
    >
      <div className={page.container}>
        <div className={page.lockup}>
          <h2 id="dashboard-story-title" className={page.heading}>
            只需问一次。
            <br className={page.phoneBreak} /> 仪表盘自己会跟上。
          </h2>
          <p className={page.lead}>
            仪表盘查询你的 API，算出缺失的部分，并用你自己的组件渲染。
          </p>
        </div>

        <div className={styles.stage} ref={stage}>
          <div className={styles.scene} data-scene={POINTS[active].id}>
            <Film
              T={T}
              look={look}
              onLook={(next) => {
                // Picking a theme holds the film on it.
                setLook(next);
                setPausedChoice(true);
              }}
            />
          </div>
          <button
            type="button"
            className={styles.toggle}
            onClick={() => {
              if (paused) {
                if (reducedMotion && !started) {
                  setTime(STILL);
                  setStarted(true);
                }
                setLook(null);
              }
              setPausedChoice(!paused);
            }}
            aria-label={paused ? "播放" : "暂停"}
          >
            {paused ? (
              <Play size={14} strokeWidth={2.25} />
            ) : (
              <Pause size={14} strokeWidth={2.25} />
            )}
          </button>
        </div>

        {/* Phones: the film's progress as one segment per step. */}
        <span className={styles.stepSegs} aria-hidden="true">
          {POINTS.map(({ id }, index) => {
            const step = FILM_STEPS[index];
            const seg =
              index < active
                ? 1
                : index > active
                  ? 0
                  : Math.min(1, Math.max(0, (T - step.start) / step.length));
            return (
              <span key={id} className={styles.stepSeg}>
                <span style={{ transform: `scaleX(${seg})` }} />
              </span>
            );
          })}
        </span>

        <ol
          className={styles.points}
          ref={rail}
          onPointerDown={holdRail}
          onTouchStart={holdRail}
          onWheel={holdRail}
        >
          {POINTS.map(({ id, Icon, title, description }, index) => {
            const step = FILM_STEPS[index];
            const progress =
              index === active ? Math.min(1, Math.max(0, (T - step.start) / step.length)) : 0;
            return (
              <li key={id} className={styles.point} data-active={index === active || undefined}>
                <button
                  type="button"
                  className={styles.pointButton}
                  aria-current={index === active ? "step" : undefined}
                  onClick={() => goTo(index)}
                >
                  <span className={styles.track} aria-hidden="true">
                    <span className={styles.fill} style={{ transform: `scaleX(${progress})` }} />
                  </span>
                  <Icon
                    className={styles.pointIcon}
                    size={20}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className={styles.pointTitle}>{title}</span>
                  <span className={styles.pointDescription}>{description}</span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Phones show one point at a time; these step through them. */}
        <div className={styles.stepNav}>
          <button
            type="button"
            className={styles.stepNavButton}
            aria-label="上一步"
            onClick={() => goTo((active + POINTS.length - 1) % POINTS.length)}
          >
            <ChevronLeft size={16} strokeWidth={2.25} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={styles.stepNavButton}
            aria-label="下一步"
            onClick={() => goTo((active + 1) % POINTS.length)}
          >
            <ChevronRight size={16} strokeWidth={2.25} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
