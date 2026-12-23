#!/usr/bin/env node
// 回帖链接审计（issue #28 方案 3）：拉取 issue 评论 → 重跑 fix-comment-links 引擎 →
// 发现「URL 尾部粘连 CJK/全角标点」自动 PATCH 更正评论。两个用途：
// - 管线末尾审计步（workflow 收敛后兜底）：只审计本 run 发出的评论（--author github-actions[bot]
//   + --after 本 run 启动时刻），无论评论走哪条通道发出（gh issue comment / issue close -c / …）
//   都会被扫到；
// - 存量历史评论批量修复（一次性，--author '*' + --archive-dir 存原文，issue #28 批次③）。
//
// 用法：
//   node scripts/comment-link-audit.mjs --issue N [--author github-actions[bot]] [--after ISO]
//        [--repo R] [--dry-run] [--archive-dir DIR] [--out report.json] [--all-issues]
//
//   --issue N        目标 issue（--all-issues 时忽略）
//   --all-issues     遍历仓库全部 issue（state=all，跳过 PR）
//   --author login   只审计该作者的评论；'*' = 不过滤（默认 github-actions[bot]）
//   --after ISO      只处理 created_at >= ISO 的评论（ISO 字符串可直接比较；空 = 不过滤）
//   --repo R         目标仓库（默认 {owner}/{repo} 占位符，按 gh 当前仓库上下文解析）
//   --dry-run        只报告不 PATCH
//   --archive-dir D  每条待改评论先把原文存 D/<id>.md（外发面改动的本地存档）
//   --out FILE       报告 JSON 落盘
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const MASK_AUTHOR = 'github-actions[bot]';

/** 选取待审计评论：作者 + 时间过滤 + 快速预筛（无 http/www 的评论跳过） */
export function selectComments(comments, { author = MASK_AUTHOR, after = '' } = {}) {
  return (comments || []).filter((c) => {
    if (author !== '*' && c.user?.login !== author) return false;
    if (after && String(c.created_at) < after) return false;
    return typeof c.body === 'string' && /https?:\/\/|www\./.test(c.body);
  });
}

function ghJson(args) {
  const r = spawnSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) {
    throw new Error(`gh ${args.join(' ')} 失败（exit ${r.status}）：${(r.stderr || '').slice(0, 500)}`);
  }
  return JSON.parse(r.stdout);
}

function listIssues(repoPath) {
  return ghJson(['api', '--paginate', `repos/${repoPath}/issues?state=all&per_page=100`])
    .filter((x) => !x.pull_request)
    .map((x) => x.number);
}

function listComments(issue, repoPath) {
  return ghJson(['api', '--paginate', `repos/${repoPath}/issues/${issue}/comments?per_page=100`]);
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = { issues: [], author: MASK_AUTHOR, after: '', repo: '', dryRun: false, archiveDir: '', out: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--issue') opt.issues.push(Number(argv[++i]));
    else if (a === '--all-issues') opt.allIssues = true;
    else if (a === '--author') opt.author = argv[++i];
    else if (a === '--after') opt.after = argv[++i];
    else if (a === '--repo') opt.repo = argv[++i];
    else if (a === '--dry-run') opt.dryRun = true;
    else if (a === '--archive-dir') opt.archiveDir = argv[++i];
    else if (a === '--out') opt.out = argv[++i];
    else { process.stderr.write(`未知参数 ${a}\n`); process.exit(2); }
  }
  const repoPath = opt.repo || '{owner}/{repo}';

  const { fixCommentLinks } = await import(new URL('./fix-comment-links.mjs', import.meta.url).href);

  if (opt.allIssues) opt.issues = listIssues(repoPath);
  if (opt.issues.length === 0) {
    process.stderr.write('需要 --issue N 或 --all-issues\n');
    process.exit(2);
  }

  const report = { issues: opt.issues.slice(), author: opt.author, after: opt.after, dryRun: opt.dryRun, checked: 0, fixed: [], failed: [] };
  for (const issue of opt.issues) {
    let comments;
    try {
      comments = listComments(issue, repoPath);
    } catch (err) {
      report.failed.push({ issue, error: String(err.message || err) });
      continue;
    }
    for (const c of selectComments(comments, { author: opt.author, after: opt.after })) {
      report.checked++;
      let res;
      try {
        res = fixCommentLinks(c.body);
      } catch (err) {
        report.failed.push({ issue, id: c.id, error: `引擎异常：${err.message}` });
        continue;
      }
      if (res.fixes.length === 0) continue;
      const item = {
        issue,
        id: c.id,
        author: c.user?.login,
        url: c.html_url,
        created_at: c.created_at,
        fixes: res.fixes,
      };
      if (opt.archiveDir) {
        const { mkdirSync, writeFileSync } = await import('node:fs');
        mkdirSync(opt.archiveDir, { recursive: true });
        writeFileSync(
          `${opt.archiveDir}/${c.id}-orig.md`,
          `<!-- issue=${issue} id=${c.id} author=${c.user?.login} created=${c.created_at} url=${c.html_url} -->\n${c.body}`,
        );
      }
      if (opt.dryRun) {
        report.fixed.push(item);
        continue;
      }
      try {
        const r = spawnSync(
          'gh',
          ['api', '-X', 'PATCH', `repos/${repoPath}/issues/comments/${c.id}`, '--input', '-'],
          { input: JSON.stringify({ body: res.text }), encoding: 'utf8' },
        );
        if (r.status !== 0) throw new Error(`PATCH exit ${r.status}：${(r.stderr || '').slice(0, 300)}`);
        report.fixed.push(item);
      } catch (err) {
        report.failed.push({ issue, id: c.id, error: String(err.message || err) });
      }
    }
  }

  // 人类可读摘要（stdout）
  for (const f of report.fixed) {
    process.stdout.write(`[c${f.id} issue#${f.issue} @${f.author}] 修复 ${f.fixes.length} 处：${f.url}\n`);
    for (const fx of f.fixes) process.stdout.write(`    ${fx.before.slice(0, 100)}\n  → ${fx.after.slice(0, 100)}\n`);
  }
  process.stdout.write(
    `审计完成：检查 ${report.checked} 条，${opt.dryRun ? '将修复' : '已修复'} ${report.fixed.length} 条` +
      `${report.failed.length ? `，失败 ${report.failed.length} 条` : ''}${opt.dryRun ? '（dry-run 未改）' : ''}\n`,
  );
  if (opt.out) {
    const { writeFileSync } = await import('node:fs');
    writeFileSync(opt.out, JSON.stringify(report, null, 2));
  }
  process.exit(report.failed.length ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
