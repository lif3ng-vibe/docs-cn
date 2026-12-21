import { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react';
import { useParams, useLocation, Link } from 'react-router';
import { SkillStarButton } from '../components/SkillStarButton';
import { Icon } from '../components/ui/Icon';
import { useSkills } from '../context/SkillContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSkillShortlist } from '../hooks/useSkillShortlist';
import { buildSkillFallbackMeta, buildSkillNotFoundMeta, buildSkillMeta, toIndexableRoutePath } from '../utils/seo';
import { getSkillMarkdownCandidateUrls } from '../utils/publicAssetUrls';
import { getRelatedSeoLandingPagesForSkill } from '../data/seoLandingPages';
import { getSkillHeadings, remarkSkillHeadings, skillMarkdownUrl } from '../utils/skillMarkdown';
import { catalogVersion, skillBundleUrl } from '../utils/catalogRelease';
import { catalogNavigationState, catalogReturnTo } from '../utils/catalogNavigation';
import { SkillRequirements } from '../components/SkillRequirements';
import remarkGfm from 'remark-gfm';
import { rehypeBoundedHighlight } from '../utils/rehypeBoundedHighlight';

// Lazy load heavy markdown component
const Markdown = lazy(() => import('react-markdown'));

function looksLikeHtmlDocument(text: string): boolean {
  const trimmed = text.trim().toLowerCase();
  return trimmed.startsWith('<!doctype html') || trimmed.startsWith('<html');
}

const inFlightMarkdownRequests = new Map<string, Promise<string>>();

function fetchMarkdownOnce(url: string, scope: string): Promise<string> {
  const requestKey = `${scope}:${url}`;
  const existing = inFlightMarkdownRequests.get(requestKey);
  if (existing) return existing;

  const request = fetch(url).then(async (response) => {
    if (!response.ok) throw new Error(`请求失败（${response.status}）：${url}`);
    const text = await response.text();
    if (looksLikeHtmlDocument(text)) throw new Error(`返回了 HTML 兜底页面而非 markdown：${url}`);
    return text;
  });

  inFlightMarkdownRequests.set(requestKey, request);
  void request.then(
    () => inFlightMarkdownRequests.delete(requestKey),
    () => inFlightMarkdownRequests.delete(requestKey),
  );
  return request;
}

/** Split YAML frontmatter (--- ... ---) and markdown body */
function splitFrontmatter(md: string): { frontmatter: string; body: string } {
  const match = md.match(/^(---[\s\S]*?---)\s*\n?/);

  if (!match) {
    return { frontmatter: '', body: md };
  }

  return {
    frontmatter: match[1],
    body: md.slice(match[0].length),
  };
}

function parseFrontmatterRows(frontmatter: string): Array<{ key: string; value: string }> {
  return frontmatter
    .split('\n')
    .map(line => line.trim())
    .filter(line => line && line !== '---')
    .map(line => {
      const separatorIndex = line.indexOf(':');

      if (separatorIndex === -1) {
        return null;
      }

      const key = line.slice(0, separatorIndex).trim();
      const rawValue = line.slice(separatorIndex + 1).trim();
      const value = rawValue.replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1');

      return key ? { key, value } : null;
    })
    .filter((row): row is { key: string; value: string } => row !== null);
}

interface RouteParams {
  id: string;
  [key: string]: string | undefined;
}

export function SkillDetail(): React.ReactElement {
  const { id } = useParams<RouteParams>();
  const location = useLocation();
  const backToCatalog = catalogReturnTo(location.state);
  const { skills, stars, loading: contextLoading, error: catalogError, refreshSkills } = useSkills();
  const [content, setContent] = useState('');
  const [contentLoading, setContentLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copiedFull, setCopiedFull] = useState(false);
  const copyTimers = useRef<Partial<Record<'prompt' | 'full', ReturnType<typeof setTimeout>>>>({});
  const mounted = useRef(false);
  const [copyError, setCopyError] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [customContext, setCustomContext] = useState('');
  const [retryToken, setRetryToken] = useState(0);
  const skill = useMemo(() => skills.find(s => s.id === id), [skills, id]);
  const { ids: shortlistIds, toggle: toggleShortlist, saveError } = useSkillShortlist();

  const canonicalPath = useMemo(() => {
    const safeId = id ? id : 'skill';
    return `/skill/${encodeURIComponent(safeId)}`;
  }, [id]);

  usePageMeta(
    useMemo(() => {
      if (!skill) {
        return !contextLoading && !catalogError
          ? buildSkillNotFoundMeta(id || 'skill')
          : buildSkillFallbackMeta(id || 'skill');
      }

      return buildSkillMeta(skill, canonicalPath);
    }, [id, skill, canonicalPath, contextLoading, catalogError])
  );

  const communityCount = useMemo(() => (id ? stars[id] || 0 : 0), [stars, id]);
  const { frontmatter, body: markdownBody } = useMemo(() => splitFrontmatter(content), [content]);
  const frontmatterRows = useMemo(() => parseFrontmatterRows(frontmatter), [frontmatter]);
  const headingLinks = useMemo(() => getSkillHeadings(markdownBody), [markdownBody]);
  const relatedTopicPages = useMemo(
    () => skill ? getRelatedSeoLandingPagesForSkill(skill) : [],
    [skill],
  );
  const recommendedSkills = useMemo(() => {
    if (!skill) return [];
    const tags = new Set(skill.tags || []);
    return skills
      .filter((candidate) => candidate.id !== skill.id)
      .map((candidate) => ({
        skill: candidate,
        score: (candidate.category === skill.category ? 2 : 0)
          + (candidate.tags || []).filter((tag) => tags.has(tag)).length,
      }))
      .filter((candidate) => candidate.score > 0)
      .sort((a, b) => b.score - a.score || a.skill.name.localeCompare(b.skill.name))
      .slice(0, 3)
      .map((candidate) => candidate.skill);
  }, [skill, skills]);

  useEffect(() => {
    if (contextLoading || !skill) return;
    let active = true;

    const loadMarkdown = async () => {
      setContentLoading(true);
      setError(null);
      try {
        const cleanPath = skill.path.startsWith('skills/')
          ? skill.path.replace('skills/', '')
          : skill.path;
        const candidateUrls = getSkillMarkdownCandidateUrls({
          baseUrl: import.meta.env.BASE_URL,
          origin: window.location.origin,
          pathname: window.location.pathname,
          documentBaseUrl: window.document.baseURI,
          skillPath: `skills/${cleanPath}`,
        });

        let markdown: string | null = null;
        let lastError: Error | null = null;

        for (const url of candidateUrls) {
          try {
            markdown = await fetchMarkdownOnce(url, skill.id);
            if (!active) return;
            break;
          } catch (err) {
            if (!active) return;
            lastError = err instanceof Error ? err : new Error(String(err));
          }
        }

        if (markdown === null) {
          throw lastError || new Error('未找到技能文件');
        }

        setContent(markdown);
      } catch (err) {
        if (!active) return;
        console.error('Failed to load skill content', err);
        setError(err instanceof Error ? err.message : '无法加载技能内容。');
      } finally {
        if (active) setContentLoading(false);
      }
    };

    void loadMarkdown();
    return () => { active = false; };
  }, [skill, contextLoading, retryToken]);

  useEffect(() => {
    const timers = copyTimers.current;
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timers.prompt);
      clearTimeout(timers.full);
    };
  }, []);

  const copyText = async (text: string, markCopied: (value: boolean) => void, kind: 'prompt' | 'full') => {
    setCopyError('');
    markCopied(false);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (mounted.current) {
        setCopyError('剪贴板不可用。请直接在本页选中并复制文本。');
      }
      return;
    }

    if (!mounted.current) return;

    const timers = copyTimers.current;
    clearTimeout(timers[kind]);
    markCopied(true);
    timers[kind] = setTimeout(() => {
      delete timers[kind];
      if (mounted.current) markCopied(false);
    }, 2000);
  };

  const copyToClipboard = () => {
    if (!skill) return;

    const basePrompt = `Use @${skill.name}`;
    const finalPrompt = customContext.trim()
      ? `${basePrompt}\n\nContext:\n${customContext}`
      : basePrompt;

    void copyText(finalPrompt, setCopied, 'prompt');
  };

  const copyFullToClipboard = () => {
    void copyText(content, setCopiedFull, 'full');
  };

  if (!contextLoading && !skill) {
    return (
      <div className="relative flex min-h-[55vh] flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white px-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.12),transparent_52%)] dark:bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.22),transparent_55%)]" />
        <div className="relative">
          <h2 className="mb-2 text-xl font-bold text-slate-900 dark:text-slate-100">技能加载出错</h2>
          <p className="text-slate-600 dark:text-slate-400">{catalogError ? '目录加载失败，请重试。' : '注册表中未找到该技能。'}</p>
          {catalogError && (
            <button type="button" onClick={() => void refreshSkills()} className="mt-5 inline-flex rounded-full bg-teal-600 px-4 py-2 text-sm font-semibold text-white">
              重试加载目录
            </button>
          )}
          <Link
            to={backToCatalog}
            className="mt-5 inline-flex items-center rounded-full border border-slate-300/80 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-teal-300 hover:text-teal-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-teal-500 dark:hover:text-teal-300"
          >
            返回目录
          </Link>
        </div>
      </div>
    );
  }

  if (contextLoading || (contentLoading && !error)) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center" data-testid="loader">
        <div className="rounded-full border border-slate-200 bg-white/90 p-4 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
          <Icon name="loader" size={32} className="h-8 w-8 animate-spin text-teal-600" />
        </div>
      </div>
    );
  }

  // If we're here, contextLoading is false, skill is defined, and content loading is finished (or errored)
  if (error || !skill) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-red-200/70 bg-white p-10 text-center shadow-sm dark:border-red-500/20 dark:bg-slate-950">
        <Icon name="alertTriangle" size={48} className="mx-auto mb-4 h-12 w-12 text-red-500" />
        <h2 className="mb-2 text-2xl font-bold text-slate-900 dark:text-white">内容加载失败</h2>
        <p className="text-slate-500 mt-2">{error || '无法加载技能详情。'}</p>
        <button
          onClick={() => setRetryToken((value) => value + 1)}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
        >
          重试加载内容
        </button>
        <Link to={backToCatalog} className="mt-8 inline-flex items-center font-medium text-teal-600 hover:underline">
          <Icon name="arrowLeft" size={16} className="mr-2 h-4 w-4" /> 返回目录
        </Link>
      </div>
    );
  }

  return (
    <div className="skill-detail">
      <div className="skill-detail__hero">

        <Link
          to={backToCatalog}
          className="group relative mb-5 inline-flex items-center text-sm font-medium text-slate-600 transition-colors hover:text-teal-600 dark:text-slate-300 dark:hover:text-teal-300"
        >
          <Icon name="arrowLeft" size={16} className="mr-1 h-4 w-4 transform transition-transform group-hover:-translate-x-1" />
          返回目录
        </Link>

        <div className="skill-detail__summary">
          <div className="flex-1">
            <div className="skill-detail__meta">
              <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-medium text-teal-700 dark:bg-teal-900/50 dark:text-teal-300">
                {skill.category}
              </span>
              {skill.source && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {skill.source}
                </span>
              )}
              {skill.date_added && (
                <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/50 dark:text-green-300">
                  收录于 {skill.date_added}
                </span>
              )}
            </div>
            <div className="skill-detail__title">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                @{skill.name}
              </h1>
              <SkillStarButton skillId={skill.id} communityCount={communityCount} variant="compact" />
            </div>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              {skill.description}
            </p>
          </div>

          <div className="skill-detail__actions">
            <button
              type="button"
              onClick={() => skill && toggleShortlist(skill.id)}
              aria-pressed={Boolean(skill && shortlistIds.includes(skill.id))}
              className="flex min-w-[148px] items-center justify-center space-x-2 rounded-full border border-teal-700 px-4 py-2.5 font-medium text-teal-800 transition-colors hover:bg-teal-50 dark:border-teal-400 dark:text-teal-200 dark:hover:bg-teal-950/40"
            >
              <Icon name="check" size={16} />
              <span>{skill && shortlistIds.includes(skill.id) ? '已在候选清单' : '加入候选清单'}</span>
            </button>
            <button
              onClick={copyToClipboard}
              className="flex min-w-[148px] items-center justify-center space-x-2 rounded-full border border-slate-300 bg-white px-4 py-2.5 font-medium text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-800"
            >
              {copied
                ? <Icon name="check" size={16} className="h-4 w-4 text-green-600 dark:text-green-400" />
                : <Icon name="copy" size={16} className="h-4 w-4" />}
              <span>{copied ? '已复制！' : '复制 @Skill'}</span>
            </button>
            <button
              onClick={copyFullToClipboard}
              className="flex min-w-[148px] items-center justify-center space-x-2 rounded-full bg-slate-900 px-4 py-2.5 font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-200"
            >
              {copiedFull
                ? <Icon name="check" size={16} className="h-4 w-4 text-green-400" />
                : <Icon name="fileCode" size={16} className="h-4 w-4" />}
              <span>{copiedFull ? '已复制 SKILL.md！' : '复制 SKILL.md'}</span>
            </button>
          </div>
        </div>

        {saveError && <p role="alert">{saveError}</p>}
        <div className="skill-detail__install-and-context">
          <div className="mb-4 border border-slate-300 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              技能规范 ID
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              当智能体选择 AAS Core 技术栈时，请把这个确切的 ID 提供给它；审核候选技术栈时也可以使用它。Workbench 负责审核已完成的 stack 与 plan 产物，不会进行编排或安装。
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <code className="inline-block border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-sm text-slate-50">
                {skill.id}
              </code>
              <Link
                to={toIndexableRoutePath('/workbench')}
                className="inline-flex items-center border border-teal-700 px-3 py-2 text-sm font-semibold text-teal-800 transition-colors hover:bg-teal-50 dark:border-teal-400 dark:text-teal-200 dark:hover:bg-teal-950/40"
              >
                审核 Core 产物
              </Link>
            </div>
          </div>

          {copyError ? <p role="alert">{copyError}</p> : null}
          <label htmlFor="context" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            交互式提示词构建器（可选）
          </label>
          <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
            在下方补充具体要求（例如 &quot;Use React 19 and Tailwind&quot;）。复制 @Skill 会附带你的上下文；复制 SKILL.md 仅复制原始文件。
          </p>
          <textarea
            id="context"
            rows={3}
            className="w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            placeholder="在此输入你的具体任务要求……"
            value={customContext}
            onChange={(e) => setCustomContext(e.target.value)}
          />
          <section className="skill-requirements-panel" aria-label="要求与来源">
            <h2>使用该技能前</h2>
            <SkillRequirements skill={skill} />
            <a href={skillBundleUrl(skill.path)}>浏览全部技能文件 · v{catalogVersion}</a>
            <p>复制 SKILL.md 仅包含原始文件，不含你可选填写的提示词上下文。链接的脚本、模板与参考文档均在同一仓库发布版本中打开。</p>
          </section>
        </div>
      </div>

      <div className="skill-detail__reading">
        <article className="skill-detail__article">
          {frontmatterRows.length > 0 && (
            <div className="mb-6">
              <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                技能元数据
              </p>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="min-w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950/80">
                      {frontmatterRows.map(({ key }) => (
                        <th
                          key={key}
                          className="border-b border-slate-200 px-4 py-2 font-semibold text-slate-800 dark:border-slate-700 dark:text-slate-100"
                        >
                          {key}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-white dark:bg-slate-900">
                      {frontmatterRows.map(({ key, value }) => (
                        <td
                          key={key}
                          className="align-top border-t border-slate-200 px-4 py-2 text-slate-700 dark:border-slate-700 dark:text-slate-200"
                        >
                          {value}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="markdown-body" style={{ backgroundColor: 'transparent' }}>
            <Suspense fallback={<div className="h-24 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800"></div>}>
              <Markdown
                remarkPlugins={[remarkGfm, remarkSkillHeadings]}
                rehypePlugins={[rehypeBoundedHighlight]}
                urlTransform={(url, key) => skillMarkdownUrl(url, key, skill.path, window.location.href)}
              >
                {markdownBody}
              </Markdown>
            </Suspense>
          </div>
        </article>
        <aside className="skill-detail__toc" aria-label="本页目录">
          <h2>本页目录</h2>
          {headingLinks.length > 0 ? (
            <nav>
              {headingLinks.map((heading) => <a key={heading.id} href={`${window.location.href.split('#')[0]}#${heading.id}`}>{heading.label}</a>)}
            </nav>
          ) : <p>技能文档</p>}
          <dl>
            <div><dt>规范 ID</dt><dd>{skill.id}</dd></div>
            <div><dt>分类</dt><dd>{skill.category}</dd></div>
            <div><dt>风险</dt><dd>{skill.risk || '未知'}</dd></div>
            {skill.source && <div><dt>来源</dt><dd>{skill.source}</dd></div>}
            {skill.date_added && <div><dt>收录日期</dt><dd>{skill.date_added}</dd></div>}
          </dl>
        </aside>
      </div>
      {relatedTopicPages.length > 0 && (
        <section className="skill-detail__related">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            相关专题指南
          </p>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                在更大的 AAS 目录中定位 @{skill.name}
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                这些入口将本技能与可安装的智能体技能、GitHub 仓库以及各类插件与技能包关联起来。
              </p>
            </div>
            <Link
              to={toIndexableRoutePath('/topics/github-ai-skills-repository')}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              GitHub 技能指南
            </Link>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {relatedTopicPages.map((page) => (
              <Link
                key={page.slug}
                to={toIndexableRoutePath(`/topics/${page.slug}`)}
                className="rounded-xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4 transition-colors hover:border-slate-400 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900 dark:hover:border-slate-600"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                  {page.eyebrow}
                </p>
                <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-100">
                  {page.h1}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {page.summary}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {recommendedSkills.length > 0 && (
        <section className="skill-detail__related" aria-labelledby="related-skills-title">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">接下来推荐</p>
          <h2 id="related-skills-title" className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">值得考虑的相似技能</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">推荐基于相同的目录分类与标签，并不表示某个技能可以替代另一个。</p>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {recommendedSkills.map((recommended) => (
              <Link key={recommended.id} to={toIndexableRoutePath(`/skill/${recommended.id}`)} state={catalogNavigationState(location)} className="rounded-xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4 transition-colors hover:border-slate-400 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900 dark:hover:border-slate-600">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-300">{recommended.category}</p>
                <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-100">@{recommended.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{recommended.description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}

export default SkillDetail;
