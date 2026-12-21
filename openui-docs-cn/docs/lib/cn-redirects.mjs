// 上游 redirects 列表（从 next.config.mjs 抽出，单一数据源）：
//   - next.config.mjs 的 redirects()（服务器构建用）
//   - scripts/export-stubs.mjs（静态导出后生成 meta-refresh 桩页，redirects 是服务器能力导出不可用）
// 不含 demoGatewayRedirects（依赖 DEMO_GATEWAY_ORIGIN env，与导出桩页无关）。
export const UPSTREAM_REDIRECTS = [
      // The GitHub dashboards demo was removed; its links open the Sales Dashboard demo.
      {
        source: "/demo/github/:path*",
        destination: "/demo/sales-dashboard",
        permanent: true,
      },
      // The One-shot assistants page moved under /labs; the old URL is already indexed.
      {
        source: "/one-shot-assistants",
        destination: "/labs/one-shot-assistants",
        permanent: true,
      },
      {
        source: "/favicon.svg",
        destination: "/shiro-logo.svg",
        permanent: true,
      },
      // The Cookbooks overview is temporarily removed; open the only cookbook instead.
      {
        source: "/cookbooks",
        destination: "/cookbooks/conversational-analytics",
        permanent: false,
      },
      {
        source: "/docs/cookbooks",
        destination: "/cookbooks/conversational-analytics",
        permanent: false,
      },
      // Cookbooks and Demos moved from /docs to their own top-level paths.
      {
        source: "/docs/:section(cookbooks|demos)/:path*",
        destination: "/:section/:path*",
        permanent: true,
      },
      // The Examples tab is now Integrations, under /docs.
      {
        source: "/examples",
        destination: "/docs/integrations",
        permanent: true,
      },
      {
        source: "/docs/examples",
        destination: "/docs/integrations",
        permanent: true,
      },
      // The standalone /integrations pages were folded into the docs Integrations page.
      {
        source: "/integrations",
        destination: "/docs/integrations",
        permanent: true,
      },
      {
        source: "/integrations/:path*",
        destination: "/docs/integrations",
        permanent: true,
      },
      // The Lab page was removed; it now sends visitors to the Integrations docs.
      {
        source: "/lab",
        destination: "/docs/integrations",
        permanent: true,
      },
      {
        source: "/docs/gateway/api/autofix",
        destination: "/docs/autofix",
        permanent: true,
      },
      {
        source: "/docs/observability",
        destination: "/docs/reliability",
        permanent: false,
      },
      {
        source: "/docs/observability/:path*",
        destination: "/docs/reliability/:path*",
        permanent: false,
      },
      // /cloud was the OpenUI Cloud product page; its pitch now lives on the
      // home page, and the managed products have pages of their own. Temporary
      // while the marketing restructure settles — make it permanent once the
      // home page has actually absorbed the cloud sections.
      {
        source: "/cloud/:page(app)?",
        destination: "/",
        permanent: false,
      },
      {
        source: "/AGENTS.md",
        destination: "/",
        permanent: true,
      },
      {
        source: "/skills.md",
        destination: "https://github.com/thesysdev/skills/blob/main/skills/openui/SKILL.md",
        permanent: false,
      },
      {
        source: "/components/:path*",
        destination: "/docs",
        permanent: true,
      },
      {
        source: "/docs/design-system/blocks/accordian",
        destination: "/docs/design-system/blocks/accordion",
        permanent: true,
      },
      {
        source: "/docs/architecture",
        destination: "/docs",
        permanent: true,
      },
      {
        source: "/docs/overview",
        destination: "/docs",
        permanent: true,
      },
      {
        source: "/docs/openui-lang/how-it-works",
        destination: "/docs/openui-lang/architecture",
        permanent: true,
      },
      // The legacy Prompts stub duplicated System Prompts.
      {
        source: "/docs/openui-lang/prompts",
        destination: "/docs/openui-lang/system-prompts",
        permanent: true,
      },
      {
        source: "/docs/agent",
        destination: "/docs/agent/getting-started/introduction",
        permanent: true,
      },
      ...["assistant-ui", "copilotkit"].map((integration) => ({
        source: `/docs/agent/${integration}`,
        destination: `/docs/build-agents/${integration}`,
        permanent: true,
      })),
      {
        source: "/docs/agent/build-your-own-ui",
        destination: "/docs/build-agents/custom-chat-ui",
        permanent: true,
      },
      {
        source: "/docs/agent/vercel-ai-sdk",
        destination: "/docs/build-agents/frameworks/vercel-ai-sdk",
        permanent: true,
      },
      {
        source: "/docs/agent/langchain",
        destination: "/docs/build-agents/frameworks/langgraph",
        permanent: true,
      },
      {
        source: "/docs/agent/harnesses/:path*",
        destination: "/docs/build-agents/frameworks/:path*",
        permanent: true,
      },
      // Agent framework guides moved out of Agent Interface into Build Agents.
      {
        source: "/docs/agent/agent-runtimes/langgraph-platform",
        destination: "/docs/build-agents/frameworks/langgraph",
        permanent: true,
      },
      {
        source: "/docs/agent/agent-runtimes/:path*",
        destination: "/docs/build-agents/frameworks/:path*",
        permanent: true,
      },
      {
        source: "/docs/agent/core-concepts/tools",
        destination: "/docs/build-agents/tools",
        permanent: true,
      },
      {
        source: "/docs/build-agents/backend-setup",
        destination: "/docs/build-agents/ui-generation",
        permanent: true,
      },
      ...["assistant-ui", "copilotkit"].map((integration) => ({
        source: `/docs/integrations/${integration}`,
        destination: `/docs/build-agents/${integration}`,
        permanent: true,
      })),
      {
        source: "/docs/integrations/build-your-own-ui",
        destination: "/docs/build-agents/custom-chat-ui",
        permanent: true,
      },
      {
        source: "/docs/integrations/vercel-ai-sdk",
        destination: "/docs/build-agents/frameworks/vercel-ai-sdk",
        permanent: true,
      },
      {
        source: "/docs/integrations/langchain",
        destination: "/docs/build-agents/frameworks/langgraph",
        permanent: true,
      },
      {
        source: "/docs/integrations/harnesses/:path*",
        destination: "/docs/build-agents/frameworks/:path*",
        permanent: true,
      },
      {
        source: "/docs/openui-lang/examples/agent-frameworks/vercel-ai-sdk",
        destination: "/docs/build-agents/frameworks/vercel-ai-sdk",
        permanent: true,
      },
      {
        source: "/docs/openui-lang/examples/agent-frameworks/langchain",
        destination: "/docs/build-agents/frameworks/langgraph",
        permanent: true,
      },
      {
        source: "/docs/openui-lang/examples/agent-frameworks/langgraph-platform",
        destination: "/docs/build-agents/frameworks/langgraph",
        permanent: true,
      },
      {
        source: "/docs/openui-lang/examples/agent-frameworks/vercel-eve",
        destination: "/docs/build-agents/frameworks/vercel-eve",
        permanent: true,
      },
      {
        source: "/docs/openui-lang/examples/harnesses/pi",
        destination: "/docs/build-agents/frameworks/pi",
        permanent: true,
      },
      {
        source: "/docs/openui-lang/examples/app-frameworks/react-native",
        destination: "/docs/openui-lang",
        permanent: true,
      },
      {
        source: "/docs/openui-lang/src/library.ts",
        destination: "/docs/openui-lang/defining-components",
        permanent: true,
      },
      // Pre-reorganisation flat example URLs.
      ...Object.entries({
        "shadcn-chat": "/docs/openui-lang/examples/design-systems/shadcn",
        "react-email": "/docs/openui-lang/examples/miscellaneous/react-email",
        "react-native": "/docs/openui-lang",
        dashboard: "/cookbooks/conversational-analytics",
        "langgraph-chat": "/docs/build-agents/frameworks/langgraph",
        "langchain-chat": "/docs/build-agents/frameworks/langgraph",
        "vercel-ai-chat": "/docs/build-agents/frameworks/vercel-ai-sdk",
        "harnesses/pi-agent-harness": "/docs/build-agents/frameworks/pi",
        "harnesses/vercel-eve": "/docs/build-agents/frameworks/vercel-eve",
      }).map(([example, destination]) => ({
        source: `/docs/openui-lang/examples/${example}`,
        destination,
        permanent: true,
      })),
      // The old /docs/chat section was replaced by the Agent Interface docs.
      ...Object.entries({
        "quick-start": "/docs/agent/getting-started/quickstart",
        installation: "/docs/agent/getting-started/quickstart",
        nextjs: "/docs/agent/reference/self-hosting",
        connecting: "/docs/agent/reference/adapters-and-formats",
        genui: "/docs/agent/core-concepts/generative-ui",
        artifacts: "/docs/agent/core-concepts/artifacts",
        welcome: "/docs/agent/customize/welcome-and-starters",
        theming: "/docs/agent/reference/agentinterface-props#theme",
        persistence: "/docs/build-agents/conversation-history",
      }).map(([page, destination]) => ({
        source: `/docs/chat/${page}`,
        destination,
        permanent: true,
      })),
      {
        source: "/docs/chat/:path*",
        destination: "/docs/build-agents/chat-ui",
        permanent: true,
      },
      {
        source: "/docs/agent/getting-started/openui-cloud",
        destination: "/docs/agent/getting-started/quickstart",
        permanent: true,
      },
      {
        source: "/docs/agent/agent-interface",
        destination: "/docs/agent/getting-started/introduction",
        permanent: true,
      },
      {
        source: "/docs/agent/agent-interface/:path*",
        destination: "/docs/agent/:path*",
        permanent: true,
      },
      {
        source: "/docs/openui-cloud/get-started",
        destination: "/docs/gateway/generate-openui-lang",
        permanent: true,
      },
      {
        source: "/docs/gateway/quickstart",
        destination: "/docs/gateway/generate-openui-lang",
        permanent: true,
      },
      {
        source: "/docs/openui-cloud/how-it-works",
        destination: "/docs/gateway",
        permanent: true,
      },
      {
        source: "/docs/openui-cloud/production-readiness",
        destination: "/docs/gateway/reliability",
        permanent: true,
      },
      {
        source: "/docs/gateway/reliability/error-correction",
        destination: "/docs/gateway/reliability",
        permanent: true,
      },
      {
        source: "/docs/gateway/reliability/provider-fallbacks",
        destination: "/docs/gateway/reliability",
        permanent: true,
      },
      {
        source: "/docs/openui-cloud/models-and-byok",
        destination: "/docs/gateway/models",
        permanent: true,
      },
      {
        source: "/docs/openui-cloud/api/chat-completions",
        destination: "/docs/gateway/api/chat-completions",
        permanent: true,
      },
      {
        source: "/docs/openui-cloud/api/responses",
        destination: "/docs/gateway/api/responses",
        permanent: true,
      },
      {
        source: "/docs/openui-cloud/api/conversations",
        destination: "/docs/gateway/api/conversations",
        permanent: true,
      },
      {
        source: "/docs/openui-cloud",
        destination: "/docs/gateway",
        permanent: true,
      },
      {
        source: "/docs/openui-cloud/:path*",
        destination: "/docs/gateway",
        permanent: true,
      },
      {
        source: "/docs/add-ons",
        destination: "/docs/integrations",
        permanent: false,
      },
      {
        source: "/add-ons",
        destination: "/docs/integrations",
        permanent: false,
      },
      {
        source: "/ecosystem",
        destination: "/docs/integrations",
        permanent: false,
      },
      {
        source: "/registry",
        destination: "/docs/integrations",
        permanent: false,
      },
      // Product rename: Paste → Debug. Keep the old path working.
      {
        source: "/paste",
        destination: "/debug",
        permanent: true,
      },
      {
        source: "/playground",
        destination: "/openui-vs-json",
        permanent: true,
      },
      {
        source: "/projects",
        destination: "/docs/integrations",
        permanent: true,
      },
      {
        source: "/showcase",
        destination: "/docs/integrations",
        permanent: true,
      },
      {
        source: "/blog/should-chat-be-the-new-homepage-for-saas",
        destination: "/blog/beyond-the-chatbar",
        permanent: true,
      },
      // Preserve the founder-shared singular spelling while keeping one
      // canonical benchmark namespace for search engines and agents.
      {
        source: "/benchmark/framework",
        destination: "/benchmarks/framework",
        permanent: true,
      },
      {
        source: "/benchmark/language",
        destination: "/benchmarks/language",
        permanent: true,
      },];
