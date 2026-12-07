import {
  BENCHMARK_CANONICAL_URL,
  BENCHMARK_UPDATED_ISO,
  FRAMEWORK_BENCHMARK_URL,
  formatComparisonRows,
  formatSummaryRows,
} from "@/lib/benchmark-agent-data";
import { BRIEFS, LINKS, MODELS, RUNS_PER_FORMAT, RUNS_TOTAL } from "@/lib/benchmark-data";
import { createPageMetadata } from "@/lib/page-metadata";
import { BenchmarkDetailPage } from "../BenchmarkDetailPage";
import page from "./metadata";

export const metadata = createPageMetadata(page, {
  alternates: {
    types: {
      "application/json": "/benchmarks/framework/data.json",
      "text/csv": "/benchmarks/framework/data.csv",
      "text/markdown": "/benchmarks/framework/agent.md",
    },
  },
  openGraph: { type: "article", modifiedTime: BENCHMARK_UPDATED_ISO },
});

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  "@id": `${FRAMEWORK_BENCHMARK_URL}#dataset`,
  name: "Generative UI framework benchmark",
  description:
    "OpenUI, Google A2UI, and Vercel json-render compared across six models and 46 interface briefs.",
  url: FRAMEWORK_BENCHMARK_URL,
  dateModified: BENCHMARK_UPDATED_ISO,
  isPartOf: { "@id": `${BENCHMARK_CANONICAL_URL}#dataset` },
  isBasedOn: LINKS.rawData,
  license: "https://creativecommons.org/licenses/by/4.0/",
  measurementTechnique: `${BENCHMARK_CANONICAL_URL}/methodology`,
  variableMeasured: [
    "Structural validity percentage",
    "Render success percentage",
    "Cost per 46-screen pass in USD",
  ],
  distribution: [
    {
      "@type": "DataDownload",
      encodingFormat: "application/json",
      contentUrl: `${FRAMEWORK_BENCHMARK_URL}/data.json`,
    },
    {
      "@type": "DataDownload",
      encodingFormat: "text/csv",
      contentUrl: `${FRAMEWORK_BENCHMARK_URL}/data.csv`,
    },
    {
      "@type": "DataDownload",
      encodingFormat: "text/markdown",
      contentUrl: `${FRAMEWORK_BENCHMARK_URL}/agent.md`,
    },
  ],
};

export default function FrameworkBenchmarkPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c"),
        }}
      />
      <BenchmarkDetailPage
        eyebrow="生成式 UI 基准 · 框架"
        title="生成式 UI 框架基准"
        description="在相同的需求稿与生成条件下，OpenUI、Google A2UI 与 Vercel json-render 表现如何？"
        sections={[
          { id: "answer", label: "本基准回答什么" },
          { id: "summary", label: "格式总览" },
          { id: "results", label: "分模型结果" },
          { id: "condition", label: "受控条件" },
          { id: "downloads", label: "智能体可读数据" },
        ]}
        sibling={{ href: "/benchmarks/language", label: "语言/模型基准" }}
        downloads={[
          { href: "/docs-cn/openui/benchmarks/framework/agent.md", label: "智能体 Markdown" },
          { href: "/docs-cn/openui/benchmarks/framework/data.json", label: "JSON" },
          { href: "/docs-cn/openui/benchmarks/framework/data.csv", label: "CSV" },
          { href: LINKS.rawData, label: "已发布的原始结果", external: true },
          { href: "/docs-cn/openui/benchmarks/data.json", label: "合并数据集" },
        ]}
      >
        <section id="answer" aria-labelledby="answer-heading">
          <h2 id="answer-heading">本基准回答什么</h2>
          <p>
            这是对三种生成式 UI 格式的受控对比：OpenUI、Google A2UI 与 Vercel json-render。覆盖{" "}
            {MODELS.length} 个模型、{BRIEFS} 份界面需求稿，每份需求稿生成 4 次：每种格式{" "}
            {RUNS_PER_FORMAT.toLocaleString("en-US")} 次生成，总计{" "}
            {RUNS_TOTAL.toLocaleString("en-US")} 次评分。
          </p>
          <p>
            结构有效性与渲染成功是两个独立指标。一次生成可能已经在屏幕上呈现出内容，却仍未能通过完整的结构检查。
          </p>
        </section>

        <section id="summary" aria-labelledby="summary-heading">
          <h2 id="summary-heading">格式总览</h2>
          <div className="not-prose overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <caption className="sr-only">各生成式 UI 格式的汇总结果</caption>
              <thead>
                <tr className="border-b border-[color:var(--home-hairline)]">
                  <th scope="col" className="py-3 pr-5 font-medium">
                    格式
                  </th>
                  <th scope="col" className="py-3 pr-5 text-right font-medium">
                    结构有效性
                  </th>
                  <th scope="col" className="py-3 pr-5 text-right font-medium">
                    渲染成功
                  </th>
                  <th scope="col" className="py-3 pr-5 text-right font-medium">
                    空白屏幕
                  </th>
                  <th scope="col" className="py-3 text-right font-medium">
                    生成次数
                  </th>
                </tr>
              </thead>
              <tbody>
                {formatSummaryRows.map((row) => (
                  <tr key={row.format_id} className="border-b border-[color:var(--home-hairline)]">
                    <th scope="row" className="py-3 pr-5 font-medium">
                      {row.format_name}
                    </th>
                    <td className="py-3 pr-5 text-right tabular-nums">
                      {row.validity_score_percent.toFixed(1)}%
                    </td>
                    <td className="py-3 pr-5 text-right tabular-nums">
                      {row.render_rate_percent.toFixed(1)}%
                    </td>
                    <td className="py-3 pr-5 text-right tabular-nums">{row.blank_screens}</td>
                    <td className="py-3 text-right tabular-nums">
                      {row.runs.toLocaleString("en-US")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="results" aria-labelledby="results-heading">
          <h2 id="results-heading">分模型与格式的结果</h2>
          <div className="not-prose overflow-x-auto">
            <table className="w-full min-w-[800px] border-collapse text-left text-sm">
              <caption className="sr-only">
                按模型与格式统计的结构有效性、渲染成功与成本
              </caption>
              <thead>
                <tr className="border-b border-[color:var(--home-hairline)]">
                  <th scope="col" className="py-3 pr-5 font-medium">
                    模型
                  </th>
                  <th scope="col" className="py-3 pr-5 font-medium">
                    格式
                  </th>
                  <th scope="col" className="py-3 pr-5 text-right font-medium">
                    有效生成
                  </th>
                  <th scope="col" className="py-3 pr-5 text-right font-medium">
                    有效性
                  </th>
                  <th scope="col" className="py-3 pr-5 text-right font-medium">
                    渲染成功
                  </th>
                  <th scope="col" className="py-3 text-right font-medium">
                    成本 / 46 块屏幕
                  </th>
                </tr>
              </thead>
              <tbody>
                {formatComparisonRows.map((row) => (
                  <tr
                    key={`${row.model_id}-${row.format_id}`}
                    className="border-b border-[color:var(--home-hairline)]"
                  >
                    <th scope="row" className="py-3 pr-5 font-medium">
                      {row.model_name}
                    </th>
                    <td className="py-3 pr-5">{row.format_name}</td>
                    <td className="py-3 pr-5 text-right tabular-nums">
                      {row.valid_runs}/{row.total_runs}
                    </td>
                    <td className="py-3 pr-5 text-right tabular-nums">
                      {row.validity_score_percent.toFixed(1)}%
                    </td>
                    <td className="py-3 pr-5 text-right tabular-nums">
                      {row.render_rate_percent.toFixed(1)}%
                    </td>
                    <td className="py-3 text-right tabular-nums">
                      {row.cost_per_46_screen_pass_usd === null
                        ? "暂无数据"
                        : `$${row.cost_per_46_screen_pass_usd.toFixed(2)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="condition" aria-labelledby="condition-heading">
          <h2 id="condition-heading">受控条件</h2>
          <ul>
            <li>共用一份包含 70 个等价组件的目录。</li>
            <li>每种格式使用由其自带 SDK 生成的提示词。</li>
            <li>三份提示词都携带相同的两个完整示例。</li>
            <li>每份需求稿生成 4 次，输出上限 16,384 Token。</li>
            <li>支持的模型使用 temperature 0.7，推理保持最低或关闭。</li>
            <li>各 SDK 自带的校验，外加一层完全相同的共享完整性检查与组件数量下限。</li>
          </ul>
          <p>
            每一行都由同一个构建的 OpenUI 自带解析器（lang-core 0.2.16）评分。详见
            {` `}
            <a href="/docs-cn/openui/benchmarks/methodology">完整评测方法与复现步骤</a>。
          </p>
        </section>
      </BenchmarkDetailPage>
    </>
  );
}
