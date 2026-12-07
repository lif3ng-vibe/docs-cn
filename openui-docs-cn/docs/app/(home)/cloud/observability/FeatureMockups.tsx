import {
  ArrowRight,
  ClockCounterClockwise,
  DotsThree,
  FunnelSimple,
  MagnifyingGlass,
  Play,
  WarningCircle,
} from "@phosphor-icons/react/dist/ssr";
import styles from "./FeatureMockups.module.css";

const REVIEW_ITEMS = [
  { title: "总额应与财务数据一致", meta: "高 · 数据", selected: true },
  { title: "较小的地区需要最小柱高", meta: "低 · UI", selected: false },
  { title: "导出 PDF 功能仍缺失", meta: "高 · 缺失", selected: false },
] as const;

function ConsoleNav({ active }: { active: "Review" | "Sessions" }) {
  return (
    <div className={styles.consoleNav}>
      <span className={styles.consoleMark}>O</span>
      <span className={active === "Sessions" ? styles.activeNav : undefined}>Sessions</span>
      <span>Users</span>
      <span>Insights</span>
      <span className={active === "Review" ? styles.activeNav : undefined}>Review</span>
    </div>
  );
}

export function TriageMockup() {
  return (
    <div
      className={styles.canvas}
      aria-label="Review 队列，选中了一个待分派处理的生产问题"
    >
      <div className={styles.window}>
        <ConsoleNav active="Review" />
        <div className={styles.triageBody}>
          <section className={styles.reviewList}>
            <div className={styles.reviewHeader}>
              <span>
                <strong>Review</strong>
                <i>20</i>
              </span>
              <button type="button" tabIndex={-1}>
                <FunnelSimple size={14} /> 最近优先
              </button>
            </div>
            <p className={styles.monthRow}>
              2026 年 7 月 <span>12</span>
            </p>
            <div className={styles.reviewItems}>
              {REVIEW_ITEMS.map((item) => (
                <article
                  className={item.selected ? styles.selectedReview : undefined}
                  key={item.title}
                >
                  <span className={styles.issueBadge}>
                    <WarningCircle size={11} weight="fill" />
                    问题
                  </span>
                  <strong>{item.title}</strong>
                  <small>{item.meta}</small>
                  <ArrowRight size={13} aria-hidden="true" />
                </article>
              ))}
            </div>
          </section>

          <section className={styles.issueDrawer}>
            <div className={styles.drawerTopline}>
              <span>问题概览</span>
              <span className={styles.highBadge}>高</span>
            </div>
            <h3>总额应与财务数据一致</h3>
            <p className={styles.issueSummary}>
              卡片显示 $2.15M，而财务仪表盘在同一时间范围内显示 $2.19M。
            </p>
            <div className={styles.evidenceGrid}>
              <div>
                <small>用户提问</small>
                <p>显示最近六个月的营收。</p>
              </div>
              <div>
                <small>用户看到</small>
                <p>总额 $2.15M，没有任何不匹配警告。</p>
              </div>
            </div>
            <div className={styles.reviewerNote}>
              <small>预期行为</small>
              <p>使用财务总额，并保持图表时间范围不变。</p>
            </div>
            <div className={styles.drawerFooter}>
              <span>
                <b>8</b> 次相关记录
              </span>
              <button className={styles.openSession} type="button" tabIndex={-1}>
                打开会话 <ArrowRight size={13} />
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export function EvalsMockup() {
  return (
    <div className={styles.canvas} aria-label="Evals 产品页，选中了一个失败的用例">
      <div className={`${styles.window} ${styles.evalWindow}`}>
        <header className={styles.productTopbar}>
          <span>
            <strong>OpenUI Cloud</strong> 由 Thesys 打造
          </span>
          <span className={styles.topbarActions}>
            <button type="button" tabIndex={-1}>
              帮助
            </button>
            <button type="button" tabIndex={-1}>
              文档 ↗
            </button>
            <i>PA</i>
          </span>
        </header>

        <div className={styles.productBody}>
          <aside className={styles.productSidebar}>
            <div className={styles.appSwitcher}>
              <span>▦</span> 我的分析应用 <small>⌄</small>
            </div>
            <span className={styles.sidebarItem}>首页</span>
            <p>观测</p>
            {["Sessions", "Users", "Insights", "Review", "Evals"].map((item) => (
              <span
                className={item === "Evals" ? styles.sidebarActive : styles.sidebarItem}
                key={item}
              >
                {item}
                {item === "Review" && <small>20</small>}
              </span>
            ))}
            <p>调试</p>
            <span className={styles.sidebarItem}>可靠性</span>
            <span className={styles.sidebarItem}>性能</span>
          </aside>

          <main className={styles.evalsMain}>
            <div className={styles.evalsHeading}>
              <span>
                <h3>Evals</h3>
                <p>在回归问题到达用户之前将其捕获。</p>
              </span>
              <button className={styles.runButton} type="button" tabIndex={-1}>
                <Play size={10} weight="fill" /> 运行评测
              </button>
            </div>

            <div className={styles.evalMetrics}>
              <span>
                <b>24</b>
                <small>用例</small>
              </span>
              <span>
                <b>87.5%</b>
                <small>通过率</small>
              </span>
              <span>
                <b className={styles.regressionCount}>3</b>
                <small>回归</small>
              </span>
              <span>
                <b>8 分钟前</b>
                <small>上次运行</small>
              </span>
            </div>

            <div className={styles.evalWorkspace}>
              <section className={styles.evalList}>
                <div className={styles.evalToolbar}>
                  <button type="button" tabIndex={-1}>
                    生产仪表盘（7 月）⌄
                  </button>
                  <span>
                    <MagnifyingGlass size={10} /> 搜索用例
                  </span>
                  <button type="button" tabIndex={-1}>
                    全部状态⌄
                  </button>
                </div>
                <div className={styles.evalTableHeader}>
                  <span>评测</span>
                  <span>来源</span>
                  <span>结果</span>
                  <span>上次运行</span>
                </div>
                {[
                  ["财务总额与数据源一致", "Session", "Failed", "8m"],
                  ["包含地区细分", "Review", "Passed", "8m"],
                  ["导出遵循屏幕上的筛选条件", "Session", "Passed", "1d"],
                  ["较小地区仍保持可读", "Review", "Not run", "—"],
                ].map(([name, source, result, time], index) => (
                  <article
                    className={index === 0 ? styles.evalRowSelected : styles.evalRow}
                    key={name}
                  >
                    <span>
                      <b>{name}</b>
                      <small>
                        {index === 0 ? "来自 Olivia 的会话" : "生产用例"}
                      </small>
                    </span>
                    <small>{source}</small>
                    <i data-result={result}>{result}</i>
                    <small>{time}</small>
                  </article>
                ))}
              </section>

              <aside className={styles.evalDetail}>
                <div className={styles.evalDetailTop}>
                  <span>
                    <i>Failed</i>
                    <small>EV-024</small>
                  </span>
                  <DotsThree size={14} />
                </div>
                <h4>财务总额与数据源一致</h4>
                <p className={styles.evalSource}>来自西海岸续约风险仪表盘 ↗</p>
                <div className={styles.evalContext}>
                  <small>用户提问</small>
                  <p>显示最近六个月的营收。</p>
                  <small>预期行为</small>
                  <p>使用财务总额，并保持所选日期范围不变。</p>
                </div>
                <div className={styles.runComparison}>
                  <span>
                    <small>生产版本</small>
                    <b>$2.15M</b>
                    <i>Failed</i>
                  </span>
                  <ArrowRight size={11} />
                  <span>
                    <small>Prompt v14</small>
                    <b>$2.19M</b>
                    <i>Passed</i>
                  </span>
                </div>
                <button className={styles.historyButton} type="button" tabIndex={-1}>
                  <ClockCounterClockwise size={10} /> 查看运行历史
                </button>
              </aside>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
