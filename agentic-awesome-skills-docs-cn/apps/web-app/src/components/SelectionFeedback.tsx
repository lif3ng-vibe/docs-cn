import { useId, useState } from 'react';

export function SelectionFeedback(): React.ReactElement {
  const errorId = useId();
  const [minutes, setMinutes] = useState('');
  const [friction, setFriction] = useState('not-tried');
  const [reused, setReused] = useState('not-yet');
  const [notes, setNotes] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const invalidate = () => { setPreview(null); setError(null); };

  const review = (event: React.FormEvent) => {
    event.preventDefault();
    const duration = minutes.trim() ? Number(minutes) : null;
    if (duration !== null && (!Number.isFinite(duration) || duration < 0 || duration > 10080)) {
      setError('请输入 0 到 10,080 之间的时长（分钟），或留空。'); return;
    }
    setPreview(JSON.stringify({ schemaVersion: 1, kind: 'aas.voluntary-feedback',
      minutesToUsefulSelection: duration, installationFriction: friction, reusedSelection: reused,
      ...(notes.trim() ? { notes: notes.trim() } : {}) }, null, 2));
    setError(null);
  };

  const save = () => {
    if (!preview) return;
    const url = URL.createObjectURL(new Blob([`${preview}\n`], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url; link.download = 'aas-feedback.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  return <section className="workbench-boundary selection-feedback" aria-labelledby="selection-feedback-title">
    <h2 id="selection-feedback-title">这次选择有用吗？</h2>
    <p>可选的自报告反馈。预览并保存一个本地 JSON 文件，由你自行保留或分享。不会发送任何数据；导入的 ID、路径、查询或项目细节都不会被写入其中。</p>
    <details><summary>在本地记录反馈</summary>
      <form className="selection-feedback-form" onSubmit={review}>
        <label>得到有用选择所需的分钟数（你的估计）<input type="number" min="0" max="10080" step="0.1" value={minutes} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onChange={(event) => { setMinutes(event.target.value); invalidate(); }} /></label>
        <label>安装体验<select value={friction} onChange={(event) => { setFriction(event.target.value); invalidate(); }}>
          <option value="not-tried">尚未尝试</option><option value="none">顺利完成，没有阻碍</option><option value="setup">安装配置很困难</option><option value="selection">难以选择技能</option><option value="error">安装失败</option>
        </select></label>
        <label>你是否复用了这次选择？<select value={reused} onChange={(event) => { setReused(event.target.value); invalidate(); }}>
          <option value="not-yet">还没有</option><option value="yes">是</option><option value="no">否，我选择了其他技能</option>
        </select></label>
        <label>备注（可选；请勿包含隐私信息）<textarea maxLength={1000} rows={3} value={notes} onChange={(event) => { setNotes(event.target.value); invalidate(); }} /></label>
        <button type="submit">预览反馈 JSON</button>
        {error && <p id={errorId} role="alert">{error}</p>}
        {preview && <div><pre aria-label="反馈 JSON 预览">{preview}</pre><button type="button" onClick={save}>保存反馈 JSON</button></div>}
      </form>
    </details>
  </section>;
}
