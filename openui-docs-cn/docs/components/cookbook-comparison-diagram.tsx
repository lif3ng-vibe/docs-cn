import { ChartColumn, MessagesSquare } from "lucide-react";

// How the document comparison cookbook turns a question into a cited comparison.
// Page numbers are the real citations for revenue and R&D in the three annual reports.
// Every label avoids cookbook-specific terms so the diagram stands on its own.

const pipeline = [
  { title: "年报", detail: "NVIDIA、AMD、Intel" },
  { title: "页面", detail: "逐页读取文本" },
  { title: "文本块", detail: "每块保留页码" },
  { title: "嵌入", detail: "把意义变成数字" },
  { title: "数据库", detail: "本地 SQLite 文件" },
];

// After each answer: the thread is kept in a Gateway conversation.
const thread = [
  { title: "轮次", detail: "问题与回答" },
  { title: "会话", detail: "保存在 Gateway" },
  { title: "线程", detail: "之后可重新打开" },
];

const companies = ["NVIDIA", "AMD", "Intel"];
const criteria = [
  { name: "营收", pages: ["第 37 页", "第 50 页", "第 27 页"], y: 222 },
  { name: "研发支出", pages: ["第 41 页", "第 56 页", "第 16 页"], y: 288 },
];

const mono = "font-mono font-bold uppercase";
const label = `fill-fd-foreground ${mono} text-[13px] tracking-[0.1em]`;
const caption = "fill-fd-muted-foreground font-mono text-[12px] uppercase tracking-[0.1em]";
const box = "fill-fd-background stroke-fd-foreground";
const cell = "fill-[#eef1fb] stroke-fd-foreground dark:fill-[#1c2233]";

function Arrow({ d, id, dashed }: { d: string; id: string; dashed?: boolean }) {
  return (
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeDasharray={dashed ? "5 5" : undefined}
      markerEnd={`url(#${id}-arrow)`}
    />
  );
}

export function CookbookComparisonDiagram() {
  const id = "comparison-diagram";
  return (
    <figure className="not-prose my-6 overflow-x-auto">
      <svg
        viewBox="0 0 930 490"
        role="img"
        aria-labelledby={`${id}-title ${id}-description`}
        className="h-auto w-full min-w-[640px] text-fd-foreground"
      >
        <title id={`${id}-title`}>从一个问题到一次带引用的对比</title>
        <desc id={`${id}-description`}>
          首先，一次性准备：NVIDIA、AMD 和 Intel
          的年报被逐页读取，切分成保留页码的文本块，转换为承载语义的嵌入，并存入本地数据库。然后，对每个问题（例如对比营收和研发支出），模型挑选要对比的内容，为每个条目找到各报告中最匹配的页面，回答则以表格、图表和引用来源的形式出现在聊天中。最后，每个问题与回答都保存到该线程的
          Gateway 会话中，线程之后可以连同消息一起重新打开。
        </desc>
        <defs>
          <marker
            id={`${id}-arrow`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="11"
            markerHeight="11"
            markerUnits="userSpaceOnUse"
            orient="auto-start-reverse"
          >
            <path
              d="M1 1 L9 5 L1 9"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>
        </defs>

        {/* Prepare once: npm run prepare:documents */}
        <text x={10} y={22} className={caption}>
          一次性准备报告
        </text>
        {pipeline.map((step, index) => {
          const x = 10 + index * 190;
          return (
            <g key={step.title}>
              <rect
                x={x}
                y={34}
                width={150}
                height={56}
                rx={28}
                strokeWidth={1.6}
                className={box}
              />
              <text x={x + 75} y={58} textAnchor="middle" className={label}>
                {step.title}
              </text>
              <text
                x={x + 75}
                y={77}
                textAnchor="middle"
                className="fill-fd-muted-foreground font-sans text-[13px]"
              >
                {step.detail}
              </text>
              {index < pipeline.length - 1 && <Arrow d={`M${x + 154} 62 H${x + 184}`} id={id} />}
            </g>
          );
        })}

        {/* The search reads the chunks prepared above. */}
        <Arrow d="M845 94 V150 H545 V190" id={id} dashed />
        <text x={695} y={142} textAnchor="middle" className={caption}>
          每个问题都会检索
        </text>

        {/* Every question */}
        <text x={10} y={160} className={caption}>
          回答每个问题
        </text>

        <rect x={10} y={196} width={170} height={150} rx={12} strokeWidth={1.75} className={box} />
        <MessagesSquare
          x={80}
          y={212}
          width={30}
          height={30}
          strokeWidth={1.6}
          className="text-fd-foreground"
          aria-hidden="true"
        />
        <text x={95} y={268} textAnchor="middle" className={label}>
          问题
        </text>
        <text
          x={95}
          y={296}
          textAnchor="middle"
          className="fill-fd-muted-foreground font-sans text-[14px]"
        >
          “比较营收
        </text>
        <text
          x={95}
          y={316}
          textAnchor="middle"
          className="fill-fd-muted-foreground font-sans text-[14px]"
        >
          和研发”
        </text>

        {criteria.map((criterion) => (
          <g key={criterion.name}>
            <Arrow
              d={`M184 271 C200 271 200 ${criterion.y + 22} 211 ${criterion.y + 22}`}
              id={id}
            />
            <rect
              x={215}
              y={criterion.y}
              width={140}
              height={44}
              rx={22}
              strokeWidth={1.6}
              className={box}
            />
            <text x={285} y={criterion.y + 27} textAnchor="middle" className={label}>
              {criterion.name}
            </text>
            <Arrow d={`M359 ${criterion.y + 22} H381`} id={id} />
            {criterion.pages.map((page, index) => (
              <g key={page}>
                <rect
                  x={385 + index * 108}
                  y={criterion.y}
                  width={96}
                  height={44}
                  rx={8}
                  strokeWidth={1.4}
                  className={cell}
                />
                <text
                  x={433 + index * 108}
                  y={criterion.y + 27}
                  textAnchor="middle"
                  className="fill-fd-foreground font-mono text-[14px]"
                >
                  {page}
                </text>
              </g>
            ))}
          </g>
        ))}
        {companies.map((company, index) => (
          <text key={company} x={433 + index * 108} y={210} textAnchor="middle" className={label}>
            {company}
          </text>
        ))}

        <Arrow d="M705 271 H741" id={id} />
        <rect x={745} y={196} width={175} height={150} rx={12} strokeWidth={1.75} className={box} />
        <ChartColumn
          x={817}
          y={212}
          width={30}
          height={30}
          strokeWidth={1.6}
          className="text-fd-foreground"
          aria-hidden="true"
        />
        <text x={832} y={268} textAnchor="middle" className={label}>
          对比
        </text>
        <text
          x={832}
          y={296}
          textAnchor="middle"
          className="fill-fd-muted-foreground font-sans text-[14px]"
        >
          表格与图表
        </text>
        <text
          x={832}
          y={316}
          textAnchor="middle"
          className="fill-fd-muted-foreground font-sans text-[14px]"
        >
          引用来源
        </text>

        <text x={95} y={374} textAnchor="middle" className={caption}>
          聊天界面
        </text>
        <text x={285} y={374} textAnchor="middle" className={caption}>
          对比什么
        </text>
        <text x={541} y={374} textAnchor="middle" className={caption}>
          每份报告的最佳匹配
        </text>
        <text x={832} y={374} textAnchor="middle" className={caption}>
          聊天中的回答
        </text>

        {/* After each answer */}
        <text x={10} y={412} className={caption}>
          保存线程
        </text>
        {thread.map((step, index) => {
          const x = 10 + index * 190;
          return (
            <g key={step.title}>
              <rect
                x={x}
                y={424}
                width={150}
                height={56}
                rx={28}
                strokeWidth={1.6}
                className={box}
              />
              <text x={x + 75} y={448} textAnchor="middle" className={label}>
                {step.title}
              </text>
              <text
                x={x + 75}
                y={467}
                textAnchor="middle"
                className="fill-fd-muted-foreground font-sans text-[13px]"
              >
                {step.detail}
              </text>
              {index < thread.length - 1 && <Arrow d={`M${x + 154} 452 H${x + 184}`} id={id} />}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
