import DocsSearch from './DocsSearch';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { MagnifyingGlass, Terminal } from '@phosphor-icons/react';
import docs from '../data/docs.json';
import './GuideStart.css';

const agents = [
  { name: 'Codex', logo: 'openai', slug: 'codex-cli-skills' },
  { name: 'Claude Code', logo: 'claude', slug: 'claude-code-skills' },
  { name: 'Cursor', logo: 'cursor', slug: 'cursor-skills' },
  { name: 'T3 Code', logo: 't3', slug: 'getting-started', general: true },
  { name: 'Antigravity', logo: 'antigravity', slug: 'getting-started', general: true },
  { name: '其他智能体', slug: 'getting-started', general: true },
];
const groups = [...new Set(docs.map(doc => doc.group))];
export function GuideStart() {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('全部主题');
  const results = useMemo(() => docs.filter(doc => (group === '全部主题' || doc.group === group) && `${doc.title} ${doc.group}`.toLowerCase().includes(query.trim().toLowerCase())), [group, query]);
  return <div className="guides-hub brand-wrap">
    <header className="guides-intro"><h1>AAS 指南</h1><p>安装配置、使用与参考。</p></header>
    <section className="guides-start" aria-labelledby="guides-start-title">
      <div className="guides-first"><h2 id="guides-start-title">初次使用 AAS？</h2><p>安装 AAS 并完成你的第一个任务。</p><Link className="guides-button" to="/docs/getting-started/">快速开始</Link></div>
      <div className="guides-shortcuts"><Link to="/docs/aas-core/"><strong>连接 AAS Core</strong>{' '}<span>让智能体为你的项目查找技能</span></Link><Link to="/docs/plugins/"><strong>安装技能包</strong>{' '}<span>添加相关技能的合集</span></Link><Link to="/docs/usage/"><strong>使用你的技能</strong>{' '}<span>给智能体下达指令并检查其工作</span></Link></div>
    </section>
    <section className="guides-setup" aria-labelledby="guides-setup-title"><div className="guides-section-heading"><h2 id="guides-setup-title">安装配置你的智能体</h2><Link to="/docs/local-config/">本地配置</Link></div><div className="guides-agents">{agents.map(agent => <Link key={agent.name} to={`/docs/${agent.slug}/`}>{agent.logo ? <img src={`${import.meta.env.BASE_URL}agents/${agent.logo}.svg`} width="32" height="32" alt=""/> : <Terminal size={32} aria-hidden="true"/>}<span><strong>{agent.name}</strong>{' '}<small>{agent.general ? '通用安装配置' : '安装配置指南'}</small></span></Link>)}</div><p className="guides-setup-note">T3 Code 与 Antigravity 使用通用指南。请确认你的应用支持的技能格式。</p></section>
    <section className="guides-library" aria-labelledby="guides-library-title"><div className="guides-section-heading"><h2 id="guides-library-title">全部指南</h2></div><div className="guides-filters"><label className="guides-search"><MagnifyingGlass size={20} aria-hidden="true"/><input type="search" aria-label="查找指南" placeholder="查找指南" value={query} onChange={event => setQuery(event.target.value)}/></label><label className="guides-topic">主题<select value={group} onChange={event => setGroup(event.target.value)}>{['全部主题', ...groups].map(item => <option key={item}>{item}</option>)}</select></label></div><p className="guides-result-count" role="status">{results.length} {results.length === 1 ? '篇指南' : '篇指南'}{query.trim() && `，匹配“${query.trim()}”`}</p>{query.trim() && <DocsSearch query={query} onNavigate={() => setQuery('')} />}<nav className="guides-directory" aria-label="文档">{groups.map(item => {const entries = results.filter(doc => doc.group === item); return entries.length > 0 && <section key={item}><h3>{item}</h3>{entries.map(doc => <Link key={doc.slug} to={`/docs/${doc.slug}/`}>{doc.title}</Link>)}</section>;})}</nav>{results.length === 0 && <div className="guides-empty"><h3>未找到指南</h3><p>请尝试其他标题或主题。</p><button className="guides-button" onClick={() => {setQuery(''); setGroup('全部主题');}}>清除筛选</button></div>}</section>
    <aside className="guides-help"><h2>遇到问题？</h2><div><Link to="/docs/agent-overload-recovery/">加载的技能过多</Link><Link to="/docs/windows-truncation-recovery/">Windows 恢复</Link><Link to="/docs/faq/">常见问题</Link></div></aside>
  </div>;
}
