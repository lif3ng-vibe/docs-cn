import type { ReactNode } from "react";
import {
  IllustratedFeature,
  IllustratedFeatures,
} from "../components/IllustratedFeatures/IllustratedFeatures";
import landing from "../components/ProductLanding.module.css";
import {
  AgentIllustration,
  InteractiveIllustration,
  ModelsIllustration,
  SafetyIllustration,
  ValidatedIllustration,
} from "./FeatureIllustrations";
import { SharingIllustration, SourcesIllustration } from "./LaunchIllustrations";
import styles from "./page.module.css";

/* Each card's illustration, by feature id. */
const ILLUSTRATIONS: Record<string, ReactNode> = {
  models: <ModelsIllustration />,
  interactive: <InteractiveIllustration />,
  agent: <AgentIllustration />,
  validation: <ValidatedIllustration />,
  safety: <SafetyIllustration />,
};

const LAUNCH_FEATURES = [
  {
    title: "共享与协作编辑",
    description: "你的用户可以共享仪表盘，并一起编辑。",
    art: <SharingIllustration />,
  },
  {
    title: "查看数据来源",
    description: "用户可以看着仪表盘生成，再看到每张图表的数据来自哪里。",
    art: <SourcesIllustration />,
  },
];

/* The OUI-1 feature grid: two halves on the shader stage, three thirds on a
   flat stage. */
const HALVES = [
  {
    id: "models",
    title: "数百个模型",
    description: "通过同一个 API 使用 OpenAI、Anthropic、Google 等众多模型。",
  },
  {
    id: "interactive",
    title: "默认可交互",
    description: "用户无需再次给出提示词，即可筛选数据并逐层下钻。",
  },
];

const THIRDS = [
  {
    id: "agent",
    title: "与你的智能体协作",
    description: "保留你的智能体框架和工具，只改变渲染方式。",
  },
  {
    id: "validation",
    title: "经过校验的输出",
    description: "无效输出会在抵达用户之前被捕获并修复。",
  },
  {
    id: "safety",
    title: "设计即安全",
    description: "只渲染你的组件，只调用你的工具。",
  },
];

export function DashboardFeatures() {
  return (
    <section
      className={`${styles.section} ${styles.sectionWide}`}
      aria-labelledby="dashboard-features-title"
    >
      <div className={styles.container}>
        <h2 id="dashboard-features-title" className={landing.statement}>
          用户可以共享和检视的仪表盘{" "}
          <span>
            用你现有的智能体、数据工具，以及用户熟悉的组件来构建。
          </span>
        </h2>
        <div className={styles.features}>
          <IllustratedFeatures>
            {LAUNCH_FEATURES.map((feature) => (
              <IllustratedFeature
                key={feature.title}
                span="half"
                title={feature.title}
                description={feature.description}
              >
                {feature.art}
              </IllustratedFeature>
            ))}
            {HALVES.map((feature) => (
              <IllustratedFeature
                key={feature.id}
                span="half"
                title={feature.title}
                description={feature.description}
              >
                {ILLUSTRATIONS[feature.id]}
              </IllustratedFeature>
            ))}
            {THIRDS.map((feature) => (
              <IllustratedFeature
                key={feature.id}
                span="third"
                shader={false}
                title={feature.title}
                description={feature.description}
              >
                {ILLUSTRATIONS[feature.id]}
              </IllustratedFeature>
            ))}
          </IllustratedFeatures>
        </div>
      </div>
    </section>
  );
}
