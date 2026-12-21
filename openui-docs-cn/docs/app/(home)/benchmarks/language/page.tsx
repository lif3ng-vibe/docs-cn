import {
  BENCHMARK_CANONICAL_URL,
  LANGUAGE_BENCHMARK_URL,
  MODEL_BOARD_UPDATED_ISO,
  modelBoardRows,
} from "@/lib/benchmark-agent-data";
import { BRIEFS, MODEL_BOARD_SIZE } from "@/lib/benchmark-data";
import { createPageMetadata } from "@/lib/page-metadata";
import { BenchmarkDetailPage } from "../BenchmarkDetailPage";
import page from "./metadata";

export const metadata = createPageMetadata(page, {
  alternates: {
    types: {
      "application/json": "/benchmarks/language/data.json",
      "text/csv": "/benchmarks/language/data.csv",
      "text/markdown": "/benchmarks/language/agent.md",
    },
  },
  openGraph: { type: "article", modifiedTime: MODEL_BOARD_UPDATED_ISO },
});

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  "@id": `${LANGUAGE_BENCHMARK_URL}#dataset`,
  name: "OpenUI language and model benchmark",
  description: `Structural validity and measured cost across ${MODEL_BOARD_SIZE} models generating OpenUI.`,
  url: LANGUAGE_BENCHMARK_URL,
  dateModified: MODEL_BOARD_UPDATED_ISO,
  isPartOf: { "@id": `${BENCHMARK_CANONICAL_URL}#dataset` },
  license: "https://creativecommons.org/licenses/by/4.0/",
  measurementTechnique: `${BENCHMARK_CANONICAL_URL}/methodology`,
  variableMeasured: ["Structural validity percentage", "Cost per task in USD"],
  distribution: [
    {
      "@type": "DataDownload",
      encodingFormat: "application/json",
      contentUrl: `${LANGUAGE_BENCHMARK_URL}/data.json`,
    },
    {
      "@type": "DataDownload",
      encodingFormat: "text/csv",
      contentUrl: `${LANGUAGE_BENCHMARK_URL}/data.csv`,
    },
    {
      "@type": "DataDownload",
      encodingFormat: "text/markdown",
      contentUrl: `${LANGUAGE_BENCHMARK_URL}/agent.md`,
    },
  ],
};

const costLabel = (row: (typeof modelBoardRows)[number]) =>
  row.cost_per_task_usd === null
    ? "不可比"
    : row.cost_per_task_usd === 0
      ? "$0 / 免费"
      : `$${row.cost_per_task_usd.toFixed(4)}`;

const COST_LABEL: Record<string, string> = {
  "self-hosted": "自托管",
  free: "免费",
  "provider-list-price": "按提供商牌价",
};

export default function LanguageBenchmarkPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c"),
        }}
      />
      <BenchmarkDetailPage
        eyebrow="OpenUI 基准 · 模型"
        title="OpenUI 语言与模型基准"
        description="不同模型生成结构有效 OpenUI 的可靠度与经济性如何？"
        sections={[
          { id: "answer", label: "本基准回答什么" },
          { id: "results", label: "全部模型结果" },
          { id: "interpretation", label: "如何解读" },
          { id: "downloads", label: "智能体可读数据" },
        ]}
        sibling={{ href: "/benchmarks/framework", label: "框架基准" }}
        downloads={[
          { href: "/docs-cn/openui/benchmarks/language/agent.md", label: "智能体 Markdown" },
          { href: "/docs-cn/openui/benchmarks/language/data.json", label: "JSON" },
          { href: "/docs-cn/openui/benchmarks/language/data.csv", label: "CSV" },
          { href: "/docs-cn/openui/benchmarks/data.json", label: "合并数据集" },
        ]}
      >
        <section id="answer" aria-labelledby="answer-heading">
          <h2 id="answer-heading">本基准回答什么</h2>
          <p>
            本基准在同一 OpenUI 任务下对比 {modelBoardRows.length} 个模型：{" "}
            {BRIEFS} 份界面需求稿，每份生成 4 次，并按结构有效性评分。图表将该分数与每个生成任务的实测牌价成本配对展示（在存在可比{" "}
            API 价格的情况下）。
          </p>
          <p>
            高分意味着生成的组件图成功解析、产出了根节点、引用全部解析成功、使用了有效的 required{" "}
            与枚举属性、未被截断，并达到共享的组件数量下限。它不是通用智能评分。
          </p>
        </section>

        <section id="results" aria-labelledby="results-heading">
          <h2 id="results-heading">全部模型结果</h2>
          <p>
            下方列出全部 {modelBoardRows.length} 行，包括可视图表默认不勾选的 5 个紧凑或本地模型；图表初始只显示{" "}
            70% 及以上的模型。
          </p>
          <div className="not-prose overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <caption className="sr-only">
                各模型在 OpenUI 上的结构有效性与实测成本
              </caption>
              <thead>
                <tr className="border-b border-[color:var(--home-hairline)]">
                  <th scope="col" className="py-3 pr-5 font-medium">
                    模型
                  </th>
                  <th scope="col" className="py-3 pr-5 font-medium">
                    提供方
                  </th>
                  <th scope="col" className="py-3 pr-5 text-right font-medium">
                    有效
                  </th>
                  <th scope="col" className="py-3 pr-5 text-right font-medium">
                    成本 / 任务
                  </th>
                  <th scope="col" className="py-3 pr-5 font-medium">
                    定价
                  </th>
                  <th scope="col" className="py-3 pr-5 font-medium">
                    Pareto
                  </th>
                  <th scope="col" className="py-3 font-medium">
                    默认视图
                  </th>
                </tr>
              </thead>
              <tbody>
                {modelBoardRows.map((row) => (
                  <tr key={row.model_id} className="border-b border-[color:var(--home-hairline)]">
                    <th scope="row" className="py-3 pr-5 font-medium">
                      {row.model_name}
                    </th>
                    <td className="py-3 pr-5">{row.provider}</td>
                    <td className="py-3 pr-5 text-right tabular-nums">
                      {row.validity_score_percent.toFixed(1)}%
                    </td>
                    <td className="py-3 pr-5 text-right tabular-nums">{costLabel(row)}</td>
                    <td className="py-3 pr-5">{COST_LABEL[row.cost_type] ?? row.cost_type}</td>
                    <td className="py-3 pr-5">{row.pareto_frontier ? "是" : "否"}</td>
                    <td className="py-3">{row.default_selected ? "显示" : "隐藏"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="interpretation" aria-labelledby="interpretation-heading">
          <h2 id="interpretation-heading">如何解读</h2>
          <ul>
            <li>提供方颜色仅用于标识公司，不代表质量高低。</li>
            <li>
              Pareto 点指在实测成本与结构有效性两项上都不被其他点压制的点。它不是通用的模型排名。
            </li>
            <li>
              自托管模型的成本记为 null，因为没有可比的 API 牌价。null 不等于免费。
            </li>
            <li>
              每一行都由同一个构建的 OpenUI 自带解析器（lang-core 0.2.16）评分，该解析器会校验枚举与标量属性取值。
            </li>
          </ul>
          <p>
            确切的生成与评分条件记录在
            {` `}
            <a href="/docs-cn/openui/benchmarks/methodology">评测方法页</a>。
          </p>
        </section>
      </BenchmarkDetailPage>
    </>
  );
}
