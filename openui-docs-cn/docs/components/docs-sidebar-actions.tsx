"use client";

import { siteConfig } from "@/lib/layout.shared";
import * as Tooltip from "@radix-ui/react-tooltip";
import { ArrowRight, ArrowUpRight, Bot, LifeBuoy, MessageCircle } from "lucide-react";
import Link from "next/link";
import type { ComponentType } from "react";
import styles from "./docs-sidebar-actions.module.css";

type SidebarAction = {
  label: string;
  title: string;
  description: string;
  href: string;
  icon: ComponentType<{ "aria-hidden"?: boolean }>;
};

const SIDEBAR_ACTIONS: SidebarAction[] = [
  {
    label: "AI 配置",
    title: "编码智能体配置",
    description: "在你的编码智能体中使用 OpenUI 智能体技能或面向 LLM 的文档。",
    href: "/docs/mcp",
    icon: Bot,
  },
  {
    label: "Discord",
    title: "到 Discord 上提问",
    description: "向 OpenUI 团队和社区寻求帮助，分享你正在构建的东西。",
    href: siteConfig.discordUrl,
    icon: MessageCircle,
  },
  {
    label: "与我们聊聊",
    title: "卡住了？来聊聊",
    description:
      "告诉我们你卡在哪里、我们该改进什么，我们会在通话中帮你解决。",
    href: "https://zcal.co/t/thesys/demo",
    icon: LifeBuoy,
  },
];

function isExternal(href: string) {
  return href.startsWith("https://");
}

function destination(href: string) {
  return isExternal(href) ? new URL(href).hostname.replace(/^www\./, "") : href;
}

/** Links pinned to the bottom of every docs sidebar, with details on hover or focus. */
export function DocsSidebarActions() {
  return (
    <Tooltip.Provider delayDuration={150} skipDelayDuration={300} disableHoverableContent>
      <nav className={styles.sidebarActions} aria-label="入门与求助">
        {SIDEBAR_ACTIONS.map(({ label, title, description, href, icon: Icon }) => (
          <Tooltip.Root key={label}>
            <Tooltip.Trigger asChild>
              {isExternal(href) ? (
                <a
                  className={styles.sidebarAction}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={title}
                >
                  <Icon aria-hidden />
                  <span className={styles.sidebarActionLabel}>{label}</span>
                </a>
              ) : (
                <Link className={styles.sidebarAction} href={href} aria-label={title}>
                  <Icon aria-hidden />
                  <span className={styles.sidebarActionLabel}>{label}</span>
                </Link>
              )}
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                side="top"
                sideOffset={8}
                collisionPadding={12}
                className={styles.detailCard}
              >
                <span className={styles.detailTitle}>
                  <Icon aria-hidden />
                  {title}
                </span>
                <span className={styles.detailDescription}>{description}</span>
                <span className={styles.detailHost}>
                  {destination(href)}
                  {isExternal(href) ? <ArrowUpRight aria-hidden /> : <ArrowRight aria-hidden />}
                </span>
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        ))}
      </nav>
    </Tooltip.Provider>
  );
}
