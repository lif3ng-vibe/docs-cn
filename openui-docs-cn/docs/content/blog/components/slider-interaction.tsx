"use client";

import { useState } from "react";
import styles from "./intelligent-ui-demo.module.css";

const PRICE = 29;
const fmt = (n: number) => `$${n.toLocaleString("en-US")}`;

export function SliderInteraction() {
  // Start on the example from the text: the slider has just moved from 8 to 9.
  const [seats, setSeats] = useState(9);
  const [previous, setPrevious] = useState(8);
  const [interactions, setInteractions] = useState(0);

  const onChange = (next: number) => {
    if (next === seats) return;
    setPrevious(seats);
    setSeats(next);
    setInteractions((n) => n + 1);
  };

  const price = seats * PRICE;

  return (
    <figure
      className={`${styles.card} not-prose`}
      aria-label="交互示意：拖动滑块会向沙箱化的 worker 发送一个回调，worker 更新状态并把 UI 操作发回页面。全程没有模型调用。"
    >
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>本地交互</p>
          <p className={styles.title}>拖动滑块时会发生什么</p>
          <p className={styles.subtitle}>
            拖动它。worker 更新状态并送回操作，不调用模型。
          </p>
        </div>
      </div>

      <div className={styles.flow}>
        <section className={styles.stage}>
          <div className={styles.stageHead}>
            <span className={styles.stageLabel}>ChatGPT 页面</span>
            <span className={styles.badge}>原生渲染器</span>
          </div>
          <div className={styles.widget}>
            <span className={styles.widgetTitle}>团队方案估价</span>
            <span className={styles.widgetPrice}>
              <span key={price} className={styles.flash}>
                {fmt(price)}
              </span>
              <span className={styles.widgetUnit}>/mo</span>
            </span>
            <label className={styles.widgetSeats} htmlFor="seat-slider">
              {seats} 个席位
            </label>
            <input
              id="seat-slider"
              className={styles.range}
              type="range"
              min={1}
              max={50}
              value={seats}
              onChange={(e) => onChange(Number(e.target.value))}
              style={{ "--fill": `${((seats - 1) / 49) * 100}%` } as React.CSSProperties}
            />
          </div>
        </section>

        <div className={styles.wires} aria-hidden="true">
          <div className={styles.wire} data-dir="out">
            <span className={styles.wireLabel}>
              回调 <span className={styles.mono}>fn#1({seats})</span>
            </span>
            <span className={styles.wireLine}>
              <span key={`out-${interactions}`} className={styles.pulse} />
            </span>
          </div>
          <div className={styles.wire} data-dir="back">
            <span className={styles.wireLine}>
              <span key={`back-${interactions}`} className={styles.pulse} />
            </span>
            <span className={styles.wireLabel}>UI 操作</span>
          </div>
        </div>

        <section className={styles.stage}>
          <div className={styles.stageHead}>
            <span className={styles.stageLabel}>沙箱化 worker</span>
            <span className={styles.badge}>运行程序</span>
          </div>
          <div className={styles.worker} key={interactions}>
            <div className={styles.workerBlock}>
              <span className={styles.workerHeading}>状态</span>
              <code className={styles.workerLine}>
                <span className={styles["tok-tag"]}>setSeats</span>({seats})
              </code>
              <code className={styles.workerLine}>
                seats <span className={styles.dim}>{previous} →</span> {seats}
              </code>
              <code className={styles.workerLine}>
                price <span className={styles.dim}>{seats} × $29 =</span> {fmt(price)}
              </code>
            </div>
            <div className={styles.workerBlock}>
              <span className={styles.workerHeading}>随后</span>
              <span className={styles.workerText}>重新渲染组件</span>
              <span className={styles.workerText}>把新树与前一棵树比较</span>
              <span className={styles.workerText}>
                把差异作为更新操作返回
              </span>
            </div>
          </div>
        </section>
      </div>

      <div className={styles.counters}>
        <span>
          交互次数 <strong>{interactions}</strong>
        </span>
        <span>
          模型调用 <strong data-tone="accent">0</strong>
        </span>
      </div>
    </figure>
  );
}
