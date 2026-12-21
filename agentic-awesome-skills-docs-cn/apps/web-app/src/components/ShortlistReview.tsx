import { catalogNavigationState } from '../utils/catalogNavigation';
import { useState } from 'react';
import { InstallationHandoff } from './InstallationHandoff';
import { Link, useLocation } from 'react-router';
import type { Skill } from '../types';
import { SkillRequirements } from './SkillRequirements';
import { buildShortlistBrief, type BriefTarget } from '../utils/shortlistBrief';
import { catalogVersion } from '../utils/catalogRelease';
import { buildSharedShortlistUrl, MAX_SHARED_SKILLS } from '../utils/sharedShortlist';

interface Props {
  skills: Skill[];
  onRemove: (id: string) => void;
  onClear: () => void;
  suggestedGoal?: string;
  shared?: boolean;
}

export function ShortlistReview({ skills, onRemove, onClear, suggestedGoal, shared = false }: Props): React.ReactElement {
  const location = useLocation();
  const [goal, setGoal] = useState('');
  const [target, setTarget] = useState<BriefTarget>('codex:project');
  const [message, setMessage] = useState('');
  const [copyFailed, setCopyFailed] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [shareMessage, setShareMessage] = useState('');
  const [sharedIdsKey, setSharedIdsKey] = useState('');
  const ids = skills.map((skill) => skill.id);
  const idsKey = JSON.stringify(ids);
  const brief = buildShortlistBrief(ids, goal, target);

  async function share() {
    setSharedIdsKey(idsKey);
    try {
      const url = buildSharedShortlistUrl(ids, catalogVersion, window.location.origin, import.meta.env.BASE_URL);
      setShareUrl(url);
      try {
        await navigator.clipboard.writeText(url);
        setShareMessage('选择链接已复制。其中仅包含技能 ID 与目录版本。');
      } catch {
        setShareMessage('请手动选中并复制下方链接。其中仅包含技能 ID 与目录版本。');
      }
    } catch (error) {
      setShareUrl('');
      setShareMessage(error instanceof Error ? error.message : '无法创建选择链接。');
    }
  }

  async function copy(text: string, success: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyFailed(false);
      setMessage(success);
    } catch {
      setCopyFailed(true);
      setMessage('剪贴板不可用。请从下方的简报预览中选中并复制文本。');
    }
  }

  return (
    <section className="shortlist-review" aria-labelledby="shortlist-title">
      <div className="catalog-shortlist">
        <div>
          <p>{shared ? '共享选择 · 修改仅保留在本页' : '浏览器本地候选清单'}</p>
          <h2 id="shortlist-title">选定之前，先比较技能。</h2>
          <span>已选 {skills.length} 个 · 目录 v{catalogVersion}</span>
        </div>
        {skills.length ? (
          <div className="catalog-shortlist__actions">
            <button type="button" aria-label="复制精确 ID" onClick={() => void copy(ids.join('\n'), '标准技能 ID 已复制到剪贴板。')}>{message.startsWith('标准技能 ID 已复制') ? 'ID 已复制' : '复制精确 ID'}</button>
            <button type="button" disabled={ids.length > MAX_SHARED_SKILLS} onClick={() => void share()}>分享选择</button>
            <button type="button" onClick={() => { onClear(); setMessage(''); setCopyFailed(false); }}>清空候选清单</button>
          </div>
        ) : <p>从目录添加技能，比较它们的要求，然后给你的智能体一份聚焦的简报。</p>}
      </div>
      {message ? <p role="status" className="shortlist-review__status">{message}</p> : null}
      {ids.length > MAX_SHARED_SKILLS ? <p>每次最多分享 {MAX_SHARED_SKILLS} 个技能。</p> : null}
      {shareMessage && sharedIdsKey === idsKey ? <p role="status">{shareMessage}</p> : null}
      {shareUrl && sharedIdsKey === idsKey ? <label className="shortlist-share-link">选择链接
        <input aria-label="选择链接" readOnly value={shareUrl} onFocus={(event) => event.currentTarget.select()} />
      </label> : null}
      {skills.length ? (
        <details className="shortlist-review__details" open={copyFailed || undefined}>
          <summary>比较已选的 {skills.length} {skills.length === 1 ? '个技能' : '个技能'}，并准备智能体简报</summary>
          <div className="shortlist-review__table" tabIndex={0} role="region" aria-label="已选技能对比">
            <table>
              <thead><tr><th scope="col">技能</th><th scope="col">用途</th><th scope="col">要求与来源</th></tr></thead>
              <tbody>{skills.map((skill) => (
                <tr key={skill.id}>
                  <th scope="row">
                    <Link state={catalogNavigationState(location)} to={`/skill/${encodeURIComponent(skill.id)}/`}>{skill.id}</Link>
                    <button type="button" aria-label={`移除 ${skill.id}`} onClick={() => onRemove(skill.id)}>移除</button>
                  </th>
                  <td>{skill.description}</td>
                  <td><SkillRequirements skill={skill} /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <p className="shortlist-review__note">元数据描述的是目录记录。插件打包方式并不能决定智能体能否选择某个技能；使用前请先检视其完整说明。</p>
          <InstallationHandoff ids={ids} version={catalogVersion} />
          <div className="shortlist-review__brief">
            <label htmlFor="shortlist-goal">你想达成什么目标？
              <textarea id="shortlist-goal" rows={3} value={goal} placeholder="描述你项目的成果与约束" onChange={(event) => { setGoal(event.target.value); setMessage(''); }} />
            </label>
            {suggestedGoal && suggestedGoal !== goal ? <button type="button" onClick={() => { setGoal(suggestedGoal); setMessage('探索目标已加入简报。'); }}>将探索目标写入简报</button> : null}
            <label htmlFor="shortlist-target">投递目标
              <select id="shortlist-target" value={target} onChange={(event) => { setTarget(event.target.value as BriefTarget); setMessage(''); }}>
                <option value="codex:project">Codex · 本项目</option>
                <option value="claude:project">Claude · 本项目</option>
              </select>
            </label>
            <p>你的目标仅保留在本页，直到你复制它。 {shared ? '这份共享选择只有加入你的候选清单后才会保存。' : '本浏览器只保存候选清单中的 ID。'}</p>
            <div className="catalog-shortlist__actions">
              <button type="button" aria-label="复制智能体简报" disabled={!goal.trim()} onClick={() => void copy(brief, '智能体简报已复制。把它粘贴到你的编码智能体即可开始审阅。')}>{message.startsWith('智能体简报已复制') ? '简报已复制' : '复制智能体简报'}</button>
              <Link state={catalogNavigationState(location)} to="/workbench/">审阅生成的技能栈与计划</Link>
            </div>
            <details open={copyFailed || undefined}>
              <summary>预览简报</summary>
              <textarea aria-label="智能体简报预览" readOnly rows={12} value={brief} />
            </details>
          </div>
        </details>
      ) : null}
    </section>
  );
}
