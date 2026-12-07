"use client";

import { ExpandChevron } from "../../components/ExpandChevron";
import { useSingleOpenAccordion } from "../../components/MobileAccordion/useSingleOpenAccordion";
import styles from "./StepsSection.module.css";

const STEPS = [
  {
    title: (
      <>
        你定义 <br className={styles.titleBreak} />
        组件库
      </>
    ),
    description: (
      <>
        用 <code className={styles.code}>defineComponent</code> 和{" "}
        <code className={styles.code}>createLibrary</code> 注册组件。
      </>
    ),
  },
  {
    title: (
      <>
        OpenUI 生成 <br className={styles.titleBreak} />
        系统提示词
      </>
    ),
    description: "根据你的组件库生成系统提示词，并发送给 LLM。",
  },
  {
    title: (
      <>
        LLM 用 OpenUI Lang <br className={styles.titleBreak} />
        做出响应
      </>
    ),
    description: "模型返回节省 Token、面向行的 OpenUI Lang。",
  },
  {
    title: (
      <>
        渲染器解析 <br className={styles.titleBreak} />
        并渲染 UI
      </>
    ),
    description: "渲染器解析输出，并实时渲染 UI。",
  },
];

export function StepsSection() {
  // Mobile-only: all steps collapsed by default; one expands at a time and the
  // open one can be tapped to collapse.
  const accordion = useSingleOpenAccordion();

  return (
    <section className={styles.section}>
      <ol className={styles.container}>
        {STEPS.map((step, index) => (
          <li className={styles.step} key={index} {...accordion.getToggleProps(index)}>
            <span className={styles.badge}>{index + 1}</span>
            <h3 className={styles.stepTitle}>{step.title}</h3>
            <ExpandChevron className={styles.chevron} />
            <p className={styles.stepDescription}>
              <span className={styles.stepDescriptionInner}>{step.description}</span>
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
