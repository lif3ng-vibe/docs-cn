"use client";

import { useState } from "react";
import styles from "./intelligent-ui-demo.module.css";

const MODES = {
  render: {
    label: "首次渲染",
    note: "模型写 DIL，服务器编译它，客户端运行程序并绘制原生组件。",
  },
  interaction: {
    label: "交互",
    note: "用户事件以回调的形式回到 worker。状态更新和 UI 操作都留在客户端，没有模型调用。",
  },
} as const;

type Mode = keyof typeof MODES;

export function ArchitectureDiagram() {
  const [mode, setMode] = useState<Mode>("render");
  const render = mode === "render";

  return (
    <figure
      className={`${styles.card} not-prose`}
      aria-label="ChatGPT Intelligent UI 架构：模型写 DIL，后端服务器把它编译成 JavaScript 和 JSON，客户端的沙箱化运行时执行程序，原生渲染器绘制结果。用户事件以回调形式返回运行时，不经过模型调用。"
    >
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>架构</p>
          <p className={styles.title}>ChatGPT Intelligent UI 内部</p>
          <p className={styles.subtitle}>模型生成，服务端编译，客户端执行。</p>
        </div>
        <div className={styles.segmented} role="group" aria-label="查看路径">
          {(Object.keys(MODES) as Mode[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={mode === key}
              onClick={() => setMode(key)}
            >
              {MODES[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.arch} data-mode={mode}>
        <section className={styles.zone} data-on={render}>
          <span className={styles.zoneLabel}>模型</span>
          <div className={styles.archCard}>
            <span className={styles.archTitle}>推理格式</span>
            <pre className={styles.archCode}>
              <span className={styles.dim}>## </span>Team plan{"\n"}
              <span className={styles["tok-tag"]}>&lt;slider</span> …{" "}
              <span className={styles["tok-tag"]}>/&gt;</span>
              {"\n"}DIL.<span className={styles["tok-attr"]}>useState</span>(8)
            </pre>
            <span className={styles.archNote}>DIL：Markdown · JSX · JS</span>
          </div>
        </section>

        <Connector label="DIL" on={render} />

        <section className={styles.zone} data-on={render}>
          <span className={styles.zoneLabel}>后端服务器</span>
          <div className={styles.archCard}>
            <span className={styles.archTitle}>服务端编译</span>
            <ul className={styles.archList}>
              <li>修复部分输出</li>
              <li>校验属性</li>
              <li>把文本移入常量表</li>
            </ul>
            <span className={styles.chips}>
              <span className={styles.chip}>JS 程序</span>
              <span className={styles.chip}>JSON 数据</span>
            </span>
          </div>
        </section>

        <Connector label="JS + JSON" on={render} />

        <section className={styles.zone} data-on="true" data-wide="true">
          <span className={styles.zoneLabel}>
            用户客户端 <span className={styles.zoneMeta}>ChatGPT 网页版</span>
          </span>
          <div className={styles.client}>
            <div className={styles.archCard}>
              <span className={styles.archTitle}>客户端运行时</span>
              <span className={styles.archNote}>沙箱化 iframe + Web Worker</span>
              <code className={styles.archState}>seats = {render ? 8 : 9}</code>
              <ul className={styles.archList}>
                <li>运行程序</li>
                <li>保存状态，对比树差异</li>
              </ul>
            </div>

            <Connector label="UI 操作" on />

            <div className={styles.archCard}>
              <span className={styles.archTitle}>渲染</span>
              <span className={styles.archNote}>ChatGPT 的原生组件</span>
              <span className={styles.miniWidget}>
                <span className={styles.miniTitle}>团队方案估价</span>
                <span className={styles.miniPrice}>
                  {render ? "$232" : "$261"}
                  <span>/mo</span>
                </span>
                <span className={styles.miniTrack}>
                  <span style={{ width: render ? "14%" : "16%" }} />
                </span>
              </span>
            </div>

            <div className={styles.loop} data-on={!render} aria-hidden="true">
              <span className={styles.loopLabel}>用户事件 → 回调</span>
            </div>
          </div>
        </section>

        <section className={styles.catalog}>
          <span className={styles.catalogTitle}>设计系统与组件目录</span>
          <span className={styles.catalogNote}>组件、属性与设计 token</span>
          <span className={styles.catalogUses}>
            <span data-on={render}>模型从中选择</span>
            <span data-on={render}>编译器以它为准校验</span>
            <span data-on="true">渲染器用它绘制</span>
          </span>
        </section>
      </div>

      <p className={styles.archFooter} aria-live="polite">
        <span className={styles.archFooterDot} />
        {MODES[mode].note}
      </p>
    </figure>
  );
}

function Connector({ label, on }: { label: string; on: boolean }) {
  return (
    <div className={styles.archConnector} data-on={on} aria-hidden="true">
      <span className={styles.archConnectorLabel}>{label}</span>
      <span className={styles.archConnectorLine} />
    </div>
  );
}
