import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { BevelButton } from "../../components/Button/BevelButton";
import fork from "../../dashboards/DashboardForkCards.module.css";
import styles from "./BuiltWith.module.css";
import { IntentScreen, RenderScreen } from "./BuiltWithScreens";

/* Built with: the Dashboards page's pair of cards (DashboardForkCards), one
   per half of the stack. Copy on top, a window cut by the card's bottom
   edge, and the card's link drawn as a button that rises in on hover. Both
   windows (BuiltWithScreens) end on the same input bar: OpenUI renders the
   options above it, Intent-1 looks the typed phrase up. */

const OPENUI_GITHUB = "https://github.com/thesysdev/openui";
const INTENT_SITE = "https://magicx.ai/intent-1";

const CARDS: {
  id: string;
  chip: string;
  title: string;
  description: string;
  cta: { label: string; href: string };
  screen: ReactNode;
}[] = [
  {
    id: "openui",
    chip: "OpenUI",
    title: "每一步都有实时 UI",
    description:
      "把每个问题和结果都变成来自你自己设计系统的交互组件。开源。",
    cta: { label: "访问 GitHub", href: OPENUI_GITHUB },
    screen: <RenderScreen />,
  },
  {
    id: "intent",
    chip: "Intent-1",
    title: "边输入边理解意图",
    description:
      "把用户输入的内容与你的产品能做的事匹配起来：它的操作、商品目录和用户数据。",
    cta: { label: "访问网站", href: INTENT_SITE },
    screen: <IntentScreen />,
  },
];

export function BuiltWith() {
  return (
    <div className={`${fork.fork} ${styles.fork}`}>
      {CARDS.map((card) => (
        <a
          key={card.id}
          href={card.cta.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`${fork.card} ${styles.card}`}
        >
          <div className={fork.body}>
            <div className={fork.copy}>
              <span className={fork.chips}>
                <span className={fork.chip}>{card.chip}</span>
              </span>
              <p className={fork.title}>{card.title}</p>
              <p className={fork.description}>{card.description}</p>
            </div>
          </div>
          <div className={`${fork.media} ${styles.media}`} aria-hidden="true">
            <div className={fork.frame}>{card.screen}</div>
          </div>
          <BevelButton
            variant="primary"
            label={card.cta.label}
            badge={<ArrowUpRight size={16} strokeWidth={2.25} />}
            className={`${fork.cta} ${styles.cta}`}
          />
        </a>
      ))}
    </div>
  );
}
