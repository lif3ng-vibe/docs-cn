import { Mark } from "@/components/charts/primitives";
import { BRIEFS, completionMean, FORMATS, MODELS, production } from "@/lib/benchmark-data";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { Minus } from "lucide-react";
import type { CSSProperties } from "react";
import { BevelButton } from "../components/Button/BevelButton";
import landing from "../components/ProductLanding.module.css";
import { Reveal } from "./Reveal";
import styles from "./ValiditySection.module.css";

/* One point in two halves, straight under the hero: the format a reader
   already uses is the most reliable, and everyday changes still break it. The
   cards share one anatomy (headline, a label, three rows' height of content,
   a button) so they read as a pair. Figures come from the benchmark data, so they
   agree with /benchmarks. */

const formats = FORMATS.map((format) => ({ ...format, validity: completionMean(format.id) }));

/* Everyday changes that can break renders, even the ones meant to improve
   things, each tied to how it breaks. More than the box shows: the list fades
   out to say it keeps going. The first three are the changes the hero
   illustration marks. */
/* Each line, with only the thing that changed in bold. */
const CHANGES = [
  { before: "新的", key: "模型", after: "会破坏原本正常的功能。" },
  { before: "一次", key: "组件", after: "更新会让旧输出失效。" },
  { before: "模型可能生成无效的", key: "引用", after: "。" },
  { before: "不完整的", key: "响应", after: "可能破坏渲染。" },
  { before: "改写过的", key: "提示词", after: "会带来新的错误。" },
  { before: "", key: "提供商", after: "的更新会在一夜之间改变行为。" },
  { before: "新的用户", key: "请求", after: "会落到未经测试的布局上。" },
];

/* The card's one action, the page's secondary button, left-aligned at the
   foot. */
function Foot({ href, label }: { href: string; label: string }) {
  return (
    <div className={styles.foot}>
      <BevelButton
        href={href}
        variant="secondary"
        label={label}
        badge={<ArrowRight size={16} weight="bold" />}
      />
    </div>
  );
}

export function ValiditySection() {
  return (
    <section className={landing.statementBand} aria-label="OpenUI 的可靠性">
      <Reveal className={styles.pair}>
        <article className={styles.card} aria-labelledby="cloud-format-title">
          <h2 id="cloud-format-title" className={styles.title}>
            你已经在最可靠的格式上了。
          </h2>
          <p className={styles.kicker}>
            覆盖 {BRIEFS} 个简报与 {MODELS.length} 个模型的有效渲染
          </p>
          <ul className={styles.rows}>
            {formats.map((format, i) => (
              <li
                key={format.id}
                className={styles.row}
                data-format={format.id}
                style={{ "--i": i } as CSSProperties}
              >
                <span className={styles.name}>
                  <span className={styles.chip} title={format.vendor} data-mark={format.mark}>
                    <Mark id={format.mark} />
                  </span>
                  {format.label}
                </span>
                <span className={styles.value}>{format.validity.toFixed(1)}%</span>
                <span className={styles.track} aria-hidden="true">
                  <span className={styles.fill} style={{ width: `${format.validity}%` }} />
                </span>
              </li>
            ))}
          </ul>
          <Foot href="/benchmarks?view=formats" label="查看基准测试" />
        </article>

        <article className={styles.card} aria-labelledby="cloud-immune-title">
          <h2 id="cloud-immune-title" className={styles.title}>
            但生产环境会带来新的挑战。
          </h2>
          <p className={styles.kicker}>
            <span>
              无数原因可能导致 <span className={styles.danger}>{production.triggerRate}%</span>{" "}
              的渲染失败
            </span>
          </p>
          <ul className={styles.changes}>
            {CHANGES.map((change, i) => (
              <li key={change.key} className={styles.change} style={{ "--i": i } as CSSProperties}>
                <span className={styles.alert} aria-hidden="true">
                  <Minus size={10} strokeWidth={3.5} />
                </span>
                <span>
                  {change.before}
                  <b>{change.key}</b>
                  {change.after}
                </span>
              </li>
            ))}
          </ul>
          <Foot href="/docs/openui-lang/reliability" label="可靠性指南" />
        </article>
      </Reveal>
    </section>
  );
}
