import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { BevelButton } from "../../components/Button/BevelButton";
import productStyles from "../ProductSection/ProductSection.module.css";
import { CountUp } from "./CountUp";
import styles from "./HeroProof.module.css";

/* The benchmark fold, laid out like the product bands' header: a two-line
   headline and a pill on the left; the two numbers with
   the copy under them on the right. The numbers are the speed benchmark's
   contact-form screen against json-render. */
export function HeroProof() {
  return (
    <section className={styles.section} aria-labelledby="benchmark-title">
      <div className={`${productStyles.product} ${styles.header}`}>
        <div className={productStyles.lockup}>
          <div className={`${productStyles.lead} ${styles.lead}`}>
            <h3 id="benchmark-title" className={`${productStyles.headline} ${styles.title}`}>
              更快的响应，
              <br />
              更少的 Token。
            </h3>
            <div className={`${productStyles.ctas} ${styles.ctas}`}>
              <BevelButton
                variant="secondary"
                href="/benchmarks?view=formats"
                label="查看基准测试"
                badge={<ArrowRight size={16} weight="bold" />}
              />
            </div>
          </div>
          {/* Right column: the two numbers, with the copy under them. */}
          <div className={styles.side}>
            <div className={styles.stats}>
              <div className={styles.stat}>
                <CountUp className={styles.statValue} value={3} suffix="x" />
                <span className={styles.statLabel}>生成速度提升</span>
              </div>
              <div className={styles.stat}>
                <CountUp className={styles.statValue} value={67} suffix="%" delay={200} />
                <span className={styles.statLabel}>Token 用量减少</span>
              </div>
            </div>
            <p className={styles.sideNote}>
              对比基于 JSON 的 UI 格式，OpenUI Lang 的生成速度最高快 3 倍，Token 用量减少 67%。
              <span className={styles.sideNotePhoneHidden}>
                {" "}
                Token 更少，意味着每次生成都更快完成，成本也更低。
              </span>
            </p>
          </div>
        </div>
      </div>
      {/* The token race is hidden for now; BlockRace is kept for reuse. */}
    </section>
  );
}
