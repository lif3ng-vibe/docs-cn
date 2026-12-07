import { CloudIntegrationSetup, type CloudIntegrationStep } from "../CloudIntegrationSection";
import styles from "./sections.module.css";

const STEPS: CloudIntegrationStep[] = [
  {
    title: "生成 API 密钥",
    description: "在 OpenUI 控制台创建一个 Gateway 密钥。",
    href: "https://console.thesys.dev/keys",
  },
  {
    title: "更新你的 base URL 和模型",
    description:
      "把 Gateway 端点用作你的 base URL，并选择任意供应商/模型标识符。",
  },
  {
    title: "在提示词中启用 Gateway",
    description: "带上你的组件 schema，让 Gateway 能校验每个响应。",
  },
];

const GATEWAY_EXAMPLE = `const client = new OpenAI({
  apiKey: process.env.THESYS_API_KEY,
  baseURL: "https://api.thesys.dev/v1",
});

const response = await client.chat.completions.create({
  model: "openai/gpt-5",
  messages: [
    { role: "system", content: generatePrompt({ cloud: true }) },
    ...messages,
  ],
});`;

export function IntegrateSection() {
  return (
    <section className={styles.adoptionSection} aria-labelledby="gateway-integrate">
      <CloudIntegrationSetup
        title={
          <>
            只需更改
            <br className={styles.adoptionTitleBreak} /> base URL 即可接入
          </>
        }
        titleId="gateway-integrate"
        steps={STEPS}
        code={GATEWAY_EXAMPLE}
        highlightLines={[2, 6, 8]}
        codeLabel="OpenUI Gateway 客户端配置"
        action={{ label: "阅读集成指南", href: "/docs/gateway/generate-openui-lang" }}
        titleSize="medium"
      />
    </section>
  );
}
