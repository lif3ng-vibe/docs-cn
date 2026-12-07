import {
  Database,
  MessageSquare,
  PanelsTopLeft,
  Server,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Arrow, DiagramFrame, Label, Lane, Node } from "./diagram-kit";

/** A numbered badge followed by an arrow label, centred on x. */
function StepLabel({
  x,
  y,
  n,
  code,
  anchor = "middle",
  children,
}: {
  x: number;
  y: number;
  n: number;
  code?: boolean;
  anchor?: "start" | "middle";
  children: string;
}) {
  // Approximate width of the label text: mono 13px, uppercase labels are tracked wider.
  // CJK glyphs render at roughly full em width, so they get a wider estimate than latin caps.
  const textWidth = [...children].reduce(
    (width, ch) => width + (/[⺀-鿿＀-￯]/.test(ch) ? 13.2 : code ? 7.9 : 9.3),
    0,
  );
  const total = 20 + 6 + textWidth;
  const left = anchor === "middle" ? x - total / 2 : x;
  const cx = left + 10;
  return (
    <g>
      <circle
        cx={cx}
        cy={y - 4.5}
        r={10}
        className="fill-fd-background stroke-fd-muted-foreground"
        strokeWidth={1.25}
      />
      <text
        x={cx}
        y={y}
        textAnchor="middle"
        className="fill-fd-muted-foreground font-mono text-[11.5px] font-semibold"
      >
        {n}
      </text>
      <Label x={left + 26} y={y} anchor="start" code={code}>
        {children}
      </Label>
    </g>
  );
}

/** dashboards/index: how a dashboard is generated, rendered, and loads its data. */
export function DashboardFlowDiagram() {
  const m = "dashboard-flow";
  return (
    <DiagramFrame
      id={m}
      title="仪表盘的工作原理"
      description="1. 用户在聊天中请求仪表盘，你服务器上的智能体收到该消息。2. 智能体的 create_dashboard 或 edit_dashboard 工具调用 dashboards.create() 或 dashboards.edit()，OpenUI 的生成器开始构建仪表盘。生成器会先带着创建者的上下文请求你的服务器运行数据工具，以获取真实数据。3. 仪表盘开始生成后，该调用即返回响应。4. 智能体将该响应作为工具结果返回。5. 聊天把结果交给 LiveArtifactRenderer。6. 仪表盘的 Query() 调用发往你服务器上的解释器路由。7. 生成的脚本在 OpenUI 的 JS 解释器中运行。8. 脚本在你的服务器上调用你的数据工具。9. 结果返回给渲染器。"
      width={1020}
      height={520}
      minWidth={640}
    >
      <Lane x={10} y={10} width={250} height={480} title="浏览器" />
      <Lane x={380} y={10} width={250} height={480} title="你的服务器" />
      <Lane x={790} y={10} width={220} height={480} title="OpenUI" />

      <Node
        x={30}
        y={60}
        width={210}
        height={170}
        icon={MessageSquare}
        title="聊天"
        lines={["用户在聊天中", "请求仪表盘"]}
      />
      <Node
        x={400}
        y={60}
        width={210}
        height={170}
        icon={Server}
        title="智能体"
        lines={["create_dashboard", "和 edit_dashboard", "工具"]}
      />
      <Node
        x={810}
        y={60}
        width={180}
        height={170}
        icon={Sparkles}
        title="生成器"
        lines={["先调用你的工具，", "再基于你的组件库", "构建界面"]}
        highlight
      />
      <Node
        x={30}
        y={300}
        width={210}
        height={170}
        icon={PanelsTopLeft}
        title="LiveArtifactRenderer"
        lines={["渲染", "仪表盘"]}
        codeTitle
      />
      <Node
        x={400}
        y={300}
        width={210}
        height={170}
        icon={Database}
        title="数据工具"
        lines={["/api/interpreter", "运行你的工具"]}
      />
      <Node
        x={810}
        y={300}
        width={180}
        height={170}
        icon={ShieldCheck}
        title="JS 解释器"
        lines={["运行", "生成的", "脚本"]}
        highlight
      />

      {/* Chat and agent. */}
      <Arrow marker={m} x1={244} y1={120} x2={394} y2={120} />
      <StepLabel x={320} y={108} n={1}>
        消息
      </StepLabel>
      <Arrow marker={m} x1={396} y1={170} x2={246} y2={170} />
      <StepLabel x={320} y={192} n={4}>
        工具结果
      </StepLabel>

      {/* Agent and generator. */}
      <Arrow marker={m} x1={614} y1={120} x2={804} y2={120} />
      <StepLabel x={710} y={108} n={2} code>
        create() / edit()
      </StepLabel>
      <Arrow marker={m} x1={806} y1={170} x2={616} y2={170} />
      <StepLabel x={710} y={192} n={3}>
        响应
      </StepLabel>

      {/* The chat passes the tool result to the renderer. */}
      <Arrow marker={m} x1={135} y1={234} x2={135} y2={294} />
      <StepLabel x={147} y={270} n={5} anchor="start">
        结果
      </StepLabel>

      {/* Renderer and the interpreter route on your server. */}
      <Arrow marker={m} x1={244} y1={360} x2={394} y2={360} />
      <StepLabel x={320} y={348} n={6} code>
        Query()
      </StepLabel>
      <Arrow marker={m} x1={396} y1={410} x2={246} y2={410} />
      <StepLabel x={320} y={432} n={9}>
        结果
      </StepLabel>

      {/* Your server and the JS interpreter: scripts run there and call your tools back. */}
      <Arrow marker={m} x1={614} y1={360} x2={804} y2={360} />
      <StepLabel x={710} y={348} n={7}>
        运行脚本
      </StepLabel>
      <Arrow marker={m} x1={806} y1={410} x2={616} y2={410} />
      <StepLabel x={710} y={432} n={8}>
        工具调用
      </StepLabel>
    </DiagramFrame>
  );
}
