import type { ReactNode } from "react";
import Link from "next/link";
import styles from "./BevelButton.module.css";

/**
 * Beveled pill CTA with a circular badge. Shared by the home content sections
 * (View benchmarks, View Documentation, Talk to our team) so the button lives
 * in one place.
 *
 * Three variants, each drawn for a light or a dark page: `primary` is black
 * and white, `secondary` a subtle fill of the page's own ink, and `tertiary`
 * no fill at all, just the hairline and the disc, for grey bands where a
 * fill would read as a second grey. Without a badge there is no disc, and
 * the padding is the same on both sides. On phones it becomes a full-width
 * pill to match the hero CTAs.
 */
export function BevelButton({
  href,
  label,
  badge,
  variant = "secondary",
  external = false,
  className = "",
}: {
  /* Optional: without it the button renders as a plain span, for showing the
     button inside a larger link such as a whole card. */
  href?: string;
  label: string;
  /* The icon in the disc at the pill's end. Leave it out for no disc. */
  badge?: ReactNode;
  variant?: "primary" | "secondary" | "tertiary";
  external?: boolean;
  className?: string;
}) {
  const variantClass = { primary: styles.primary, secondary: "", tertiary: styles.tertiary }[
    variant
  ];
  const hasBadge = badge !== undefined && badge !== null && badge !== false;
  const classes = [styles.button, variantClass, hasBadge ? "" : styles.plain, className]
    .filter(Boolean)
    .join(" ");
  const externalProps = external ? { target: "_blank", rel: "noopener noreferrer" } : {};

  const content = (
    <>
      <span className={styles.label}>{label}</span>
      {hasBadge && (
        <span className={styles.badge} aria-hidden="true">
          {badge}
        </span>
      )}
    </>
  );

  if (href === undefined) {
    return <span className={classes}>{content}</span>;
  }

  // 中文镜像：内站路径一律走 next/link（basePath 自动加前缀），原生 <a> 只留给
  // 外部 URL；上游有部分内链 CTA 也标了 external，子路径部署下原生 <a> 会 404。
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes} {...externalProps}>
        {content}
      </Link>
    );
  }

  return (
    <a href={href} className={classes} {...externalProps}>
      {content}
    </a>
  );
}
