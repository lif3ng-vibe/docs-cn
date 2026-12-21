"use client";

import { captureCreateCliCommandCopied } from "@/lib/analytics";
import { copyText } from "@/lib/copy-text";
import { Check, CheckCheck, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./AgentPicker.module.css";

/* What the button puts on the clipboard. A prompt to paste into an agent, not
   a shell command: it is copied verbatim, with nothing appended. */
export const AGENT_SETUP_PROMPT = `用 \`npx skills add thesysdev/skills\` 安装 OpenUI skill。问我想构建什么，以及是新建一个应用还是把 OpenUI 集成到现有应用里，然后用这个 skill 完成它。`;

/* The Gateway page's prompt: the same skill, pointed at Gateway. */
export const GATEWAY_SETUP_PROMPT = `用 \`npx skills add thesysdev/skills\` 安装 OpenUI skill。问我是要在 OpenUI Gateway 上新建应用，还是把现有应用迁移到 Gateway 上，然后用这个 skill 完成它。`;

/* The Dashboards page's prompt: the same skill, pointed at live dashboards. */
export const DASHBOARDS_SETUP_PROMPT = `用 \`npx skills add thesysdev/skills\` 安装 OpenUI skill。问我是要新建一个带实时仪表盘的应用（用 \`npx @openuidev/cli@latest create --example assistant-ui-dashboards\` 生成脚手架），还是把仪表盘加到现有应用里，然后按照该 skill 的 dashboards 指南完成它。`;

// The coding agents the prompt is written for; their marks ride along after
// the label. `wideMark` is for marks drawn small in their own box, which need
// a nudge to sit at the same visual weight as the rest. `inkMark` is for marks
// drawn in near-black, which would disappear on the black pill; marks with
// colour of their own keep it on both themes.
export const AGENTS = [
  {
    id: "claude",
    label: "Claude",
    mark: "https://cdn.simpleicons.org/claude",
    wideMark: false,
    inkMark: false,
  },
  {
    id: "codex",
    label: "Codex",
    mark: "/docs-cn/openui/brand-icons/openai.svg",
    wideMark: true,
    inkMark: true,
  },
  {
    id: "cursor",
    label: "Cursor",
    mark: "https://cdn.simpleicons.org/cursor",
    wideMark: false,
    inkMark: true,
  },
] as const;

const COPY_FEEDBACK_MS = 1800;

/* The hand-run path beside the button: the same create command, one row per
   package runner. The spec matches the hero command pill's. */
const CLI_RUNNERS = ["pnpx", "bunx", "yarn dlx", "npx"] as const;
const CLI_SPEC = "@openuidev/cli@latest create";

/**
 * The hero's agent CTA: one primary pill that copies the setup prompt, with
 * the marks of the agents it is written for after the label. Primary is
 * theme-inverted, in BevelButton's language: black on the light page, white
 * on the dark one.
 */
export function AgentPicker({
  command,
  className = "",
  onCopy,
  runner = true,
  analyticsSource = "homepage_hero",
  label = "接入智能体",
}: {
  command: string;
  className?: string;
  onCopy?: (command: string) => void;
  /* The "Build with pnpx" pairing; product pages show the agent button alone. */
  runner?: boolean;
  /* The `source` sent with the create command copy event. */
  analyticsSource?: string;
  /* The button's text; sections lower on a page can say what it copies. */
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [copiedRunner, setCopiedRunner] = useState<string | null>(null);
  const [hoveredRunner, setHoveredRunner] = useState<string | null>(null);
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runnerResetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
      }
      if (runnerResetTimeoutRef.current) {
        clearTimeout(runnerResetTimeoutRef.current);
      }
    };
  }, []);

  const handleClick = async () => {
    if (!(await copyText(command))) return;
    onCopy?.(command);
    setCopied(true);
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
    }
    resetTimeoutRef.current = setTimeout(() => setCopied(false), COPY_FEEDBACK_MS);
  };

  const handleRunnerCopy = async (runner: string, interaction: "primary" | "dropdown") => {
    const cliCommand = `${runner} ${CLI_SPEC}`;
    if (!(await copyText(cliCommand))) return;
    captureCreateCliCommandCopied(cliCommand, { source: analyticsSource, interaction });
    setCopiedRunner(runner);
    if (runnerResetTimeoutRef.current) {
      clearTimeout(runnerResetTimeoutRef.current);
    }
    runnerResetTimeoutRef.current = setTimeout(() => setCopiedRunner(null), COPY_FEEDBACK_MS);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`${styles.build} ${className}`.trim()}
        aria-label="复制面向你的编码智能体的设置提示词"
        /* Drives the tooltip's copied message; the button itself holds still. */
        data-copied={copied || undefined}
      >
        <span className={styles.label}>{label}</span>
        <span className={styles.marks} aria-hidden="true">
          {AGENTS.map((agent) => (
            <span key={agent.id} className={styles.markRing} data-agent={agent.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className={`${styles.mark} ${agent.wideMark ? styles.markWide : ""} ${
                  agent.inkMark ? styles.markInk : ""
                }`
                  .replace(/\s+/g, " ")
                  .trim()}
                src={agent.mark}
                alt={`${agent.label} 标志`}
                width={14}
                height={14}
              />
            </span>
          ))}
        </span>
        {/* The tooltip: what a click does, then the next step once copied. */}
        <span className={styles.tip} aria-hidden="true">
          <span className={styles.tipIcon}>
            <Copy className={styles.tipCopy} size={13} strokeWidth={2} />
            <CheckCheck className={styles.tipCheck} size={14} strokeWidth={2.5} />
          </span>
          {copied ? "去智能体里粘贴提示词" : "复制智能体提示词"}
        </span>
      </button>
      {/* The hand-run pairing: the same shape as the agent button, with the
          runner where the facepile sits. Desktop only; the mobile stack
          orders the two differently. Hovering opens the other runners, each
          row copying its create command. */}
      {runner ? (
        <span className={styles.runnerWrap}>
          <button
            type="button"
            className={styles.alt}
            aria-haspopup="menu"
            onClick={() => handleRunnerCopy("pnpx", "primary")}
          >
            <span className={styles.label}>使用</span>
            <span className={styles.runnerPill}>
              {/* Keyed, so a hovered row's runner slides in from below. */}
              <span key={hoveredRunner ?? "pnpx"} className={styles.runnerName}>
                {hoveredRunner ?? "pnpx"}
              </span>
            </span>
          </button>
          <span className={styles.srOnly} role="status">
            {copiedRunner ? `已复制 ${copiedRunner} ${CLI_SPEC}` : ""}
          </span>
          <div className={styles.runnerMenu} onMouseLeave={() => setHoveredRunner(null)}>
            <div className={styles.runnerCard} role="menu" aria-label="复制 create 命令">
              {CLI_RUNNERS.map((runner) => (
                <button
                  key={runner}
                  type="button"
                  role="menuitem"
                  className={styles.runnerItem}
                  onClick={() => handleRunnerCopy(runner, "dropdown")}
                  onMouseEnter={() => setHoveredRunner(runner)}
                >
                  <span>
                    <strong>{runner}</strong> {CLI_SPEC}
                  </span>
                  {/* The copied row's chip; the others keep its space empty. */}
                  <span
                    className={`${styles.runnerCopied} ${
                      copiedRunner === runner ? styles.runnerCopiedShown : ""
                    }`.trim()}
                    aria-hidden="true"
                  >
                    <Check size={12} strokeWidth={2.75} />
                    已复制
                  </span>
                </button>
              ))}
            </div>
          </div>
        </span>
      ) : null}
    </>
  );
}
