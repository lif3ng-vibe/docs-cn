import { GatewayPlans } from "./GatewayPlans";
import styles from "./sections.module.css";

export function PricingSection() {
  return (
    <div className={styles.pricingBand}>
      <section
        className={`${styles.section} ${styles.pricingSection}`}
        aria-labelledby="gateway-pricing"
      >
        <div className={styles.sectionLockup}>
          <div>
            <h2 id="gateway-pricing" className={styles.heading}>
              随用量增长
              <br />
              而从容扩展
            </h2>
          </div>
          <p className={styles.lead}>
            套餐免费起步。每次响应消耗一次 API 调用，外加按提供商费率计费的 LLM Token，自动修正已包含在内。
          </p>
        </div>
        <div className={styles.diagram}>
          <GatewayPlans detailed />
        </div>
        {/* Restore the shared <LogoStrip variant="cloud" /> here after Rabi confirms
            which Gateway customer logos are approved for public use. */}
      </section>
    </div>
  );
}
