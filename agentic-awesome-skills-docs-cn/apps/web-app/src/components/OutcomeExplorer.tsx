import { catalogNavigationState } from '../utils/catalogNavigation';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import type { Skill } from '../types';
import { useSkillShortlist } from '../hooks/useSkillShortlist';
import { evidenceSignals, groupOutcomeMatches, OUTCOME_PRESETS, parseOutcomeGoal, rankForOutcome } from '../utils/outcomeDiscovery';
import { getSkillsIndexCandidateUrls } from '../utils/publicAssetUrls';
import { isSkillsIndex } from '../utils/skillsIndex';
import { ShortlistReview } from './ShortlistReview';

interface Props { catalog?: Skill[]; onGoalChange?: (goal: string) => void }

function DiscoverySession({ catalog, onGoalChange }: Props): React.ReactElement {
  const navigationLocation = useLocation();
  const [loaded, setLoaded] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(!catalog);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState('');
  const [goal, setGoal] = useState('');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(6);
  const { ids, toggle, clear, saveError } = useSkillShortlist();
  const skills = catalog || loaded;
  const results = useMemo(() => groupOutcomeMatches(rankForOutcome(skills, query)), [skills, query]);
  const excluded = parseOutcomeGoal(query).excluded;

  useEffect(() => {
    if (catalog) return;
    const controller = new AbortController();
    async function load() {
      setLoading(true); setError('');
      try {
        const urls = getSkillsIndexCandidateUrls({ baseUrl: import.meta.env.BASE_URL, origin: location.origin, pathname: location.pathname, documentBaseUrl: document.baseURI });
        let found: Skill[] | undefined;
        for (const url of urls) {
          try {
            const response = await fetch(url, { signal: controller.signal });
            if (!response.ok) continue;
            const text = await response.text();
            if (text.length > 15_000_000) continue;
            const parsed: unknown = JSON.parse(text);
            if (isSkillsIndex(parsed)) { found = parsed; break; }
          } catch { if (controller.signal.aborted) return; }
        }
        if (!found) throw new Error('目录无法加载。你导入的工件未发生变化。');
        if (!controller.signal.aborted) setLoaded(found);
      } catch (cause) { if (!controller.signal.aborted) setError((cause as Error).message); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }
    void Promise.resolve().then(load);
    return () => controller.abort();
  }, [catalog, retry]);

  function search(value: string) { setQuery(value); setLimit(6); onGoalChange?.(value); }

  return <div className="outcome-content">
      {!catalog ? <p className="outcome-note">探索功能会下载公开目录。你的目标与导入的工件仅保留在此浏览器中。</p> : null}
      {loading ? <p role="status">正在加载公开目录……</p> : null}
      {error ? <div role="alert">{error} <button type="button" onClick={() => setRetry((value) => value + 1)}>重试下载目录</button></div> : null}
      {saveError && <p role="alert">{saveError}</p>}
      {skills.length ? <>
        <div className="outcome-presets" aria-label="成果示例">{OUTCOME_PRESETS.map((preset) => <button type="button" key={preset.label} onClick={() => { setGoal(preset.goal); search(preset.goal); }}>{preset.label}</button>)}</div>
        <form className="outcome-form" onSubmit={(event) => { event.preventDefault(); search(goal); }}>
          <label htmlFor="outcome-goal">描述你的目标<textarea id="outcome-goal" value={goal} onChange={(event) => setGoal(event.target.value)} maxLength={1000} rows={3} placeholder="例如：调试一个 React 认证错误并添加回归测试" /></label>
          <button type="submit" disabled={!goal.trim()}>查找相关技能</button>
        </form>
        {query ? <div aria-live="polite"><h3>{results.length ? `在 ${results.length} 条匹配流程中显示 ${Math.min(limit, results.length)} 条` : '这个目标没有明确的匹配'}</h3><p>先从这些候选入手，再阅读它们的说明，确认是否适合你的任务。</p><details className="outcome-method"><summary>建议是如何生成的</summary><p>技能名称与标签中的匹配权重高于描述；独特的词权重高于常见词。建议按词匹配，不处理复杂约束，也不代表经过验证的效果。</p></details>{!results.length ? <p>试试更具体的工具、任务或技术，或浏览下方完整目录。</p> : null}</div> : <p>选择一个示例，或描述你的目标。不会自动选择任何内容。</p>}
        <p className="outcome-note">用“without Supabase”或“senza Supabase”即可排除某个词。可对更多词重复使用；复杂约束仍需人工审阅。</p>
        {excluded.length ? <p role="status">已排除的词：{excluded.join(", ")}</p> : null}
        <div className="outcome-results">{results.slice(0, limit).map(({ skill, matched, totalTerms, alternatives }, index) => <article className="outcome-card" key={skill.id}>
          <p className="outcome-eyebrow">候选 {index + 1} · 匹配 {matched.length} / {totalTerms} 个目标词</p><h3><Link state={catalogNavigationState(navigationLocation)} to={`/skill/${encodeURIComponent(skill.id)}/`}>{skill.name}</Link></h3><p>{skill.description}</p>
          <p className="outcome-reason"><strong>出现原因：</strong> {matched.join(', ')}</p>
          {alternatives.length ? <details><summary>同一流程 · {alternatives.length} 个备选 {alternatives.length === 1 ? 'ID' : 'ID'}</summary><p>这些 ID 属于同一流程。选择你需要的那个 ID；不会自动选择任何内容。</p><ul>{alternatives.map((alias) => <li key={alias.id}><Link state={catalogNavigationState(navigationLocation)} to={`/skill/${encodeURIComponent(alias.id)}/`}>{alias.id}</Link> <button type="button" aria-pressed={ids.includes(alias.id)} onClick={() => toggle(alias.id)}>{ids.includes(alias.id) ? '移除' : '选择'} {alias.id}</button></li>)}</ul></details> : null}
          <details><summary>证据与缺口</summary><dl>{evidenceSignals(skill).map((signal) => <div key={signal.label}><dt>{signal.label}</dt><dd>{signal.value}</dd></div>)}</dl><p>这些字段描述的是作者的主张与安装配置要求，并不证明有效性。选择前请阅读完整技能。</p></details>
          <button type="button" aria-label={`${ids.includes(skill.id) ? '从候选清单移除' : '加入候选清单'} ${skill.name}`} aria-pressed={ids.includes(skill.id)} onClick={() => toggle(skill.id)}>{ids.includes(skill.id) ? '从候选清单移除' : '加入候选清单'}</button>
        </article>)}</div>
        {results.length > limit ? <button type="button" onClick={() => setLimit((current) => current + 12)}>显示更多候选</button> : null}
        <p><Link state={catalogNavigationState(navigationLocation)} to="/core">浏览完整目录</Link> · 无论元数据或本排序如何，全部 {skills.length.toLocaleString('en-US')} 个技能仍然可用。</p>
        {!catalog ? <ShortlistReview suggestedGoal={query} skills={skills.filter((skill) => ids.includes(skill.id))} onRemove={toggle} onClear={clear} /> : null}
      </> : null}
    </div>;
}

export default function OutcomeExplorer(props: Props): React.ReactElement {
  const [open, setOpen] = useState(false);
  return <section className="outcome-explorer" aria-labelledby="outcome-title">
    <div className="outcome-heading"><div><p className="outcome-eyebrow">从成果出发</p><h2 id="outcome-title">你想完成什么？</h2><p>寻找起点、比较要求，然后给你的智能体一份聚焦的简报。</p></div>
      <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>{open ? '关闭探索' : '按成果探索技能'}</button></div>
    {open ? <DiscoverySession {...props} /> : null}
  </section>;
}
