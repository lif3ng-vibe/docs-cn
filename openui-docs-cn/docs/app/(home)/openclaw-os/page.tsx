import { createPageMetadata } from "@/lib/page-metadata";
import styles from "../page.module.css";
import { Footer } from "../sections/Footer/Footer";
import { HeroSection } from "../sections/HeroSection/HeroSection";
import heroStyles from "../sections/HeroSection/HeroSection.module.css";
import { PossibilitiesSection } from "../sections/PossibilitiesSection/PossibilitiesSection";
import { StuckInChatSection } from "../sections/StuckInChatSection/StuckInChatSection";
import { InstallSplitButton } from "./InstallSplitButton";
import page from "./metadata";
import { OpenClawFeatures } from "./OpenClawFeatures";

const INSTALL_COMMAND = "curl -fsSL https://openui.com/openclaw-os/install.sh | bash";
const WINDOWS_INSTALL_COMMAND =
  'powershell -c "irm https://openui.com/openclaw-os/install.ps1 | iex"';

export const metadata = createPageMetadata(page);

export default function OpenClawOSPage() {
  return (
    <div className={styles.page}>
      <div className={styles.heroShell}>
        <HeroSection
          title={
            <>
              OpenClaw <span className={heroStyles.titleAccent}>OS</span>
            </>
          }
          subtitle={
            <>
              OpenClaw{" "}
              <span className={heroStyles.subtitleLogoTile} aria-hidden="true">
                <img src="/docs-cn/openui/openclaw-dark.svg" alt="OpenClaw 标志" />
              </span>
               的默认工作区。
            </>
          }
          command={INSTALL_COMMAND}
          commandSlot={
            <InstallSplitButton macCommand={INSTALL_COMMAND} winCommand={WINDOWS_INSTALL_COMMAND} />
          }
          align="left"
          desktopPreviewImage="/docs-cn/openui/openclaw-os/hero-light.webp"
          desktopPreviewImageDark="/docs-cn/openui/openclaw-os/hero-dark.webp"
          desktopPreviewImageAlt="OpenClaw OS 工作区"
          desktopPreviewImageWidth={1568}
          desktopPreviewImageHeight={940}
          mobilePreviewImage="/docs-cn/openui/openclaw-os/hero-light.webp"
          mobilePreviewImageDark="/docs-cn/openui/openclaw-os/hero-dark.webp"
          mobilePreviewImageAlt="OpenClaw OS 工作区"
          mobilePreviewImageWidth={1568}
          mobilePreviewImageHeight={940}
          smallSubtitle
          showPlaygroundButton={false}
          showGitHubBanner={false}
          showTagline={false}
        />
      </div>
      <div className={styles.contentSection}>
        <div className={styles.contentShell}>
          <OpenClawFeatures />
          <PossibilitiesSection
            title="有什么场景，就生成一个应用……"
            tagline="有了 OpenClaw OS，任何用例都能变成一个可用的应用——即时生成，并始终以实时数据保持更新。"
            cards={[
              {
                titlePrefix: "一个应用，",
                title: "追踪公司销量。",
                lightImage: "/docs-cn/openui/business-health-light.png",
                darkImage: "/docs-cn/openui/business-health-dark.png",
              },
              {
                titlePrefix: "一个应用，",
                title: "监控迭代进度。",
                lightImage: "/docs-cn/openui/engineering-board-light.png",
                darkImage: "/docs-cn/openui/engineering-board-dark.png",
              },
              {
                titlePrefix: "一个应用，",
                title: "观察社交媒体动态。",
                lightImage: "/docs-cn/openui/marketing-dashboard-light.png",
                darkImage: "/docs-cn/openui/marketing-dashboard-dark.png",
              },
              {
                titlePrefix: "一个应用，",
                title: "追踪股市行情。",
                lightImage: "/docs-cn/openui/stocks-tracker-light.png",
                darkImage: "/docs-cn/openui/stocks-tracker-dark.png",
              },
            ]}
          />
          <StuckInChatSection
            installCommand={INSTALL_COMMAND}
            windowsInstallCommand={WINDOWS_INSTALL_COMMAND}
          />
        </div>
      </div>
      <Footer />
    </div>
  );
}
