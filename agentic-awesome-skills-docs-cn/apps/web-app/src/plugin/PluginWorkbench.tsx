import { useEffect, useState } from 'react';
import { App } from '@modelcontextprotocol/ext-apps';
import { Workbench, type WorkbenchHostArtifacts } from '../pages/Workbench';

export function PluginWorkbench(): React.ReactElement {
  const [artifacts, setArtifacts] = useState<WorkbenchHostArtifacts>();
  const [status, setStatus] = useState(() => window.parent === window
    ? '独立预览。请在下方显式导入你的产物。'
    : '本地文件只留在本视图。正在连接插件宿主……');
  useEffect(() => {
    if (window.parent === window) return;
    const app = new App({ name: 'AAS Workbench', version: '0.1.0' }, {}, { autoResize: true });
    let current = true;
    app.ontoolresult = (result) => {
      if (!current) return;
      const content = result.structuredContent;
      if (result.isError || !content || typeof content !== 'object' || Array.isArray(content)) {
        setArtifacts({}); setStatus('无法审阅该工具结果。请显式导入产物。'); return;
      }
      const { manifest, plan, evidence } = content as WorkbenchHostArtifacts;
      setArtifacts({ manifest, plan, evidence });
      setStatus('正在审阅当前工具结果。本地导入只留在本视图。');
    };
    void app.connect().catch(() => { if (current) setStatus('宿主连接不可用。显式文件审阅仍然可用。'); });
    return () => { current = false; void app.close(); };
  }, []);
  return <><p className="plugin-status" role="status">{status}</p><Workbench embedded hostArtifacts={artifacts} /></>;
}
