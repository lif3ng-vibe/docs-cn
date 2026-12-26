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
  // 产品名 / 工具名 / 技术词
  'orca', 'claude', 'codex', 'gemini', 'cursor', 'copilot', 'windsurf', 'kiro',
  'opencode', 'antigravity', 'hermes', 'glm', 'cli', 'github', 'git', 'gitlab',
  'next', 'nextjs', 'astro', 'vite', 'bun', 'npm', 'npx', 'node', 'pnpm',
  'typescript', 'javascript', 'json', 'yaml', 'css', 'html', 'webp', 'png',
  'svg', 'ico', 'woff', 'api', 'url', 'urls', 'slug', 'md', 'mdx', 'pr',
  'prs', 'pull', 'request', 'commit', 'push', 'merge', 'rebase', 'diff',
  'worktree', 'worktrees', 'repo', 'repos', 'ssh', 'mcp', 'tui', 'ui', 'ux',
  'ai', 'llm', 'gpt', 'openai', 'anthropic', 'agent', 'agents', 'agent',
  'bot', 'bots', 'docs', 'faq', 'install', 'update', 'upgrade', 'download',
  'changelog', 'privacy', 'terms', 'enterprise', 'plugins', 'plugin',
  'stably', 'lovecast', 'inc', 'orca-plugins', 'midnight', 'nord', 'oled',
  'dracula', 'gruvbox', 'solarized', 'catppuccin', 'tokyo', 'night', 'one',
  'dark', 'pro', 'rose', 'pine', 'ayu', 'github-vscode', 'light', 'themes',
  'theme', 'icon', 'icons', 'minimal', 'terminal', 'multipass', 'vm',
  'excalidraw', 'spreadsheet', 'gleam', 'prisma', 'matlab', 'ocaml', 'julia',
  'haskell', 'erlang', 'jsp', 'dusk', 'ember', 'light-theme', 'latex', 'nix',
  'godot', 'vhdl', 'vcl', 'qml', 'taxi', 'http', 'systemd', 'docx', 'odin',
  'jinja', 'arkts', 'vietnamese', 'italian', 'ukrainian', 'polish', 'sql',
  'runner', 'runner', 'runner', 'material', 'sqlite', 'browser', 'image',
  'markup', 'macos', 'mac', 'os', 'windows', 'win', 'linux', 'android',
  'arm64', 'x64', 'intel', 'apple', 'silicon', 'homebrew', 'brew', 'wsl',
  'desktop', 'app', 'apps', 'ide', 'open-source', 'source', 'sdk', 'xcode',
  'visual', 'studio', 'code', 'chrome', 'testimonials', 'logo', 'logos',
  'og', 'image', 'manifest', 'webmanifest', 'robots', 'sitemap', 'ycombinator',
  'dev', 'localhost', 'a', 'b', 'c', 'y', 'x', 'z',
  // 界面常见英文词（导航/按钮等可保留英文的产品词）
  'menu', 'search', 'close', 'open', 'skip', 'content', 'main', 'docs',
  'changelog', 'download', 'start', 'started', 'get', 'free', 'new',
  'faq', 'more', 'all', 'top', 'back', 'on', 'off', 'here', 'the', 'and',
]);

const WORD = /[A-Za-z][A-Za-z''-]+/g;

function checkFile(file) {
  let t = fs.readFileSync(file, 'utf8');
  t = t.replace(/<script[\s\S]*?<\/script>/gi, ' ')
       .replace(/<style[\s\S]*?<\/style>/gi, ' ')
       .replace(/<(pre|code)[\s\S]*?<\/\1>/gi, ' ')
       .replace(/<!--[\s\S]*?-->/g, ' ');
  t = t.replace(/<[^>]+>/g, ' ');
  t = t.replace(/&[a-z]+;|&#\d+;/g, ' ');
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

function walk(dir) {
  const out = [];
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) out.push(...walk(p));
    else if (/\.(html)$/i.test(f)) out.push(p);
  }
  return out;
}
