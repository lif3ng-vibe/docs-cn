import { Link } from 'react-router';
import { useSkills } from '../context/SkillContext';
import { usePageMeta } from '../hooks/usePageMeta';

export default function SkillDirectory(): React.ReactElement {
  const { skills, loading, error } = useSkills();
  usePageMeta({ title: '全部技能 A–Z | Agentic Awesome Skills', description: '浏览按字母序排列的可复用 AI 智能体技能完整目录。', canonicalPath: '/directory', jsonLd: [] });
  return <section className="skill-directory-page">
    <h1>全部技能 A–Z</h1>
    <p>浏览按字母序排列的可复用 AI 智能体技能完整目录。</p>
    <Link to="/core/">搜索并筛选目录</Link>
    {loading ? <p role="status">正在加载技能……</p> : error ? <p role="alert">{error}</p> : <ul className="skill-directory">{[...skills].sort((a, b) => a.id.localeCompare(b.id, 'en')).map((skill) => <li key={skill.id}><Link to={`/skill/${encodeURIComponent(skill.id)}/`}>{skill.id}</Link></li>)}</ul>}
  </section>;
}
