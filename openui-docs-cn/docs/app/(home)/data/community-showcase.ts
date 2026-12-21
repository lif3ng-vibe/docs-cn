/**
 * The community showcase on the homepage: the projects featured for one
 * rotation. To rotate, replace `projects`.
 * Demo clips live in /public/community-showcase, cut from each maker's own
 * demo video where they posted one.
 */

export interface ShowcaseProject {
  name: string;
  /** The project site the row links to. */
  href: string;
  /** Who built it. */
  maker: string;
  /** The maker's X or LinkedIn profile, linked from their name. */
  makerHref: string;
  /** One or two sentences on what it does with OpenUI. */
  description: string;
  /** Demo clip under /public: muted, short (5 to 20s), 16:10 or wider. */
  video: string;
  /** Optional still shown before the recording loads. */
  poster?: string;
}

export interface ShowcaseRotation {
  /** Exactly five, in rank order. The first plays first. */
  projects: ShowcaseProject[];
}

export const COMMUNITY_SHOWCASE: ShowcaseRotation = {
  projects: [
    {
      name: "Curio",
      href: "https://curio-landing-phi.vercel.app",
      maker: "Jose Estevez",
      makerHref: "https://x.com/JoseEstevez520",
      description:
        "一款阅读伴侣：回答以生成式 UI（generative UI）呈现，点击任何高亮词语，就能在你阅读的位置直接展开解释。",
      video: "/docs-cn/openui/community-showcase/curio.mp4",
    },
    {
      name: "Windshift",
      href: "https://windshift.sh",
      maker: "Stefan Ernst",
      makerHref: "https://github.com/stefan-ernst",
      description:
        "一个自托管的工作管理平台。描述一个仪表盘组件，它就会以 OpenUI Lang 生成，并用 @openuidev/svelte-lang 渲染。",
      video: "/docs-cn/openui/community-showcase/windshift.mp4",
    },
    {
      name: "AI Native Dashboard",
      href: "https://github.com/jaibhasin/AI-Native-Dashboard",
      maker: "Jai Bhasin",
      makerHref: "https://x.com/bhasin_jai_",
      description:
        "一块无限画布：描述你的规划，OpenUI 就会填入一个由可移动、可缩放组件组成的仪表盘。",
      video: "/docs-cn/openui/community-showcase/ai-native-dashboard.mp4",
    },
    {
      name: "OpenUI Sports",
      href: "https://naivesolution.dev/projects/openui-sports",
      maker: "Michael Kolkov",
      makerHref: "https://x.com/michaelkolkov",
      description:
        "一个足球、NBA 与 NFL 组件注册表，由模型用 OpenUI Lang 生成填充：比赛卡片、积分榜、排行榜和图表。",
      video: "/docs-cn/openui/community-showcase/openui-sports.mp4",
    },
    {
      name: "Learnify",
      href: "https://learnify.ahmedfahim.dev",
      maker: "Ahmed Fahim",
      makerHref: "https://x.com/ahmedfahim21_",
      description:
        "一款课程学习伴侣：暂停任意 NPTEL 课程，用自己的语言提问，即可获得测验、记忆卡片和概念图。",
      video: "/docs-cn/openui/community-showcase/learnify.mp4",
    },
  ],
};
