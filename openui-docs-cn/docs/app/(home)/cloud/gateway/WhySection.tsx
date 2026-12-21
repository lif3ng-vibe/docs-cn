import { Button } from "@/components/button";
import { production } from "@/lib/benchmark-data";
import { FailureBreakdown } from "./FailureBreakdown";
import styles from "./sections.module.css";

export function WhySection() {
  return (
    <section className={`${styles.section} ${styles.problemSection}`} aria-labelledby="gateway-why">
      <div className={`${styles.sectionLockup} ${styles.problemLockup}`}>
        <div>
          <h2 id="gateway-why" className={styles.heading}>
            {production.triggerRate}% 的 UI 生成在生产环境中静默失败
          </h2>
        </div>
        <p className={styles.lead}>
          这类失败很容易被忽视，因为请求本身仍然成功。数据来自 15 天内观测到的 1,285 次生产环境失败。
        </p>
      </div>

      <FailureBreakdown />

      <div className={styles.problemConclusion}>
        <p className={styles.problemConclusionCopy}>
          与 Google A2UI 和 Vercel json-render 相比，OpenUI 产出的结构有效输出更多，而 Token 消耗和流式耗时约为一半。剩下的错误由 Gateway 兜底。
        </p>
        <div className={styles.problemConclusionActions}>
          <Button href="/benchmarks?view=formats" text="对比格式" variant="tertiary" />
          <Button href="/benchmarks" text="对比模型" variant="tertiary" />
        </div>
      </div>
    </section>
  );
}
