import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import type { ReactNode } from "react";
import { BevelButton } from "../../components/Button/BevelButton";
import styles from "./AutofixSection.module.css";

const PROVIDERS = [
  {
    name: "OpenRouter",
    icon: "/docs-cn/openui/brand-icons/openrouter-glyph.svg",
    darkIcon: "/docs-cn/openui/brand-icons/openrouter-glyph-dark.svg",
    markClass: styles.openRouterMark,
  },
  { name: "Microsoft Azure", icon: "/docs-cn/openui/brand-icons/azure.svg", markClass: styles.azureMark },
  { name: "Amazon Bedrock", icon: "/docs-cn/openui/brand-icons/bedrock.svg", markClass: styles.bedrockMark },
  {
    name: "Vercel AI Gateway",
    icon: "/docs-cn/openui/brand-icons/vercel.svg",
    markClass: styles.vercelMark,
  },
] as const;

export function AutofixSection({
  tone = "page",
  headingLevel = "h2",
  content,
  actionOnRight = false,
}: {
  actionOnRight?: boolean;
  tone?: "page" | "cloud";
  headingLevel?: "h2" | "h3";
  content?: {
    title: ReactNode;
    description: ReactNode;
    action: { label: string; href: string };
    visual?: ReactNode;
  };
}) {
  const Heading = headingLevel;

  return (
    <section
      className={`${styles.section} ${tone === "cloud" ? styles.cloud : ""} ${actionOnRight ? styles.actionOnRight : ""}`.trim()}
    >
      <div className={styles.banner}>
        <div className={styles.copy}>
          <Heading className={styles.title}>
            {content?.title ?? (
              <>
                <span className={styles.providerLine}>
                  <span>保留现有模型提供商，</span>
                  <span
                    className={styles.providerStack}
                    aria-label="兼容主流模型提供商与 AI 网关"
                  >
                    {PROVIDERS.map((provider) => (
                      <span
                        className={styles.providerLogo}
                        key={provider.name}
                        data-tooltip={provider.name}
                        aria-label={provider.name}
                        tabIndex={0}
                      >
                        <Image
                          className={`${provider.markClass} ${"darkIcon" in provider ? styles.providerLogoLight : ""}`.trim()}
                          src={provider.icon}
                          alt={`${provider.name} 标志`}
                          width={18}
                          height={18}
                        />
                        {"darkIcon" in provider ? (
                          <Image
                            className={`${provider.markClass} ${styles.providerLogoDark}`}
                            src={provider.darkIcon}
                            alt={`${provider.name} 标志`}
                            width={18}
                            height={18}
                          />
                        ) : null}
                      </span>
                    ))}
                  </span>
                </span>
                <span className={styles.titleLine}>用 Autofix 补齐可靠性。</span>
              </>
            )}
          </Heading>
          <p className={styles.description}>
            {content?.description ??
              "无论模型调用是直连还是经由 AI 网关，都可以原样保留。只需增加一次 Autofix API 调用，就能在用户看到之前修复无效的生成结果。"}
          </p>
          {!actionOnRight && (
            <BevelButton
              className={styles.cta}
              variant="secondary"
              href={content?.action.href ?? "/docs/autofix"}
              label={content?.action.label ?? "查看文档"}
              badge={<ArrowRight size={16} weight="bold" />}
            />
          )}
        </div>

        {actionOnRight ? (
          <div className={styles.bannerAction}>
            <BevelButton
              className={styles.cta}
              variant="secondary"
              href={content?.action.href ?? "/docs/autofix"}
              label={content?.action.label ?? "查看文档"}
              badge={<ArrowRight size={16} weight="bold" />}
            />
          </div>
        ) : content ? (
          <div className={styles.visual}>{content.visual}</div>
        ) : (
          <div
            className={styles.visual}
            role="img"
            aria-label="Autofix 将无效的生成输出修正为有效的 UI"
          >
            <div className={styles.illustration} aria-hidden="true">
              <Image
                className={`${styles.illustrationImage} ${styles.illustrationImageLight}`}
                src="/docs-cn/openui/images/gateway/autofix-illustration-light.webp"
                alt="Autofix 将无效的生成输出修正为有效的 UI"
                width={1940}
                height={636}
                unoptimized
              />
              <Image
                className={`${styles.illustrationImage} ${styles.illustrationImageDark}`}
                src="/docs-cn/openui/images/gateway/autofix-illustration-dark.webp"
                alt="Autofix 将无效的生成输出修正为有效的 UI"
                width={1940}
                height={636}
                unoptimized
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
