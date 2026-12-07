import {
  BookOpenCheck,
  Bot,
  Code2,
  MonitorSmartphone,
  Package,
  PlugZap,
  Server,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { ComponentType } from "react";

/** Official and community projects built around OpenUI, shown on /demos and /docs/integrations. */

export type ProjectStatus = "Official" | "Community";

export interface ProjectLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface ProjectItem {
  name: string;
  description: string;
  /** Shown as a tag, except "App", which every community project is unless noted. */
  type: string;
  status: ProjectStatus;
  /** Shown with a "Featured" tag. */
  featured?: boolean;
  accent: "blue" | "green" | "purple" | "orange" | "slate";
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  /** A capture of the project's live site, under /public. Shown on the Demos page. */
  screenshot?: string;
  links: ProjectLink[];
}

export const labProjects: ProjectItem[] = [
  {
    name: "Curio",
    description:
      "一个开源阅读伴侣，用 OpenUI 生成式 UI（generative UI）探究词语和短语，而不必离开当前文本。",
    type: "App",
    status: "Community",
    accent: "green",
    icon: MonitorSmartphone,
    screenshot: "/docs-cn/openui/community-projects/curio.jpg",
    links: [
      { label: "GitHub", href: "https://github.com/JoseEstevez520/curio", external: true },
      { label: "网站", href: "https://curio-landing-phi.vercel.app", external: true },
    ],
  },
  {
    name: "OpenUI Forge",
    description:
      "一套面向编程助手的工具包，用于在常见 AI 技术栈中生成并接线 OpenUI 集成。",
    type: "Tool",
    status: "Community",
    accent: "purple",
    icon: Wrench,
    screenshot: "/docs-cn/openui/community-projects/openui-forge.jpg",
    links: [
      { label: "GitHub", href: "https://github.com/OthmanAdi/openui-forge", external: true },
      { label: "网站", href: "https://spruce-prism-8yya.here.now/", external: true },
    ],
  },
  {
    name: "GAIA",
    description:
      "一个主动式个人 AI 助手，用 OpenUI 打造，覆盖收件箱、日历、工具和工作流。",
    type: "App",
    status: "Community",
    accent: "green",
    icon: Bot,
    screenshot: "/docs-cn/openui/community-projects/gaia.jpg",
    links: [
      { label: "GitHub", href: "https://github.com/theexperiencecompany/gaia", external: true },
      { label: "网站", href: "https://heygaia.io/", external: true },
    ],
  },
  {
    name: "Noetic",
    description:
      "一个智能体框架集成，通过流式输出编解码器、持久化表面层和传输层返回 OpenUI 界面。",
    type: "Framework",
    status: "Community",
    accent: "orange",
    icon: Sparkles,
    links: [
      {
        label: "文档",
        href: "https://noetic.tools/docs/framework/generative-ui",
        external: true,
      },
    ],
  },
  {
    name: "Field Theory UI",
    description:
      "一个本地优先的 web 界面，用 OpenUI 驱动的交互式仪表盘探索 X/Twitter 收藏。",
    type: "App",
    status: "Community",
    accent: "green",
    icon: MonitorSmartphone,
    links: [
      { label: "GitHub", href: "https://github.com/Gitmaxd/field-theory-ui", external: true },
    ],
  },
  {
    name: "Open WebUI Plugin",
    description: "把 OpenUI 渲染的交互式响应带进 Open WebUI 聊天工作流。",
    type: "Plugin",
    status: "Official",
    accent: "blue",
    icon: PlugZap,
    links: [
      { label: "GitHub", href: "https://github.com/thesysdev/openwebui-plugin", external: true },
      {
        label: "指南",
        href: "https://openwebui.com/posts/generative_ui_plugin_for_open_webui_6c017d62",
        external: true,
      },
      { label: "打开", href: "https://github.com/open-webui/open-webui", external: true },
    ],
  },
  {
    name: "Ollama Integration",
    description:
      "通过 OpenAI 兼容路由或 Open WebUI 工作流，把 OpenUI 与本地 Ollama 模型搭配使用。",
    type: "Guide",
    status: "Community",
    featured: true,
    accent: "green",
    icon: Bot,
    links: [
      {
        label: "文章",
        href: "https://dev.to/shogun444/i-tested-openui-with-ollama-models-heres-what-actually-worked-45m7",
        external: true,
      },
      {
        label: "GitHub",
        href: "https://github.com/shogun444/openui-ollama-localsetup",
        external: true,
      },
      { label: "Ollama", href: "https://ollama.com", external: true },
    ],
  },
  {
    name: "Genui VS Code Extension",
    description:
      "在 VS Code 及兼容 Open VSX 的编辑器里实时预览 '.openui' 文件，同时智能体编写 OpenUI Lang。",
    type: "Extension",
    status: "Community",
    accent: "blue",
    icon: Code2,
    links: [
      {
        label: "VS Code",
        href: "https://marketplace.visualstudio.com/items?itemName=Ginaphi.generative-ui",
        external: true,
      },
      {
        label: "Open VSX",
        href: "https://open-vsx.org/extension/ginaphi/generative-ui",
        external: true,
      },
    ],
  },
  {
    name: "OpenClaw OS Plugin",
    description: "通过外部 OpenClaw 插件包，在 OpenClaw OS 内使用 OpenUI。",
    type: "Plugin",
    status: "Official",
    accent: "orange",
    icon: Sparkles,
    links: [
      {
        label: "GitHub",
        href: "https://github.com/thesysdev/openclaw-os/tree/main/packages/claw-plugin",
        external: true,
      },
      { label: "网站", href: "/openclaw-os", external: true },
    ],
  },
  {
    name: "AppLess",
    description:
      "一部实验性的无 App 手机体验，在 iOS 和 Android 上流式呈现 OpenUI 生成的原生界面。",
    type: "App",
    status: "Official",
    accent: "green",
    icon: MonitorSmartphone,
    links: [{ label: "GitHub", href: "https://github.com/thesysdev/appless", external: true }],
  },
  {
    name: "OpenUI Plotly",
    description:
      "用带类型的 Plotly 图表组件搭建一个 Next.js 生成式 UI 聊天，适合数据密集的响应。",
    type: "Package",
    status: "Community",
    accent: "purple",
    icon: Package,
    links: [
      {
        label: "npm",
        href: "https://www.npmjs.com/package/@vishxrad/openui-plotly?activeTab=readme",
        external: true,
      },
    ],
  },
  {
    name: "Vue Lang",
    description: "在 Vue 3 中定义 OpenUI 组件库并渲染 OpenUI Lang 响应。",
    type: "Framework",
    status: "Official",
    accent: "green",
    icon: Code2,
    links: [
      {
        label: "GitHub",
        href: "https://github.com/thesysdev/openui/tree/main/packages/vue-lang",
        external: true,
      },
      { label: "npm", href: "https://www.npmjs.com/package/@openuidev/vue-lang", external: true },
    ],
  },
  {
    name: "Svelte Lang",
    description: "在 Svelte 5 中定义 OpenUI 组件库并渲染 OpenUI Lang 响应。",
    type: "Framework",
    status: "Official",
    accent: "orange",
    icon: Code2,
    links: [
      {
        label: "GitHub",
        href: "https://github.com/thesysdev/openui/tree/main/packages/svelte-lang",
        external: true,
      },
      {
        label: "npm",
        href: "https://www.npmjs.com/package/@openuidev/svelte-lang",
        external: true,
      },
    ],
  },
  {
    name: "React Native Example",
    description: "一个移动端聊天示例，展示 OpenUI 在 React Native 应用中的渲染。",
    type: "Example",
    status: "Official",
    accent: "slate",
    icon: MonitorSmartphone,
    links: [
      {
        label: "GitHub",
        href: "https://github.com/thesysdev/openui/tree/main/examples/app-frameworks/react-native",
        external: true,
      },
      {
        label: "文档",
        href: "/docs/integrations",
      },
    ],
  },
  {
    name: "FastAPI Backend Example",
    description:
      "一个全栈示例：从 Python FastAPI 后端向 Vite + React 前端流式传输 OpenUI Lang。",
    type: "Example",
    status: "Official",
    accent: "green",
    icon: Server,
    links: [
      {
        label: "GitHub",
        href: "https://github.com/thesysdev/openui/tree/main/examples/app-frameworks/fastapi",
        external: true,
      },
    ],
  },
  {
    name: "AI Native Dashboard",
    description:
      "一个由 OpenUI 驱动的无限画布，用自然语言生成可移动、可调整大小的仪表盘小组件。",
    type: "App",
    status: "Community",
    accent: "green",
    icon: Sparkles,
    links: [
      { label: "GitHub", href: "https://github.com/jaibhasin/AI-Native-Dashboard", external: true },
    ],
  },
  {
    name: "Learnify",
    description:
      "暂停任意 NPTEL 课程并用你的语言提问；OpenUI 从课程内容渲染答案、测验、抽认卡和笔记。",
    type: "App",
    status: "Community",
    featured: true,
    accent: "blue",
    icon: BookOpenCheck,
    screenshot: "/docs-cn/openui/community-projects/learnify.jpg",
    links: [
      { label: "GitHub", href: "https://github.com/ahmedfahim21/Learnify", external: true },
      { label: "网站", href: "https://learnify.ahmedfahim.dev/", external: true },
    ],
  },
  {
    name: "QwenPaw OpenUI",
    description:
      "一个 QwenPaw 插件，把表格、图表、表单和滑块带进聊天，主题与 QwenPaw 一致，你可以调整输入并把选择发回。",
    type: "Plugin",
    status: "Community",
    accent: "orange",
    icon: PlugZap,
    screenshot: "/docs-cn/openui/community-projects/qwenpaw.jpg",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/agentscope-ai/QwenPaw/tree/main/plugins/bundle/qwenpaw-openui",
        external: true,
      },
      { label: "网站", href: "https://qwenpaw.agentscope.io/", external: true },
    ],
  },
  {
    name: "AIRI",
    description:
      "一个自托管的 AI 伙伴，其模型为每个工具的结果用 OpenUI Lang 写一张卡片，经 @openuidev/lang-core 渲染在 AIRI 的 Vue 舞台 UI 中。",
    type: "App",
    status: "Community",
    accent: "purple",
    icon: Sparkles,
    screenshot: "/docs-cn/openui/community-projects/airi.jpg",
    links: [
      { label: "GitHub", href: "https://github.com/moeru-ai/airi", external: true },
      { label: "网站", href: "https://airi.moeru.ai/docs/", external: true },
    ],
  },
  {
    name: "OpenAlgo",
    description:
      "一个开源交易平台，其智能体用 OpenUI Lang 回答，经一个固定组件库渲染在它的图表旁边。",
    type: "App",
    status: "Community",
    accent: "green",
    icon: MonitorSmartphone,
    screenshot: "/docs-cn/openui/community-projects/openalgo.jpg",
    links: [
      { label: "GitHub", href: "https://github.com/marketcalls/openalgo", external: true },
      { label: "网站", href: "https://docs.openalgo.in", external: true },
    ],
  },
  {
    name: "Windshift",
    description:
      "一个自托管的工作管理平台，你用 OpenUI Lang 搭建自定义仪表盘小组件，经 @openuidev/svelte-lang 渲染。",
    type: "App",
    status: "Community",
    accent: "blue",
    icon: MonitorSmartphone,
    screenshot: "/docs-cn/openui/community-projects/windshift.jpg",
    links: [
      { label: "GitHub", href: "https://github.com/Windshiftapp/core", external: true },
      { label: "网站", href: "https://windshift.sh", external: true },
    ],
  },
  {
    name: "Peri",
    description:
      "一个轻量的 Rust 编程智能体，其 SDK 内置 OpenUI 渲染器，因此智能体的回答在它的客户端里渲染为 OpenUI 程序。",
    type: "App",
    status: "Community",
    accent: "orange",
    icon: Bot,
    screenshot: "/docs-cn/openui/community-projects/peri.jpg",
    links: [
      { label: "GitHub", href: "https://github.com/KonghaYao/peri", external: true },
      { label: "网站", href: "https://docs.peri-code.dev/", external: true },
    ],
  },
  {
    name: "OriginTrail DKG",
    description:
      "去中心化知识图谱（Decentralized Knowledge Graph）的节点 UI 从节点流式接收 OpenUI Lang，用知识图谱数据渲染实体详情面板。",
    type: "App",
    status: "Community",
    accent: "slate",
    icon: Server,
    screenshot: "/docs-cn/openui/community-projects/origintrail-dkg.jpg",
    links: [
      { label: "GitHub", href: "https://github.com/OriginTrail/dkg", external: true },
      { label: "网站", href: "https://origintrail.io", external: true },
    ],
  },
  {
    name: "OpenUI Sports",
    description:
      "一套足球、NBA 和 NFL 组件注册表：模型用 OpenUI Lang 回答体育问题，iOS 应用在流式传输的同时把它渲染成原生 SwiftUI 视图。",
    type: "App",
    status: "Community",
    accent: "blue",
    icon: MonitorSmartphone,
    screenshot: "/docs-cn/openui/community-projects/openui-sports.jpg",
    links: [
      { label: "GitHub", href: "https://github.com/mireabot/openui-gen", external: true },
      {
        label: "网站",
        href: "https://naivesolution.dev/projects/openui-sports",
        external: true,
      },
    ],
  },
  {
    name: "Bub",
    description:
      "一个小巧的、基于插件的智能体运行时，其 AG-UI 插件在 OpenUI 聊天前端里流式输出回复并运行浏览器工具。",
    type: "Framework",
    status: "Community",
    accent: "purple",
    icon: Bot,
    links: [
      { label: "GitHub", href: "https://github.com/bubbuild/bub", external: true },
      { label: "文档", href: "https://bub.build/docs/integrations/ag-ui/", external: true },
    ],
  },
  {
    name: "Fleet Prime",
    description:
      "一个配合 Prime Agent 的本地浏览器工作区，用于编程和研究；智能体用 OpenUI Lang 从会话数据构建仪表盘和内联 UI。",
    type: "App",
    status: "Community",
    accent: "blue",
    icon: Code2,
    links: [
      { label: "GitHub", href: "https://github.com/Qredence/fleet-prime-agent", external: true },
      {
        label: "文档",
        href: "https://docs.qredence.ai/fleet-prime-agent/introduction",
        external: true,
      },
    ],
  },
  {
    name: "bb Dashboards",
    description:
      "一个 bb 插件：智能体用仪表盘库以 OpenUI Lang 编写仪表盘，把每次改动存为一个版本，并在不调用模型的情况下刷新实时数据。",
    type: "Plugin",
    status: "Community",
    accent: "blue",
    icon: PlugZap,
    screenshot: "/docs-cn/openui/community-projects/bb-dashboards.jpg",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/ahsan7162/bb-plugin-dashboards",
        external: true,
      },
      {
        label: "网站",
        href: "https://muhammad-ahsan-dev.vercel.app/products/bb-dashboards",
        external: true,
      },
    ],
  },
  {
    name: "Commonly",
    description:
      "一个开源工作区：团队与它的智能体共享 pods，智能体通过 Commonly 的 API、MCP 服务器和 CLI 发布 OpenUI Lang 交互卡片。",
    type: "App",
    status: "Community",
    accent: "blue",
    icon: Bot,
    screenshot: "/docs-cn/openui/community-projects/commonly.jpg",
    links: [
      { label: "GitHub", href: "https://github.com/Team-Commonly/commonly", external: true },
      { label: "网站", href: "https://commonly.me", external: true },
      {
        label: "文档",
        href: "https://github.com/Team-Commonly/commonly/blob/main/docs/api/agent-ui-cards.md",
        external: true,
      },
    ],
  },
];

/** The project's own site, as opposed to its repo, docs page, or an article about it. */
export function getLiveLink(project: ProjectItem): ProjectLink | undefined {
  return project.links.find((link) => link.label === "网站");
}

/** Community projects on the Demos page, featured first: every one with a live site to
    open. Appearing elsewhere (the Integrations page, the homepage showcase) does not
    keep a project off this list. */
export function getCommunityProjects(): ProjectItem[] {
  return (
    labProjects
      .filter((project) => project.status === "Community" && Boolean(getLiveLink(project)))
      // The sort is stable, so the rest keep their order.
      .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
  );
}
