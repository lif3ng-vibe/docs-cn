// How the booking assistant cookbook turns a request into a confirmed stay.
// Every label avoids cookbook-specific terms so the diagram stands on its own.

const mono = "font-mono font-bold uppercase";
const label = `fill-fd-foreground ${mono} text-[13px] tracking-[0.1em]`;
const caption = "fill-fd-muted-foreground font-mono text-[12px] uppercase tracking-[0.1em]";
const note = "fill-fd-muted-foreground font-sans text-[13px]";
const small = "fill-fd-foreground font-sans text-[12px]";
const box = "fill-fd-background stroke-fd-foreground";
const filled = "fill-[#f8e8e0] stroke-fd-foreground dark:fill-[#3a1f15]";
const accent = "fill-[#b4441f] dark:fill-[#f0875f]";

const screens = [
  { title: "请求", note: "用他们自己的话" },
  { title: "预填表单", note: "根据请求填好" },
  { title: "住宿", note: "实时价格，带照片" },
  { title: "摘要", note: "之后去预订网站" },
];
const fields = [
  { name: "地点", value: "纽约" },
  { name: "日期", value: "10 月 2 日 – 4 日" },
  { name: "成人", value: "2" },
  { name: "预算", value: null },
];
const stays = ["时代广场 · $292 · 8.7", "华尔街 · $348 · 7.7", "SoHo · $516 · 8.7"];
const x = (index: number) => 10 + index * 235;

function Arrow({ d, id, both }: { d: string; id: string; both?: boolean }) {
  return (
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeDasharray={both ? "5 5" : undefined}
      markerStart={both ? `url(#${id}-arrow)` : undefined}
      markerEnd={`url(#${id}-arrow)`}
    />
  );
}

export function CookbookBookingDiagram() {
  const id = "booking-diagram";
  return (
    <figure className="not-prose my-6 overflow-x-auto">
      <svg
        viewBox="0 0 930 410"
        role="img"
        aria-labelledby={`${id}-title ${id}-description`}
        className="h-auto w-full min-w-[640px] text-fd-foreground"
      >
        <title id={`${id}-title`}>从一次请求到订下住宿</title>
        <desc id={`${id}-description`}>
          旅客写下“这周末在纽约订一间房，两个人”。模型回复一个表单，目的地、日期和成人人数已经填好，可选的预算留空。旅客提交后，服务器通过
          trivago 的 MCP 服务器搜索，取回来自各预订网站的实时价格，模型把住宿显示为带照片的卡片。旅客选中一家，看到一份带“继续”按钮的摘要，按钮打开预订网站，旅客在那里完成预订和付款。每个界面都由模型编写；搜索和预订发生在聊天之外。你的服务器还会把每一轮保存到该线程的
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

        <text x={10} y={22} className={caption}>
          聊天之中
        </text>
        {screens.map((screen, index) => (
          <g key={screen.title}>
            <rect
              x={x(index)}
              y={36}
              width={205}
              height={176}
              rx={12}
              strokeWidth={1.75}
              className={box}
            />
            <text x={x(index) + 16} y={62} className={label}>
              {screen.title}
            </text>
            <text x={x(index) + 16} y={198} className={note}>
              {screen.note}
            </text>
            {index < screens.length - 1 && (
              <Arrow d={`M${x(index) + 209} 124 H${x(index + 1) - 5}`} id={id} />
            )}
          </g>
        ))}

        {/* The request, as a chat message. */}
        <rect x={x(0) + 16} y={78} width={173} height={78} rx={14} className={filled} />
        {["这周末在纽约", "订一间房，", "两个人。"].map((line, index) => (
          <text
            key={line}
            x={x(0) + 30}
            y={102 + index * 20}
            className="fill-fd-foreground font-sans text-[14px]"
          >
            {line}
          </text>
        ))}

        {/* The form: understood details are filled in, the rest stays empty. */}
        {fields.map((field, index) => {
          const y = 76 + index * 26;
          return (
            <g key={field.name}>
              <text x={x(1) + 16} y={y + 15} className={note}>
                {field.name}
              </text>
              <rect
                x={x(1) + 88}
                y={y}
                width={101}
                height={21}
                rx={5}
                strokeWidth={1.2}
                strokeDasharray={field.value ? undefined : "4 3"}
                className={field.value ? filled : box}
              />
              <text
                x={x(1) + 96}
                y={y + 15}
                className={field.value ? small : "fill-fd-muted-foreground font-sans text-[12px]"}
              >
                {field.value ?? "可选"}
              </text>
            </g>
          );
        })}

        {/* The stays, one selected. */}
        {stays.map((stay, index) => {
          const y = 76 + index * 34;
          const selected = index === 1;
          return (
            <g key={stay}>
              <rect
                x={x(2) + 16}
                y={y}
                width={173}
                height={27}
                rx={6}
                strokeWidth={selected ? 2.4 : 1.2}
                className={selected ? filled : box}
              />
              <text x={x(2) + 26} y={y + 18} className={small}>
                {stay}
              </text>
            </g>
          );
        })}

        {/* The summary and its confirm button. */}
        <text x={x(3) + 16} y={90} className={small}>
          华尔街 · 10 月 2 日 – 4 日
        </text>
        <text x={x(3) + 16} y={110} className={small}>
          2 晚 · 2 位成人 · $695
        </text>
        <rect x={x(3) + 16} y={128} width={112} height={27} rx={6} className={accent} />
        <text
          x={x(3) + 72}
          y={146}
          textAnchor="middle"
          className="fill-white font-sans text-[13px] font-semibold dark:fill-[#2a0f05]"
        >
          继续
        </text>

        {/* Who does what. */}
        <text x={10} y={278} className={caption}>
          聊天之外
        </text>
        <text x={10} y={302} className={note}>
          每个界面都由模型用你的组件编写。
        </text>
        <text x={10} y={322} className={note}>
          搜索和预订发生在别处。
        </text>

        <Arrow d={`M${x(2) + 102} 218 V256`} id={id} both />
        <rect x={x(2)} y={262} width={205} height={56} rx={28} strokeWidth={1.6} className={box} />
        <text x={x(2) + 102} y={286} textAnchor="middle" className={label}>
          你的服务器
        </text>
        <text x={x(2) + 102} y={305} textAnchor="middle" className={note}>
          校验每次搜索
        </text>
        <Arrow d={`M${x(2) + 102} 322 V344`} id={id} both />
        <rect x={x(2)} y={350} width={205} height={50} rx={12} strokeWidth={1.6} className={box} />
        <text x={x(2) + 102} y={371} textAnchor="middle" className={label}>
          trivago MCP
        </text>
        <text x={x(2) + 102} y={390} textAnchor="middle" className={note}>
          来自预订网站的价格
        </text>

        <Arrow d={`M${x(3) + 102} 218 V256`} id={id} />
        <rect x={x(3)} y={262} width={205} height={56} rx={28} strokeWidth={1.6} className={box} />
        <text x={x(3) + 102} y={286} textAnchor="middle" className={label}>
          预订网站
        </text>
        <text x={x(3) + 102} y={305} textAnchor="middle" className={note}>
          旅客在那里预订并付款
        </text>

        {/* Your server saves each turn to the thread's Gateway conversation. */}
        <Arrow d={`M${x(2) - 4} 290 H${x(1) + 165} V344`} id={id} />
        <rect x={x(1)} y={350} width={205} height={50} rx={12} strokeWidth={1.6} className={box} />
        <text x={x(1) + 102} y={371} textAnchor="middle" className={label}>
          会话
        </text>
        <text x={x(1) + 102} y={390} textAnchor="middle" className={note}>
          每一轮都保存在 Gateway
        </text>
      </svg>
    </figure>
  );
}
