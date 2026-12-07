"use client";

import { EyeSlash, LockSimple, Scroll } from "@phosphor-icons/react";
import { SectionHeader } from "../../components/SectionHeader/SectionHeader";
import { InstallSplitButton } from "../../openclaw-os/InstallSplitButton";
import { GitHubBanner } from "../HeroSection/HeroSection";
import styles from "./StuckInChatSection.module.css";

const ICON_SIZE = 28;

const NEGATIVES = [
  {
    title: "没有可见性",
    description: "智能体的操作和上下文都埋在聊天里，你看不到它在做什么。",
    icon: <EyeSlash size={ICON_SIZE} weight="light" />,
  },
  {
    title: "没有结构",
    description: "一切都变成一条长长的滚动流，工作散落各处，难以回看。",
    icon: <Scroll size={ICON_SIZE} weight="light" />,
  },
  {
    title: "没有控制权",
    description: "任务、权限、执行都无法管理，只能发消息。",
    icon: <LockSimple size={ICON_SIZE} weight="light" />,
  },
];

export function StuckInChatSection({
  installCommand,
  windowsInstallCommand,
}: {
  installCommand: string;
  windowsInstallCommand: string;
}) {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={styles.header}>
          <SectionHeader title="你的智能体还被困在 Telegram 里吗？">
            <p className={styles.description}>
              OpenClaw 很强大，但把它困在聊天会话里，等于限制了它的能力。
            </p>
          </SectionHeader>
        </div>

        <ul className={styles.cards}>
          {NEGATIVES.map((item) => (
            <li key={item.title} className={styles.card}>
              <div className={styles.cardIcon}>{item.icon}</div>
              <h3 className={styles.cardTitle}>{item.title}</h3>
              <p className={styles.cardDescription}>{item.description}</p>
            </li>
          ))}
        </ul>

        <div className={styles.cta}>
          <p className={styles.ctaSub}>不到一分钟就能装好 OpenClaw OS</p>
          <InstallSplitButton macCommand={installCommand} winCommand={windowsInstallCommand} />
          <GitHubBanner
            href="https://github.com/thesysdev/openclaw-os"
            className={styles.ctaGithub}
          />
        </div>
      </div>
    </section>
  );
}
