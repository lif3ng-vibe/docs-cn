import { useEffect, useRef, useState } from 'react';
import { useSkillCollections } from '../hooks/useSkillCollections';
import { MAX_COLLECTION_FILE_BYTES, MAX_COLLECTION_SKILLS, parseCollectionFile, serializeCollections, type SkillCollection } from '../utils/skillCollections';
import { catalogVersion } from '../utils/catalogRelease';

function CollectionEditor({ collection, available, onEdit, onRemove, onAdd }: { collection: SkillCollection; available: Set<string>; onEdit: (id: string, name: string, note: string) => boolean; onRemove: (id: string) => boolean; onAdd: (ids: string[]) => boolean }) {
  const [name, setName] = useState(collection.name);
  const [note, setNote] = useState(collection.note);
  const [message, setMessage] = useState('');
  const found = collection.ids.filter((id) => available.has(id));
  const missing = collection.ids.filter((id) => !available.has(id));
  return <div className="collection-editor">
    <p>{collection.ids.length} 个技能 {collection.ids.length === 1 ? 'ID' : 'ID'} · 目录 v{collection.version}</p>
    {collection.version !== catalogVersion && <p>当前目录：v{catalogVersion}。此列表固定的是 ID 与版本标签，并不是旧技能内容的快照。</p>}
    {missing.length > 0 && <p role="status">当前目录中不可用：{missing.join(', ')}。这些 ID 仍会保留在合集中，不会被加入你的候选清单。</p>}
    <label>合集名称<input maxLength={80} value={name} onChange={(event) => { setName(event.target.value); setMessage(''); }} /></label>
    <label>私人备注<textarea maxLength={2000} rows={3} value={note} onChange={(event) => { setNote(event.target.value); setMessage(''); }} /></label>
    <div className="platform-actions">
      <button type="button" onClick={() => setMessage(onEdit(collection.id, name, note) ? '合集详情已保存。' : '合集详情未能保存。')}>保存详情</button>
      <button type="button" disabled={!found.length} onClick={() => setMessage(onAdd(found)
        ? '可用 ID 已加入你的候选清单。你之前的选择已保留。'
        : '无法把这些 ID 保存到候选清单。请检查浏览器存储后重试。')}>把 {found.length} 个可用{found.length === 1 ? '技能' : '技能'}加入候选清单</button>
      <button type="button" onClick={() => onRemove(collection.id)}>删除合集</button>
    </div>
    <details><summary>检视精确 ID</summary><p className="collection-ids">{collection.ids.join(', ')}</p></details>
    {message && <p role="status">{message}</p>}
  </div>;
}

export function SkillCollections({ shortlistIds, availableIds, onAdd, standalone = false }: { shortlistIds: string[]; availableIds: string[]; onAdd: (ids: string[]) => boolean; standalone?: boolean }): React.ReactElement {
  const store = useSkillCollections();
  const importAttempt = useRef(0);
  useEffect(() => () => { importAttempt.current += 1; }, []);
  const [name, setName] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [pending, setPending] = useState<SkillCollection[] | null>(null);
  const [importError, setImportError] = useState('');
  const [message, setMessage] = useState('');
  const selected = store.collections.find((item) => item.id === selectedId) || store.collections[0];
  const available = new Set(availableIds);
  const exportAll = () => {
    let url: string | undefined;
    try {
      url = URL.createObjectURL(new Blob([serializeCollections(store.collections)], { type: 'application/json' }));
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'aas-collections.json'; anchor.click();
      setMessage('导出已准备就绪。文件包含合集名称与私人备注。');
    } catch { setMessage('此浏览器不支持导出。已保存的合集不会有任何变化。'); }
    finally { if (url) window.setTimeout(() => URL.revokeObjectURL(url!), 1000); }
  };
  return <details className="platform-panel skill-collections" id="skill-collections" open={standalone || undefined}>
    <summary>我的合集 <span>本设备已保存 {store.collections.length} 个</span></summary>
    <div className="platform-panel__body">
      <p>可为多份选择保存名称与备注。无需账号，也不会自动跨设备同步。清除站点数据前请先导出备份。</p>
      <form className="collection-save" onSubmit={(event) => { event.preventDefault(); if (store.save(name.trim(), shortlistIds, catalogVersion)) { setName(''); setMessage('当前候选清单已保存为新合集。'); } }}>
        <label>这份选择的名称<input value={name} maxLength={80} placeholder="例如：前端审阅" onChange={(event) => setName(event.target.value)} required /></label>
        <button disabled={!shortlistIds.length || shortlistIds.length > MAX_COLLECTION_SKILLS || store.collections.length >= 20} type="submit">保存当前候选清单</button>
      </form>
      {shortlistIds.length > MAX_COLLECTION_SKILLS && <p>每个合集最多支持 200 个技能。请先精简候选清单再保存。</p>}
      {store.collections.length >= 20 && <p>你已达到 20 个合集的上限。删除合集前请先导出备份。</p>}
      {store.error && <p role="alert">{store.error}</p>}
      {store.collections.length ? <>
        <label>打开合集<select value={selected?.id || ''} onChange={(event) => setSelectedId(event.target.value)}>{store.collections.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.ids.length})</option>)}</select></label>
        {selected && <CollectionEditor key={JSON.stringify(selected)} collection={selected} available={available} onEdit={(id, updatedName, note) => { const saved = store.edit(id, updatedName, note); setMessage(saved ? '合集详情已保存。' : '合集详情未能保存。'); return saved; }} onRemove={(id) => { const removed = store.remove(id); setMessage(removed ? '合集已删除。' : '合集未能删除。'); return removed; }} onAdd={onAdd} />}
      </> : <p>还没有合集。先挑选几个技能，再在这里保存你的候选清单。</p>}
      <div className="platform-actions"><button type="button" disabled={!store.collections.length} onClick={exportAll}>导出合集</button>
        <label className="collection-import">导入合集<input type="file" accept=".json,application/json" aria-label="导入合集" onChange={async (event) => {
          const attempt = ++importAttempt.current; const file = event.target.files?.[0]; event.target.value = ''; setPending(null); setImportError(''); setMessage(''); if (!file) return;
          try { if (file.size > MAX_COLLECTION_FILE_BYTES) throw new Error('合集文件过大（最大 256 KB）。'); const data = parseCollectionFile(await file.text()); if (attempt !== importAttempt.current) return; if (!data.collections.length) throw new Error('该文件不含任何合集。'); setPending(data.collections); }
          catch (cause) { if (attempt !== importAttempt.current) return; setImportError(cause instanceof Error ? cause.message : '无法读取该合集文件。'); }
        }} /></label>
      </div>
      {importError && <p role="alert">{importError}</p>}
      {pending && <section className="collection-preview" aria-label="合集导入预览"><h3>审阅导入</h3><p>将添加 {pending.length} 个新{pending.length === 1 ? '合集' : '合集'}。现有合集会保留。导入的备注以纯文本显示。</p><ul>{pending.map((item) => <li key={item.id}>{item.name} · {item.ids.length} 个 {item.ids.length === 1 ? 'ID' : 'ID'} · v{item.version}{item.ids.some((id) => !available.has(id)) ? ' · 含不可用的 ID' : ''}</li>)}</ul><div className="platform-actions"><button type="button" onClick={() => { if (store.importCollections(pending)) { setPending(null); setMessage('合集已导入。你现有的合集均会保留。'); } }}>添加导入的合集</button><button type="button" onClick={() => { importAttempt.current += 1; setPending(null); }}>取消导入</button></div></section>}
      {message && <p role="status">{message}</p>}
    </div>
  </details>;
}
