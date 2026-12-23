#!/usr/bin/env node
// 回帖统一出口（issue #28 方案 3）：先对回帖正文做链接 lint/autofix（scripts/fix-comment-links.mjs
// 修「URL 尾部粘连 CJK/全角标点 → GFM autolink 吞进链接 → 点开 404」），再调 gh 发出/更正。
// request / translate 两条管线的全部 gh issue comment 收敛到这里；workflow 在 hub checkout 后
// 把三个脚本复制到 /tmp/gh-comment/（RESUME 到早于本功能的旧分支时 scripts/ 缺包装器也能用，
// 且不污染分支工作树）。
//
// 用法：
//   node scripts/gh-comment.cjs post --issue N (--file F | --body "文本") [--repo R]
//       lint/autofix 后 gh issue comment（新评论）
//   node scripts/gh-comment.cjs edit --comment-id ID (--file F | --body "文本") [--repo R]
//       lint/autofix 后 PATCH 指定评论（审计步/存量修复用）
//   node scripts/gh-comment.cjs lint (--file F | --body "文本") [--write] [--check]
//       只跑引擎：默认修复后打到 stdout；--write 就地改写文件；--check 有粘连 exit 1
//   node scripts/gh-comment.cjs selftest
//       引擎自检（固定用例断言），失败 exit 1
//
// 设计原则：回帖通道是 CI 与用户的生命线——引擎加载失败/抛异常时降级用原文发出（只警告，
// 不挡回帖）；gh 失败时如实传退出码。lint 结果打 stderr（stdout 留给 gh 的输出，如评论 URL）。

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function usage() {
  process.stderr.write(`用法：
  node scripts/gh-comment.cjs post --issue N (--file F | --body "文本") [--repo R]
  node scripts/gh-comment.cjs edit --comment-id ID (--file F | --body "文本") [--repo R]
  node scripts/gh-comment.cjs lint (--file F | --body "文本") [--write] [--check]
  node scripts/gh-comment.cjs selftest
`);
}

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--issue' || a === '--repo' || a === '--file' || a === '--body' || a === '--comment-id') {
      args[a.slice(2)] = argv[++i];
    } else if (a === '--write' || a === '--check') {
      args[a.slice(2)] = true;
    } else if (a === '-h' || a === '--help') {
      args.help = true;
    } else {
      args._.push(a);
    }
  }
  return args;
}

function readBody(args) {
  if (args.file && args.body) throw new Error('--file 与 --body 只能二选一');
  if (args.file) return fs.readFileSync(args.file, 'utf8');
  if (typeof args.body === 'string') return args.body;
  throw new Error('需要 --file F 或 --body "文本"');
}

// 引擎降级加载：任何异常都返回原文（lint 故障不能挡回帖）
async function lintOrFallback(body) {
  try {
    const { pathToFileURL } = await import('node:url');
    const engine = await import(pathToFileURL(path.join(__dirname, 'fix-comment-links.mjs')).href);
    const { text, fixes } = engine.fixCommentLinks(body);
    if (fixes.length > 0) {
      for (const f of fixes) process.stderr.write(`gh-comment: 链接 lint 修正：${f.before.slice(0, 100)} → ${f.after.slice(0, 100)}\n`);
      process.stderr.write(`gh-comment: 链接 lint 修正 ${fixes.length} 处\n`);
    } else {
      process.stderr.write('gh-comment: 链接 lint 通过（无需修正）\n');
    }
    return text;
  } catch (err) {
    process.stderr.write(`gh-comment: ⚠️ 引擎异常（${err && err.message}），降级用原文发出\n`);
    return body;
  }
}

function selftest() {
  const cases = [
    // 修：裸 URL 尾粘连全角标点
    [
      '已合并 ✅ 几分钟后上线 https://example.com/foo/（本次为增量同步，仅变更页受影响）。',
      '已合并 ✅ 几分钟后上线 https://example.com/foo/ （本次为增量同步，仅变更页受影响）。',
    ],
    // 豁免：围栏代码块内的 URL 不动
    [
      '日志：\n\n```\nhttps://example.com/foo/（注）\n```\n',
      '日志：\n\n```\nhttps://example.com/foo/（注）\n```\n',
    ],
    // 豁免：**粗体** 配对包裹的 URL 本来就好
    [
      '部署到 **https://example.com/site/**（与另一站并行对照）。',
      '部署到 **https://example.com/site/**（与另一站并行对照）。',
    ],
  ];
  let ok = true;
  (async () => {
    const { pathToFileURL } = await import('node:url');
    const engine = await import(pathToFileURL(path.join(__dirname, 'fix-comment-links.mjs')).href);
    for (const [input, expected] of cases) {
      const got = engine.fixCommentLinks(input).text;
      if (got !== expected) {
        ok = false;
        process.stderr.write(`selftest 失败：\n  输入: ${JSON.stringify(input)}\n  期望: ${JSON.stringify(expected)}\n  实得: ${JSON.stringify(got)}\n`);
      }
    }
    if (!ok) {
      process.stderr.write('gh-comment: selftest ❌\n');
      process.exit(1);
    }
    process.stderr.write('gh-comment: selftest ✅\n');
    process.exit(0);
  })().catch((err) => {
    process.stderr.write(`gh-comment: selftest 异常（${err && err.message}）❌\n`);
    process.exit(1);
  });
}

async function main() {
  const argv = process.argv.slice(2);
  const cmd = argv[0] && !argv[0].startsWith('-') ? argv[0] : null;
  const args = parseArgs(cmd ? argv.slice(1) : argv);
  if (args.help) { usage(); process.exit(0); }

  if (cmd === 'selftest') { selftest(); return; }
  if (cmd !== 'post' && cmd !== 'edit') {
    // lint 子命令或无子命令 = 兼容直接 lint（gh-comment.cjs --file F）
    return runLint(args);
  }

  const body = readBody(args);
  const fixed = await lintOrFallback(body);

  if (cmd === 'post') {
    if (!args.issue) { usage(); process.exit(2); }
    const tmp = path.join(os.tmpdir(), `gh-comment-body-${process.pid}-${Date.now()}.md`);
    fs.writeFileSync(tmp, fixed);
    try {
      const ghArgs = ['issue', 'comment', String(args.issue), '--body-file', tmp];
      if (args.repo) ghArgs.push('-R', args.repo);
      const r = spawnSync('gh', ghArgs, { stdio: 'inherit' });
      process.exit(r.status ?? 1);
    } finally {
      fs.rmSync(tmp, { force: true });
    }
  }

  if (cmd === 'edit') {
    if (!args.commentId) { usage(); process.exit(2); }
    const repoPath = args.repo || '{owner}/{repo}';
    const payload = JSON.stringify({ body: fixed });
    const r = spawnSync('gh', ['api', '-X', 'PATCH', `repos/${repoPath}/issues/comments/${args.commentId}`, '--input', '-'], {
      input: payload,
      stdio: ['pipe', 'inherit', 'inherit'],
    });
    process.exit(r.status ?? 1);
  }
}

async function runLint(args) {
  const body = readBody(args);
  const { pathToFileURL } = await import('node:url');
  const engine = await import(pathToFileURL(path.join(__dirname, 'fix-comment-links.mjs')).href);
  const { text, fixes } = engine.fixCommentLinks(body);
  if (args.check) {
    if (fixes.length > 0) {
      for (const f of fixes) process.stderr.write(`粘连: ${f.before.slice(0, 80)}\n`);
      process.stderr.write(`共 ${fixes.length} 处粘连链接\n`);
      process.exit(1);
    }
    process.stderr.write('无粘连链接\n');
    process.exit(0);
  }
  if (args.write && args.file) {
    fs.writeFileSync(args.file, text);
    process.stderr.write(`gh-comment: 已改写 ${args.file}（修正 ${fixes.length} 处）\n`);
    return;
  }
  process.stdout.write(text);
}

main().catch((err) => {
  process.stderr.write(`gh-comment: ${err && err.stack ? err.stack : err}\n`);
  process.exit(1);
});
