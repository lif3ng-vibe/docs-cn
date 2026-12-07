"use client";

import { Popover, PopoverContent, PopoverTrigger } from "fumadocs-ui/components/ui/popover";
import { useCopyButton } from "fumadocs-ui/utils/use-copy-button";
import { Check, Copy, SquareTerminal } from "lucide-react";
import { Fragment } from "react";
import styles from "./showcase.module.css";

type RunLocallyProps = {
  title: string;
  name: string;
  env?: { file: string; key?: string };
};

/** Shows the exact `openui create` command for an example and what it will ask for. */
export function RunLocally({ title, name, env }: RunLocallyProps) {
  const command = `npx @openuidev/cli@latest create --example ${name}`;
  const [copied, onCopy] = useCopyButton(() => navigator.clipboard.writeText(command));

  return (
    <Popover>
      <PopoverTrigger className={styles.runButton}>
        <SquareTerminal aria-hidden className={styles.cardLinkIcon} />
        本地运行
      </PopoverTrigger>
      <PopoverContent align="start" className={styles.runPopover}>
        <p className={styles.runTitle}>本地运行 {title}</p>
        <div className={styles.runCommand}>
          {/* Wrap only between words so a flag like `--example` never splits across lines. */}
          <code>
            {command.split(" ").map((word, index) => (
              <Fragment key={index}>
                {index > 0 ? " " : null}
                <span className={styles.runWord}>{word}</span>
              </Fragment>
            ))}
          </code>
          <button
            type="button"
            className={styles.runCopy}
            aria-label={copied ? "已复制命令" : "复制命令"}
            onClick={onCopy}
          >
            {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
          </button>
        </div>
        <p className={styles.runNote}>
          {env?.key ? (
            <>
              CLI 会把这个示例复制到一个新文件夹，并要求输入你的 <code>{env.key}</code>，
              它会将其保存到 <code>{env.file}</code>。
            </>
          ) : (
            <>
              CLI 会把这个示例复制到一个新文件夹。这个示例需要不止一个 API 密钥，
              请按其 README 中的说明设置。
            </>
          )}
        </p>
      </PopoverContent>
    </Popover>
  );
}
