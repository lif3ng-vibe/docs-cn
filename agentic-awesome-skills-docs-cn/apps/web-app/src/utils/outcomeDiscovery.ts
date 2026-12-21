import type { Skill } from '../types';
import compatibilityAliases from '../../../../docs/contributors/content-aliases.json';

export const OUTCOME_PRESETS = [
  { label: '修一个 bug', goal: '系统性调试与回归测试' },
  { label: '上线一个 Web 功能', goal: '构建无障碍的 React 界面并配好测试' },
  { label: '审阅安全性', goal: '评审应用安全与认证漏洞' },
  { label: '读懂数据', goal: '数据分析、数据质量与仪表盘设计' },
  { label: '提升转化', goal: '用文案与实验改进落地页转化' },
  { label: '准备发布', goal: '发布评审与部署清单' },
] as const;

const STOP_WORDS = new Set('a an and are as at be by for from how i in is it me my of on or our the this to want with without un una e di del della per con che il la le lo gli da come mio voglio'.split(' '));
const ALIASES: Record<string, string> = {
  debugging: 'debug', debuggen: 'debug', bug: 'debug', bugs: 'debug', fix: 'debug', failing: 'debug',
  tests: 'test', testing: 'test', tested: 'test',
  sicurezza: 'security', vulnerabilities: 'security', vulnerability: 'security',
  dati: 'data', analisi: 'analysis', analyze: 'analysis', analytics: 'analysis',
  accessibile: 'accessibility', accessible: 'accessibility',
  conversione: 'conversion', conversioni: 'conversion',
  authentication: 'auth', autenticazione: 'auth',
  deploy: 'deployment', deploys: 'deployment',
};

export function outcomeTerms(text: string): string[] {
  return [...new Set(text.slice(0, 1000).normalize('NFKC').toLowerCase()
    .split(/[^\p{L}\p{N}+#]+/u).filter((word) => word.length > 1 && !STOP_WORDS.has(word))
    .map((word) => Object.prototype.hasOwnProperty.call(ALIASES, word) ? ALIASES[word] : word))].slice(0, 32);
}

/** Recognize explicit single-term exclusions; show them so the caller can inspect interpretation. */
export function parseOutcomeGoal(goal: string): { positive: string; excluded: string[] } {
  const excluded: string[] = [];
  const positive = goal.slice(0, 1000).replace(/\b(?:without|senza|excluding)\s+([\p{L}\p{N}+#._-]+)/giu, (_, term: string) => {
    excluded.push(...outcomeTerms(term));
    return ' ';
  });
  return { positive, excluded: [...new Set(excluded)] };
}

export function outcomeAliases(id: string): string[] {
  return compatibilityAliases.groups.find((group) => group.ids.includes(id))?.ids.filter((alias) => alias !== id) || [];
}

export function groupOutcomeMatches(matches: OutcomeMatch[]): Array<OutcomeMatch & { alternatives: Skill[] }> {
  const seen = new Set<string>();
  return matches.flatMap((match) => {
    if (seen.has(match.skill.id)) return [];
    const aliases = outcomeAliases(match.skill.id);
    [match.skill.id, ...aliases].forEach((id) => seen.add(id));
    return [{ ...match, alternatives: matches.map((item) => item.skill).filter((skill) => aliases.includes(skill.id)) }];
  });
}

export interface OutcomeMatch { skill: Skill; score: number; matched: string[]; totalTerms: number }

/** Browser-only discovery: descriptive relevance, never quality or Core eligibility. */
export function rankForOutcome(skills: Skill[], goal: string): OutcomeMatch[] {
  const { positive, excluded } = parseOutcomeGoal(goal);
  const terms = outcomeTerms(positive);
  if (!terms.length) return [];
  const indexed = skills.map((skill) => {
    const identity = new Set(outcomeTerms(`${skill.id} ${skill.name} ${(skill.tags || []).join(' ')}`));
    const description = new Set(outcomeTerms(skill.description));
    const category = new Set(outcomeTerms(skill.category));
    return { skill, identity, description, category };
  });
  const eligible = indexed.filter(({ identity, description, category }) => !excluded.some((term) => identity.has(term) || description.has(term) || category.has(term)));
  const frequency = new Map(terms.map((term) => [term, indexed.filter(({ identity, description, category }) => identity.has(term) || description.has(term) || category.has(term)).length]));
  return eligible.map(({ skill, identity, description, category }) => {
    const matched = terms.filter((term) => identity.has(term) || description.has(term) || category.has(term));
    const score = matched.reduce((sum, term) => sum + (identity.has(term) ? 3 : description.has(term) ? 2 : 1) * Math.log(1 + skills.length / (1 + (frequency.get(term) || 0))), 0);
    return { skill, score, matched, totalTerms: terms.length };
  }).filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score || b.matched.length - a.matched.length || a.skill.id.localeCompare(b.skill.id, 'en'));
}

export function evidenceSignals(skill: Skill): Array<{ label: string; value: string }> {
  return [
    { label: 'Provenance', value: skill.source_repo ? `Declared source: ${skill.source_repo}` : skill.source === 'self' ? 'Author declares original work' : skill.source ? `Declared source: ${skill.source}` : 'Source not recorded' },
    { label: 'License', value: skill.license || 'Not recorded in catalog' },
    { label: 'Risk', value: !skill.risk || skill.risk === 'unknown' ? 'Not assessed in catalog' : `Author-declared: ${skill.risk}` },
    { label: 'Setup', value: skill.plugin?.setup.type === 'manual' ? skill.plugin.setup.summary || 'Manual setup required' : skill.plugin ? 'No extra setup declared' : 'Not recorded in catalog' },
  ];
}
