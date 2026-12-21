"use client";

import {
  FORMATS,
  FORMAT_ORDER,
  type FormatId,
  MODELS,
  type ModelId,
  RUNS_PER_FORMAT,
  formatLabel,
  runCounts,
} from "@/lib/benchmark-data";
import { Chart, ChartDataDisclosure, Chip, DataTable, styles as s, slotClass } from "./primitives";

/* Every run ends complete, partial, or blank. Each column keeps its natural
   direction — a long "complete" bar is good, a long "blank" bar is not — and
   the arrow colour, not the bar length, is what says better or worse. */
const totals = (id: FormatId, models: readonly ModelId[]) =>
  models.reduce(
    (acc, m) => {
      const c = runCounts[m][id];
      return {
        runs: acc.runs + c.runs,
        complete: acc.complete + c.complete,
        partial: acc.partial + (c.renderable - c.complete),
        blank: acc.blank + (c.runs - c.renderable),
      };
    },
    { runs: 0, complete: 0, partial: 0, blank: 0 },
  );

/* The positive side of each failure mode, so a longer bar is always better.
   Both cluster near 100%, so each column gets a truncated floor — disclosed in
   the subtitle — or all three bars would look the same length. */
const COLS = [
  { key: "inFull", label: "结构有效性", floor: 75 },
  { key: "atAll", label: "渲染成功", floor: 95 },
] as const;

export function RenderSplit({
  models,
  formats = FORMAT_ORDER,
}: {
  models?: readonly ModelId[];
  formats?: readonly FormatId[];
} = {}) {
  const selected = models ?? MODELS.map((m) => m.id);
  const shown = FORMAT_ORDER.filter((f) => formats.includes(f));

  const rates = (id: FormatId) => {
    const t = totals(id, selected);
    return {
      /* every numbered requirement rendered */
      inFull: (t.complete / t.runs) * 100,
      /* something rendered, complete or not */
      atAll: ((t.runs - t.blank) / t.runs) * 100,
      counts: t,
    };
  };
  const baseline = rates("openui");

  return (
    <Chart
      title="结构有效性与渲染成功"
      sub={`每种格式 ${RUNS_PER_FORMAT.toLocaleString()} 次生成中的占比；越长越好。坐标起点为 ${COLS[0].floor}% 和 ${COLS[1].floor}%，而非 0。箭头表示与 OpenUI 的对比。`}
      note={
        <>
          <strong>怎样才算有效</strong>。可解析、有根节点、所有引用均可解析、无孤立或凭空捏造的组件、属性不缺失且取值在有效范围内、未截断，且组件数量不少于需求稿的要求数。最后一条只是数量下限，并不检查每条需求都被落实：这里衡量的是结构，不是覆盖度。
        </>
      }
    >
      <div className={`${s.matrix} ${s.matrixPair}`}>
        <div className={s.matrixHead} aria-hidden>
          <span />
          {COLS.map((c) => (
            <span key={c.key}>{c.label}</span>
          ))}
        </div>
        {shown.map((id, ri) => {
          const f = FORMATS.find((x) => x.id === id)!;
          const r = rates(id);
          return (
            <div
              key={id}
              className={`${s.matrixRow} ${slotClass(f.series)} ${s.tip}`}
              data-tip={`${formatLabel(id)}：${r.counts.runs.toLocaleString()} 次生成中，${r.counts.complete.toLocaleString()} 次完整渲染，${(r.counts.runs - r.counts.blank).toLocaleString()} 次有渲染输出（${r.counts.partial} 次部分渲染，${r.counts.blank} 次空白）`}
            >
              <span className={s.tokenName}>
                <Chip mark={f.mark} />
                <span>{f.label}</span>
              </span>
              {COLS.map((c) => {
                const delta = r[c.key] - baseline[c.key];
                const better = delta > 0;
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
                            width: `${Math.max(((r[c.key] - c.floor) / (100 - c.floor)) * 100, 2)}%`,
                            "--d": `${ri * 90}ms`,
                          } as React.CSSProperties
                        }
                      />
                    </span>
                    <span className={s.matrixVal}>{r[c.key].toFixed(1)}%</span>
                    <span className={s.matrixDiff}>
                      {id !== "openui" && shown.includes("openui") ? (
                        <span className={better ? s.diffGood : s.diffBad}>
                          {delta > 0 ? "↑" : "↓"}
                          {Math.abs(delta).toFixed(1)}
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
      <ChartDataDisclosure label="查看有效性与渲染数据">
        <DataTable>
          <caption>各格式的结构有效性与渲染成功</caption>
          <thead>
            <tr>
              <th scope="col">格式</th>
              <th scope="col" data-numeric="true">
                有效生成
              </th>
              <th scope="col" data-numeric="true">
                部分渲染
              </th>
              <th scope="col" data-numeric="true">
                空白
              </th>
              <th scope="col" data-numeric="true">
                有效性
              </th>
              <th scope="col" data-numeric="true">
                渲染成功
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((format) => {
              const row = rates(format);
              return (
                <tr key={`data-${format}`}>
                  <th scope="row">{formatLabel(format)}</th>
                  <td data-numeric="true">{row.counts.complete}</td>
                  <td data-numeric="true">{row.counts.partial}</td>
                  <td data-numeric="true">{row.counts.blank}</td>
                  <td data-numeric="true">{row.inFull.toFixed(1)}%</td>
                  <td data-numeric="true">{row.atAll.toFixed(1)}%</td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      </ChartDataDisclosure>
    </Chart>
  );
}
