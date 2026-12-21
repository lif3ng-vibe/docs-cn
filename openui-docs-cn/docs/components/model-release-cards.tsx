import { ArrowUpRight, ChartLineUp, DownloadSimple } from "@phosphor-icons/react/dist/ssr";

import styles from "./model-release-cards.module.css";

export function ModelReleaseCards() {
  return (
    <section className={styles.grid} aria-label="OUI-1 发布资源">
      <a
        className={`${styles.card} ${styles.primary}`}
        href="https://huggingface.co/thesysdev/OUI-1"
        target="_blank"
        rel="noreferrer noopener"
      >
        <div className={styles.topline}>
          <span className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            模型发布
          </span>
          <span className={styles.external} aria-hidden="true">
            <ArrowUpRight size={16} weight="bold" />
          </span>
        </div>

        <div className={styles.content}>
          <h3 className={styles.title}>获取 OUI-1</h3>
          <p className={styles.description}>从 Hugging Face 下载这款开放权重模型。</p>
          <span className={styles.meta}>26B 参数 · 4B 激活 · FP8</span>
          <span className={styles.cta}>
            <DownloadSimple size={16} weight="bold" aria-hidden="true" />
            查看模型权重
          </span>
        </div>
      </a>

      <a
        className={`${styles.card} ${styles.secondary}`}
        href="https://github.com/thesysdev/Generative-ui-bench"
        target="_blank"
        rel="noreferrer noopener"
      >
        <div className={styles.topline}>
          <span className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            开放评测
          </span>
          <span className={styles.external} aria-hidden="true">
            <ArrowUpRight size={16} weight="bold" />
          </span>
        </div>

        <div className={styles.content}>
          <h3 className={styles.title}>查看基准测试</h3>
          <p className={styles.description}>
            在 GitHub 上查看评分代码与原始生成结果。
          </p>
          <span className={styles.meta}>71.7% Generative UI Benchmark</span>
          <span className={styles.cta}>
            <ChartLineUp size={16} weight="bold" aria-hidden="true" />
            查看基准测试
          </span>
        </div>
      </a>
    </section>
  );
}
