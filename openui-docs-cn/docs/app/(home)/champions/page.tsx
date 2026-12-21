import svgPaths from "@/imports/svg-urruvoh2be";
import { createPageMetadata } from "@/lib/page-metadata";
import { Globe, Plus } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import { CHAMPIONS, type Champion, type ChampionLink } from "../data/champions";
import pageStyles from "../page.module.css";
import { FaqSection, type MarketingFaq } from "../sections/FaqSection/FaqSection";
import { Footer } from "../sections/Footer/Footer";
import { HeroSection } from "../sections/HeroSection/HeroSection";
import page from "./metadata";
import styles from "./page.module.css";

export const metadata = createPageMetadata(page);

const DISCORD_URL = "https://discord.gg/jkHbYXuCuz";

/* The real marks, from the same sources as the site's GitHub button and footer. */
const GITHUB_PATH =
  "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12";

const BRAND_MARKS: Partial<
  Record<ChampionLink["label"], { viewBox: string; path: string; size: number }>
> = {
  GitHub: { viewBox: "0 0 24 24", path: GITHUB_PATH, size: 17 },
  X: { viewBox: "0 0 24 24", path: svgPaths.pa1e7100, size: 15 },
  LinkedIn: { viewBox: "0 0 19 19", path: svgPaths.p26fc3100, size: 15 },
};

function LinkMark({ label }: { label: ChampionLink["label"] }) {
  const mark = BRAND_MARKS[label];
  if (!mark) return <Globe size={17} aria-hidden="true" />;
  return (
    <svg
      width={mark.size}
      height={mark.size}
      viewBox={mark.viewBox}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d={mark.path} />
    </svg>
  );
}

const FAQS: MarketingFaq[] = [
  {
    question: "如何上榜成为 Champion？",
    answer: [
      "你不需要为 OpenUI 仓库贡献代码。只要用 OpenUI 构建过东西——比如一个包、一个仓库、一个演示或一篇博客文章——就可以申请。",
      "把你构建的东西分享到 OpenUI Discord 的 Champions 频道。团队会审核申请，把新的 Champion 加到这个页面并授予 Champion 身份。频道里还有关于权益与 Champion 职责的完整说明。",
    ],
  },
  {
    question: "可以提名别人吗？",
    answer: [
      "可以。如果有人一直在用 OpenUI 构建或在帮助他人，请在 Champions 频道 @ 他们，并告诉我们他们做了什么。",
    ],
  },
  {
    question: "有持续的义务要求吗？",
    answer: [
      "没有配额要求。力所能及时持续构建、分享或帮忙即可；在 X 上发布你的作品时 @openuidev，我们会转发分享。",
      "长期没有动静的主页可能会被移出页面。",
    ],
  },
  {
    question: "我是 OpenUI 新手，该从哪里开始？",
    answer: [
      "用 npx @openuidev/cli@latest create 生成应用骨架，然后按照文档中的快速开始（Getting Started）指南操作。",
      "想参与贡献，可以浏览 OpenUI GitHub 仓库中的开放 issue；如果拿不准选哪个，可以在 Discord 里询问。",
    ],
  },
];

function ChampionCard({ champion }: { champion: Champion }) {
  return (
    <li className={styles.card}>
      <div className={styles.media}>
        <Image
          src={champion.photo}
          alt={champion.name}
          width={640}
          height={640}
          sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
          className={styles.photo}
        />
      </div>
      <div className={styles.body}>
        <div className={styles.identity}>
          <div className={styles.nameBlock}>
            <h3 className={styles.name}>{champion.name}</h3>
            <p className={styles.handle}>
              @{champion.handle}
              {champion.location ? ` · ${champion.location}` : null}
            </p>
          </div>
          <ul className={styles.links}>
            {champion.links.map((link) => (
              <li key={link.href}>
                <a
                  className={styles.iconLink}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${champion.name} 的 ${link.label} 主页`}
                  title={link.label}
                >
                  <LinkMark label={link.label} />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className={styles.bio}>{champion.bio}</p>
      </div>
    </li>
  );
}

/* The open seat: a grey slot the size of a card, one action in the middle. */
function JoinCard() {
  return (
    <li className={styles.joinCard}>
      <a className={styles.joinSlot} href={DISCORD_URL} target="_blank" rel="noopener noreferrer">
        <span className={styles.joinIcon} aria-hidden="true">
          <Plus size={22} weight="bold" />
        </span>
        <span className={styles.joinTitle}>成为 Champion</span>
        <span className={styles.joinText}>在 Discord 上分享你的作品</span>
      </a>
    </li>
  );
}

export default function ChampionsPage() {
  return (
    <div className={pageStyles.page}>
      <main className={styles.main}>
        <div className={styles.hero}>
          <HeroSection
            align="left"
            title="OpenUI Champions"
            subtitle="构建 OpenUI 的人们。"
            showCommand={false}
            showPreview={false}
            showPlaygroundButton={false}
            showGitHubBanner={false}
            showTagline={false}
            flushInnerInlinePadding
          />
        </div>

        <section className={styles.champions} aria-labelledby="meet-champions">
          <h2 id="meet-champions" className={styles.srOnly}>
            认识这些 Champion
          </h2>
          <ul className={styles.grid}>
            {CHAMPIONS.map((champion) => (
              <ChampionCard key={champion.handle} champion={champion} />
            ))}
            <JoinCard />
          </ul>
          <p className={styles.note}>
            Champion 们用 OpenUI 构建，并通过代码、产品反馈与面向社区的内容帮助它不断成型。
          </p>
        </section>

        <div className={styles.faq}>
          <FaqSection
            faqs={FAQS}
            titleId="champions-faq"
            firstOpen
            contact={
              <>
                还有其他问题？
                <br />
                欢迎在{" "}
                <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer">
                  Champions 频道
                </a>
                提问。
              </>
            }
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
