import { MarketingTable } from "@/components/marketing-table";
import type { ReactNode } from "react";
import styles from "./ComparisonSection.module.css";

const COMPARISON_ROWS = [
  ["OpenUI Lang", "包含", "包含"],
  ["模型提供商", "Manage yourself", "单一 API 覆盖所有支持的提供商，按成本计费"],
  ["数据持久化", "Implement yourself", "内置"],
  ["回退（fallback）", "Manage yourself", "内置"],
  ["输出校验与修正", "Implement yourself", "内置"],
  ["幻灯片、报告与仪表盘", "Implement yourself", "生产可用的工件生成"],
  ["基础设施", "Manage yourself", "完全托管"],
  ["扩展与可靠性", "Manage yourself", "完全托管"],
  ["可观测性", "Implement yourself", "内置生产环境观测能力"],
  [
    "UI 库",
    "Basic components included",
    "为生成式 UI 打造、经生产环境验证的响应式组件",
  ],
] as const;

function CloudCheckmark() {
  return (
    <svg
      className={styles.cloudCheckmark}
      width="14"
      height="14"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="20" height="20" rx="10" fill="#049156" />
      <path
        d="M14.6668 6.5L8.25016 12.9167L5.3335 10"
        stroke="white"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ComparisonShell({
  title,
  titleId,
  description,
  children,
  layout = "split",
}: {
  title: ReactNode;
  titleId: string;
  description?: ReactNode;
  children: ReactNode;
  layout?: "split" | "stacked";
}) {
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <div className={styles.separator} aria-hidden="true" />
      <div className={styles.inner} data-layout={layout}>
        <div className={styles.titleGroup}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          {description ? <p className={styles.description}>{description}</p> : null}
        </div>
        <div className={styles.tableColumn}>{children}</div>
      </div>
    </section>
  );
}

export function ComparisonSection() {
  return (
    <ComparisonShell
      titleId="cloud-comparison-title"
      title={
        <>
          为生产级
          <br className={styles.titleBreak} /> 用例
          <br className={styles.mobileTitleBreak} /> 而打造
        </>
      }
    >
      <MarketingTable edgeToEdgeMobile>
        <colgroup>
          <col className={styles.capabilityColumn} />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">能力</th>
            <th scope="col">OpenUI OSS</th>
            <th scope="col">OpenUI Cloud</th>
          </tr>
        </thead>
        <tbody>
          {COMPARISON_ROWS.map(([capability, oss, cloud]) => (
            <tr key={capability}>
              <th scope="row">{capability}</th>
              <td
                className={
                  oss === "Manage yourself" ||
                  oss === "Implement yourself" ||
                  oss === "Basic components included"
                    ? styles.selfManaged
                    : undefined
                }
              >
                {capability === "OpenUI Lang" ? (
                  <span className={styles.checkedValue}>
                    <CloudCheckmark />
                    <span>{oss}</span>
                  </span>
                ) : (
                  oss
                )}
              </td>
              <td>
                <span className={styles.checkedValue}>
                  <CloudCheckmark />
                  <span>{cloud}</span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </MarketingTable>
    </ComparisonShell>
  );
}
