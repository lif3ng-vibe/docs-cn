// The OpenBot feature card, shared by the introduction page and the OpenBot
// page. Styling lives in style.css under .ob-card (dark surface, the
// CopilotKit pixel texture, a slow CSS-only glisten). No script runs.
//
// OpenBot's name and mark follow OpenBot's own design language (open.bot's
// site header): the orb mark, then "OpenBot™" in Figtree 600 with tight
// tracking. The rest of the card stays in the AG-UI docs' type.
//
// Outbound links carry UTM tags with a distinct utm_content per placement,
// so clicks from each surface can be told apart in analytics.
//
// 中文镜像注：仅译文覆盖可见文案（COPY 文案对象、面板标签、状态文字、按钮）；
// 逻辑、UTM、样式类名与结构保持上游原样。

export const OpenBotCard = ({ variant = "intro" }) => {
  const OPEN_BOT = "https://open.bot";
  const utm = (path, content) =>
    `${OPEN_BOT}${path}?utm_source=ag-ui-docs&utm_medium=referral&utm_campaign=openbot&utm_content=${content}`;

  // Keeps "AG-UI" from breaking at its hyphen on narrow screens.
  const Nb = ({ children }) => <span style={{ whiteSpace: "nowrap" }}>{children}</span>;

  const COPY = {
    intro: {
      tag: "新",
      title: "在 OpenBot 中运行你的 AG-UI 智能体",
      body: (
        <>
          出自 AG-UI 背后团队的开放智能体工作区。把任意{" "}
          <Nb>AG-UI</Nb> 端点接入为 Bot，今天就让它在真实用户面前运转起来。
        </>
      ),
      primary: { label: "了解更多", href: "/openbot" },
      cover: "/openbot",
      secondary: { label: "open.bot", href: utm("/", "intro-card") },
    },
    page: {
      tag: "出自 AG-UI 背后团队",
      title: "为你的 AG-UI 智能体打造的元框架",
      body: (
        <>
          OpenBot 运行你已构建好的智能体，并为它备齐在公司里服务每个人、每个团队所需的一切。
        它端到端使用 <Nb>AG-UI</Nb>。
      </>
      ),
      // No button: the page's own "Explore OpenBot" sits just above the card,
      // so the card is a plain cover link to open.bot.
      cover: utm("/", "openbot-page-hero"),
    },
  };

  // Agent frameworks with AG-UI integrations, shown as the agents a Bot can
  // run. Most logos come from the repo's README set (.github/readme/logos);
  // OpenAI and LangChain's current mark come from @lobehub/icons-static-svg
  // (MIT). All are locked to dark-mode colours: the card is always dark.
  const AGENTS = ["langchain", "crewai", "mastra", "google-adk", "claude-agent-sdk", "openai", "aws-strands", "pydantic-ai"];

  const c = COPY[variant] || COPY.intro;
  const external = (href) => href.startsWith("http");
  return (
    <div className={`ob-card not-prose${c.cover ? " ob-card--linked" : ""}`}>
      {c.cover && (
        // The whole card opens the primary link's destination: the OpenBot
        // page from the Overview, open.bot from the OpenBot page. The visible
        // primary button stays the accessible link; the cover is for pointers.
        <a className="ob-card-cover" href={c.cover} aria-hidden="true" tabIndex={-1} />
      )}
      <div className="ob-card-pixels" aria-hidden="true">
        <div className="ob-card-glisten" />
      </div>
      <div className="ob-card-content">
        <div className="ob-lockup">
          <span className="ob-mark" />
          <span className="ob-wordmark">
            OpenBot<sup>™</sup>
          </span>
          <span className="ob-card-tag">{c.tag}</span>
        </div>
        <p className="ob-card-title">{c.title}</p>
        <p className="ob-card-body">{c.body}</p>
        {(c.primary || c.secondary) && (
        <div className="ob-card-actions">
          {c.primary && (
          <a className="ob-card-button" href={c.primary.href}>
            {c.primary.label}
            <span className="ob-card-arrow" aria-hidden="true">→</span>
          </a>
          )}
          {c.secondary && (
            <a
              className="ob-card-link"
              href={c.secondary.href}
              {...(external(c.secondary.href) ? { target: "_blank", rel: "noopener" } : {})}
            >
              {c.secondary.label}
              <span className="ob-card-arrow" aria-hidden="true">↗</span>
            </a>
          )}
        </div>
        )}
      </div>
      <div className="ob-card-visual" aria-hidden="true">
        <div className="ob-card-panel">
          <p className="ob-card-panel-label">连接自定义智能体</p>
          <div className="ob-card-agents">
            {AGENTS.map((a, i) => (
              <span key={a} className={`ob-card-agent${i === 0 ? " is-on" : ""}`}>
                <img src={`/images/agents/${a}.svg`} alt="" />
              </span>
            ))}
          </div>
          <div className="ob-card-bot">
            <span className="ob-card-orb" />
            <span className="ob-card-bot-name">
              Research Bot
              <span className="ob-card-bot-host">托管位置不限</span>
            </span>
            <span className="ob-card-status">已连接</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// The OpenBot page's call to action: one button to open.bot. At the top of
// the page it also carries OpenBot's GitHub stars, inside the same button.
// openbot-stars.js fills in the count (data-ob-stars), so it stays current;
// until it loads, or if GitHub can't be reached, the button shows no count.
export const OpenBotActions = ({ placement, stars = false }) => (
  <div className="ob-actions not-prose">
    <a
      className="ob-actions-button"
      href={`https://open.bot/?utm_source=ag-ui-docs&utm_medium=referral&utm_campaign=openbot&utm_content=${placement}`}
    >
      探索 OpenBot
      <span className="ob-card-arrow" aria-hidden="true">→</span>
      {stars && <span className="ob-actions-stars" data-ob-stars="" />}
    </a>
  </div>
);
