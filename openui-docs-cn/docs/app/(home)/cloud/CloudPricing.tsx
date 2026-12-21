import { CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { ArrowUpRight } from "lucide-react";
import { BevelButton } from "../components/Button/BevelButton";
import styles from "./CloudPricing.module.css";

/* What each product costs, as the page's checks: the product in ink, its
   price after it. Ingestion is free up to 10K events and then priced per
   thousand, the Monitor dashboard adds nothing on top, Autofix charges only
   for responses it fixes, and Debug is an open-source DevTool, always free.
   The full plans live on /pricing. */
const POINTS = [
  { product: "Debug", price: "永久免费且开源" },
  { product: "Ingestion", price: "1 万个事件内免费，之后每 1,000 个事件 $0.25" },
  { product: "Monitor 仪表盘", price: "无需额外费用" },
  { product: "Autofix", price: "每次修复 $0.02，仅对成功修复的响应计费" },
];

/* One banner in the product cards' grey: the title with the prices as
   points under it, and the way to the full plans on the right. */
export function CloudPricing() {
  return (
    <section className={styles.section} aria-labelledby="cloud-pricing-title">
      <div className={styles.banner}>
        <div className={styles.copy}>
          <h2 id="cloud-pricing-title" className={styles.title}>
            定价
          </h2>
          <ul className={styles.points}>
            {POINTS.map((point) => (
              <li key={point.product}>
                <CheckCircle size={18} weight="fill" aria-hidden="true" />
                <span>
                  <b>{point.product}</b> {point.price}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <BevelButton
          href="/pricing"
          variant="secondary"
          label="查看定价"
          badge={<ArrowUpRight size={16} strokeWidth={2.25} />}
        />
      </div>
    </section>
  );
}
