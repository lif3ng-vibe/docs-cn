import {
  ArrowRight,
  ChartLine,
  Check,
  Code,
  ShieldCheck,
  Wrench,
  X,
} from "@phosphor-icons/react/dist/ssr";
import styles from "./GatewayDiagram.module.css";

function StateIcon({ ok }: { ok: boolean }) {
  return (
    <span className={ok ? styles.okIcon : styles.errorIcon} aria-hidden="true">
      {ok ? <Check size={12} weight="bold" /> : <X size={12} weight="bold" />}
    </span>
  );
}

export function GatewayDiagram() {
  return (
    <div
      className={styles.stage}
      role="img"
      aria-label="Gateway 检测到流式图表组件中一个无效的 series 引用，只修复该代码块，并让有效界面继续渲染。"
    >
      <div className={styles.streamColumn}>
        <div className={styles.columnLabel}>
          <Code size={18} weight="light" />
          <span>模型流</span>
        </div>
        <div className={styles.codeWindow}>
          <div className={styles.windowDots} aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <code>&lt;Dashboard&gt;</code>
          <code>&nbsp;&nbsp;&lt;Metric value=&quot;$2.15M&quot; /&gt;</code>
          <code className={styles.invalidLine}>
            &nbsp;&nbsp;&lt;LineChart series=&quot;revenue&quot; /&gt;
          </code>
          <code>&nbsp;&nbsp;&lt;Select action=&quot;filter&quot; /&gt;</code>
          <code>&lt;/Dashboard&gt;</code>
        </div>
        <span className={styles.failureLabel}>
          <StateIcon ok={false} />
          无效引用
        </span>
      </div>

      <span className={styles.flowArrow} aria-hidden="true">
        <ArrowRight size={18} weight="bold" />
      </span>

      <div className={styles.gatewayColumn}>
        <div className={styles.gatewayHeader}>
          <span className={styles.gatewayMark}>O</span>
          <span>
            <strong>OpenUI Gateway</strong>
            <small>检查每个流式节点</small>
          </span>
          <ShieldCheck size={20} weight="light" />
        </div>
        <div className={styles.checkList}>
          <span>
            <StateIcon ok />
            <b>组件存在</b>
          </span>
          <span>
            <StateIcon ok={false} />
            <b>引用可解析</b>
          </span>
          <span>
            <StateIcon ok />
            <b>参数匹配</b>
          </span>
        </div>
        <div className={styles.patch}>
          <div className={styles.patchLabel}>
            <Wrench size={16} weight="light" />
            只修复无效的代码块
          </div>
          <code>
            <del>series=&quot;revenue&quot;</del>
          </code>
          <code>
            <ins>series=&#123;revenue&#125;</ins>
          </code>
        </div>
      </div>

      <span className={styles.flowArrow} aria-hidden="true">
        <ArrowRight size={18} weight="bold" />
      </span>

      <div className={styles.resultColumn}>
        <div className={styles.columnLabel}>
          <ChartLine size={18} weight="light" />
          <span>界面继续渲染</span>
        </div>
        <div className={styles.resultWindow}>
          <div className={styles.metric}>
            <small>营收</small>
            <strong>$2.15M</strong>
          </div>
          <div className={styles.chart} aria-hidden="true">
            <span />
            <svg viewBox="0 0 280 100" preserveAspectRatio="none">
              <path d="M0 76 C42 68 55 43 94 50 S146 72 180 45 S235 37 280 16" />
            </svg>
          </div>
          <div className={styles.filterRow}>
            <span>地区</span>
            <b>全部地区</b>
          </div>
        </div>
        <span className={styles.successLabel}>
          <StateIcon ok />
          已交付有效 UI
        </span>
      </div>

      <div className={styles.timeline} aria-hidden="true">
        <span>
          <i />
          流开始
        </span>
        <span className={styles.repairMoment}>
          <i />
          无效代码块已修复
        </span>
        <span>
          <i />
          流继续
        </span>
      </div>
    </div>
  );
}
