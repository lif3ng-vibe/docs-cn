import { CopyCommand } from "@/components/CopyCommand";
import { WebsiteThemeProvider } from "@/components/website-theme-provider";
import {
  DEMOS_PAUSED_MESSAGE,
  isProxiedDemoSlug,
  PROXIED_DEMOS,
  proxiedDemoLocalCommand,
} from "@/lib/demos-offline";
import type { Metadata } from "next";
import { getImageProps } from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import "./demo-unavailable.css";

/* proxy.ts rewrites /demo/<slug> here while NEXT_PUBLIC_DEMOS_DISABLED is set, so the
   visitor keeps the demo's URL and sees how to run it locally instead. */

export const metadata: Metadata = {
  title: "演示暂时离线",
  robots: { index: false, follow: false },
};

export function generateStaticParams() {
  return Object.keys(PROXIED_DEMOS).map((demo) => ({ demo }));
}

export default async function DemoUnavailablePage(props: PageProps<"/demo-unavailable/[demo]">) {
  const { demo } = await props.params;
  if (!isProxiedDemoSlug(demo)) notFound();
  const { title, repo, screenshots } = PROXIED_DEMOS[demo];

  // One <picture>, so each screen size downloads only its own capture.
  const common = { alt: "", sizes: "100vw", quality: 95, priority: true };
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({ ...common, src: screenshots.desktop, width: 2880, height: 1800 });
  const {
    props: { srcSet: mobileSrcSet, ...mobileImg },
  } = getImageProps({ ...common, src: screenshots.mobile, width: 780, height: 1688 });

  return (
    <WebsiteThemeProvider>
      <main className="demo-unavailable">
        {/* The demo itself, dimmed behind the notice like a dialog's backdrop. */}
        <picture>
          <source media="(min-width: 768px)" srcSet={desktopSrcSet} />
          <img {...mobileImg} alt="" srcSet={mobileSrcSet} className="demo-unavailable-shot" />
        </picture>
        <div className="demo-unavailable-backdrop" aria-hidden="true" />
        <div className="demo-unavailable-card">
          <h1>{title} 暂时离线</h1>
          <p>{DEMOS_PAUSED_MESSAGE} 在此期间，你可以在本地运行它：</p>
          <CopyCommand command={proxiedDemoLocalCommand(demo)} />
          <div className="demo-unavailable-actions">
            <a
              className="demo-unavailable-primary"
              href={`https://github.com/${repo}`}
              target="_blank"
              rel="noreferrer"
            >
              在 GitHub 上查看
            </a>
            <Link className="demo-unavailable-secondary" href="/demos">
              全部演示
            </Link>
          </div>
        </div>
      </main>
    </WebsiteThemeProvider>
  );
}
