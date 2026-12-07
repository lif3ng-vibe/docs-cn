import { Footer } from "@/app/(home)/sections/Footer/Footer";
import { BENCHMARK_CANONICAL_URL } from "@/lib/benchmark-agent-data";
import {
  BRIEFS,
  CATALOG_COMPONENTS,
  FORMATS,
  LINKS,
  MODELS,
  REPO_ROOT,
  RUNS_PER_FORMAT,
} from "@/lib/benchmark-data";
import { createPageMetadata } from "@/lib/page-metadata";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { BevelButton } from "../../components/Button/BevelButton";
import { PillLink } from "../../components/Button/Button";
import benchmarkStyles from "../benchmarks.module.css";
import page from "./metadata";

export const metadata = createPageMetadata(page, {
  openGraph: { type: "article", modifiedTime: "2026-08-26" },
});

const SECTIONS = [
  { id: "setup", label: "基准设置" },
  { id: "scoring", label: "怎样才算有效" },
  { id: "reproduce", label: "复现结果" },
  { id: "notes", label: "重要说明" },
] as const;

const structuredData = {
  "@context": "https://schema.org",
  "@type": "TechArticle",
  "@id": `${BENCHMARK_CANONICAL_URL}/methodology#article`,
  headline: "Generative UI benchmark methodology",
  description: "How the OpenUI generative UI benchmark is generated, scored, and reproduced.",
  url: `${BENCHMARK_CANONICAL_URL}/methodology`,
  dateModified: "2026-08-26",
  author: { "@type": "Organization", name: "OpenUI by Thesys" },
  isPartOf: { "@id": `${BENCHMARK_CANONICAL_URL}#dataset` },
  codeRepository: REPO_ROOT,
};

export default function BenchmarkMethodologyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c"),
        }}
      />
      <div className="min-h-screen bg-[linear-gradient(to_bottom,var(--openui-foreground),var(--openui-background)_10rem,var(--openui-background)_calc(100%_-_10rem),var(--openui-foreground))] [[data-theme=dark]_&]:bg-[linear-gradient(to_bottom,#000,var(--swatch-neutral-950)_28rem,var(--swatch-neutral-950)_calc(100%_-_28rem),#000)]">
        <main className="mx-auto flex w-full max-w-[var(--home-container-wide)] gap-4 px-4 pt-16 pb-40 lg:gap-28 lg:pr-8 min-[1249px]:pl-0 min-[1024px]:max-[1248px]:pl-8">
          <aside className="hidden w-56 shrink-0 lg:block">
            <div className="sticky top-24">
              <p className="mb-3 text-sm font-medium text-fd-foreground">本页内容</p>
              <ul className="space-y-2 text-sm text-[color:var(--openui-text-neutral-tertiary)]">
                {SECTIONS.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`}>{section.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            <h1 className="mb-2 text-[length:var(--home-title-size)] font-[family-name:var(--home-font-display)] font-medium leading-[var(--home-title-leading)] tracking-[var(--home-title-tracking)] text-[color:var(--openui-text-neutral-primary)]">
              评测方法
            </h1>
            <p className="mb-4 text-[length:var(--home-lead-size)] font-[family-name:var(--home-font-text)] leading-[var(--home-lead-leading)] text-[color:var(--openui-text-neutral-secondary)]">
              一份组件目录、同样的 46 份界面需求稿、一套共享的评分标准。
            </p>
            <nav
              aria-label="评测方法页操作"
              className="flex flex-wrap items-center gap-2 border-b border-[color:var(--home-hairline)] pb-6"
            >
              <BevelButton
                href="/benchmarks"
                label="基准测试"
                variant="secondary"
                className={benchmarkStyles.heroButton}
                badge={
                  <ArrowRight
                    className={benchmarkStyles.actionIcon}
                    strokeWidth={2.25}
                    aria-hidden="true"
                  />
                }
              />
              <PillLink
                href={REPO_ROOT}
                variant="ghost"
                external
                arrow={<ArrowUpRight size={16} strokeWidth={2.25} aria-hidden="true" />}
              >
                源码
              </PillLink>
            </nav>

            <article className="prose mt-8 min-w-0">
              <section id="setup" aria-labelledby="setup-heading">
                <h2 id="setup-heading">基准设置</h2>
                <p>
                  我们测试模型在未被告知该用哪些组件或布局时，生成可用界面的可靠程度。
                </p>
                <ul>
                  <li>
                    <strong>{BRIEFS} 份需求稿</strong>，横跨五个复杂度档位，从简单屏幕到高密度工作台。
                  </li>
                  <li>
                    <strong>{CATALOG_COMPONENTS} 个等价组件</strong>，对所有格式开放。
                  </li>
                  <li>
                    <strong>每份需求稿生成 4 次</strong>，输出上限 16,384 Token。
                  </li>
                  <li>
                    <strong>temperature 0.7</strong>（在支持处启用），推理保持最低或关闭。
                  </li>
                </ul>
                <p>
                  框架对比中，同样的需求稿在 {MODELS.length} 个模型与 {FORMATS.length}{" "}
                  种格式上运行：OpenUI、Google A2UI 与 Vercel json-render。即每种格式{" "}
                  {RUNS_PER_FORMAT.toLocaleString("en-US")} 次生成。
                </p>
                <p>
                  每种格式使用由其自带 SDK 生成的提示词。三者收到相同的两个完整示例，且组件目录都会对照同一份参考目录进行检查。
                </p>
              </section>

              <section id="scoring" aria-labelledby="scoring-heading">
                <h2 id="scoring-heading">怎样才算有效</h2>
                <p>
                  每种格式先由其自带的 SDK 解析并校验，随后再对三种格式执行相同的完整性检查。
                </p>
                <p>一次生成在满足以下条件时通过结构有效性检查：</p>
                <ul>
                  <li>成功解析并产出根节点；</li>
                  <li>使用的组件均为已知组件，required 与枚举属性取值有效；</li>
                  <li>所有引用均可解析，没有孤立节点；</li>
                  <li>未因触及输出上限而中断；以及</li>
                  <li>
                    可达组件的数量不少于需求稿中的要求数量。
                  </li>
                </ul>
                <p>
                  <strong>渲染成功是另一项独立指标</strong>。它只记录是否出现了非空白屏幕。一块屏幕可以渲染成功，却仍未通过结构有效性检查。
                </p>
              </section>

              <section id="reproduce" aria-labelledby="reproduce-heading">
                <h2 id="reproduce-heading">复现结果</h2>
                <p>
                  模型的原始输出与评分结果都提交在基准仓库中。评分器离线运行，因此无需模型 API
                  密钥即可对已发布的输出重新评分。重新生成的结果文件与仓库中提交的文件完全一致（无 diff），即为完整性校验。
                </p>
                <p>
                  仓库 README 包含 Node 与 A2UI Python 的确切环境配置，以及为单个模型或整个基准重新评分所需的命令。
                </p>
                <p>
                  <a href={LINKS.latestReadme}>阅读复现说明</a>，或查看{" "}
                  <a href={LINKS.rawOutputs}>已发布的原始输出</a>。
                </p>
              </section>

              <section id="notes" aria-labelledby="notes-heading">
                <h2 id="notes-heading">重要说明</h2>
                <div className="not-prose my-6 border-l-2 border-[color:var(--openui-text-neutral-primary)] pl-5 text-sm leading-6 text-[color:var(--openui-text-neutral-secondary)]">
                  每一行都由同一个构建的 OpenUI 自带解析器{` `}
                  <strong>lang-core 0.2.16</strong> 评分，它会校验枚举与标量属性取值。原始输出与逐次评分结果均已提交，可供独立复核。
                </div>
                <ul>
                  <li>
                    组件数量下限可以防止极小的有效输出蒙混过关，但它不评判视觉质量，也不能证明每条需求都被正确理解。
                  </li>
                  <li>
                    成本按实测 Token 与牌价计算。隐藏的推理 Token 可能让实际账单更高。
                  </li>
                  <li>
                    自托管模型的成本被标记为“不可比”，而非视为免费。
                  </li>
                  <li>
                    本基准由 OpenUI 构建。方法与输出均已公开，欢迎查验与质疑结果。
                  </li>
                </ul>
              </section>
            </article>
          </div>
        </main>
      </div>
      <Footer />
    </>
  );
}
