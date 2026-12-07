import styles from "./claude-dashboards.module.css";

const BUILD_STEPS = [
  {
    time: "0:00",
    title: "读取指令",
    tools: ["list_types", "describe_type"],
    note: "Dashboard 类型的指令，外加它 14 份参考文件中的 2 份。",
  },
  {
    time: "~0:20",
    title: "创建仪表盘并附加数据",
    tools: ["create_from_type", "upload_asset"],
    note: "侧边面板打开，空无一物。粘贴的数字变成一个 147 字节的 CSV。",
    key: true,
  },
  {
    time: "",
    title: "在沙箱中撰写页面",
    tools: [],
    note: "写 12 KB 的 HTML 和 JavaScript 用了约一分钟。此时还没有任何东西渲染。",
  },
  {
    time: "~2:45",
    title: "一次写出全部文档",
    tools: ["db_write"],
    note: "3 个文档，13,226 字节。批准后约 3 秒，仪表盘出现在屏幕上。",
    key: true,
  },
  {
    time: "",
    title: "读取检查结果",
    tools: ["db_get"],
    note: "此后的编辑，比如 Total signups 卡片，都是 db_str_replace 补丁。",
  },
];

export function BuildTimeline() {
  return (
    <figure
      className={`${styles.card} not-prose`}
      aria-label="注册数仪表盘构建过程时间线：Claude 读取指令，在约 20 秒时创建仪表盘并附加 CSV，撰写页面约一分钟，在约 2 分 45 秒时一次写出全部三个文档，约 3 秒后仪表盘出现，随后 Claude 读取检查结果。"
    >
      <p className={styles.eyebrow}>构建时</p>
      <p className={styles.title}>注册数仪表盘的构建，第 1 轮</p>

      <ol className={styles.timeline}>
        {BUILD_STEPS.map((step) => (
          <li key={step.title} className={styles.step} data-key={step.key ? "true" : undefined}>
            <span className={styles.time}>{step.time}</span>
            <div className={styles.stepBody}>
              <div className={styles.stepTitle}>{step.title}</div>
              {step.tools.length > 0 && (
                <div className={styles.stepTools}>
                  {step.tools.map((tool) => (
                    <span key={tool} className={styles.attr}>
                      {tool}
                    </span>
                  ))}
                </div>
              )}
              <div className={styles.stepNote}>{step.note}</div>
            </div>
          </li>
        ))}
      </ol>

      <p className={styles.footnote}>
        时间为近似值，取自每 6 至 10 秒截取一次的屏幕截图。
      </p>
    </figure>
  );
}
