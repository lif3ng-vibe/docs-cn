import { Link, useLocation } from 'react-router';
import { usePageMeta } from '../hooks/usePageMeta';

export default function NotFound(): React.ReactElement {
  const location = useLocation();

  usePageMeta({
    title: '页面未找到 | Agentic Awesome Skills',
    description: '请求的目录页不存在。',
    canonicalPath: location.pathname,
    robots: 'noindex, follow',
  });

  return (
    <section className="not-found-page">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">404</p>
      <h1 className="text-3xl font-bold text-[var(--text-primary)]">页面未找到</h1>
      <p className="text-[var(--text-secondary)]">请求的目录页不存在，或者已经移动。</p>
      <Link to="/core" className="rounded-[var(--radius-sm)] bg-[var(--accent-solid)] px-4 py-2 font-medium text-white">
        浏览技能
      </Link>
    </section>
  );
}
