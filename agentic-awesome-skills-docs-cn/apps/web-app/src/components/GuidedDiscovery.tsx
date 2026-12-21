import { useState } from 'react';
import { Link } from 'react-router';
import { workflows } from '../data/workflows';
import { specializedPlugins } from '../data/specializedPlugins';

const paths = [
  { id: 'web', name: '构建网站或应用', workflow: 'ship-saas-mvp', pack: 'web-app', category: 'web-development' },
  { id: 'security', name: '审阅应用安全', workflow: 'security-audit-web-app', pack: 'aas-security-engineer', category: 'security' },
  { id: 'qa', name: '测试产品', workflow: 'qa-browser-automation', pack: 'aas-qa-test-automation', category: 'testing' },
  { id: 'agents', name: '构建智能体或 MCP 工具', workflow: 'build-ai-agent-system', pack: 'aas-agent-mcp-builder', category: 'ai-agents' },
  { id: 'automation', name: '自动化重复性工作', workflow: '', pack: 'aas-automation-builder', category: 'automation' },
];
const agents = [{ id: 'codex-cli-skills', name: 'Codex' }, { id: 'claude-code-skills', name: 'Claude Code' }, { id: 'cursor-skills', name: 'Cursor' }, { id: 'gemini-cli-skills', name: 'Gemini CLI' }];

export function GuidedDiscovery({ onWorkflow }: { onWorkflow: (id: string) => void }): React.ReactElement {
  const [goal, setGoal] = useState(paths[0].id);
  const [agent, setAgent] = useState(agents[0].id);
  const [shown, setShown] = useState(false);
  const path = paths.find((entry) => entry.id === goal)!;
  const workflow = workflows.find((entry) => entry.id === path.workflow);
  const pack = specializedPlugins.find((entry) => entry.id === path.pack)!;
  return <details className="platform-panel guided-discovery" id="guided-discovery">
    <summary>帮我入门 <span>选择一个目标与你的智能体</span></summary>
    <div className="platform-panel__body">
      <p>浏览编辑精选的起点。这些选项不会替你选择技能，也不保证兼容性。</p>
      <form className="guided-discovery__form" onSubmit={(event) => { event.preventDefault(); setShown(true); }}>
        <label>我想<select value={goal} onChange={(event) => { setGoal(event.target.value); setShown(false); }}>{paths.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select></label>
        <label>我的编码智能体<select value={agent} onChange={(event) => { setAgent(event.target.value); setShown(false); }}>{agents.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select></label>
        <button type="submit">显示我的起点</button>
      </form>
      {shown && <section className="guided-discovery__result" aria-label="你的起点">
        <h3>接下来的步骤</h3>
        <ol>
          <li><Link to={`/docs/${agent}/`}>阅读 {agents.find((entry) => entry.id === agent)!.name} 安装配置指南</Link></li>
          <li>检视 <Link to={`/plugins/?pack=${pack.id}`}>{pack.name}</Link>：{pack.why}</li>
          {workflow && <li>在下方探索 <button className="platform-text-button" type="button" onClick={() => onWorkflow(workflow.id)}>{workflow.name}</button> 工作流，然后逐个审阅候选。</li>}
          <li><Link to={`/core/?category=${path.category}`}>浏览相关的目录分类</Link>，并挑选几个技能进行比较。</li>
        </ol>
        <p>你的智能体应检视技能说明，并为你的项目选择精确的 ID。可选工具与服务有各自的要求。</p>
      </section>}
    </div>
  </details>;
}
