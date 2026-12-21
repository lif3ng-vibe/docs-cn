import {
  AppWindow,
  Bot,
  Cpu,
  Database,
  FileCode,
  FilePen,
  FileSearch,
  GitMerge,
  LayoutDashboard,
  LineChart,
  ListFilter,
  MessageSquare,
  Search,
  Server,
  Type,
  Variable,
  Wrench,
} from "lucide-react";
import {
  Arrow,
  CodeNode,
  DiagramFrame,
  Label,
  Lane,
  Node,
  PathArrow,
  RowNode,
} from "./diagram-kit";

/** openui-lang/index: message in, prompt to the model, OpenUI Lang streamed back and rendered. */
export function LangGlanceDiagram() {
  const m = "lang-glance";
  return (
    <DiagramFrame
      id={m}
      title="OpenUI Lang 一览"
      description="前端把用户消息发送给后端。后端附加一份由你的组件库生成的提示词，然后调用模型。模型写出 OpenUI Lang，例如 root = Stack([chart])。后端把它流式传给前端，渲染器在那里把每一行转换成你的组件。"
      width={1020}
      height={400}
      minWidth={640}
    >
      <Node
        x={10}
        y={30}
        width={230}
        height={210}
        icon={AppWindow}
        title="你的前端"
        lines={["渲染器把每一行", "转换成", "你的组件"]}
      />
      <Node
        x={395}
        y={30}
        width={230}
        height={210}
        icon={Server}
        title="你的后端"
        lines={["附加由你的", "组件库生成的", "提示词"]}
      />
      <Node
        x={780}
        y={30}
        width={230}
        height={210}
        icon={Bot}
        title="模型"
        lines={["用你的组件", "编写 OpenUI Lang"]}
        highlight
      />

      <Arrow marker={m} x1={244} y1={110} x2={389} y2={110} />
      <Label x={317} y={98}>
        消息
      </Label>
      <Arrow marker={m} x1={391} y1={160} x2={246} y2={160} />
      <Label x={317} y={182}>
        流式输出
      </Label>

      <Arrow marker={m} x1={629} y1={110} x2={774} y2={110} />
      <Label x={702} y={98}>
        提示词
      </Label>
      <Arrow marker={m} x1={776} y1={160} x2={631} y2={160} />
      <Label x={702} y={182}>
        OpenUI Lang
      </Label>

      <Arrow marker={m} x1={895} y1={244} x2={895} y2={266} dashed />
      <CodeNode
        x={720}
        y={270}
        width={290}
        height={120}
        icon={FileCode}
        title="示例输出"
        code={["root = Stack([chart])", "chart = PieChart(...)"]}
      />
    </DiagramFrame>
  );
}

/** architecture: generate once with the model, then execute without it. */
export function GenerateExecuteDiagram() {
  const m = "generate-execute";
  const xs = [35, 295, 555, 815];
  const w = 180;
  return (
    <DiagramFrame
      id={m}
      title="生成一次，随后执行"
      description="生成阶段每个请求只运行一次：用户请求发到你的后端，后端把系统提示词和工具规格发给模型，模型写出一个 OpenUI Lang 程序。执行阶段在生成之后运行，无需模型：渲染器解析该程序并渲染你的组件。当用户点击或修改某个 $variable 时，运行时通过 toolProvider 调用你的工具，并把数据行回传给组件。"
      width={1020}
      height={520}
      minWidth={680}
    >
      <Lane
        x={10}
        y={10}
        width={1000}
        height={210}
        title="生成"
        tag="每个请求一次"
        tagWidth={170}
        tagRight
      />
      <Node
        x={xs[0]}
        y={60}
        width={w}
        height={140}
        icon={MessageSquare}
        title="请求"
        lines={["用户请求", "一个界面"]}
      />
      <Node
        x={xs[1]}
        y={60}
        width={w}
        height={140}
        icon={Server}
        title="你的后端"
        lines={["系统提示词", "与工具规格"]}
      />
      <Node
        x={xs[2]}
        y={60}
        width={w}
        height={140}
        icon={Bot}
        title="模型"
        lines={["编写", "程序"]}
      />
      <Node
        x={xs[3]}
        y={60}
        width={w}
        height={140}
        icon={FileCode}
        title="OpenUI Lang"
        lines={["布局、查询", "与操作"]}
        highlight
      />
      {[0, 1, 2].map((i) => (
        <Arrow key={i} marker={m} x1={xs[i] + w + 4} y1={130} x2={xs[i + 1] - 6} y2={130} />
      ))}

      <PathArrow marker={m} d="M905 204 V250 H125 V331" />
      <Label x={515} y={242}>
        程序
      </Label>

      <Lane
        x={10}
        y={280}
        width={1000}
        height={230}
        title="执行"
        tag="每次点击，无需模型"
        tagWidth={200}
        tagRight
      />
      <Node
        x={xs[0]}
        y={335}
        width={w}
        height={140}
        icon={FileSearch}
        title="渲染器"
        lines={["解析", "程序"]}
      />
      <Node
        x={xs[1]}
        y={335}
        width={w}
        height={140}
        icon={LayoutDashboard}
        title="组件"
        lines={["你的设计", "系统"]}
      />
      <Node
        x={xs[2]}
        y={335}
        width={w}
        height={140}
        icon={Cpu}
        title="运行时"
        lines={["运行查询", "与操作"]}
      />
      <Node
        x={xs[3]}
        y={335}
        width={w}
        height={140}
        icon={Wrench}
        title="你的工具"
        lines={["函数映射", "或 MCP"]}
      />

      <Arrow marker={m} x1={xs[0] + w + 4} y1={405} x2={xs[1] - 6} y2={405} />
      <Label x={xs[0] + w + 40} y={393}>
        渲染
      </Label>

      <Arrow marker={m} x1={xs[1] + w + 4} y1={385} x2={xs[2] - 6} y2={385} />
      <Label x={xs[1] + w + 40} y={373}>
        点击
      </Label>
      <Arrow marker={m} x1={xs[2] - 4} y1={425} x2={xs[1] + w + 6} y2={425} />
      <Label x={xs[1] + w + 40} y={447}>
        数据
      </Label>

      <Arrow marker={m} x1={xs[2] + w + 4} y1={385} x2={xs[3] - 6} y2={385} />
      <Label x={xs[2] + w + 40} y={373}>
        调用
      </Label>
      <Arrow marker={m} x1={xs[3] - 4} y1={425} x2={xs[2] + w + 6} y2={425} />
      <Label x={xs[2] + w + 40} y={447}>
        行数据
      </Label>
    </DiagramFrame>
  );
}

/** reactive-state: one $variable change updates everything that reads it. */
export function ReactivityDiagram() {
  const m = "reactivity";
  return (
    <DiagramFrame
      id={m}
      title="$variable 变化如何扩散"
      description="用户在 Select 中选择 30 days。Select 绑定到 $days，$days 由 7 变为 30。读取 $days 的 TextContent 显示新文本。参数里用到 $days 的 Query 以 days 为 30 重新请求，读取 Query 行数据的 Chart 重新渲染。"
      width={1020}
      height={450}
      minWidth={640}
    >
      <Node
        x={30}
        y={20}
        width={260}
        height={150}
        icon={ListFilter}
        title="Select"
        lines={["用户选择", '"30 天"']}
      />
      <Node
        x={370}
        y={20}
        width={260}
        height={150}
        icon={Variable}
        title="$days"
        lines={['"7"  →  "30"']}
        codeTitle
        highlight
      />
      <Arrow marker={m} x1={294} y1={95} x2={364} y2={95} />
      <Label x={329} y={83}>
        设置
      </Label>

      <Arrow marker={m} x1={500} y1={174} x2={500} y2={274} />
      <PathArrow marker={m} d="M500 222 H170 V274" />
      <Label x={335} y={212}>
        重新求值
      </Label>
      <Label x={512} y={212} anchor="start">
        重新请求
      </Label>

      <Node
        x={30}
        y={280}
        width={280}
        height={150}
        icon={Type}
        title="TextContent"
        lines={['"显示最近', '30 天"']}
      />
      <Node
        x={360}
        y={280}
        width={280}
        height={150}
        icon={Search}
        title="Query"
        lines={["用以下参数再次请求", '{days: "30"}']}
      />
      <Node
        x={690}
        y={280}
        width={280}
        height={150}
        icon={LineChart}
        title="Chart"
        lines={["用新的行数据", "重新渲染"]}
      />
      <Arrow marker={m} x1={644} y1={355} x2={684} y2={355} />
      <Label x={665} y={343}>
        行数据
      </Label>
    </DiagramFrame>
  );
}

/** queries-mutations: a Query goes from the program through the runtime to your tools. */
export function QueryFlowDiagram() {
  const m = "query-flow";
  return (
    <DiagramFrame
      id={m}
      title="Query 如何到达你的工具"
      description="程序声明了 tickets = Query(list_tickets)。页面加载时，或某个操作以 @Run 运行它时，运行时对参数求值，并通过 toolProvider 调用工具。你的工具——一个函数映射或 MCP 服务器——返回数据行。运行时把这些行传给读取它们的组件，例如表格和图表。"
      width={1020}
      height={460}
      minWidth={640}
    >
      <CodeNode
        x={10}
        y={30}
        width={300}
        height={160}
        icon={FileCode}
        title="OpenUI Lang"
        code={["tickets = Query(", '  "list_tickets",', "  {}, {rows: []})"]}
      />
      <Arrow marker={m} x1={314} y1={110} x2={414} y2={110} />
      <Label x={364} y={84}>
        加载时
      </Label>
      <Label x={364} y={100}>
        或 @Run
      </Label>

      <Node
        x={420}
        y={30}
        width={180}
        height={160}
        icon={Cpu}
        title="运行时"
        lines={["对参数", "求值"]}
        highlight
      />

      <Arrow marker={m} x1={604} y1={90} x2={804} y2={90} />
      <Label x={704} y={78} code>
        toolProvider
      </Label>
      <Arrow marker={m} x1={806} y1={140} x2={606} y2={140} />
      <Label x={704} y={162} code>
        {"{ rows: [...] }"}
      </Label>

      <Node
        x={810}
        y={30}
        width={200}
        height={160}
        icon={Wrench}
        title="你的工具"
        lines={["函数映射", "或 MCP 服务器"]}
      />

      <Arrow marker={m} x1={510} y1={194} x2={510} y2={290} />
      <Label x={522} y={248} anchor="start">
        行数据
      </Label>

      <Node
        x={375}
        y={296}
        width={270}
        height={150}
        icon={LayoutDashboard}
        title="你的组件"
        lines={["表格与图表", "用这些行重新渲染"]}
      />
    </DiagramFrame>
  );
}

/** message-protocol: how a stored message is written and read again. */
export function MessageProtocolDiagram() {
  const m = "message-protocol";
  return (
    <DiagramFrame
      id={m}
      title="存储并重新加载一条消息"
      description="保存：模型流式输出响应，你的应用用 buildMessage 把它包装成 ]]>openui: 标记行并存下来。重新加载：你的应用用 parseMessage 读取已存储的消息。内容交给渲染器，上下文交给你的应用（例如恢复表单值），标记行绝不会发给模型。"
      width={1020}
      height={540}
      minWidth={680}
    >
      <Lane x={10} y={10} width={1000} height={200} title="保存" />
      <Node
        x={40}
        y={55}
        width={220}
        height={135}
        icon={Bot}
        title="模型"
        lines={["流式输出", "响应"]}
      />
      <Node
        x={400}
        y={55}
        width={220}
        height={135}
        icon={FilePen}
        title="buildMessage"
        lines={["你的应用添加", "]]>openui: 行"]}
        codeTitle
        highlight
      />
      <Node
        x={760}
        y={55}
        width={220}
        height={135}
        icon={Database}
        title="存储"
        lines={["你的数据库"]}
      />
      <Arrow marker={m} x1={264} y1={122} x2={394} y2={122} />
      <Label x={329} y={110}>
        文本
      </Label>
      <Arrow marker={m} x1={624} y1={122} x2={754} y2={122} />
      <Label x={689} y={110}>
        消息
      </Label>

      <Lane x={10} y={240} width={1000} height={290} title="重新加载" />
      <Node
        x={40}
        y={315}
        width={180}
        height={150}
        icon={Database}
        title="存储"
        lines={["已存储的消息"]}
      />
      <Node
        x={300}
        y={315}
        width={200}
        height={150}
        icon={FileSearch}
        title="parseMessage"
        lines={["你的应用拆分", "该消息"]}
        codeTitle
        highlight
      />
      <Arrow marker={m} x1={224} y1={390} x2={294} y2={390} />
      <Label x={259} y={378}>
        加载
      </Label>

      <RowNode
        x={680}
        y={278}
        width={310}
        height={64}
        icon={AppWindow}
        title="渲染器"
        line="渲染内容"
      />
      <RowNode
        x={680}
        y={358}
        width={310}
        height={64}
        icon={Server}
        title="你的应用"
        line="恢复表单值"
      />
      <RowNode
        x={680}
        y={438}
        width={310}
        height={64}
        icon={Bot}
        title="模型"
        line="绝不会看到标记行"
      />
      <Arrow marker={m} x1={504} y1={390} x2={674} y2={390} />
      <PathArrow marker={m} d="M560 390 V310 H674" />
      <PathArrow marker={m} d="M560 390 V470 H674" dashed />
      <Label x={620} y={302}>
        内容
      </Label>
      <Label x={620} y={382}>
        上下文
      </Label>
      <Label x={620} y={462}>
        无标记行
      </Label>
    </DiagramFrame>
  );
}

/** incremental-editing: the parser merges the model's patch into the previous program by name. */
export function IncrementalEditDiagram() {
  const m = "incremental-edit";
  return (
    <DiagramFrame
      id={m}
      title="按语句名称合并补丁"
      description="原程序包含 root、header、tickets 和 tbl。模型的补丁把 root 重新定义为包含 chart，并新增 chart。mergeStatements 按名称合并它们：root 被替换，header、tickets 和 tbl 保留，chart 新增。"
      width={1020}
      height={350}
      minWidth={680}
    >
      <CodeNode
        x={10}
        y={10}
        width={350}
        height={162}
        icon={FileCode}
        title="原程序"
        code={[
          "root = Stack([header, tbl])",
          'header = CardHeader("Tickets")',
          "tickets = Query(...)",
          "tbl = Table([...])",
        ]}
      />
      <CodeNode
        x={10}
        y={220}
        width={350}
        height={114}
        icon={Bot}
        title="模型补丁"
        code={["root = Stack([header, chart, tbl])", "chart = PieChart(...)"]}
        highlight
      />
      <Node
        x={410}
        y={100}
        width={175}
        height={150}
        icon={GitMerge}
        title="mergeStatements"
        lines={["按名称", "合并"]}
        codeTitle
      />
      <PathArrow marker={m} d="M364 91 H385 V150 H404" />
      <PathArrow marker={m} d="M364 277 H385 V200 H404" />
      <Arrow marker={m} x1={589} y1={175} x2={614} y2={175} />

      <CodeNode
        x={620}
        y={82}
        width={390}
        height={186}
        icon={FileCode}
        title="合并后的程序"
        code={[
          { text: "root = Stack([header, chart, tbl])", tag: "替换" },
          { text: 'header = CardHeader("Tickets")', tag: "保留" },
          { text: "tickets = Query(...)", tag: "保留" },
          { text: "tbl = Table([...])", tag: "保留" },
          { text: "chart = PieChart(...)", tag: "新增" },
        ]}
      />
    </DiagramFrame>
  );
}
