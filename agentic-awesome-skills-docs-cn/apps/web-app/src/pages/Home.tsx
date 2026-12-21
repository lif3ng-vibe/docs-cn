import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { VirtuosoGrid } from 'react-virtuoso';
import {
  categoryCounts, categoryFacet, createCatalogSearch, filterCatalogScope,
  MAX_QUERY_LENGTH, MAX_REQUIRED_LENGTH, searchMode, type SearchMode,
} from '../utils/catalogSearch';
import { CatalogNavigation } from '../components/CatalogNavigation';
import { CategoryRail, categoryLabel } from '../components/CategoryRail';
import { GuidedDiscovery } from '../components/GuidedDiscovery';
import { SkillCollections } from '../components/SkillCollections';
import './CatalogExperience.css';
import { SkillCard } from '../components/SkillCard';
import { ShortlistReview } from '../components/ShortlistReview';
import OutcomeExplorer from '../components/OutcomeExplorer';
import WorkflowExplorer from '../components/WorkflowExplorer';
import { Icon } from '../components/ui/Icon';
import { useSkills } from '../context/SkillContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSkillShortlist } from '../hooks/useSkillShortlist';
import type { SyncMessage } from '../types';
import { seoLandingPages } from '../data/seoLandingPages';
import { buildHomeMeta, getHomeFaqItems, toIndexableRoutePath } from '../utils/seo';

const syncFeatureEnabled = (
  (import.meta as ImportMeta & { env: Record<string, string | undefined> }).env.VITE_ENABLE_SKILLS_SYNC === 'true'
);

const RISK_FILTERS = new Set(['all', 'safe', 'none', 'unknown', 'critical', 'offensive']);
const SOURCE_FILTERS = new Set(['all', 'official', 'community', 'self']);
const SCOPE_FILTERS = new Set(['all', 'shortlist']);
const VIEW_OPTIONS = new Set(['skills', 'workflows', 'collections']);
const SORT_OPTIONS = new Set(['default', 'stars', 'newest', 'az']);

function getInitialFilter(searchParams: URLSearchParams, key: string, fallback: string): string {
  return searchParams.get(key)?.trim() || fallback;
}

function getAllowedFilter(searchParams: URLSearchParams, key: string, allowed: ReadonlySet<string>, fallback: string): string {
  const value = getInitialFilter(searchParams, key, fallback);
  return allowed.has(value) ? value : fallback;
}

function getCategoryFilter(searchParams: URLSearchParams, categories: string[], hasCatalog: boolean): string {
  const value = categoryFacet(getInitialFilter(searchParams, 'category', 'all'));
  return !hasCatalog || value === 'all' || categories.includes(value) ? value : 'all';
}

/** Keep a ref pointing at the latest committed value without writing during render. */
function useLatest<T>(value: T): { readonly current: T } {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}

const isMacLike =
  typeof navigator !== 'undefined' &&
  /Mac|iPhone|iPad|iPod/i.test(
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
    navigator.platform ??
    '',
  );
const searchShortcutHint = isMacLike ? '⌘K' : 'Ctrl K';

export function Home(): React.ReactElement {
  const { skills, stars, loading, error, refreshSkills } = useSkills();
  const allCategoryStats = useMemo(() => categoryCounts(skills), [skills]);
  const categories = useMemo(() => {
    const ordered = Object.keys(allCategoryStats)
      .filter((category) => category !== 'uncategorized' && category !== 'all')
      .sort((a, b) => allCategoryStats[b] - allCategoryStats[a]);
    if (allCategoryStats.uncategorized) ordered.push('uncategorized');
    return ['all', ...ordered];
  }, [allCategoryStats]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useState(() => getAllowedFilter(searchParams, 'view', VIEW_OPTIONS, 'skills'));
  const [search, setSearch] = useState(() => getInitialFilter(searchParams, 'q', ''));
  const [debouncedSearch, setDebouncedSearch] = useState(() => getInitialFilter(searchParams, 'q', ''));
  const [categoryFilter, setCategoryFilter] = useState(() => getCategoryFilter(searchParams, categories, skills.length > 0));
  const [matchMode, setMatchMode] = useState<SearchMode>(() => searchMode(searchParams.get('match')));
  const [requiredTerms, setRequiredTerms] = useState(() => getInitialFilter(searchParams, 'required', ''));
  const [riskFilter, setRiskFilter] = useState(() => getAllowedFilter(searchParams, 'risk', RISK_FILTERS, 'all'));
  const [sourceFilter, setSourceFilter] = useState(() => getAllowedFilter(searchParams, 'source', SOURCE_FILTERS, 'all'));
  const [scopeFilter, setScopeFilter] = useState(() => getAllowedFilter(searchParams, 'scope', SCOPE_FILTERS, 'all'));
  const [sortBy, setSortBy] = useState(() => getAllowedFilter(searchParams, 'sort', SORT_OPTIONS, 'default'));
  const [discoveryGoal, setDiscoveryGoal] = useState('');
  const [advancedOpen, setAdvancedOpen] = useState(() => matchMode !== 'all' || Boolean(requiredTerms) || riskFilter !== 'all' || sourceFilter !== 'all');
  const [workflowFocus, setWorkflowFocus] = useState('');
  const [activePanel, setActivePanel] = useState<'guided-discovery' | 'shortlist-review' | 'skill-collections' | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<SyncMessage | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [searchFocusRequest, setSearchFocusRequest] = useState(0);
  const {
    ids: shortlistIds, toggle: toggleShortlist, clear: clearShortlist,
    addMany: addToShortlist, removeMany, saveError,
  } = useSkillShortlist();
  // Set right before writing the URL ourselves so the URL->state listener below
  // can tell its own writes apart from browser navigation (back/forward) and
  // restore filters from the URL instead of letting them get overwritten back.
  const skipNextUrlSyncRef = useRef(false);
  // History may already contain our write while React Router still exposes the
  // previous params. Compare against the in-flight target on rapid changes.
  const pendingUrlSyncRef = useRef<string | null>(null);
  // Latest committed URL. The state->URL effect compares against this ref
  // instead of subscribing to searchParams, so it never re-fires on
  // back/forward navigation and overwrites the restored URL with stale state.
  const searchParamsRef = useLatest(searchParams);
  // setSearchParams is not referentially stable in react-router v8 (it is
  // rebuilt whenever location.search changes), so holding it in a ref keeps the
  // state->URL effect from re-running on every navigation.
  const setSearchParamsRef = useLatest(setSearchParams);

  usePageMeta(buildHomeMeta(skills.length));

  const catalogCountLabel = skills.length > 0 ? skills.length.toLocaleString('en-US') : '';

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedSearch(search), 100);
    return () => window.clearTimeout(timeoutId);
  }, [search]);

  useEffect(() => {
    const handleSearchShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setView('skills');
        setSearchFocusRequest((request) => request + 1);
      }
    };
    window.addEventListener('keydown', handleSearchShortcut);
    return () => window.removeEventListener('keydown', handleSearchShortcut);
  }, []);

  useEffect(() => {
    // Wait for the Skills view to become visible before focusing its input.
    if (searchFocusRequest > 0) searchInputRef.current?.focus();
  }, [searchFocusRequest]);

  // State -> URL: keep the address bar shareable/bookmarkable as the user
  // changes filters. Uses replace so typing in search does not pollute history.
  useEffect(() => {
    const next = new URLSearchParams();
    if (view !== 'skills') next.set('view', view);
    if (search) next.set('q', search);
    if (matchMode !== 'all') next.set('match', matchMode);
    if (requiredTerms) next.set('required', requiredTerms);
    if (categoryFilter !== 'all') next.set('category', categoryFilter);
    if (riskFilter !== 'all') next.set('risk', riskFilter);
    if (sourceFilter !== 'all') next.set('source', sourceFilter);
    if (scopeFilter !== 'all') next.set('scope', scopeFilter);
    if (sortBy !== 'default') next.set('sort', sortBy);
    if (next.toString() !== (pendingUrlSyncRef.current ?? searchParamsRef.current.toString())) {
      pendingUrlSyncRef.current = next.toString();
      skipNextUrlSyncRef.current = true;
      setSearchParamsRef.current(next, { replace: true });
    }
  }, [categoryFilter, matchMode, requiredTerms, riskFilter, scopeFilter, search, searchParamsRef, setSearchParamsRef, sortBy, sourceFilter, view]);

  // URL -> State: restore filters after browser back/forward navigation or a
  // manual address-bar edit. Without this, the state->URL effect would
  // immediately overwrite the restored URL with the stale in-memory filters.
  useEffect(() => {
    pendingUrlSyncRef.current = null;
    if (skipNextUrlSyncRef.current) {
      skipNextUrlSyncRef.current = false;
      return;
    }
    setView(getAllowedFilter(searchParams, 'view', VIEW_OPTIONS, 'skills'));
    const nextSearch = getInitialFilter(searchParams, 'q', '');
    setSearch(nextSearch);
    setDebouncedSearch(nextSearch); // avoid an unfiltered flash on load/nav
    setCategoryFilter(getCategoryFilter(searchParams, categories, skills.length > 0));
    setMatchMode(searchMode(searchParams.get('match')));
    setRequiredTerms(getInitialFilter(searchParams, 'required', ''));
    setRiskFilter(getAllowedFilter(searchParams, 'risk', RISK_FILTERS, 'all'));
    setSourceFilter(getAllowedFilter(searchParams, 'source', SOURCE_FILTERS, 'all'));
    setScopeFilter(getAllowedFilter(searchParams, 'scope', SCOPE_FILTERS, 'all'));
    setSortBy(getAllowedFilter(searchParams, 'sort', SORT_OPTIONS, 'default'));
  }, [categories, searchParams, skills.length]);

  const searchCatalog = useMemo(() => createCatalogSearch(skills), [skills]);
  const searchMatches = useMemo(() => searchCatalog(debouncedSearch, matchMode, requiredTerms),
    [searchCatalog, debouncedSearch, matchMode, requiredTerms]);

  const selectedIds = useMemo(() => new Set(shortlistIds), [shortlistIds]);
  const scope = useMemo(() => ({
    risk: riskFilter,
    source: sourceFilter,
    shortlist: scopeFilter === 'shortlist' ? selectedIds : null,
  }), [riskFilter, sourceFilter, scopeFilter, selectedIds]);
  const scopedSkills = useMemo(() => filterCatalogScope(searchMatches.skills, scope), [searchMatches, scope]);
  const categoryStats = useMemo(() => scopedSkills === skills ? allCategoryStats : categoryCounts(scopedSkills),
    [allCategoryStats, scopedSkills, skills]);
  const quickCategories = categories.filter((category) =>
    category === 'all' || category === categoryFilter || !scopedSkills.length || categoryStats[category] > 0
  ).slice(0, 6);
  const filteredSkills = useMemo(() => {
    const result = categoryFilter === 'all'
      ? [...scopedSkills]
      : scopedSkills.filter((skill) => categoryFacet(skill.category) === categoryFilter);
    if (sortBy === 'stars') result.sort((a, b) => (stars[b.id] || 0) - (stars[a.id] || 0));
    if (sortBy === 'newest') result.sort((a, b) => (b.date_added || '').localeCompare(a.date_added || ''));
    if (sortBy === 'az') result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [categoryFilter, scopedSkills, sortBy, stars]);

  // Offer only changes that lead to results. Never broaden a search implicitly.
  const anyWordCount = useMemo(() => {
    if (filteredSkills.length || matchMode !== 'all' || !/\S\s+\S/u.test(debouncedSearch)) return 0;
    const matches = searchCatalog(debouncedSearch, 'any', requiredTerms);
    const candidates = filterCatalogScope(matches.skills, scope);
    return categoryFilter === 'all' ? candidates.length : categoryCounts(candidates)[categoryFilter] || 0;
  }, [categoryFilter, debouncedSearch, filteredSkills.length, matchMode, requiredTerms, scope, searchCatalog]);

  const shortlistSkills = useMemo(() => skills.filter((skill) => selectedIds.has(skill.id)), [selectedIds, skills]);
  const missingIds = useMemo(() => {
    if (loading || error || shortlistSkills.length === shortlistIds.length) return [];
    const available = new Set(shortlistSkills.map((skill) => skill.id));
    return shortlistIds.filter((id) => !available.has(id));
  }, [loading, error, shortlistSkills, shortlistIds]);

  const openPanel = (id: 'guided-discovery' | 'shortlist-review' | 'skill-collections') => {
    setActivePanel(id);
    const panel = document.getElementById(id) as HTMLDetailsElement | null;
    if (panel) panel.open = true;
    requestAnimationFrame(() => panel?.scrollIntoView({ block: 'start' }));
  };

  const clearFilters = () => {
    setSearch('');
    setRequiredTerms('');
    setMatchMode('all');
    setCategoryFilter('all');
    setRiskFilter('all');
    setSourceFilter('all');
    setScopeFilter('all');
    setSortBy('default');
  };

  const activeFilters: { key: string; label: string; remove: () => void }[] = [];
  if (search) activeFilters.push({ key: 'q', label: `搜索：${search}`, remove: () => setSearch('') });
  if (matchMode !== 'all') activeFilters.push({ key: 'match', label: `匹配：${matchMode === 'any' ? '任意词' : '近似匹配'}`, remove: () => setMatchMode('all') });
  if (requiredTerms) activeFilters.push({ key: 'required', label: `必含：${requiredTerms}`, remove: () => setRequiredTerms('') });
  if (categoryFilter !== 'all') activeFilters.push({ key: 'category', label: `分类：${categoryLabel(categoryFilter)}`, remove: () => setCategoryFilter('all') });
  if (riskFilter !== 'all') activeFilters.push({ key: 'risk', label: `风险：${riskFilter}`, remove: () => setRiskFilter('all') });
  if (sourceFilter !== 'all') activeFilters.push({ key: 'source', label: `来源：${sourceFilter}`, remove: () => setSourceFilter('all') });
  if (scopeFilter !== 'all') activeFilters.push({ key: 'scope', label: '我的候选清单', remove: () => setScopeFilter('all') });
  if (sortBy !== 'default') activeFilters.push({ key: 'sort', label: `排序：${{ stars: '社区星标', newest: '最新', az: 'A 到 Z' }[sortBy]}`, remove: () => setSortBy('default') });
  const resultsPending = loading || search !== debouncedSearch;
  const lengthError = search.length > MAX_QUERY_LENGTH
    ? `请把搜索词缩短到 ${MAX_QUERY_LENGTH} 个字符以内。`
    : requiredTerms.length > MAX_REQUIRED_LENGTH
      ? `请把必含词缩短到 ${MAX_REQUIRED_LENGTH} 个字符以内。`
      : null;

  const handleSync = async () => {
    setSyncing(true);
    setSyncMsg(null);
    try {
      const response = await fetch('/api/refresh-skills', { method: 'POST' });
      const data = await response.json();
      if (data.success) {
        setSyncMsg(data.upToDate
          ? { type: 'info', text: '技能已是最新。' }
          : { type: 'success', text: `已同步 ${data.count} 个技能。` });
        if (!data.upToDate) await refreshSkills();
      } else {
        setSyncMsg({ type: 'error', text: String(data.error) });
      }
    } catch {
      setSyncMsg({ type: 'error', text: '网络错误' });
    } finally {
      setSyncing(false);
      window.setTimeout(() => setSyncMsg(null), 5000);
    }
  };

  return (
    <div className={`catalog-layout ${view !== 'skills' ? 'catalog-layout--wide' : ''}`}>
      <aside hidden={view !== 'skills'} className="catalog-rail" aria-label="技能分类">
        <CategoryRail categories={categories} stats={categoryStats} total={scopedSkills.length} selected={categoryFilter} onSelect={setCategoryFilter} />
        <Link to={toIndexableRoutePath('/workbench')} className="catalog-rail__workbench">
          <Icon name="fileCode" size={17} />
          AAS Core Workbench
        </Link>
      </aside>

      <div className="catalog-content">
          <CatalogNavigation active={view as 'skills' | 'workflows' | 'collections'} onSelect={(next) => { setView(next); setActivePanel(null); }} />
        {saveError && <p className="catalog-notice" role="alert">{saveError}</p>}
        <div hidden={view !== 'skills'}>
        <section className="catalog-hero">
          <h1>为你的下一个项目找到合适的技能。</h1>
          <p>探索 {catalogCountLabel ? `${catalogCountLabel} ` : ''}个可复用 playbook。<span>先比较几个候选，再让智能体检视并选出合适的。</span></p>


          <label className="catalog-search">
            <span className="sr-only">搜索技能</span>
            <Icon name="search" size={23} />
            <input
              type="search"
              aria-label="搜索技能"
              aria-controls="catalog-results"
              aria-describedby="catalog-search-status"
              placeholder="搜索技能、工具或工作流"
              maxLength={MAX_QUERY_LENGTH}
              value={search}
              ref={searchInputRef}
              onChange={(event) => setSearch(event.target.value)}
            />
            <kbd>{searchShortcutHint}</kbd>
          </label>

          <details className="catalog-advanced platform-panel" open={advancedOpen} onToggle={(event) => setAdvancedOpen(event.currentTarget.open)}>
            <summary>高级筛选 <span>{[matchMode !== 'all', Boolean(requiredTerms), riskFilter !== 'all', sourceFilter !== 'all'].filter(Boolean).length} 个生效</span></summary>
            <div className="platform-panel__body">          <div className="catalog-search-options">
            <label>匹配
              <select aria-label="搜索匹配方式" value={matchMode} onChange={(event) => setMatchMode(searchMode(event.target.value))}>
                <option value="all">全部词</option>
                <option value="any">任意词</option>
                <option value="fuzzy">近似匹配</option>
              </select>
            </label>
            <label>必须还包含
              <input aria-label="必含搜索词" type="text" value={requiredTerms} maxLength={MAX_REQUIRED_LENGTH} placeholder="如 postgres" onChange={(event) => setRequiredTerms(event.target.value)} />
            </label>
          </div>
          <p className="catalog-note">{matchMode === 'fuzzy' ? '近似匹配允许字母之间有间隔；必含词仍按整词匹配。' : '跨名称、描述、分类与标签按整词和已知别名匹配。'}除非选择其他排序，结果保持目录顺序。</p>

<div className="catalog-toolbar">              <label>
                <span className="sr-only">按风险筛选</span>
                <select aria-label="按风险筛选" value={riskFilter} onChange={(event) => setRiskFilter(event.target.value)}>
                  <option value="all">全部风险等级</option>
                  <option value="safe">安全</option>
                  <option value="none">无</option>
                  <option value="unknown">未知</option>
                  <option value="critical">严重</option>
                  <option value="offensive">攻击性</option>
                </select>
              </label>
              <label>
                <span className="sr-only">按来源筛选</span>
                <select aria-label="按来源筛选" value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}>
                  <option value="all">全部来源</option>
                  <option value="official">官方</option>
                  <option value="community">社区</option>
                  <option value="self">自建</option>
                </select>
              </label>
</div></div>
          </details>

          <div className="catalog-mobile-categories" aria-label="快捷分类筛选">
            {quickCategories.map((category) => (
              <button
                key={category}
                type="button"
                className={categoryFilter === category ? 'is-active' : ''}
                aria-pressed={categoryFilter === category}
                onClick={() => setCategoryFilter(category)}
              >
                {categoryLabel(category)}
              </button>
            ))}
          </div>

          <div className="catalog-toolbar">
            <div>
              <label>
                <span className="sr-only">按分类筛选</span>
                <select aria-label="按分类筛选" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {categoryLabel(category)}{category === 'all' ? '' : ` (${categoryStats[category] || 0})`}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="sr-only">按候选清单筛选</span>
                <select aria-label="按候选清单筛选" value={scopeFilter} onChange={(event) => setScopeFilter(event.target.value)}>
                  <option value="all">完整目录</option>
                  <option value="shortlist">我的候选清单（{shortlistSkills.length}）</option>
                </select>
              </label>
              <label>
                <span className="sr-only">技能排序</span>
                <select aria-label="技能排序" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                  <option value="default">目录顺序</option>
                  <option value="stars">社区星标</option>
                  <option value="newest">最新</option>
                  <option value="az">A 到 Z</option>
                </select>
              </label>
            </div>

          </div>
          {activeFilters.length > 0 && <div className="catalog-active-filters" role="group" aria-label="生效中的筛选">
            {activeFilters.map((filter) => <button key={filter.key} type="button" aria-label={`移除${filter.label}`} title={filter.label} onClick={filter.remove}>
              <span>{filter.label}</span><span aria-hidden="true">×</span>
            </button>)}
            <button type="button" className="catalog-active-filters__clear" onClick={clearFilters}>清除全部筛选</button>
          </div>}
          <p id="catalog-search-status" className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {loading ? '正在加载技能……' : error && skills.length === 0 ? '无法加载技能。' : resultsPending ? '正在更新结果……' : lengthError || `找到 ${filteredSkills.length.toLocaleString('en-US')} 个技能。`}
          </p>
        </section>

        {(shortlistIds.length > 0 || activePanel === 'shortlist-review') && <div className="catalog-selection-bar" aria-label="当前选择">
          <span>已选 {shortlistSkills.length} 个{missingIds.length > 0 && ` · ${missingIds.length} 个不可用`}</span>
          <button type="button" aria-expanded={activePanel === 'shortlist-review'} aria-controls="shortlist-review" onClick={() => openPanel('shortlist-review')}>审阅候选清单</button>
          <button type="button" onClick={() => setView('collections')}>存为合集</button>
        </div>}
        {activePanel && <button className="catalog-close-panel" type="button" onClick={() => { const trigger = document.querySelector<HTMLButtonElement>(`button[aria-controls="${activePanel}"]`); setActivePanel(null); trigger?.focus(); }}>关闭面板</button>}
        <div hidden={activePanel !== 'shortlist-review'}>
          <details className="platform-panel" id="shortlist-review">
            <summary>审阅你的候选清单 <span>已选 {shortlistSkills.length} 个</span></summary>
            <div className="platform-panel__body">
              {missingIds.length > 0 && (
                <div className="catalog-notice">
                  <p>这些已保存的 ID 在当前目录中不可用。比较与分享只包含可用的技能。</p>
                  <p className="collection-ids">{missingIds.join(', ')}</p>
                  <button type="button" onClick={() => removeMany(missingIds)}>移除不可用的 ID</button>
                </div>
              )}
              <ShortlistReview suggestedGoal={discoveryGoal} skills={shortlistSkills}
                onRemove={toggleShortlist} onClear={clearShortlist} />
            </div>
          </details>
        </div>

        <section id="catalog-results" className="catalog-results" aria-labelledby="catalog-results-title" aria-busy={resultsPending}>
          <header>
            <div>
              <h2 id="catalog-results-title">{filteredSkills.length.toLocaleString('en-US')} 个技能</h2>
              <p>选择前请先阅读技能的指令与要求。</p>
            </div>
            {syncFeatureEnabled ? (
              <button type="button" onClick={() => void handleSync()} disabled={syncing}>
                <Icon name="refresh" size={16} className={syncing ? 'animate-spin' : ''} />
                {syncing ? '同步中……' : '同步技能'}
              </button>
            ) : null}
          </header>

          {syncMsg && <p className={`catalog-message catalog-message--${syncMsg.type}`}>{syncMsg.text}</p>}

          {loading ? (
            <div data-testid="loader" className="catalog-loading" aria-label="正在加载技能">
              {[...Array(5)].map((_, index) => <div key={index} />)}
            </div>
          ) : error && skills.length === 0 ? (
            <div className="catalog-empty">
              <Icon name="alertCircle" size={28} />
              <h3>无法加载技能</h3>
              <p>{error}</p>
              <button type="button" onClick={() => void refreshSkills()}>重试加载目录</button>
            </div>
          ) : filteredSkills.length === 0 ? (
            <div className="catalog-empty">
              <Icon name="search" size={28} />
              <h3>{lengthError ? '搜索词过长' : '没有找到技能'}</h3>
              <p>{lengthError || (scopedSkills.length || anyWordCount
                ? '调整一个筛选条件，保留其余。'
                : '试试更宽泛的搜索或其他分类。')}</p>
              <div className="catalog-recovery">
                {!resultsPending && scopedSkills.length > 0 && (
                  <button type="button" onClick={() => setCategoryFilter('all')}>
                    搜索全部分类（{scopedSkills.length}）
                  </button>
                )}
                {!resultsPending && anyWordCount > 0 && (
                  <button type="button" onClick={() => setMatchMode('any')}>
                    匹配任意词（{anyWordCount}）
                  </button>
                )}
                <button type="button" onClick={clearFilters}>清除筛选</button>
              </div>
            </div>
          ) : (
            <VirtuosoGrid
              useWindowScroll
              totalCount={filteredSkills.length}
              listClassName="catalog-result-list"
              itemContent={(index) => {
                const skill = filteredSkills[index];
                return <SkillCard key={skill.id} skill={skill} starCount={stars[skill.id] || 0} matchExplanation={searchMatches.explanation(skill)} shortlisted={selectedIds.has(skill.id)} onToggleShortlist={toggleShortlist} />;
              }}
            />
          )}
        </section>

        </div>
        <div hidden={view !== 'workflows'}>
          <header className="catalog-view-header"><h1>从一个工作流开始。</h1><p>探索有序路径，检视其中候选，让智能体来完成选择。</p></header>
          <GuidedDiscovery onWorkflow={(id) => { setWorkflowFocus(id); requestAnimationFrame(() => document.getElementById('catalog-workflows')?.scrollIntoView({ block: 'start' })); }} />
          <div id="catalog-workflows"><WorkflowExplorer key={workflowFocus} initialQuery={workflowFocus} catalog={skills} shortlistIds={shortlistIds} onToggleShortlist={toggleShortlist} /></div>
          <details className="platform-panel"><summary>按成果探索</summary><div className="platform-panel__body"><OutcomeExplorer catalog={skills} onGoalChange={setDiscoveryGoal} /></div></details>
        </div>
        <div hidden={view !== 'collections'} className="catalog-collection-view">
          <header className="catalog-view-header"><h1>你保存的合集。</h1><p>保存在本设备上的命名技能选择。导入或导出备份即可迁移。</p></header>
          <SkillCollections shortlistIds={shortlistIds} availableIds={skills.map((skill) => skill.id)} onAdd={addToShortlist} standalone />
        </div>
      </div>
      <nav className="platform-panel platform-panel__body catalog-discovery" aria-label="目录入口">
        <h2>浏览技能与安装配置指南</h2>
        <p>浏览目录中的每一个技能，或从你的编码智能体的指南入手。</p>
        <ul>
          <li><Link to="/directory/">浏览全部技能 A–Z</Link></li>
          <li><Link to="/workbench/">审阅 AAS 技术栈与计划</Link></li>
          <li><Link to="/plugins/">比较专项插件包</Link></li>
          {seoLandingPages.map((page) => <li key={page.slug}><Link to={`/topics/${encodeURIComponent(page.slug)}/`}>{page.h1}</Link></li>)}
        </ul>
      </nav>
      <section className="platform-panel platform-panel__body" aria-label="Catalog questions">{getHomeFaqItems(skills.length).map((item) => <div key={item.question}><h2>{item.question}</h2><p>{item.answer}</p></div>)}</section>
    </div>
  );
}

export default Home;
