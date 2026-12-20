import CoreDemo from '../components/stageshow/examples/aas-core';
import { CoreRecordedExample } from './CoreRecordedExample';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Terminal } from '@phosphor-icons/react';
import { usePageMeta } from '../hooks/usePageMeta';
import './CoreOverview.css';

const selectionPrompt = 'Inspect this repository and identify its capability areas. Use AAS Core to search the complete catalog and read candidate skills and their requirements. Compare candidates for each area, report gaps, and choose non-redundant skill IDs. Do not optimize for the smallest stack. Use compose_stack and inspect_stack to return a validated manifest and explain your choices. Do not install or apply anything.';

const coreAgents = [['Codex', 'openai'], ['Claude Code', 'claude'], ['Cursor', 'cursor'], ['T3 Code', 't3'], ['Antigravity', 'antigravity'], ['其他智能体', null]] as const;
type CoreAgent = typeof coreAgents[number][0];

export function CoreOverview() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === '#recorded-example' || hash === '#connect') {
      document.getElementById(hash.slice(1))?.scrollIntoView?.({ block: 'start' });
    }
  }, [hash]);
  usePageMeta({ title: 'AAS Core | AAS', description: '让编码智能体探索 AAS 目录、选择技能，并返回一份可供你审阅的选择。', canonicalPath: '/aas-core/', jsonLd: (url: string) => ({ '@context': 'https://schema.org', '@type': 'WebPage', name: 'AAS Core', url }) });
  const [host, setHost] = useState<CoreAgent>('Codex');
  const managedHost = host === 'Codex' || host === 'Claude Code';
  const prompt = managedHost ? selectionPrompt : `Help me use AAS Core in ${host === '其他智能体' ? 'this coding agent' : host}. First identify the actual agent and version and check whether it supports local stdio MCP. Read https://aaskills.tech/docs/aas-core/ and verify the supported configuration for this client. The built-in configuration adapters are for Codex and Claude; do not invent a --host value or use another client's configuration. Show the proposed configuration and ask before changing it. If MCP is unavailable, explain that clearly rather than claiming Core is connected. Once Core is connected: ${selectionPrompt}`;
  const [copyState, setCopyState] = useState('');
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const requestRef = useRef<HTMLDetailsElement>(null);
  async function copyPrompt() {
    try { await navigator.clipboard.writeText(prompt); setCopyState('提示词已复制'); }
    catch { if (requestRef.current) requestRef.current.open = true; promptRef.current?.focus(); promptRef.current?.select(); setCopyState('请选择并复制下面的提示词。'); }
  }
  return <div className="core-page">
    <section className="core-hero brand-wrap">
      <div className="core-intro"><h1>AAS Core</h1><p>智能体负责找到并选定技能；Core 校验这份选择，返回一份技术栈交你审阅。</p><div className="core-actions"><a className="brand-button" href="#connect">接入你的智能体</a><Link className="text-action" to="/workbench/">看一个真实的选择</Link></div></div>
      <figure className="core-demo"><CoreDemo /><figcaption>图示工作流 · <Link to="/workbench/">基于一次已记录的选择</Link></figcaption></figure>
    </section>
    <section className="core-process brand-wrap" aria-labelledby="core-how-title">
      <header><h2 id="core-how-title">从你的项目<br/>到一份可审阅的选择。</h2><p>技术栈（stack）是为你的项目保存的一份技能清单。</p></header>
      <div className="core-process-track">
        <article><span className="core-step-label">01 / 你的智能体</span><h3>找到合适的技能</h3><p>读取你的项目，探索目录，比较各份指令。</p><div className="core-process-output">项目上下文 <span>+</span> 技能指令</div></article>
        <article><span className="core-step-label">02 / AAS Core</span><h3>校验选择</h3><p>校验所选技能 ID，并记录目录版本与项目目标。</p><div className="core-process-output"><code>aas-stack.json</code><span>已保存的选择</span></div></article>
        <article><span className="core-step-label">03 / 你</span><h3>应用之前先审阅</h3><p>在安装任何东西之前，看清选了哪些技能、检查计划中的变更。</p><Link className="core-inline-link" to="/workbench/">在 Workbench 中审阅一份选择</Link></article>
      </div>
      <p className="core-boundary">Core 校验结构与引用；哪些技能合适由你的智能体判断。本地 MCP 不会安装技能，也不会运行它们的脚本。</p>
    </section>
    <CoreRecordedExample />
    <section className="core-connect" id="connect" aria-labelledby="core-connect-title">
      <div className="brand-wrap">
        <header className="core-connect-heading"><h2 id="core-connect-title">在你的智能体中开始</h2><p>选择你的工作环境。</p></header>
        <div className="core-hosts" role="group" aria-label="选择你的编码智能体">{coreAgents.map(([name, icon])=><button key={name} type="button" aria-pressed={host===name} onClick={()=>{setHost(name);setCopyState('');}}>{icon ? <img src={`${import.meta.env.BASE_URL}agents/${icon}.svg`} alt="" width="28" height="28"/> : <Terminal size={28} aria-hidden="true"/>}{name}</button>)}</div>
        <p>使用远程连接的兼容客户端，可了解 <Link className="core-inline-link" to="/plugins/aas-core/">远程 MCP 插件</Link>。</p>
        <div className="core-connect-steps">
          <div className="core-setup"><span className="core-step-label">01 / Connect</span><h3>{managedHost ? `把 Core 加入 ${host}` : '检查 MCP 支持'}</h3><p>{managedHost ? '按照本地 MCP 安装配置指南操作，然后在你的智能体里确认配置。' : `配置 Core 之前，先确认 ${host === '其他智能体' ? '你的智能体' : host} 是否支持本地 stdio MCP。`}</p><Link className="brand-button" to="/docs/aas-core/#configure-the-local-mcp">{managedHost ? `配置 ${host}` : 'Core 配置指南'}</Link></div>
          <div className="core-prompt"><span className="core-step-label">02 / 开始一个任务</span><h3>{managedHost ? '让智能体来选' : '准备连接'}</h3><blockquote>{managedHost ? 'Inspect this project. Find suitable skills with AAS Core and show me your selection before installing anything.' : 'Check whether this agent can connect to AAS Core. Show me the configuration before changing anything.'}</blockquote><div className="core-prompt-actions"><div className="core-copy-row"><button className="text-action" onClick={copyPrompt}>复制提示词</button><span role="status">{copyState}</span></div><details className="core-request" ref={requestRef}><summary>查看完整提示词</summary><label className="sr-only" htmlFor="core-selection-prompt">选择请求</label><textarea ref={promptRef} id="core-selection-prompt" value={prompt} readOnly rows={7}/></details></div></div>
        </div>
      </div>
    </section>
    <section className="brand-wrap core-review" aria-labelledby="core-review-title">
      <div className="core-review-copy"><span className="core-step-label">Workbench</span><h2 id="core-review-title">看看你的智能体选了什么。</h2><p>打开一份已保存的选择，检视其中的技能、目录版本与目标。加上计划即可审阅拟议的文件变更。</p><Link className="brand-button" to="/workbench/">打开 Workbench</Link><p className="core-review-help">可以试试内置示例，或加载你自己的选择。打开它不会安装任何东西。</p></div>
      <figure className="core-review-art"><picture><source media="(max-width: 1000px)" srcSet={`${import.meta.env.BASE_URL}illustrations/aas-workbench-selection-mobile.png`} width="680" height="700"/><img src={`${import.meta.env.BASE_URL}illustrations/aas-workbench-selection.png`} width="1100" height="720" alt="已记录的 AAS MCP 合约审阅选择：7 个技能，含 mcp-builder、javascript-pro 与 invariant-guard。目标：Codex 项目。目录版本：16.7.0。" loading="lazy"/></picture></figure>
    </section>
  </div>;
}
