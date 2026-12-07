import { CloudIntegrationSetup, type CloudIntegrationStep } from "../CloudIntegrationSection";
import styles from "./page.module.css";

/* Both steps stay open beside the final two-line setup. Verified against
   packages/observability-cloud: the package name, `init`, and the `pk-th-…`
   key format all come from
   CloudObservabilityOptions rather than from the brief, which named the package
   two different ways. */
const OBSERVABILITY_EXAMPLE = `// src/main.tsx
import { createRoot } from "react-dom/client";
import { App } from "./App";
import * as Observability from "@openuidev/observability-cloud";

Observability.init({ apiKey: "pk-th-…" });

const root = document.getElementById("root");
createRoot(root!).render(<App />);`;

const STEPS: CloudIntegrationStep[] = [
  {
    title: "生成前端 API 密钥",
    description:
      "在 OpenUI 控制台创建一个可公开的密钥，可以放心用在浏览器代码中。",
    href: "https://console.thesys.dev/client-api-keys",
  },
  {
    title: "初始化 SDK",
    description: "在应用入口处添加一次即可，组件里无需任何埋点代码。",
  },
];

export function IntegrateSection() {
  return (
    <section className={styles.integrationSection} aria-labelledby="observability-integrate">
      <CloudIntegrationSetup
        title="两行代码完成接入"
        titleId="observability-integrate"
        description="保留你的智能体框架和后端。SDK 会采集 OpenUI 在渲染时本就会发出的事件。"
        steps={STEPS}
        code={OBSERVABILITY_EXAMPLE}
        highlightLines={[3, 5]}
        dimUnchanged
        codeLabel="OpenUI Observability 客户端配置"
        titleSize="medium"
      />
    </section>
  );
}
