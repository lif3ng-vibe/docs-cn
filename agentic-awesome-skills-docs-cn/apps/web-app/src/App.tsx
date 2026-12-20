import './Brand.css';
import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Link, Route, Routes, Navigate, useLocation } from 'react-router';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { isLocalPreview, redactAnalyticsUrl, measureProductionSpeed } from './utils/analyticsPrivacy';
import { Analytics } from '@vercel/analytics/react';
import { Icon } from './components/ui/Icon';

const Contribute = lazy(() => import('./pages/Contribute'));
const Changelog = lazy(() => import('./pages/Changelog'));
const CoreOverview = lazy(() => import('./pages/CoreOverview').then(module => ({ default: module.CoreOverview })));
const Sponsors = lazy(() => import('./pages/Sponsors'));
const InformationPage = lazy(() => import('./pages/InformationPage'));
const Landing = lazy(() => import('./pages/Landing'));
const SkillDirectory = lazy(() => import('./pages/SkillDirectory'));
const Home = lazy(() => import('./pages/Home'));
const SharedSelection = lazy(() => import('./pages/SharedSelection'));
const SkillDetail = lazy(() => import('./pages/SkillDetail'));
const Workbench = lazy(() => import('./pages/Workbench'));
const Plugins = lazy(() => import('./pages/Plugins'));
const Docs = lazy(() => import('./pages/Docs'));
const TopicLanding = lazy(() => import('./pages/TopicLanding'));
const NotFound = lazy(() => import('./pages/NotFound'));
const CatalogRouteProvider = lazy(() => import('./context/CatalogRouteProvider'));

function CoreRoute(): React.ReactElement {
  const { hash } = useLocation();
  const legacySections: Record<string, string> = {
    '#section-0': '/aas-core/#recorded-example', '#section-1': '/docs/aas-core/#validate-and-preview-the-plan',
    '#section-2': '/docs/aas-core/#configure-the-local-mcp', '#section-3': '/aas-core/#connect',
    '#section-4': '/docs/aas-core/#use-the-reviewed-selection', '#section-5': '/trust/',
  };
  return legacySections[hash] ? <Navigate replace to={legacySections[hash]} /> : <CoreOverview />;
}

function PrimaryNavigation(): React.ReactElement {
  const { pathname } = useLocation();
  const entries = [
    { label: '目录', href: '/core/', active: /^\/(core|directory|skill|topics)(\/|$)/.test(pathname) },
    { label: 'Core', href: '/aas-core/', active: pathname.startsWith('/aas-core') },
    { label: '技能包', href: '/plugins/', active: pathname.startsWith('/plugins') },
    { label: '文档', href: '/docs/', active: /^\/(docs|workbench)(\/|$)/.test(pathname) },
    { label: '参与贡献', href: '/contribute/', active: /^\/(contribute|sponsors)(\/|$)/.test(pathname) },
    { label: '更新日志', href: '/changelog/', active: pathname.startsWith('/changelog') },
  ];
  return <nav className="app-nav" aria-label="主导航">{entries.map((entry) => <Link key={entry.href} to={entry.href} aria-current={entry.active ? 'page' : undefined} className={`app-nav__link ${entry.active ? 'is-active' : ''}`}>{entry.label}</Link>)}</nav>;
}

function App(): React.ReactElement {
  const logoSrc = `${import.meta.env.BASE_URL}aas-wordmark.png`;

  return (
    <Router basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
      <div className="app-shell min-h-screen bg-[var(--surface-canvas)] text-[var(--text-primary)]">
        <header className="app-header">
          <div className="app-header__inner">
            <Link to="/" className="brand-link" aria-label="Agentic Awesome Skills 首页">
              <img
                src={logoSrc}
                alt="AAS"
                className="brand-link__logo"
              />
              <span className="brand-link__name">
                Agentic Awesome Skills
              </span>
            </Link>

            <PrimaryNavigation />

            <div className="app-header__actions">
              <a
                href="https://github.com/sickn33/agentic-awesome-skills"
                target="_blank"
                rel="noreferrer"
                className="github-link"
              >
                <Icon name="github" size={19} weight="fill" />
                <span>在 GitHub 查看</span>
              </a>

              <details className="mobile-nav">
                <summary aria-label="打开导航">菜单</summary>
                <nav aria-label="移动端导航">
                  <Link to="/">概览</Link><Link to="/core/">目录</Link><Link to="/directory/">全部技能 A–Z</Link><Link to="/aas-core/">Core</Link><Link to="/plugins/">技能包</Link>
                  <Link to="/docs/">文档</Link>
                  <Link to="/sponsors/">赞助者</Link><Link to="/contribute/">参与贡献</Link><Link to="/changelog/">更新日志</Link>
                  <a href="https://github.com/sickn33/agentic-awesome-skills" target="_blank" rel="noreferrer">在 GitHub 查看</a>
                </nav>
              </details>
            </div>
          </div>
        </header>

        <main className="app-main">
          <Suspense
            fallback={
              <div className="flex min-h-[40vh] items-center justify-center text-sm text-[var(--text-muted)]">
                加载中……
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route element={<CatalogRouteProvider />}>
                <Route path="/core" element={<Home />} />
                <Route path="/directory" element={<SkillDirectory />} />
                <Route path="/share" element={<SharedSelection />} />
                <Route path="/topics/:slug" element={<TopicLanding />} />
                <Route path="/skill/:id" element={<SkillDetail />} />
              </Route>
              <Route path="/aas-core" element={<CoreRoute />} />
              <Route path="/teams" element={<InformationPage />} />
              <Route path="/contribute" element={<Contribute />} />
              <Route path="/changelog" element={<Changelog />} />
              <Route path="/sponsors" element={<Sponsors />} />
              <Route path="/trust" element={<InformationPage />} />
              <Route path="/plugins" element={<Plugins />} />
              <Route path="/plugins/aas-core" element={<InformationPage />} />
              <Route path="/plugins/aas-core/privacy" element={<InformationPage />} />
              <Route path="/plugins/aas-core/terms" element={<InformationPage />} />
              <Route path="/plugins/aas-core/support" element={<InformationPage />} />
              <Route path="/docs" element={<Docs />} />
              <Route path="/docs/:slug" element={<Docs />} />
              <Route path="/workbench" element={<Workbench />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>

        <footer className="app-footer">
          <p>独立、社区共建的项目。使用技能前请先审阅内容。</p>
          <nav aria-label="页脚导航">
            <Link to="/core/">技能目录</Link><Link to="/directory/">全部技能 A–Z</Link>
            <Link to="/sponsors/">赞助者</Link><Link to="/contribute/">参与贡献</Link><Link to="/changelog/">更新日志</Link>
            <Link to="/trust/">信任与透明</Link>
            <a href="https://github.com/sickn33/agentic-awesome-skills/blob/main/PRIVACY.md">隐私</a>
            <a href="https://github.com/sickn33/agentic-awesome-skills/blob/main/TERMS.md">条款</a>
            <a href="https://github.com/sickn33/agentic-awesome-skills/blob/main/SECURITY.md">安全</a>
            <a href="https://github.com/sickn33/agentic-awesome-skills#contributing" target="_blank" rel="noreferrer">项目与贡献</a>
          </nav>
        </footer>
      </div>
      {!isLocalPreview(window.location.hostname) && (
        <Analytics beforeSend={(event) => ({ ...event, url: redactAnalyticsUrl(event.url) })} />
      )}
      {measureProductionSpeed(window.location.hostname) && (
        <SpeedInsights
          sampleRate={0.05}
          beforeSend={(event) => ({ ...event, url: redactAnalyticsUrl(event.url) })}
        />
      )}
    </Router>
  );
}

export default App;
