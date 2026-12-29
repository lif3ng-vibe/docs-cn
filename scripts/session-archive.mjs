// #!/usr/bin/env node
// CI Claude 会话归档/恢复（issue #35）：
//   - archive：扫 <src>（默认 ~/.claude/projects）全部 <projectKey>/<session-id>.jsonl，
//     按 <workflow>/issue-<N>/<runId>/<projectKey>/<文件名> 结构 commit 到 claude-sessions
//     孤儿分支（git hash-object/update-index/write-tree/commit-tree 全管道操作，不动当前
//     工作树），并合并 index.json 索引（run 级：workflow/issue/runId/phase/体积/首条
//     prompt 摘要/子代理清单），带 >50MB 会话跳过护栏
//   - restore：从 claude-sessions 分支找 <workflow>/issue-<N> 下（指定 phase 优先，无则
//     兜底最新 run 会话）最新一次 run 的会话文件，原位回灌 <dest>/<projectKey>/（同
//     project key 跨 run 稳定，GitHub hosted runner cwd 恒定），并解析最新主会话 id 写
//     CLAUDE_RESUME_SESSION_ID 供 claude -p --resume <id> --fork-session 接线
// 纯 Node 无依赖；git 走子进程（fetch/push 用检出步预配凭据，不拼带 token 的 URL）。
// CLI 与库一体：库函数具名导出供单测（node --test scripts/**/*.test.mjs）。

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const DEFAULT_BRANCH = 'claude-sessions';
// 单会话体量护栏：超过即跳过归档（不截断——截断 JSONL 会破坏行结构），在 index 里登记
export const MAX_SESSION_BYTES = 50 * 1024 * 1024;
// index.json 保最近 N 个 run 条目（更老的 run 数据仍在分支文件树里，仅索引瘦身）
export const INDEX_MAX_RUNS = 500;
const PROMPT_SNIPPET_LEN = 240;
// 侧链判定只扫文件头这么长——主会话文件可达数十 MB，全量读太贵
const HEAD_SCAN_BYTES = 256 * 1024;

// ---------- 纯函数库 ----------

// 从一行 jsonl（对象）提取首条用户 prompt 摘要：type=user 且 message.content 为字符串或
// 文本块数组（tool_result / 非文本块跳过）；返回去除首尾空白后的文本（可加 maxLen 截断）
export function extractUserPrompt(entry, maxLen = PROMPT_SNIPPET_LEN) {
  if (!entry || entry.type !== 'user' || !entry.message) return '';
  const c = entry.message.content;
  let text = '';
  if (typeof c === 'string') text = c;
  else if (Array.isArray(c)) {
    text = c
      .filter((b) => b && b.type === 'text' && typeof b.text === 'string')
      .map((b) => b.text)
      .join(' ');
  }
  text = text.replace(/\s+/g, ' ').trim();
  return maxLen && text.length > maxLen ? text.slice(0, maxLen) + '…' : text;
}

// 侧链判定：在文件头 HEAD_SCAN_BYTES 内找 isSidechain 证据——任一行 true = 侧链；
// 有 user/assistant 行但无 true 标记 = 主会话；扫描区无 user/assistant/侧链证据 = 主会话
// （保守判主：误判主会话只影响选 resume 目标，误判侧链会丢主会话，宁主勿侧）
export function classifySessionFile(content) {
  const head = content.slice(0, HEAD_SCAN_BYTES).split('\n');
  for (const line of head) {
    if (!line) continue;
    try {
      const o = JSON.parse(line);
      if (o.isSidechain === true) return 'sidechain';
      if (o.type === 'user' || o.type === 'assistant') break;
    } catch {
      /* 非法行跳过 */
    }
  }
  return 'main';
}

// 扫 <src>/*/<session>.jsonl 收集会话清单（不含子目录深扫——project dir 一级即够）
export function collectSessions(src, maxBytes = MAX_SESSION_BYTES) {
  const out = [];
  let dirs;
  try {
    dirs = fs.readdirSync(src, { withFileTypes: true }).filter((d) => d.isDirectory());
  } catch {
    return out;
  }
  for (const d of dirs) {
    const dir = path.join(src, d.name);
    let files;
    try {
      files = fs.readdirSync(dir);
    } catch {
      continue;
    }
    for (const f of files) {
      if (!f.endsWith('.jsonl')) continue;
      const full = path.join(dir, f);
      let st;
      try {
        st = fs.statSync(full);
      } catch {
        continue;
      }
      if (!st.isFile()) continue;
      const sess = {
        projectKey: d.name,
        file: f,
        bytes: st.size,
        mtimeMs: st.mtimeMs,
      };
      if (st.size > maxBytes) {
        sess.skipped = 'too-large';
      } else {
        let content = '';
        try {
          content = fs.readFileSync(full, 'utf8');
        } catch {
          /* 读不出按空白处理 */
        }
        sess.kind = classifySessionFile(content);
        const snippet = findFirstUserPrompt(content);
        if (snippet) sess.firstPrompt = snippet;
      }
      out.push(sess);
    }
  }
  return out;
}

// 头部扫描找第一条用户 prompt（extractUserPrompt 单行版外裹）
export function findFirstUserPrompt(content) {
  for (const line of content.slice(0, HEAD_SCAN_BYTES).split('\n')) {
    if (!line) continue;
    try {
      const s = extractUserPrompt(JSON.parse(line));
      if (s) return s;
    } catch {
      /* 跳过非法行 */
    }
  }
  return '';
}

// index.json 合并：在 <entries>（上一版索引，可空）追加本 run 条目并保最近 INDEX_MAX_RUNS
export function buildIndexEntry({ workflow, issue, runId, phase, archivedAt, sessions }, prevEntries = []) {
  const ok = sessions.filter((s) => !s.skipped);
  const skipped = sessions
    .filter((s) => s.skipped)
    .map((s) => ({ projectKey: s.projectKey, file: s.file, bytes: s.bytes, reason: s.skipped }));
  // mtimeMs 必落索引：restore 按它复原文件时间序，主会话（供 --resume）= 原时间最新
  const entry = {
    workflow,
    issue,
    runId,
    phase: phase || '',
    archivedAt,
    sessionCount: ok.length,
    sid: ok.map((s) => s.file.replace(/\.jsonl$/, '')).filter((x) => x !== 'meta'),
    sessions: ok.map((s) => ({
      projectKey: s.projectKey,
      file: s.file,
      bytes: s.bytes,
      kind: s.kind || 'main',
      mtimeMs: s.mtimeMs || 0,
      ...(s.firstPrompt ? { firstPrompt: s.firstPrompt } : {}),
    })),
    skipped,
  };
  const prompts = ok.filter((s) => s.firstPrompt);
  if (prompts.length) entry.firstPrompt = prompts[0].firstPrompt;
  const next = [...(Array.isArray(prevEntries) ? prevEntries : []), entry];
  return next.slice(-INDEX_MAX_RUNS);
}

// ---------- git 子进程包装 ----------

function git(args, opts = {}) {
  const r = spawnSync('git', args, {
    cwd: opts.workdir || process.cwd(),
    encoding: opts.binary ? undefined : 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    ...(opts.spawnOpts || {}),
  });
  if (r.status !== 0 && !opts.allowFail) {
    const err = (r.stderr || r.error || '').toString().trim().split('\n')[0] || `git ${args.join(' ')} 失败`;
    throw new Error(`git ${args[0]}: ${err}`);
  }
  return r;
}

const GIT_IDENTITY_ARGS = ['-c', 'user.name=lifeng', '-c', 'user.email=294916781@qq.com'];

// ---------- archive ----------

export function archive({ src, workdir, workflow, issue, runId, phase, branch = DEFAULT_BRANCH, now = new Date().toISOString() }) {
  const sessions = collectSessions(src);
  if (!sessions.length) return { archived: 0, skipped: 0, pushed: false, note: 'no-sessions' };

  const runDir = `${workflow}/issue-${issue}/${String(runId)}`;
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'claude-sess-arch-'));
  try {
    // 会话文件入 staging（跳过项不落盘）
    const staged = [];
    for (const s of sessions) {
      if (s.skipped) continue;
      const from = path.join(src, s.projectKey, s.file);
      const to = path.join(staging, runDir, s.projectKey, s.file);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(from, to);
      staged.push({ sess: s, abs: to, rel: `${runDir}/${s.projectKey}/${s.file}` });
    }
    // run 目录 meta（restore 的 phase 过滤依据，也是分支上的人类可读清单）
    const metaAbs = path.join(staging, runDir, 'meta.json');
    fs.mkdirSync(path.dirname(metaAbs), { recursive: true });
    fs.writeFileSync(
      metaAbs,
      JSON.stringify({ workflow, issue: Number(issue), runId: String(runId), phase: phase || '', archivedAt: now }, null, 2),
    );

    if (!staged.length) return { archived: 0, skipped: sessions.filter((s) => s.skipped).length, pushed: false, note: 'all-skipped' };

    // 远端 claude-sessions 现状（孤儿首 commit 则 base 为空）
    git(['fetch', '--quiet', '--depth=1', 'origin', branch], { workdir, allowFail: true });
    const base = git(['rev-parse', '--quiet', '--verify', `origin/${branch}`], { workdir, allowFail: true })
      .stdout.trim() || '';

    // 临时 index 装配新树（工作树分毫不动）
    const idxPath = path.join(staging, 'GIT_INDEX_TMP');
    const env = { ...process.env, GIT_INDEX_FILE: idxPath };
    git(base ? ['read-tree', base] : ['read-tree', '--empty'], { workdir, spawnOpts: { env } });

    // 唯一路径集合（同 projectKey+file 重复收集防御），逐个 hash-object + update-index。
    // 恒写不判重：blob 内容寻址天然幂等（同内容同 sha，重复 update-index 零副作用）；
    // 而 git ls-tree 去 dedupe 基准极易错位（不带 tree-ish 默认指 HEAD 而非 base 树）
    const byPath = new Map();
    for (const it of staged) byPath.set(it.rel, it);
    byPath.set(`${runDir}/meta.json`, { abs: metaAbs, rel: `${runDir}/meta.json` });
    for (const it of byPath.values()) {
      const sha = git(['hash-object', '-w', it.abs], { workdir }).stdout.trim();
      git(['update-index', '--add', '--cacheinfo', `100644,${sha},${it.rel}`], { workdir, spawnOpts: { env } });
    }

    // index.json 追加（路径 = <workflow>/index.json，run 级条目追加后保最近上限）
    const idxRel = `${workflow}/index.json`;
    let prev = [];
    const prevIdx = base
      ? git(['cat-file', '-p', `${base}:${idxRel}`], { workdir, allowFail: true }).stdout
      : '';
    try {
      prev = prevIdx ? JSON.parse(prevIdx) : [];
    } catch {
      prev = [];
    }
    const entries = buildIndexEntry({ workflow, issue, runId, phase, archivedAt: now, sessions }, prev);
    const idxAbs = path.join(staging, 'index.new.json');
    fs.writeFileSync(idxAbs, JSON.stringify(entries, null, 2));
    const idxSha = git(['hash-object', '-w', idxAbs], { workdir }).stdout.trim();
    git(['update-index', '--add', '--cacheinfo', `100644,${idxSha},${idxRel}`], { workdir, spawnOpts: { env } });

    const tree = git(['write-tree'], { workdir, spawnOpts: { env } }).stdout.trim();
    const commitArgs = ['commit-tree', tree, '-m', `session archive: ${workflow} issue-${issue} run ${runId}${phase ? ` (${phase})` : ''}`];
    if (base) commitArgs.push('-p', base);
    const commit = git(GIT_IDENTITY_ARGS.concat([...commitArgs]), { workdir }).stdout.trim();
    git(['push', '--quiet', 'origin', `${commit}:refs/heads/${branch}`], { workdir });
    return {
      archived: staged.length,
      skipped: sessions.filter((s) => s.skipped).length,
      pushed: true,
      commit,
      branch,
    };
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
}

// ---------- restore ----------

/// 从 claude-sessions 分支恢复 issue 最新（phase 优先）一次 run 的会话文件到
/// <dest>/<projectKey>/，返回 { restored, runId, sessionId }；sessionId = 最新主会话
/// （供 --resume 接线）。无分支/无该 issue 数据/全被 phase 过滤掉 → { restored: 0 }（正常空转）
export function restore({ dest, workdir, workflow, issue, phase, branch = DEFAULT_BRANCH, allowPhaseFallback = true }) {
  git(['fetch', '--quiet', '--depth=1', 'origin', branch], { workdir, allowFail: true });
  const base = git(['rev-parse', '--quiet', '--verify', `origin/${branch}`], { workdir, allowFail: true })
    .stdout.trim();
  if (!base || !/^[0-9a-f]{4,}$/.test(base)) return { restored: 0, note: 'branch-missing' };

  // ls-tree 拿该 issue 全部文件（含 blob sha，直接 cat-file 落盘，免整树 checkout）
  const listing = git(['ls-tree', '-r', '--name-only', base], { workdir }).stdout.split('\n').filter(Boolean);
  const prefix = `${workflow}/issue-${issue}/`;
  const paths = listing.filter((p) => p.startsWith(prefix));
  if (!paths.length) return { restored: 0, note: 'no-runs' };

  // run 目录分组 + meta 读 phase；选定 run = 记录里 phase 匹配的最新 runId（数字序），
  // 无匹配时兜底（allowPhaseFallback）任何 phase 的最新 runId
  const runs = new Map();
  for (const p of paths) {
    const runId = p.split('/')[2];
    if (!runs.has(runId)) runs.set(runId, []);
    runs.get(runId).push(p);
  }
  let chosen;
  for (const runId of [...runs.keys()].sort((a, b) => Number(a) - Number(b)).reverse()) {
    if (runs.get(runId).includes(`${prefix}${runId}/meta.json`) && phase) {
      const meta = git(['cat-file', '-p', `${base}:${prefix}${runId}/meta.json`], { workdir, allowFail: true }).stdout;
      try {
        if (JSON.parse(meta).phase === phase) {
          chosen = runId;
          break;
        }
      } catch {
        /* meta 损坏按无 phase 处理 */
      }
      continue;
    }
    if (phase && !allowPhaseFallback) continue;
    chosen = runId;
    break;
  }
  if (!chosen) return { restored: 0, note: 'phase-filtered' };

  const restored = [];
  // 索引里本 run 的会话明细（mtime 复原依据；index 缺失/损坏则退化按落盘时序）
  let idxDetail = [];
  const idxRaw = git(['cat-file', '-p', `${base}:${workflow}/index.json`], { workdir, allowFail: true }).stdout;
  try {
    const runEntry = (JSON.parse(idxRaw) || []).find((e) => String(e.runId) === String(chosen));
    if (Array.isArray(runEntry?.sessions)) idxDetail = runEntry.sessions;
  } catch {
    /* 索引损坏按空处理 */
  }
  const mtimeByPath = new Map(
    idxDetail.map((s) => [`${s.projectKey}/${s.file}`, Number(s.mtimeMs) || 0]),
  );
  for (const p of runs.get(chosen)) {
    // 路径形如 <workflow>/issue-<N>/<runId>/<projectKey>/<file>.jsonl（5 段）
    const seg = p.split('/');
    if (seg.length !== 5 || seg[4] === 'meta.json' || !seg[4].endsWith('.jsonl')) continue;
    const blob = git(['ls-tree', base, '--', p], { workdir }).stdout.trim();
    const sha = /blob (\S+)/.exec(blob)?.[1];
    if (!sha) continue;
    const to = path.join(dest, seg[3], seg[4]);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    const fd = fs.openSync(to, 'w');
    git(['cat-file', 'blob', sha], {
      workdir,
      allowFail: false,
      spawnOpts: { stdio: ['ignore', fd, 'inherit'] },
    });
    fs.closeSync(fd);
    // 复原归档时的 mtime：主会话选取靠 mtime 排序，必须回到原会话的时间序
    const m = mtimeByPath.get(`${seg[3]}/${seg[4]}`) || 0;
    if (m > 0) fs.utimesSync(to, new Date(m), new Date(m));
    restored.push(to);
  }

  // 主会话选取：先按 jsonl 头扫描（isSidechain 判定），主会话取 mtime 最新——续跑要接着
  // 上一次 run 的收尾回合，而非该 run 里最早的派生链；mtime 全无索引依据时按文件名兜底保稳定
  const main = restored
    .map((f) => {
      let content = '';
      try {
        content = fs.readFileSync(f, 'utf8');
      } catch {
        /* 空 = 按空白处理 */
      }
      return { f, mtimeMs: fs.statSync(f).mtimeMs, kind: classifySessionFile(content) };
    })
    .filter((x) => x.kind === 'main')
    .sort((a, b) => b.mtimeMs - a.mtimeMs || (a.f < b.f ? 1 : -1));
  const result = { restored: restored.length, runId: chosen, sessionId: main[0]?.f ? path.basename(main[0].f, '.jsonl') : '' };
  if (!main.length) result.note = 'no-main-session';
  return result;
}

// ---------- CLI ----------

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      if (v !== undefined) args[k] = v;
      else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) args[k] = argv[++i];
      else args[k] = true;
    } else args._.push(a);
  }
  return args;
}

const isMain = import.meta.url === pathToFileURL(process.argv[1] || '').href;
if (isMain) {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0];
  const die = (msg) => {
    console.error(msg);
    process.exit(2);
  };
  try {
    if (cmd === 'archive') {
      if (!args.workflow || args.issue === undefined || args['run-id'] === undefined) {
        die('用法: session-archive.mjs archive --src <会话根目录> --workflow <名> --issue <N> --run-id <id> [--phase <p>] [--branch <b>] [--workdir <仓库>]');
      }
      const r = archive({
        src: args.src || path.join(os.homedir(), '.claude', 'projects'),
        workdir: args.workdir || process.cwd(),
        workflow: String(args.workflow),
        issue: String(args.issue),
        runId: String(args['run-id']),
        phase: args.phase ? String(args.phase) : '',
        branch: args.branch || DEFAULT_BRANCH,
      });
      console.log(JSON.stringify(r));
      if (!r.pushed && r.archived) die('archive 未能推送（分支提交失败）');
      if (r.archived === 0) process.exit(0); // 无会话/全跳过 = 正常空转（提案阶段无会话等）
    } else if (cmd === 'restore') {
      if (!args.workflow || args.issue === undefined) {
        die('用法: session-archive.mjs restore --dest <~/.claude/projects> --workflow <名> --issue <N> [--phase <p>] [--branch <b>] [--workdir <仓库>] [--env-file <GITHUB_ENV>] [--no-fallback]');
      }
      const r = restore({
        dest: args.dest || path.join(os.homedir(), '.claude', 'projects'),
        workdir: args.workdir || process.cwd(),
        workflow: String(args.workflow),
        issue: String(args.issue),
        phase: args.phase ? String(args.phase) : '',
        branch: args.branch || DEFAULT_BRANCH,
        allowPhaseFallback: args.fallback !== 'false' && args['no-fallback'] !== true,
      });
      if (r.sessionId && args['env-file']) {
        fs.appendFileSync(
          args['env-file'],
          `CLAUDE_RESUME_SESSION_ID=${r.sessionId}\n` +
            `SESSION_RESTORED_FROM_RUN=${r.runId}\n` +
            `SESSION_RESTORED_COUNT=${r.restored}\n`,
        );
      }
      console.log(JSON.stringify(r));
    } else if (cmd === 'help' || cmd === '--help' || args._.length === 0) {
      console.log('子命令: archive / restore（--help 看参数；详见文件头注释）');
    } else {
      die(`未知子命令 ${cmd}（可用 archive/restore）`);
    }
  } catch (e) {
    // 归档/恢复失败绝不挡主流程：workflow 步以 continue-on-error/|| 兜底调用，这里报告即退出
    console.error('session-archive:', e.message);
    process.exit(1);
  }
}
