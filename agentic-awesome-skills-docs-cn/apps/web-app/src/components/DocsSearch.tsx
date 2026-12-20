import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { loadSearchCorpus, searchGuides } from '../utils/docsContent';

export function Highlight({ text, query }: { text: string; query: string }) {
  const terms = query.trim().split(/\s+/).filter(Boolean).map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!terms.length) return text;
  return text.split(new RegExp(`(${terms.join('|')})`, 'gi')).map((part, index) =>
    index % 2 ? <mark key={index}>{part}</mark> : <Fragment key={index}>{part}</Fragment>);
}

export default function DocsSearch({ query, onNavigate }: { query: string; onNavigate: () => void }) {
  const [corpus, setCorpus] = useState<Awaited<ReturnType<typeof loadSearchCorpus>>>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    loadSearchCorpus().then((result) => { if (!cancelled) setCorpus(result); }, () => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, [attempt]);
  if (error) return <div role="status">搜索加载失败。<button type="button" onClick={() => { setError(false); setAttempt(attempt + 1); }}>重试搜索</button></div>;
  if (!corpus) return <p role="status">正在加载全文搜索……</p>;
  const results = searchGuides(corpus, query);
  return <section className="docs-search-results" aria-label="搜索结果">
    <p role="status">{results.length ? `找到 ${results.length} 篇指南。` : '未找到指南。请尝试更短的短语或换一个关键词。'}</p>
    {results.map((doc) => <Link key={doc.slug} to={`/docs/${doc.slug}/`} aria-label={doc.title} onClick={onNavigate}>
      <strong><Highlight text={doc.title} query={query} /></strong>
      <span>{doc.group}</span>
      <p><Highlight text={doc.snippet} query={query} /></p>
    </Link>)}
  </section>;
}
