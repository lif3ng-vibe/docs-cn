#!/usr/bin/env node
/**
 * 英文残留检查：剥 <script>/<style>/<pre>/<code> 与标签后逐行扫描，
 * 连续 3+ 拉丁词且含白名单外词 → 可疑行。
 *
 *   node tools/residue-check.mjs site/index.html site/docs ...
 */
import fs from 'node:fs';
import path from 'node:path';

const ALLOW = new Set([
  // 产品名 / 工具名 / 技术词（不译名单，见 GLOSSARY.md）
  'shannon', 'keygraph', 'claude', 'codex', 'gemini', 'cursor', 'copilot', 'opencode',
  'cli', 'github', 'git', 'gitlab', 'astro', 'starlight', 'vite', 'npm', 'npx', 'node',
  'pnpm', 'typescript', 'javascript', 'json', 'yaml', 'css', 'html', 'svg', 'ico',
  'api', 'url', 'urls', 'slug', 'md', 'mdx', 'pr', 'prs', 'pull', 'request', 'commit',
  'push', 'merge', 'rebase', 'diff', 'repo', 'repos', 'ssh', 'mcp', 'tui', 'ui', 'ux',
  'ai', 'llm', 'llms', 'gpt', 'openai', 'anthropic', 'agent', 'agents', 'pi', 'ollama',
  'lm', 'studio', 'vllm', 'bedrock', 'aws', 'azure', 'xai', 'grok', 'gpt-5', 'sonnet',
  'haiku', 'opus', 'docs', 'faq', 'readme', 'changelog', 'blog', 'semgrep', 'sonarqube',
  'xbow', 'aikido', 'owasp', 'juice', 'shop', 'crapi', 'burp', 'zap', 'sast', 'sca',
  'cve', 'cves', 'cvss', 'sarif', 'pentest', 'pentesting', 'pentester', 'exploit',
  'exploits', 'whitebox', 'blackbox', 'white-box', 'black-box', 'rce', 'xss', 'sqli',
  'ssrf', 'idor', 'php', 'php2shell', 'docker', 'compose', 'kubernetes', 'wsl', 'wsl2',
  'macos', 'windows', 'linux', 'arm64', 'x64', 'apple', 'silicon', 'homebrew', 'brew',
  'curl', 'sh', 'bash', 'zsh', 'powershell', 'dockerignore', 'env', 'ci', 'cd',
  'github-actions', 'actions', 'workflow', 'workflows', 'jira', 'slack', 'sso', 'rbac',
  'saml', 'scim', 'oidc', 'oauth', 'api-key', 'apikey', 'token', 'tokens', 'discord',
  'cal.com', 'cal', 'agpl', 'agpl-3.0', 'license', 'licenses', 'hipaa', 'baa', 'dpa',
  'gdpr', 'soc', 'iso', 'toast', 'http', 'https', 'localhost', 'host', 'hostname',
  'httpbin', 'vuln', 'vulns', 'vulnerable', 'scan', 'scanner', 'scanning', 'scaner',
  'app', 'apps', 'webapp', 'webapps', 'dam', 'vulnerable-dam', 'bodgeit', 'websocket',
  'graphql', 'soap', 'openapi', 'swagger', 'postman', 'rest', 'restful', 'tomcat',
  'jenkins', 'nginx', 'traefik', 'caddy', 'lets', 'encrypt', 'tls', 'ssl', 'tcp',
  'udp', 'proxy', 'proxying', 'upstream', 'backend', 'frontend', 'server', 'servers',
  'client', 'clients', 'daemon', 'demon', 'shannonrc', 'shannon.json', 'yaml-able',
  'tty', 'stdin', 'stdout', 'stderr', 'cli-able', 'sdk', 'ide', 'mcp-server',
  'true', 'false', 'null', 'none', 'todo', 'note', 'notes', 'tip', 'tips', 'warn',
  'warning', 'danger', 'caution', 'info', 'deep', 'dive', 'faq-page', 'read',
  'quickstart', 'quick-start', 'getting', 'started', 'guide', 'guides', 'how', 'to',
  'tutorial', 'tutorials', 'reference', 'explanation', 'explanations', 'security',
  'benchmark', 'benchmarks', 'coverage', 'roadmap', 'platform', 'platforms',
  'workspace', 'workspaces', 'provider', 'providers', 'model', 'models', 'config',
  'configuration', 'development', 'safety', 'community', 'program', 'edition',
  'editions', 'pro', 'enterprise', 'lite', 'cloud', 'self-hosted', 'self',
  // 界面常见英文词
  'menu', 'search', 'close', 'open', 'skip', 'content', 'main', 'start', 'free',
  'new', 'more', 'all', 'top', 'back', 'on', 'off', 'here', 'the', 'and', 'next',
  'prev', 'previous', 'page', 'of', 'in', 'for', 'with', 'your', 'you', 'from',
  'that', 'this', 'was', 'now',
]);

const WORD = /[A-Za-z][A-Za-z''-]+/g;

function checkFile(file) {
  let t = fs.readFileSync(file, 'utf8');
  t = t.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<(pre|code)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  t = t.replace(/<[^>]+>/g, ' ');
  t = t.replace(/&[a-z#0-9]+;/gi, ' ');
  const hits = [];
  for (const line of t.split('\n')) {
    const words = line.match(WORD) || [];
    const unknown = words.filter((w) => !ALLOW.has(w.toLowerCase()));
    let run = [];
    for (const w of words) {
      run.push(w);
      if (run.length >= 3 && unknown.length > 0) {
        hits.push(line.trim().slice(0, 160));
        break;
      }
    }
  }
  return hits;
}

const targets = process.argv.slice(2);
let bad = 0;
function walk(dir) {
  const out = [];
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) out.push(...walk(p));
    else if (/\.(html)$/i.test(f)) out.push(p);
  }
  return out;
}
for (const target of targets) {
  const p = path.resolve(target);
  const stat = fs.statSync(p);
  const files = stat.isDirectory() ? walk(p) : [p];
  for (const f of files) {
    const hits = checkFile(f);
    if (hits.length) {
      bad += hits.length;
      console.log(`\n${f}`);
      for (const h of hits.slice(0, 8)) console.log(`  ${h}`);
    }
  }
}
console.log(bad === 0 ? '\nCLEAN' : `\n${bad} suspicious lines`);
process.exit(bad === 0 ? 0 : 1);
