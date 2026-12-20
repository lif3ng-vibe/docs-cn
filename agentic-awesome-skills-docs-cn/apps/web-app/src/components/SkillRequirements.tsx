import type { Skill } from '../types';
import { releaseFileUrl, skillSourcePath } from '../utils/catalogRelease';

export function SkillRequirements({ skill }: { skill: Skill }): React.ReactElement {
  const plugin = skill.plugin;
  const upstream = skill.source_repo && /^https?:\/\//i.test(skill.source_repo) ? skill.source_repo : null;
  const source = skillSourcePath(skill.path);
  const setupDocs = plugin?.setup.docs && source ? releaseFileUrl(plugin.setup.docs, source) : '';
  return (
    <dl className="skill-requirements">
      <div><dt>声明的风险</dt><dd>{skill.risk || '未知'}</dd></div>
      <div><dt>安装配置</dt><dd>{plugin ? plugin.setup.type === 'manual' ? `手动：${plugin.setup.summary || '请阅读技能说明。'}` : '未声明额外安装配置' : '未记录'}</dd></div>
      {setupDocs ? <div><dt>安装配置指南</dt><dd><a href={setupDocs}>阅读安装配置说明</a></dd></div> : null}
      <div><dt>插件打包</dt><dd>{plugin ? `Codex：${plugin.targets.codex === 'supported' ? '已包含' : '未打包'} · Claude：${plugin.targets.claude === 'supported' ? '已包含' : '未打包'}` : '未记录'}</dd></div>
      {plugin?.reasons.length ? <div><dt>打包说明</dt><dd>{plugin.reasons.join('; ')}</dd></div> : null}
      <div><dt>来源</dt><dd>{upstream ? <a href={upstream}>{skill.source || '上游仓库'}</a> : skill.source || '未记录'}</dd></div>
      <div><dt>许可证元数据</dt><dd>{skill.license || '目录中未记录'}</dd></div>
    </dl>
  );
}
