/* ssr entry: this stays a server component, so the icons cannot come from the
   main entry, which ships client code. */
import { Check, X } from "@phosphor-icons/react/dist/ssr";
import styles from "./TraceGapDiagram.module.css";

/* Kept as pairs rather than two independent lists: each line sits opposite the
   one it answers, and the cards give their rows equal heights so the pairing
   survives the split. Editing one side means editing its partner.

   The broadest pair, what the agent did against what the user experienced, is
   not in here: it sits in the two headings as their second line, where it
   states the contrast the rest of the rows then work through. */
const ROWS = [
  { trace: "请求成功了", outcome: "用户得到所需的东西了吗？" },
  { trace: "没有发生错误", outcome: "体验真的有效吗？" },
  { trace: "模型和工具都正常工作", outcome: "用户为什么重试或离开？" },
  { trace: "系统按预期运行", outcome: "对用户而言，什么需要改进？" },
];

export function TraceGapDiagram() {
  return (
    <figure
      className={styles.diagram}
      aria-label="链路追踪记录的内容与用户实际体验的对比"
    >
      <div className={styles.half}>
        <p className={styles.eyebrow}>执行：成功</p>
        <h3 className={styles.heading}>
          链路追踪能告诉你
          <span className={styles.headingGloss}>智能体做了什么</span>
        </h3>
        <ul className={styles.list}>
          {ROWS.map(({ trace }) => (
            <li key={trace}>
              {/* The heading already says which side of the argument this is, so
                  the mark repeats it for the eye only. */}
              <span aria-hidden="true" className={`${styles.mark} ${styles.markPass}`}>
                <Check size={13} weight="bold" />
              </span>
              {trace}
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.half}>
        <p className={styles.eyebrow}>结果：失败</p>
        <h3 className={styles.heading}>
          但链路追踪无法告诉你
          <span className={styles.headingGloss}>用户体验到了什么</span>
        </h3>
        <ul className={styles.list}>
          {ROWS.map(({ outcome }) => (
            <li key={outcome}>
              <span aria-hidden="true" className={`${styles.mark} ${styles.markFail}`}>
                <X size={13} weight="bold" />
              </span>
              {outcome}
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
