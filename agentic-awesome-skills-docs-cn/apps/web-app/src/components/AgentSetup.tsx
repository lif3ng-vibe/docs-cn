import { useRef, useState } from 'react';
import setups from '../data/agentSetups.json';
const agents = [['Codex', 'openai'], ['Claude Code', 'claude'], ['Cursor', 'cursor'], ['T3 Code', 't3'], ['Antigravity', 'antigravity']] as const;
export default function AgentSetup() {
  const [selected, setSelected] = useState<keyof typeof setups | null>(null);
  const [status, setStatus] = useState('');
  const field = useRef<HTMLTextAreaElement>(null);
  const trigger = useRef<HTMLAnchorElement | null>(null);
  const setup = selected ? setups[selected] : null;
  return <section className="agent-setup" aria-label="智能体安装配置">
    <div className="agent-strip"><p>在以下智能体中使用 AAS</p><div>{agents.map(([name, icon]) => <a key={name} className="agent-brand" href={setups[name].url || '#app-setup'} onClick={(event) => {
      trigger.current = event.currentTarget; setSelected(name); setStatus('');
      if (!setups[name].url) { event.preventDefault(); window.setTimeout(() => field.current?.focus(), 0); }
    }} aria-label={`在 ${name} 中安装配置 AAS`}><img src={`${import.meta.env.BASE_URL}agents/${icon}.svg`} alt="" width="24" height="24" />{name}</a>)}</div></div>
    {setup && selected && <div className="setup-sheet" id="app-setup">
      <div className="section-line"><h2>在 {selected} 中安装配置 AAS</h2><button onClick={() => { setSelected(null); trigger.current?.focus(); }} aria-label="关闭安装配置">关闭</button></div>
      <p>{setup.url ? '允许浏览器打开已安装的应用，并在其中查看和发送请求。若未打开，请复制下方提示词。' : selected === 'T3 Code' ? '将此请求复制到 T3 Code 的智能体对话中。此处不提供应用启动链接。' : '复制该请求，打开 Antigravity，并粘贴到新的智能体对话中。'}</p>
      <label htmlFor="setup-prompt">安装请求</label><textarea ref={field} id="setup-prompt" readOnly value={setup.prompt} rows={5} />
      <div className="action-row"><button className="brand-button" onClick={async () => { try { await navigator.clipboard.writeText(setup.prompt); setStatus('提示词已复制。请粘贴到你的智能体对话中。'); } catch { field.current?.focus(); field.current?.select(); setStatus('请手动复制选中的文本。'); } }}>复制提示词</button>
      {(setup.url || selected === 'Antigravity') && <a className="text-action" href={setup.url || 'antigravity://'}>打开 {selected}</a>}<a className="text-action" href={setup.guide}>安装配置指南</a></div><p role="status">{status}</p>
    </div>}
  </section>;
}
