import { ChartColumn, LayoutDashboard, Table2, TextCursorInput } from "lucide-react";
import { ShufflingWord } from "../../components/ShufflingWord/ShufflingWord";
import styles from "./LangHeadline.module.css";

/* The parked hero outcome line, reused as the open-source band's headline:
   the last word cycles through what an agent can answer with. "with" stays
   put, since the left-aligned heading has no centre to keep it in. */
const AGENT_OUTPUTS = [
  { label: "交互式 UI" },
  { label: "图表", icon: <ChartColumn aria-hidden /> },
  { label: "表格", icon: <Table2 aria-hidden /> },
  { label: "表单", icon: <TextCursorInput aria-hidden /> },
  { label: "仪表盘", icon: <LayoutDashboard aria-hidden /> },
];

export function LangHeadline() {
  return (
    <span className={styles.heading}>
      <span className={styles.line}>让你的 AI 应用和智能体</span>
      <span className={styles.line}>
        用{" "}
        <span className={styles.shuffle}>
          <ShufflingWord items={AGENT_OUTPUTS} />
        </span>
        做出响应
      </span>
    </span>
  );
}
