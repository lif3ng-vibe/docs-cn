import { BevelButton } from "@/app/(home)/components/Button/BevelButton";
import { PageHero } from "@/app/(home)/components/PageHero/PageHero";
import { Footer } from "@/app/(home)/sections/Footer/Footer";
import { createPageMetadata } from "@/lib/page-metadata";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import page from "./metadata";
import { FREE_MODELS, groupOf, isListed, loadModels, type Model, PROVIDERS } from "./models-data";
import { FreeModelsTable, ModelsTable } from "./ModelsTable";
import styles from "./page.module.css";

export const metadata = createPageMetadata(page);

const PROVIDER_SECTIONS = [
  { group: "openai", title: "OpenAI" },
  { group: "anthropic", title: "Anthropic" },
  { group: "gemini", title: "Gemini" },
] as const;

export default async function GatewayModelsPage() {
  const models = await loadModels();

  return (
    <main className={styles.page}>
      <PageHero
        eyebrow="OpenUI Gateway"
        title="模型"
        subtitle="可通过 OpenUI Gateway 调用的模型。"
        smallSubtitle
        actions={
          <BevelButton
            variant="secondary"
            href="/docs/gateway/models"
            label="查看文档"
            badge={<ArrowRight size={16} weight="bold" />}
          />
        }
      />

      <div className={styles.content}>
        <section className={styles.section} id="free-models">
          <header className={styles.sectionHeader}>
            <h2>
              <a href="#free-models">免费模型</a>
            </h2>
            <p>
              这些模型以促销价免费提供。Gateway 不对它们的 Token 收费，但每个请求仍会消耗你套餐中的一次
              API 调用。免费模型有速率限制，每个组织对其都有有限的用量配额。免费模型的请求数据可能会被用于训练。
            </p>
          </header>
          <FreeModelsTable initialModels={models} />
        </section>

        {PROVIDER_SECTIONS.map((p) => (
          <section className={styles.section} key={p.group} id={p.group}>
            <header className={styles.sectionHeader}>
              <h2>
                <a href={`#${p.group}`}>{p.title}</a>
              </h2>
            </header>
            <ModelsTable group={p.group} preview={5} pageSize={15} initialModels={models} />
          </section>
        ))}

        <section className={styles.section} id="other-models">
          <header className={styles.sectionHeader}>
            <h2>
              <a href="#other-models">其他模型</a>
            </h2>
            <p>
              OpenUI Gateway 通过 OpenRouter 提供来自 OpenAI、Anthropic、Google Gemini 以外供应商的第三方模型。要指定
              <a
                href="https://openrouter.ai/docs/guides/features/zdr"
                target="_blank"
                rel="noopener noreferrer"
              >
                零数据保留（ZDR，Zero Data Retention）
              </a>
              端点、选择或排除供应商，或设置其他路由偏好，请使用{" "}
              <Link href="/docs/gateway/models#provider-routing">
                <code>provider</code> 对象
              </Link>
              。
            </p>
          </header>
          <ModelsTable group="other" initialModels={models} />
        </section>

        {models ? <AllModelIds models={models} /> : null}
      </div>

      <Footer />
    </main>
  );
}

/**
 * Every model ID as plain text. The tables above show a few rows per provider until expanded; this
 * puts the whole list in the page's HTML, for scripts and coding agents that read the page without
 * running it.
 */
function AllModelIds({ models }: { models: Model[] }) {
  const listed = models.filter(isListed);
  const groups = [
    { title: "免费模型", ids: FREE_MODELS.map((f) => f.id) },
    ...PROVIDERS.map((p) => ({
      title: p.label,
      ids: listed.filter((m) => groupOf(m) === p.group).map((m) => m.id),
    })),
    { title: "其他模型", ids: listed.filter((m) => groupOf(m) === "other").map((m) => m.id) },
  ].map((g) => ({ ...g, ids: [...g.ids].sort() }));
  const count = groups.reduce((n, g) => n + g.ids.length, 0);

  return (
    <section className={styles.section} id="all-model-ids">
      <header className={styles.sectionHeader}>
        <h2>
          <a href="#all-model-ids">全部模型 ID</a>
        </h2>
        <p>
          可作为 <code>model</code> 传入的全部 ID，以纯文本形式呈现，供脚本和编码智能体读取。
        </p>
      </header>
      <details className={styles.allIds}>
        <summary>显示全部 {count} 个模型 ID</summary>
        {groups.map((g) => (
          <div key={g.title}>
            <h3>{g.title}</h3>
            <ul>
              {g.ids.map((id) => (
                <li key={id}>
                  <code>{id}</code>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </details>
    </section>
  );
}
