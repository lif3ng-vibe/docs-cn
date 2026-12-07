import { AppWindow, Blocks, Bot, FileCode, Server, Sparkles } from "lucide-react";
import { Arrow, DiagramFrame, Label, Node } from "./diagram-kit";

/** gateway/generate-openui-lang: one request from the app, through Gateway, and back as a UI. */
export function GatewayQuickstartDiagram() {
  const m = "gateway-quickstart";
  return (
    <DiagramFrame
      id={m}
      title="通过 OpenUI Gateway 生成 OpenUI Lang"
      description="你的组件库先用 OpenUI CLI 导出一次，得到库规范。你的应用把用户请求发给你的服务器，服务器附加一份由该规范生成的系统提示词，然后调用 OpenUI Gateway。Gateway 把请求发给模型提供商，若某家不可用会重试其他提供商。它会把模型写出的 OpenUI Lang 与你的组件库比对，并在流式输出的同时修复符合条件的错误。你的服务器把修正后的 OpenUI Lang 流式回传给你的应用，由渲染器用你的组件把界面画出来。"
      width={1020}
      height={450}
      minWidth={640}
    >
      <Node
        x={10}
        y={30}
        width={230}
        height={210}
        icon={AppWindow}
        title="你的应用"
        lines={["渲染器在流式传输", "过程中呈现界面"]}
      />
      <Node
        x={395}
        y={30}
        width={230}
        height={210}
        icon={Server}
        title="你的服务器"
        lines={["附加由库规范", "生成的", "系统提示词"]}
      />
      <Node
        x={780}
        y={30}
        width={230}
        height={210}
        icon={Sparkles}
        title="OpenUI Gateway"
        lines={["重试其他提供商", "在流式输出中", "修正 OpenUI Lang"]}
        highlight
      />

      <Arrow marker={m} x1={244} y1={110} x2={389} y2={110} />
      <Label x={317} y={98}>
        请求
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

      {/* Gateway and the model provider it routes to. */}
      <Node
        x={780}
        y={320}
        width={230}
        height={120}
        icon={Bot}
        title="模型提供商"
        lines={["OpenAI、Anthropic、…"]}
      />
      <Arrow marker={m} x1={860} y1={244} x2={860} y2={314} />
      <Label x={848} y={284} anchor="end">
        请求
      </Label>
      <Arrow marker={m} x1={930} y1={316} x2={930} y2={246} />
      <Label x={942} y={284} anchor="start">
        输出
      </Label>

      {/* Set up once: the library the Renderer uses, exported as the spec the server reads. */}
      <Node
        x={10}
        y={320}
        width={230}
        height={120}
        icon={Blocks}
        title="组件库"
        lines={["你的组件"]}
      />
      <Node
        x={395}
        y={320}
        width={230}
        height={120}
        icon={FileCode}
        title="库规范"
        lines={["openui.spec.json"]}
      />
      <Arrow marker={m} x1={244} y1={380} x2={389} y2={380} dashed />
      <Label x={317} y={368}>
        CLI
      </Label>
      <Arrow marker={m} x1={125} y1={316} x2={125} y2={246} dashed />
      <Arrow marker={m} x1={510} y1={316} x2={510} y2={246} dashed />
    </DiagramFrame>
  );
}
