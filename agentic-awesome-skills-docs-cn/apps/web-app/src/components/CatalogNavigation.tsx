import { Link } from 'react-router';

export function CatalogNavigation({ active, onSelect }: { active: 'skills' | 'packs' | 'workflows' | 'collections'; onSelect?: (view: 'skills' | 'workflows' | 'collections') => void }): React.ReactElement {
  const entries = [
    { id: 'skills', label: '技能', href: '/core/' },
    { id: 'packs', label: '技能包', href: '/plugins/' },
    { id: 'workflows', label: '工作流', href: '/core/?view=workflows' },
    { id: 'collections', label: '我的合集', href: '/core/?view=collections' },
  ] as const;
  return <nav className="catalog-views" aria-label="目录视图">{entries.map((entry) => onSelect && entry.id !== 'packs' ? <button type="button" key={entry.id} aria-current={active === entry.id ? 'page' : undefined} onClick={() => onSelect(entry.id)}>{entry.label}</button> : <Link key={entry.id} to={entry.href} aria-current={active === entry.id ? 'page' : undefined}>{entry.label}</Link>)}<Link className="catalog-directory-link" to="/directory/">按 A–Z 浏览全部技能</Link></nav>;
}
