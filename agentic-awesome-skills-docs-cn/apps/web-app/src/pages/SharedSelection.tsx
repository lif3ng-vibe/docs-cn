import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ShortlistReview } from '../components/ShortlistReview';
import { useSkills } from '../context/SkillContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSkillShortlist } from '../hooks/useSkillShortlist';
import { catalogVersion } from '../utils/catalogRelease';
import { parseSharedShortlist, type SharedShortlist } from '../utils/sharedShortlist';
import './SharedSelection.css';

function Selection({ selection }: { selection: SharedShortlist }): React.ReactElement {
  const { skills, loading, error } = useSkills();
  const [selectionIds, setSelectionIds] = useState(selection.ids);
  const [saveAttempted, setSaveAttempted] = useState(false);
  const { ids: savedIds, addMany } = useSkillShortlist();
  const byId = useMemo(() => new Map(skills.map((skill) => [skill.id, skill])), [skills]);
  const found = selectionIds.flatMap((id) => { const skill = byId.get(id); return skill ? [skill] : []; });
  const missing = selectionIds.filter((id) => !byId.has(id));
  const saved = found.length > 0 && found.every((skill) => savedIds.includes(skill.id));

  if (loading) return <p role="status">正在加载目录……</p>;
  if (error) return <p role="alert">目录加载失败。请刷新本页重试。</p>;

  return <>
    <p>来自目录 v{selection.version} 的分享。这是一份供检视的选择，不是经过校验的技术栈。</p>
    {selection.version !== catalogVersion ? <p role="status">你正在查看目录 v{catalogVersion}。自该链接创建以来，技能内容可能已有变化。</p> : null}
    {missing.length ? <p role="alert">当前目录中不可用：{missing.join(', ')}。这些 ID 不会被加入。</p> : null}
    <ShortlistReview shared skills={found} onRemove={(id) => setSelectionIds((current) => current.filter((item) => item !== id))} onClear={() => setSelectionIds([])} />
    <div className="shared-selection__actions">
      <button type="button" disabled={!found.length || saved} onClick={() => { addMany(found.map((skill) => skill.id)); setSaveAttempted(true); }}>
        {saved ? '已在候选清单中' : '加入我的候选清单'}
      </button>
      <Link to="/core/?scope=shortlist">打开我的候选清单 →</Link>
    </div>
    {saveAttempted ? <p role="status">{saved ? '已加入候选清单。你之前的选择保持不变。' : '本浏览器无法保存。你仍可检视这份选择并复制其 ID 或任务简报。'}</p> : null}
  </>;
}

export function SharedSelection(): React.ReactElement {
  const { hash } = useLocation();
  const selection = useMemo(() => parseSharedShortlist(hash), [hash]);
  usePageMeta({ title: '分享的技能选择 | Agentic Awesome Skills', description: '检视一份分享的技能选择，并为你的编码智能体准备任务简报。', canonicalPath: '/share/', robots: 'noindex, follow' });

  return <div className="shared-selection">
    <Link to="/core/">← 浏览全部技能</Link>
    <h1>一份值得分享的候选清单。</h1>
    <p>无需账号。打开链接不会改动你已保存的候选清单。</p>
    {selection ? <Selection key={hash} selection={selection} /> : <p role="alert">该分享链接缺失或无效。请在目录中使用「分享选择」创建新链接。</p>}
  </div>;
}

export default SharedSelection;
