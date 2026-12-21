import { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { MagnifyingGlass, Check, Copy, FolderOpen, GithubLogo } from '@phosphor-icons/react';
import { specializedPlugins } from '../data/specializedPlugins';
import { packJourneys, packTitles } from '../data/packJourneys';
import { usePageMeta } from '../hooks/usePageMeta';
import { buildPluginsMeta, toIndexableRoutePath } from '../utils/seo';
import { releaseFileUrl } from '../utils/catalogRelease';
import { skillCatalogId } from '../utils/releaseLinks.js';
import './Plugins.css';

const categoryLabels: Record<string, string> = { build: '开发', design: '设计与内容', data: '数据', agents: 'AI 与自动化', quality: '质量与安全', growth: '增长' };

export function Plugins() {
  const [params, setParams] = useSearchParams();
  const requestedPack = specializedPlugins.find(pack => pack.id === params.get('pack') || pack.aliases.some(alias => alias === params.get('pack')));
  const categoryId = params.get('work') === 'all' ? 'all' : packJourneys.find(item => item.id === params.get('work'))?.id || (requestedPack ? packJourneys.find(item => item.packs.includes(requestedPack.id))?.id : null) || 'build';
  const category = packJourneys.find(item => item.id === categoryId);
  const [query, setQuery] = useState('');
  const [copyState, setCopyState] = useState('');
  const idField = useRef<HTMLInputElement>(null);
  const filtered = useMemo(() => specializedPlugins.filter(pack => {
    if (category && !category.packs.includes(pack.id)) return false;
    const term = query.trim().toLowerCase();
    return !term || [packTitles[pack.id] || pack.name, pack.name, pack.id, ...pack.aliases, pack.why, ...pack.skills].some(text => text.toLowerCase().includes(term));
  }), [category, query]);
  const active = filtered.find(pack => pack.id === requestedPack?.id) || filtered[0];
  usePageMeta(buildPluginsMeta(specializedPlugins.length));

  function chooseCategory(id: string) {
    setQuery(''); setCopyState('');
    setParams({ work: id }, { replace: true, preventScrollReset: true });
  }
  function choosePack(id: string) {
    setCopyState(''); setParams({ work: categoryId, pack: id }, { replace: true, preventScrollReset: true });
    if (window.matchMedia?.('(max-width: 760px)').matches) {
      requestAnimationFrame(() => { document.getElementById('pack-detail-title')?.focus({ preventScroll: true }); document.getElementById('pack-detail')?.scrollIntoView({ block: 'start', behavior: 'instant' }); });
    }
  }
  async function copyId() {
    if (!active) return;
    try { await navigator.clipboard.writeText(active.id); setCopyState('技能包 ID 已复制'); }
    catch { idField.current?.focus(); idField.current?.select(); setCopyState('请选择并复制技能包 ID。'); }
  }

  return <div className="packs-page brand-wrap">
    <header className="packs-intro">
      <div><h1>AAS 技能包</h1><p>把相关技能作为一个技能包安装。</p><a className="packs-primary" href="#pack-library">浏览技能包</a><span className="packs-total">{specializedPlugins.length} 个技能包</span></div>
      <img src={`${import.meta.env.BASE_URL}illustrations/aas-packs.png`} width="1100" height="760" alt="多本 SKILL.md 手册合成一个 AAS 技能包。"/>
    </header>
    <section className="packs-library" id="pack-library" aria-labelledby="packs-library-title">
      <header className="packs-library-heading"><h2 id="packs-library-title">选择你的工作类型</h2><p>浏览技能包及其包含的技能。</p></header>
      <div className="packs-categories" role="group" aria-label="按工作类型筛选技能包">
        {packJourneys.map(item => <button key={item.id} type="button" aria-pressed={categoryId === item.id} onClick={() => chooseCategory(item.id)}>{categoryLabels[item.id]}<span>{item.packs.length}</span></button>)}
        <button type="button" aria-pressed={categoryId === 'all'} onClick={() => chooseCategory('all')}>全部技能包<span>{specializedPlugins.length}</span></button>
      </div>
      <div className="packs-browser">
        <aside className="packs-index" aria-label="可用技能包">
          <label className="packs-search"><MagnifyingGlass size={20} aria-hidden="true"/><input type="search" aria-label="筛选技能包" placeholder="查找技能包" value={query} onChange={event => { setQuery(event.target.value); setCopyState(''); }}/></label>
          <p className="packs-results" role="status">{filtered.length} 个技能包{category ? ` · ${categoryLabels[category.id]}` : ''}</p>
          <div className="packs-options">{filtered.map(pack => <button key={pack.id} type="button" aria-pressed={active?.id === pack.id} aria-controls="pack-detail" onClick={() => choosePack(pack.id)}><span>{packTitles[pack.id] || pack.name}</span><small>{pack.skills.length} 个技能</small>{active?.id === pack.id && <Check size={20} aria-hidden="true"/>}</button>)}</div>
          {filtered.length === 0 && <div className="packs-empty"><p>没有匹配“{query}”的技能包。</p><button type="button" onClick={() => setQuery('')}>清除搜索</button></div>}
        </aside>
        {active ? <article className="packs-detail" id="pack-detail" key={active.id} aria-labelledby="pack-detail-title">
          <header className="packs-detail-cover"><div className="packs-detail-meta"><FolderOpen size={28} aria-hidden="true"/><span>此技能包含 {active.skills.length} 个技能</span></div><h2 id="pack-detail-title" tabIndex={-1}>{packTitles[active.id] || active.name}</h2><p>{active.why}</p><Link className="packs-primary" to="/docs/plugins/">安装配置指南</Link></header>
          <div className="packs-detail-body">
            <section aria-labelledby="pack-contents-title"><h3 id="pack-contents-title">包含的技能</h3><div className="packs-skills">{active.skills.map(id => <Link key={id} to={toIndexableRoutePath(`/skill/${encodeURIComponent(skillCatalogId(id))}`)}>{id}</Link>)}</div></section>
            <details className="packs-notes"><summary>适合谁</summary><p>{active.audience}</p></details>
            <details className="packs-notes"><summary>起步任务</summary>{active.defaultPrompts.map(prompt => <p key={prompt}>{prompt}</p>)}</details>
            {active.notFor.length > 0 && <details className="packs-notes"><summary>范围与限制</summary><ul>{active.notFor.map(limit => <li key={limit}>{limit}</li>)}</ul></details>}
            <footer className="packs-install-info"><label htmlFor="pack-id">技能包 ID</label><div className="packs-id-row"><input id="pack-id" ref={idField} value={active.id} readOnly/><button type="button" onClick={copyId} aria-label="复制技能包 ID"><Copy size={20} aria-hidden="true"/></button></div><p aria-live="polite">{copyState}</p><a href={releaseFileUrl(`plugins/agentic-bundle-${active.id}`).replace('/blob/', '/tree/')} target="_blank" rel="noreferrer"><GithubLogo size={20} aria-hidden="true"/>查看技能包源文件</a></footer>
          </div>
        </article> : <div className="packs-no-selection"><FolderOpen size={48} aria-hidden="true"/><h2>换个搜索试试</h2><p>按任务、技能包名称或包含的技能搜索。</p><button className="packs-primary" onClick={() => { chooseCategory('all'); }}>查看全部技能包</button></div>}
      </div>
    </section>
    <section className="packs-next"><div><h2>想要别的组合？</h2><p>用<Link to="/plugins/aas-core/">面向 Codex 与 ChatGPT 的 AAS Core 插件</Link>逐个比较技能，或在本地探索完整目录。</p><Link className="packs-primary" to="/aas-core/">Explore AAS Core</Link></div><div><h3>使用你的技能包</h3><p>把它装进兼容的智能体，然后交给它一个任务。外部工具与服务需要各自另行配置。</p><Link className="packs-guide-link" to="/docs/plugins/">阅读安装配置指南</Link></div></section>
  </div>;
}
export default Plugins;
