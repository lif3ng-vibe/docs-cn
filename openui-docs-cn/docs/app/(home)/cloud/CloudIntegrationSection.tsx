"use client";

import { Button } from "@/components/button";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { type ReactNode } from "react";
import { CloudCodeBlock } from "./CloudCodeBlock";
import styles from "./CloudIntegrationSection.module.css";

const CLIENT_EXAMPLE = `import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.THESYS_API_KEY,
  baseURL: "https://api.thesys.dev/v1",
});`;

const CUSTOMERS = [
  {
    name: "Pointlabs",
    background: "/docs-cn/openui/openui-cloud/pointlabs-bg.png",
    logo: "/docs-cn/openui/openui-cloud/pointlabs-logo.png",
    logoWidth: 153,
    logoHeight: 40,
    description:
      "Pointlabs 用 OpenUI Cloud 替换 A2UI，为语音优先的 AI 旅行管家提供动力",
    href: "https://www.thesys.dev/customers/point-labs",
  },
  {
    name: "Entelligence",
    background: "/docs-cn/openui/openui-cloud/entelligence-bg.png",
    logo: "/docs-cn/openui/openui-cloud/entelligence-logo.svg",
    logoWidth: 209,
    logoHeight: 40,
    description:
      "借助 OpenUI Cloud，通过 AI 原生的生成式 UI（Generative UI）体验交付工程智能。",
    href: "https://www.thesys.dev/customers/entelligence",
  },
  {
    name: "Wisdom AI",
    background: "/docs-cn/openui/openui-cloud/wisdom-bg.png",
    logo: "/docs-cn/openui/openui-cloud/wisdom-logo.svg",
    logoWidth: 168,
    logoHeight: 40,
    description:
      "使用 OpenUI Cloud 工件（artifact）创建可共享的报告，内含面向企业的业务洞察。",
    href: null,
  },
] as const;

export type CloudIntegrationStep = {
  title: string;
  description: string;
  href?: string;
};

export function CloudIntegrationSetup({
  title,
  titleId,
  description,
  steps,
  code,
  codeLabel,
  action,
  highlightLines,
  dimUnchanged = false,
  titleSize = "default",
}: {
  title: ReactNode;
  titleId?: string;
  description?: ReactNode;
  steps: CloudIntegrationStep[];
  code: string;
  codeLabel: string;
  action?: { label: string; href: string };
  highlightLines?: number[];
  dimUnchanged?: boolean;
  titleSize?: "default" | "medium";
}) {
  return (
    <div className={styles.inner}>
      <div className={styles.content}>
        <div className={styles.intro}>
          <h2 id={titleId} className={styles.title} data-size={titleSize}>
            {title}
          </h2>
          {description ? <p className={styles.description}>{description}</p> : null}
        </div>
        <ol className={styles.stepper} aria-label={codeLabel}>
          {steps.map((step, index) => (
            <li className={styles.step} key={step.title}>
              <span className={styles.stepMarker}>{index + 1}</span>
              <div className={styles.stepContent}>
                {step.href ? (
                  <a className={styles.stepLink} href={step.href} target="_blank" rel="noreferrer">
                    {step.title}
                    <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
                  </a>
                ) : (
                  <span className={styles.stepTitle}>{step.title}</span>
                )}
                <p className={styles.stepDescription}>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
        {action ? (
          <div className={styles.integrationAction}>
            <Button href={action.href} text={action.label} variant="tertiary" />
          </div>
        ) : null}
      </div>

      <div
        className={styles.codeColumn}
        id={`${titleId ?? "cloud-integration"}-code`}
        aria-label={codeLabel}
      >
        <CloudCodeBlock code={code} highlightLines={highlightLines} dimUnchanged={dimUnchanged} />
      </div>
    </div>
  );
}

export function CloudIntegrationSection() {
  const steps: CloudIntegrationStep[] = [
    {
      title: "生成 API 密钥",
      description: "在 OpenUI 控制台中创建 Cloud API 密钥。",
      href: "https://console.thesys.dev/keys",
    },
    {
      title: "更新你的 base URL",
      description: "将兼容 OpenAI 的客户端指向 OpenUI Cloud 端点。",
    },
  ];

  return (
    <section className={styles.section} aria-labelledby="cloud-integration-title">
      <CloudIntegrationSetup
        title={
          <>
            切换到 OpenUI <span className={styles.cloudTag}>Cloud</span>
            <br />
            只需几秒
          </>
        }
        titleId="cloud-integration-title"
        steps={steps}
        code={CLIENT_EXAMPLE}
        codeLabel="升级到 OpenUI Cloud"
      />

      <div className={styles.customers}>
        <h2 className={styles.customersTitle}>
          真实的产品与工作流，{" "}
          <span className={styles.customersTitleSecondary}>
            基于 OpenUI <span className={styles.cloudTag}>Cloud</span> 打造
          </span>
        </h2>

        <div className={styles.customerGrid}>
          {CUSTOMERS.map((customer) => (
            <article key={customer.name} className={styles.customerCard}>
              <Image
                className={styles.customerBackground}
                src={customer.background}
                alt={`${customer.name} 背景图`}
                fill
                sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 400px"
              />
              <div className={styles.customerOverlay} aria-hidden="true" />
              <Image
                className={styles.customerLogo}
                src={customer.logo}
                alt={customer.name}
                width={customer.logoWidth}
                height={customer.logoHeight}
              />
              <div className={styles.customerFooter}>
                <p className={styles.customerDescription}>{customer.description}</p>
                {customer.href ? (
                  <div className={styles.customerStory}>
                    <Button href={customer.href} text="阅读案例" variant="tertiary" />
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
