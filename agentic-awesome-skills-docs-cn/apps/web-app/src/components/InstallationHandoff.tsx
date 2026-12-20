import { useId, useState } from 'react';
import { buildInstallationPreview, type CommandShell } from '../utils/installationHandoff';

interface Props { ids: string[]; version: string; packageName?: string }

export function InstallationHandoff({ ids, version, packageName }: Props): React.ReactElement {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [destination, setDestination] = useState('');
  const [shell, setShell] = useState<CommandShell>('posix');
  const [message, setMessage] = useState('');
  let command = '';
  let error = '';
  try { command = buildInstallationPreview(ids, version, destination, shell, packageName); }
  catch (cause) { error = (cause as Error).message; }
  return <section className="installation-handoff">
    <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>准备安装预览</button>
    {open ? <div>
      <p>在你的项目下的 <code>.aas-source</code> 中准备<a href="https://aaskills.tech/docs/getting-started/#use-the-installer-from-a-github-checkout">GitHub 源码检出</a>。使用标签 <code>v{version}</code>。</p>
      <p>此命令会从 GitHub 发布标签预览已选择的 {ids.length} 个技能。请在你的项目中运行预览并检查变更，确认要安装后再移除 <code>--dry-run</code>。</p>
      <p>直接安装器会生成自己的预览；它不会应用 Core 计划。继续之前，请确认你的智能体使用的目录以及相关前置条件。</p>
      <label htmlFor={`${id}-directory`}>技能目录<input id={`${id}-directory`} value={destination} placeholder="例如：.agents/skills 或 .claude/skills" onChange={(event) => { setDestination(event.target.value); setMessage(''); }} /></label>
      <label htmlFor={`${id}-shell`}>终端<select id={`${id}-shell`} value={shell} onChange={(event) => { setShell(event.target.value as CommandShell); setMessage(''); }}><option value="posix">macOS / Linux · bash 或 zsh</option><option value="powershell">Windows · PowerShell</option></select></label>
      {command ? <><textarea aria-label="安装预览命令" readOnly value={command} rows={5} /><button type="button" onClick={() => { if (!navigator.clipboard?.writeText) { setMessage('剪贴板不可用。请手动选择并复制上方命令。'); return; } void navigator.clipboard.writeText(command).then(() => setMessage('预览命令已复制。'), () => setMessage('剪贴板不可用。请手动选择并复制上方命令。')); }}>复制预览命令</button></> : <p>{error}</p>}
      {message ? <p role="status">{message}</p> : null}
    </div> : null}
  </section>;
}
