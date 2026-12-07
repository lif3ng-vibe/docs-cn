import type { CSSProperties } from "react";
import { Reveal } from "../../cloud/Reveal";
import pair from "../../cloud/ValiditySection.module.css";
import { palette } from "./Composer";
import { OneLineDemo } from "./OneLineDemo";
import styles from "./ProblemPair.module.css";

/* The problem and the answer, as the cloud page's pair of cards
   (cloud/ValiditySection). Left: today's assistant, a pile of questions
   landing one on top of the other. Right: the same request typed as one
   line, its pickers opening above the bar, sent, and done. Both pictures
   share one canvas size, so the cards line up. */

const QUESTIONS: { text: string; x: number; y: number; r: number }[] = [
  { text: "你想住在哪儿？", x: 0, y: 20, r: -4 },
  { text: "哪些日期合适？", x: 194, y: 53, r: 3 },
  { text: "几位客人？", x: 56, y: 87, r: 2 },
  { text: "其中有小孩吗？", x: 232, y: 120, r: -3 },
  { text: "每晚预算多少？", x: 0, y: 151, r: -2 },
  { text: "有什么特别要求吗？", x: 272, y: 184, r: 4 },
  { text: "这三间小木屋选哪间？", x: 24, y: 218, r: 3 },
  { text: "要按 $824 帮你订下吗？", x: 192, y: 251, r: -2 },
];

export function ProblemPair() {
  return (
    <Reveal className={`${pair.pair} ${styles.pair}`}>
      <article className={pair.card} aria-labelledby="one-shot-chat-title">
        <h2 id="one-shot-chat-title" className={`${pair.title} ${styles.title}`}>
          又陷入了与助手冗长的对话？
        </h2>
        <p className={styles.lead}>回合制智能体要花很久才弄明白你的请求。</p>
        <div className={`${styles.picture} ${styles.lines}`}>
          <ul className={`${styles.canvas} ${styles.pile} ${palette}`} aria-label="一连串提问">
            {QUESTIONS.map((q, i) => (
              <li
                key={q.text}
                className={styles.bubble}
                style={
                  {
                    "--x": `${q.x}px`,
                    "--y": `${q.y}px`,
                    "--r": `${q.r}deg`,
                    "--i": i,
                  } as CSSProperties
                }
              >
                <span className={styles.q}>Q{i + 1}</span>
                {q.text}
              </li>
            ))}
          </ul>
        </div>
      </article>

      <article className={pair.card} aria-labelledby="one-shot-line-title">
        <h2 id="one-shot-line-title" className={`${pair.title} ${styles.title}`}>
          One-shot 助手一步到位。
        </h2>
        <p className={styles.lead}>它们在你输入时实时丰富你的请求。</p>
        <div className={`${styles.picture} ${styles.lines} ${styles.linesGood}`}>
          <OneLineDemo />
        </div>
      </article>
    </Reveal>
  );
}
