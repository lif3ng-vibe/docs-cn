import { catalogNavigationState } from '../utils/catalogNavigation';
import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import type { Skill } from '../types';
import { filterWorkflows, workflowSkillIds, workflows, type Workflow } from '../data/workflows';
import { toIndexableRoutePath } from '../utils/seo';

interface Props {
  catalog: Skill[];
  shortlistIds: string[];
  onToggleShortlist: (skillId: string) => void;
  initialQuery?: string;
}

function WorkflowCard({ workflow, catalog, shortlistIds, onToggleShortlist, initialQuery }: Props & { workflow: Workflow }): React.ReactElement {
  const location = useLocation();
  const [open, setOpen] = useState(() => initialQuery === workflow.id);
  const byId = useMemo(() => new Map(catalog.map((skill) => [skill.id, skill])), [catalog]);
  const ids = workflowSkillIds(workflow);
  const missingIds = ids.filter((id) => !byId.has(id));
  const unselectedIds = ids.filter((id) => !shortlistIds.includes(id) && byId.has(id));

  return (
    <article className="workflow-card" id={`workflow-${workflow.id}`}>
      <header className="workflow-card__header">
        <div>
          <p className="workflow-card__eyebrow">{workflow.category} · {workflow.steps.length} 个阶段</p>
          <h3>{workflow.name}</h3>
        </div>
        <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          {open ? '收起工作流' : '查看工作流'}
        </button>
      </header>
      <p>{workflow.description}</p>
      <div className="workflow-card__meta">
        <span>{ids.length} 个候选技能</span>
        {workflow.relatedBundles.length ? <span>技能包：{workflow.relatedBundles.join(', ')}</span> : null}
      </div>
      {open ? (
        <div className="workflow-card__detail">
          <div className="workflow-card__actions">
            <button
              type="button"
              onClick={() => unselectedIds.forEach(onToggleShortlist)}
              disabled={!unselectedIds.length}
            >
              {unselectedIds.length ? `把 ${unselectedIds.length} 个技能加入候选清单` : '全部技能已加入候选清单'}
            </button>
            <span>已加入候选清单 {shortlistIds.filter((id) => ids.includes(id)).length} / {ids.length} 个</span>
          </div>
          <ol className="workflow-card__steps">
            {workflow.steps.map((step, index) => (
              <li key={`${workflow.id}-${step.title}`}>
                <div>
                  <p className="workflow-card__step-label">阶段 {index + 1}</p>
                  <h4>{step.title}</h4>
                  <p>{step.goal}</p>
                  {step.notes ? <p className="workflow-card__notes">{step.notes}</p> : null}
                </div>
                <ul>
                  {step.recommendedSkills.map((id) => {
                    const skill = byId.get(id);
                    return (
                      <li key={id}>
                        {skill ? <Link state={catalogNavigationState(location)} to={toIndexableRoutePath(`/skill/${encodeURIComponent(id)}`)}>@{id}</Link> : <code>@{id}</code>}
                        {skill ? <button type="button" aria-pressed={shortlistIds.includes(id)} onClick={() => onToggleShortlist(id)}>{shortlistIds.includes(id) ? '已加入' : '加入'}</button> : null}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ol>
          {missingIds.length ? <p className="workflow-card__warning">{missingIds.length} 个引用的技能 ID 不在已发布的目录中。</p> : null}
          <p className="workflow-card__note">这是一条编辑精选的起始路径。在创建 AAS Core 技能栈之前，请审阅完整的技能说明，并让你的智能体比较各个候选。</p>
        </div>
      ) : null}
    </article>
  );
}

export function WorkflowExplorer({ catalog, shortlistIds, onToggleShortlist, initialQuery = '' }: Props): React.ReactElement {
  const [query, setQuery] = useState(initialQuery);
  const visibleWorkflows = useMemo(() => filterWorkflows(workflows, query), [query]);

  return (
    <section className="workflow-explorer" aria-labelledby="workflow-explorer-title">
      <div className="workflow-explorer__heading">
        <div>
          <p className="workflow-explorer__eyebrow">编辑精选的执行路径</p>
          <h2 id="workflow-explorer-title">先选定工作流，再挑选技能。</h2>
          <p>当难点在于知道先做什么时，就用一条有序路径。每个候选在被加入候选清单之前都保持可见、可审阅。</p>
        </div>
        <label>
          <span className="sr-only">搜索工作流</span>
          <input type="search" aria-label="搜索工作流" placeholder="搜索工作流" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
      </div>
      <p className="workflow-explorer__count" role="status">{visibleWorkflows.length} / {workflows.length} 个工作流</p>
      {visibleWorkflows.length ? (
        <div className="workflow-explorer__grid">
          {visibleWorkflows.map((workflow) => <WorkflowCard key={workflow.id} workflow={workflow} initialQuery={initialQuery} catalog={catalog} shortlistIds={shortlistIds} onToggleShortlist={onToggleShortlist} />)}
        </div>
      ) : <p className="workflow-explorer__empty">没有工作流匹配“{query}”。试试产品、安全、测试、架构或智能体方面的目标。</p>}
    </section>
  );
}

export default WorkflowExplorer;
