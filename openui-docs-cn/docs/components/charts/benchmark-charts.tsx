"use client";

import { MarketingTable } from "@/components/marketing-table";
import {
  BRIEFS,
  COST_MODELS,
  FORMATS,
  FORMAT_ORDER,
  type FormatId,
  MODELS,
  type ModelId,
  blankScreens,
  blanksOver,
  completionByModel,
  completionOver,
  costPer1kScreens,
  costPerPass,
  formatLabel,
  runCounts,
  runsOver,
  tokens,
} from "@/lib/benchmark-data";
import type { ReactNode } from "react";
import {
  Chart,
  ChartDataDisclosure,
  Chip,
  DataTable,
  Row,
  styles as s,
  slotClass,
  useVizSkin,
} from "./primitives";

const slotOf = (id: FormatId) => FORMATS.find((f) => f.id === id)!.series;
const markOf = (id: FormatId) => FORMATS.find((f) => f.id === id)!.mark;
const usd = (n: number) => `$${n.toFixed(2)}`;

const ALL_MODELS = MODELS.map((m) => m.id);
const isFullSet = (models: readonly ModelId[]) => models.length === MODELS.length;

/* 1 ─ completion, model by model: the table --------------------------- */

export function CompletionByModel({
  models = ALL_MODELS,
  formats = FORMAT_ORDER,
  sub,
  note,
  flatTable = false,
}: {
  models?: readonly ModelId[];
  formats?: readonly FormatId[];
  sub?: string;
  note?: ReactNode | null;
  flatTable?: boolean;
} = {}) {
  const { vivid } = useVizSkin();
  const shownModels = MODELS.filter((m) => models.includes(m.id));
  const shownFormats = FORMAT_ORDER.filter((f) => formats.includes(f));
  return (
    <Chart
      title="各模型的结构有效性"
      sub={
        sub ??
        "组件图解析、生成根节点、引用解析与校验通过的频率。两个模型明显偏向 OpenUI，一个明显偏向 A2UI，其余三个处于噪声区间内。"
      }
      tight
      note={
        note !== undefined ? (
          note
        ) : (
          <>
            {BRIEFS} 份需求稿 · 每种格式 {runsOver(models).toLocaleString()} 次
            {isFullSet(models) ? "" : `（6 个模型中的 ${shownModels.length} 个）`}，每格 184 次，所有模型条件一致；小于约 3
            个百分点的差距属于噪声。
          </>
        )
      }
    >
      <MarketingTable
        compact
        edgeToEdgeMobile
        className={`${s.benchmarkTable} ${s.tableWide} ${flatTable ? s.tableFlat : ""}`}
      >
        <caption className={s.tableCaption}>
          各模型与各生成式 UI 格式的结构有效性百分比
        </caption>
        <thead>
          <tr>
            <th scope="col">模型</th>
            {FORMATS.filter((f) => shownFormats.includes(f.id)).map((f) => (
              <th key={f.id} scope="col" className={slotClass(f.series)}>
                <span className={s.colHead}>
                  {vivid ? <Chip mark={f.mark} /> : null}
                  {f.label}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shownModels.map((m, ri) => {
            const top = Math.max(...shownFormats.map((id) => completionByModel[m.id][id]));
            return (
              <tr key={m.id} style={{ "--d": `${ri * 45}ms` } as React.CSSProperties}>
                <th scope="row">
                  <span className={s.model}>
                    {vivid ? <Chip mark={m.mark} /> : null}
                    {m.label}
                    <span className={s.vendor}>{m.vendor}</span>
                  </span>
                </th>
                {shownFormats.map((id) => (
                  <td
                    key={id}
                    className={`${slotClass(slotOf(id))} ${s.tip}`}
                    data-tip={`${m.label} × ${formatLabel(id)}。${runCounts[m.id][id].runs} 次生成中 ${runCounts[m.id][id].complete} 次完整`}
                  >
                    {completionByModel[m.id][id] === top ? (
                      <span className={s.best}>
                        {vivid ? <span className={s.bestMark} aria-hidden /> : null}
                        {completionByModel[m.id][id].toFixed(1)}
                      </span>
                    ) : (
                      completionByModel[m.id][id].toFixed(1)
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
          {shownModels.length > 1 ? (
            <tr className={s.avgRow}>
              <th scope="row">平均</th>
              {shownFormats.map((id) => {
                const bestMean = shownFormats.reduce((a, b) =>
                  completionOver(b, models) > completionOver(a, models) ? b : a,
                );
                return (
                  <td key={id} className={slotClass(slotOf(id))}>
                    {id === bestMean ? (
                      <span className={s.best}>{completionOver(id, models).toFixed(1)}</span>
                    ) : (
                      completionOver(id, models).toFixed(1)
                    )}
                  </td>
                );
              })}
            </tr>
          ) : null}
        </tbody>
      </MarketingTable>
    </Chart>
  );
}

/* 2 ─ blank screens --------------------------------------------------- */

export function BlankScreens({
  models = ALL_MODELS,
  formats = FORMAT_ORDER,
}: {
  models?: readonly ModelId[];
  formats?: readonly FormatId[];
} = {}) {
  const full = isFullSet(models);
  const shownFormats = FORMAT_ORDER.filter((f) => formats.includes(f));
  const count = (id: FormatId) => (full ? blankScreens[id] : blanksOver(id, models));
  const runs = runsOver(models);
  const worst = Math.max(1, ...shownFormats.map(count));
  const fewest = Math.min(...shownFormats.map(count));
  return (
    <Chart
      title="完全空白的屏幕"
      sub="用户完全看不到任何内容的生成。OpenUI 一行出错只损失那一行；JSON 文档出错则损失整块屏幕。"
      note={
        full ? (
          <>
            每种格式 {runs.toLocaleString()}&#32;次生成，按各家 SDK 自带渲染器的实际输出统计。
            OpenUI 唯一一次空白是一次空的 API 响应；A2UI 则会在任一组件无效时丢弃整条 updateComponents 消息。
          </>
        ) : (
          <>
            6 个模型中取 {models.length}&#32;个，每种格式 {runs.toLocaleString()}&#32;次生成，按各家 SDK
            自带渲染器的实际输出统计。
          </>
        )
      }
    >
      <div className={s.rows}>
        {shownFormats.map((id, i) => (
          <Row
            key={id}
            label={formatLabel(id)}
            mark={markOf(id)}
            tip={`${formatLabel(id)}：${runs.toLocaleString()} 次生成中 ${count(id)} 次完全空白`}
          >
            <span className={s.barSlot}>
              <span
                className={`${s.bar} ${slotClass(slotOf(id))} ${id === "openui" ? s.barOurs : ""}`}
                style={
                  {
                    width: `${(count(id) / worst) * 88}%`,
                    "--d": `${i * 90}ms`,
                  } as React.CSSProperties
                }
              />
            </span>
            <span
              className={`${s.value} ${count(id) === fewest ? `${s.valueHi} ${slotClass(slotOf(id))}` : ""}`}
            >
              {count(id)} / {((count(id) / runs) * 100).toFixed(2)}%
            </span>
          </Row>
        ))}
      </div>
    </Chart>
  );
}

/* 3 ─ tokens: system prompt + output in one stacked bar -------------- */

export function TokenOverhead({
  formats = FORMAT_ORDER,
  sub,
  note,
}: {
  formats?: readonly FormatId[];
  sub?: string;
  note?: ReactNode | null;
} = {}) {
  const shown = FORMAT_ORDER.filter((f) => formats.includes(f));
  const total = (id: FormatId) => tokens.systemPrompt[id] + tokens.outputPerScreen[id];
  const max = Math.max(...shown.map(total));

  return (
    <Chart
      title="Token 消耗"
      sub={
        sub ??
        "系统提示词与模型输出堆叠为一根条形。条形越短，Token 用得越少。"
      }
      note={
        note !== undefined ? (
          note
        ) : (
          <>
            系统提示词来自各家 SDK 自带的生成器，基于同一份 70 组件目录；输出为六个模型全部{" "}
            {tokens.outputBasis.runs.toLocaleString()} 次评分运行的平均值。使用 tiktoken o200k{" "}
            对确切的提示词与输出计数。
          </>
        )
      }
    >
      <div className={s.tokenRows}>
        {shown.map((id, i) => {
          const prompt = tokens.systemPrompt[id];
          const output = tokens.outputPerScreen[id];
          const combined = total(id);
          return (
            <div
              key={id}
              className={`${s.tokenRow} ${slotClass(slotOf(id))} ${s.tip}`}
              data-tip={`${formatLabel(id)}：${prompt.toLocaleString()} 提示词 + ${output.toLocaleString()} 输出 = 每屏 ${combined.toLocaleString()} Token`}
            >
              <span className={s.tokenName}>
                <Chip mark={markOf(id)} />
                <span>{formatLabel(id)}</span>
              </span>
              <span className={s.tokenBarTrack}>
                <span
                  className={s.tokenStack}
                  style={
                    {
                      width: `${(combined / max) * 100}%`,
                      "--d": `${i * 90}ms`,
                    } as React.CSSProperties
                  }
                >
                  <span className={s.tokenInput} style={{ width: `${(prompt / combined) * 100}%` }}>
                    {prompt / max >= 0.085 ? (
                      <span className={s.segNum}>
                        {prompt.toLocaleString()}
                        {i === 0 ? " 输入" : ""}
                      </span>
                    ) : null}
                  </span>
                  <span
                    className={s.tokenOutput}
                    style={{ width: `${(output / combined) * 100}%` }}
                  >
                    {output / max >= 0.085 ? (
                      <span className={s.segNum}>
                        {output.toLocaleString()}
                        {i === 0 ? " 输出" : ""}
                      </span>
                    ) : null}
                  </span>
                </span>
              </span>
              <span className={s.tokenValue}>
                <strong>{combined.toLocaleString()}</strong>
              </span>
            </div>
          );
        })}
      </div>
    </Chart>
  );
}

/* 3b ─ tokens as a bar table: input | output | total, each column on its
   own scale so the differences stay legible. Page-only. */

const TOKEN_COLS = [
  { key: "prompt", label: "系统提示词", val: (id: FormatId) => tokens.systemPrompt[id] },
  { key: "output", label: "输出", val: (id: FormatId) => tokens.outputPerScreen[id] },
] as const;

export function TokenMatrix({
  formats = FORMAT_ORDER,
  sub,
  note,
}: {
  formats?: readonly FormatId[];
  sub?: string;
  note?: ReactNode | null;
} = {}) {
  const shown = FORMAT_ORDER.filter((f) => formats.includes(f));
  const colMax = (col: (typeof TOKEN_COLS)[number]) => Math.max(...shown.map((id) => col.val(id)));
  return (
    <Chart
      title="Token 消耗"
      sub={sub ?? "单块屏幕的系统提示词与输出。倍数以 OpenUI 为基准。"}
      note={
        note !== undefined ? (
          note
        ) : (
          <>
            系统提示词来自各家 SDK 自带的生成器，基于同一份 70 组件目录；输出为全部{" "}
            {tokens.outputBasis.runs.toLocaleString()} 次评分运行的平均值。
          </>
        )
      }
    >
      <div className={`${s.matrix} ${s.matrixPair}`}>
        <div className={s.matrixHead} aria-hidden>
          <span />
          {TOKEN_COLS.map((c) => (
            <span key={c.key}>{c.label}</span>
          ))}
        </div>
        {shown.map((id, ri) => {
          const f = FORMATS.find((x) => x.id === id)!;
          return (
            <div
              key={id}
              className={`${s.matrixRow} ${slotClass(f.series)} ${s.tip}`}
              data-tip={`${formatLabel(id)}：${tokens.systemPrompt[id].toLocaleString()} 输入 + ${tokens.outputPerScreen[id].toLocaleString()} 输出 = 每屏 ${(tokens.systemPrompt[id] + tokens.outputPerScreen[id]).toLocaleString()} Token`}
            >
              <span className={s.tokenName}>
                <Chip mark={f.mark} />
                <span>{f.label}</span>
              </span>
              {TOKEN_COLS.map((c) => {
                const base = c.val("openui");
                const times = c.val(id) / base;
                return (
                  <span key={c.key} className={`${s.matrixCell} ${s.matrixCellDiff}`}>
                    <span className={s.matrixBarWrap}>
                      <span
                        className={`${s.matrixBar} ${
                          id === "openui"
                            ? s.colBarOurs
                            : id === "a2ui"
                              ? s.colBarStriped
                              : s.colBarStripedLight
                        }`}
                        style={
                          {
                            width: `${(c.val(id) / colMax(c)) * 100}%`,
                            "--d": `${ri * 90}ms`,
                          } as React.CSSProperties
                        }
                      />
                    </span>
                    <span className={s.matrixVal}>{c.val(id).toLocaleString()}</span>
                    <span className={s.matrixDiff}>
                      {id !== "openui" ? (
                        <span className={times <= 1 ? s.diffGood : s.diffBad}>
                          {times <= 1 ? "↓" : "↑"}
                          {times.toFixed(1)}×
                        </span>
                      ) : null}
                    </span>
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
      <ChartDataDisclosure label="查看 Token 数据">
        <DataTable>
          <caption>各格式的系统提示词与每屏平均输出 Token</caption>
          <thead>
            <tr>
              <th scope="col">格式</th>
              <th scope="col" data-numeric="true">
                系统提示词
              </th>
              <th scope="col" data-numeric="true">
                平均输出
              </th>
              <th scope="col" data-numeric="true">
                合计
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((format) => (
              <tr key={`data-${format}`}>
                <th scope="row">{formatLabel(format)}</th>
                <td data-numeric="true">{tokens.systemPrompt[format].toLocaleString()}</td>
                <td data-numeric="true">{tokens.outputPerScreen[format].toLocaleString()}</td>
                <td data-numeric="true">
                  {(tokens.systemPrompt[format] + tokens.outputPerScreen[format]).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </ChartDataDisclosure>
    </Chart>
  );
}

/* 4 ─ cost: the table ------------------------------------------------- */

export function CostPerPass({
  models = ALL_MODELS,
  formats = FORMAT_ORDER,
  sub,
  note,
  flatTable = false,
}: {
  models?: readonly ModelId[];
  formats?: readonly FormatId[];
  sub?: string;
  note?: ReactNode | null;
  flatTable?: boolean;
} = {}) {
  const { vivid } = useVizSkin();
  const shownModels = COST_MODELS.filter((m) => models.includes(m));
  const shownFormats = FORMAT_ORDER.filter((f) => formats.includes(f));
  return (
    <Chart
      title="一轮基准测试的成本"
      sub={
        sub ??
        "同样 46 块屏幕在各格式下按牌价的成本。每行最低者高亮显示。"
      }
      tight
      note={
        note !== undefined ? (
          note
        ) : (
          <>
            一轮 = {BRIEFS} 块屏幕，按厂商牌价计价，覆盖全部六个模型。
            {` 以 Opus 计，每 1,000 块屏幕：OpenUI 为 $${costPer1kScreens("opus", "openui").toFixed(0)}，A2UI 为 $${costPer1kScreens("opus", "a2ui").toFixed(0)}，json-render 为 $${costPer1kScreens("opus", "jsonRender").toFixed(0)}。`}
          </>
        )
      }
    >
      {shownModels.length === 0 ? (
        <p className={s.note}>
          所选模型均无公开的按 Token 计价，因此无从计价。请在筛选中加入有定价的模型。
        </p>
      ) : (
        <MarketingTable
          compact
          edgeToEdgeMobile
          className={`${s.benchmarkTable} ${flatTable ? s.tableFlat : ""}`}
        >
          <caption className={s.tableCaption}>
            各模型与各生成式 UI 格式下 46 块屏幕一轮基准的成本（美元）
          </caption>
          <thead>
            <tr>
              <th scope="col">模型</th>
              {FORMATS.filter((f) => shownFormats.includes(f.id)).map((f) => (
                <th key={f.id} scope="col" className={slotClass(f.series)}>
                  <span className={s.colHead}>
                    {vivid ? <Chip mark={f.mark} /> : null}
                    {f.label}
                  </span>
                </th>
              ))}
              {shownFormats.length > 1 && !vivid ? (
                <th scope="col" className={s.deltaHead}>
                  倍差
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {shownModels.map((m, ri) => {
              const model = MODELS.find((x) => x.id === m)!;
              const vals = shownFormats.map((id) => costPerPass[m]![id]);
              const min = Math.min(...vals);
              const max = Math.max(...vals);
              return (
                <tr key={m} style={{ "--d": `${ri * 45}ms` } as React.CSSProperties}>
                  <th scope="row">
                    <span className={s.model}>
                      {vivid ? <Chip mark={model.mark} /> : null}
                      {model.label}
                      <span className={s.vendor}>{model.vendor}</span>
                    </span>
                  </th>
                  {shownFormats.map((id) => {
                    const v = costPerPass[m]![id];
                    const base = costPerPass[m]!.openui;
                    const times = v / base;
                    const showDiff = vivid && id !== "openui" && shownFormats.includes("openui");
                    return (
                      <td
                        key={id}
                        className={`${slotClass(slotOf(id))} ${s.tip}`}
                        data-tip={`${model.label} × ${formatLabel(id)}。每 1,000 块屏幕约 $${costPer1kScreens(m, id).toFixed(0)}`}
                      >
                        {v === min ? (
                          <span className={s.best}>
                            {vivid ? <span className={s.bestMark} aria-hidden /> : null}
                            {usd(v)}
                          </span>
                        ) : (
                          usd(v)
                        )}
                        {showDiff ? (
                          <span className={times <= 1 ? s.diffGood : s.diffBad}>
                            {times <= 1 ? "\u2193" : "\u2191"}
                            {times.toFixed(1)}×
                          </span>
                        ) : null}
                      </td>
                    );
                  })}
                  {shownFormats.length > 1 && !vivid ? <td>{(max / min).toFixed(1)}x</td> : null}
                </tr>
              );
            })}
          </tbody>
        </MarketingTable>
      )}
    </Chart>
  );
}
