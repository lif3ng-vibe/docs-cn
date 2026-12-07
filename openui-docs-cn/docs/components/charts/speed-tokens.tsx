"use client";

import { FORMATS, FORMAT_ORDER, type FormatId, tokens } from "@/lib/benchmark-data";
import { Chart, ChartDataDisclosure, DataTable, Row, styles as s, slotClass } from "./primitives";

/* Streaming speed, derived from the current benchmark: the mean output per
   screen over all 1,104 scored runs, decoded at a fixed 50 tokens per second. */
const DECODE_TPS = 50;

export function SpeedTokens({ note }: { note?: React.ReactNode | null } = {}) {
  const secs = (id: FormatId) => tokens.outputPerScreen[id] / DECODE_TPS;
  const baseline = secs("openui");
  const max = Math.max(...FORMAT_ORDER.map(secs));
  return (
    <Chart
      title="流式输出一块屏幕的耗时"
      sub="每块屏幕的平均输出量，按每秒 50 个 Token 的解码速度折算。"
      note={
        note !== undefined ? (
          note
        ) : (
          <>
            推算值而非实测时钟：全部 {tokens.outputBasis.runs.toLocaleString()}
            &#32;次评分运行的平均输出，按固定的 {DECODE_TPS}
            &#32;Token/秒解码速率折算。
          </>
        )
      }
    >
      <div className={s.rows}>
        {FORMAT_ORDER.map((id, i) => {
          const f = FORMATS.find((x) => x.id === id)!;
          const out = tokens.outputPerScreen[id];
          return (
            <Row
              key={id}
              label={f.label}
              tip={`${f.label}：${out.toLocaleString()} 输出 Token ≈ 每屏约 ${Math.round(out / DECODE_TPS)} 秒（${DECODE_TPS} tok/s）`}
            >
              <span className={s.barSlot}>
                <span
                  className={`${s.bar} ${slotClass(f.series)} ${
                    id === "openui"
                      ? s.colBarOurs
                      : id === "a2ui"
                        ? s.colBarStriped
                        : s.colBarStripedLight
                  }`}
                  style={
                    {
                      width: `${(secs(id) / max) * 88}%`,
                      "--d": `${i * 90}ms`,
                    } as React.CSSProperties
                  }
                />
              </span>
              <span
                className={`${s.value} ${s.speedValue} ${
                  id === "openui" ? `${s.valueHi} ${slotClass(1)}` : ""
                }`}
              >
                <span className={s.speedDiff}>
                  {id !== "openui" ? (
                    <span className={s.diffBad}>↑{(secs(id) / baseline).toFixed(1)}×</span>
                  ) : null}
                </span>
                <span>~{Math.round(secs(id))}s</span>
              </span>
            </Row>
          );
        })}
      </div>
      <ChartDataDisclosure label="查看流式数据">
        <DataTable>
          <caption>
            按每秒 50 Token 从平均输出 Token 数估算的流式时间
          </caption>
          <thead>
            <tr>
              <th scope="col">格式</th>
              <th scope="col" data-numeric="true">
                平均输出 Token
              </th>
              <th scope="col" data-numeric="true">
                解码速率
              </th>
              <th scope="col" data-numeric="true">
                估算秒数
              </th>
            </tr>
          </thead>
          <tbody>
            {FORMAT_ORDER.map((format) => (
              <tr key={`data-${format}`}>
                <th scope="row">{FORMATS.find((item) => item.id === format)!.label}</th>
                <td data-numeric="true">{tokens.outputPerScreen[format].toLocaleString()}</td>
                <td data-numeric="true">{DECODE_TPS} tok/s</td>
                <td data-numeric="true">{secs(format).toFixed(1)}s</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </ChartDataDisclosure>
    </Chart>
  );
}
