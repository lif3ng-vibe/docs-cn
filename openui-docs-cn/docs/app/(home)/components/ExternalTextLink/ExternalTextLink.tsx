import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import Link from "next/link";
import styles from "./ExternalTextLink.module.css";

export function ExternalTextLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  // 中文镜像：内站路径走 next/link（basePath 自动加前缀），原生 <a> 只留给外部 URL。
  if (href.startsWith("/")) {
    return (
      <Link
        className={[styles.link, className].filter(Boolean).join(" ")}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className={styles.label}>{children}</span>
        <ArrowUpRight className={styles.arrow} aria-hidden="true" size={14} strokeWidth={1.75} />
      </Link>
    );
  }

  return (
    <a
      className={[styles.link, className].filter(Boolean).join(" ")}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className={styles.label}>{children}</span>
      <ArrowUpRight className={styles.arrow} aria-hidden="true" size={14} strokeWidth={1.75} />
    </a>
  );
}
