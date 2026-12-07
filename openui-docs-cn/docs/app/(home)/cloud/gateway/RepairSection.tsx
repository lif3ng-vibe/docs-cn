import { production } from "@/lib/benchmark-data";
import Image from "next/image";
import { ExternalTextLink } from "../../components/ExternalTextLink/ExternalTextLink";
import { FadedDither } from "../../components/FadedDither/FadedDither";
import {
  FeatureGridSection,
  type GridFeature,
} from "../../sections/FeatureGridSection/FeatureGridSection";
import { GatewayReliabilityDashboardIllustration } from "../../sections/ProductIllustrations/ProductIllustrations";
import styles from "./sections.module.css";

const STACK_FEATURES: GridFeature[] = [
  {
    icon: "chart",
    title: "供应商定价",
    description: "Token 按供应商费率计费，Gateway 不加价。",
  },
  {
    icon: "cloud",
    title: "SDK 支持",
    description: "Chat Completions 与 Responses 端点兼容你现有的 SDK。",
  },
  {
    icon: "key",
    title: "自带密钥",
    description:
      "沿用你现有的 OpenAI、Anthropic 或 Google Vertex 凭证与合约用量。",
  },
  {
    icon: "handshake",
    title: "兼容其他网关",
    description: "Gateway 可运行在任何 OpenAI 兼容网关（包括 Portkey）之后。",
  },
  {
    icon: "database",
    title: "保留你的缓存",
    description: "接入 Gateway 无需改动你上游的缓存配置。",
  },
  {
    icon: "signal",
    title: "广泛的模型支持",
    description: (
      <>
        通过一个 OpenAI 兼容 API 使用任何模型。{" "}
        <ExternalTextLink href="/docs/gateway/models">查看路由</ExternalTextLink>
        {"。"}
      </>
    ),
  },
];

/* The answer to the section above, and only that. It states the outcome and the
   one reason a general-purpose gateway cannot reach it; how the repair is built
   — the parser, the validator, the model that patches the node — is a docs
   concern and used to live here at three times this length.

   The heading mirrors WhySection's: that one names the failure, this one names
   what happens to it. Self-contained on purpose — people land here from anchors
   and scrolls, so it cannot lean on the section above for its subject. */
export function RepairSection() {
  return (
    <section
      className={`${styles.section} ${styles.repairSection}`}
      aria-labelledby="gateway-repair"
    >
      <div className={styles.sectionLockup}>
        <div>
          <h2 id="gateway-repair" className={styles.heading}>
            在用户看到之前，先修好无效输出
          </h2>
        </div>
        <p className={styles.lead}>
          每个响应都会对照你的组件库做校验，无效响应在流式路径中就地修复。超过{" "}
          {Math.floor(100 - production.userVisibleShare)}% 能成功渲染。
        </p>
      </div>

      <div className={`${styles.diagram} ${styles.repairIllustrationSpace}`}>
        <FadedDither band="light" className={styles.illustrationShader} />
        <div className={styles.repairIllustrationArt}>
          <GatewayReliabilityDashboardIllustration />
        </div>
      </div>

      <aside className={styles.customerQuote}>
        <p className={styles.quoteSentence}>
          <a
            className={styles.quoteBrand}
            href="https://www.thesys.dev/customers/entelligence"
            target="_blank"
            rel="noreferrer"
          >
            <span className={styles.quoteLogo}>
              <Image
                src="/docs-cn/openui/logos/entelligence-mark.svg"
                alt="Entelligence 标志"
                width={32}
                height={32}
              />
            </span>
            <span className={styles.quoteCompany}>Entelligence</span>
          </a>{" "}
          <span className={styles.quoteCopy}>
            使用 Gateway 拦截无效的模型输出，让 Ask Ellie 在生产环境中始终可靠。
          </span>
        </p>
      </aside>

      <div className={styles.repairGrid}>
        <FeatureGridSection
          features={STACK_FEATURES}
          showHeader={false}
          showCompat={false}
          showBottomSeparator={false}
          flushSectionPadding
          flushOuterCards
        />
      </div>
    </section>
  );
}
