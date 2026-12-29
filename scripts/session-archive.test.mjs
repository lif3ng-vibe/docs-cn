import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, rmSync, existsSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { extractUserPrompt, classifySessionFile, collectSessions, buildIndexEntry } from './session-archive.mjs';

const SCRIPT = new URL('./session-archive.mjs', import.meta.url).pathname;

function fixtureSession(mainPrompt, { sidechain = false, sessionId = '11111111-2222-3333-4444-555555555555' } = {}) {
  const lines = [
    JSON.stringify({ type: 'assistant', isSidechain: sidechain, sessionId }),
    JSON.stringify({
      type: 'user',
      isSidechain: sidechain,
      sessionId,
      message: { content: mainPrompt },
    }),
    JSON.stringify({ type: 'assistant', isSidechain: sidechain, sessionId, message: { content: [] } }),
  ];
  return lines.join('\n') + '\n';
}

// ---------- 纯函数 ----------

test('extractUserPrompt：字符串 content 直取，文本块数组拼接，空白折叠+截断', () => {
  assert.equal(extractUserPrompt({ type: 'user', message: { content: '你好 世界' } }), '你好 世界');
  const blocks = {
    type: 'user',
    message: { content: [{ type: 'text', text: '第二行\n提示' }, { type: 'tool_use', id: 'x' }] },
  };
  assert.equal(extractUserPrompt(blocks), '第二行 提示');
  assert.ok(
    extractUserPrompt({ type: 'user', message: { content: 'a'.repeat(300) } }).endsWith('…'),
    '超长截断加省略号',
  );
  assert.deepEqual(extractUserPrompt({ type: 'user', message: { content: [{ type: 'tool_result', content: 'x' }] } }), '');
  assert.equal(extractUserPrompt(null), '');
});

test('classifySessionFile：isSidechain true 判侧链，user/assistant 行判主会话，保守判主', () => {
  assert.equal(classifySessionFile(JSON.stringify({ type: 'user', isSidechain: true }) + '\n'), 'sidechain');
  assert.equal(classifySessionFile(JSON.stringify({ type: 'user' }) + '\n'), 'main');
  assert.equal(classifySessionFile('垃圾行\n垃圾行2\n'), 'main', '无证据保守判主');
  assert.equal(classifySessionFile(JSON.stringify({ type: 'api-request-route', provider: 'x' }) + '\n' + '垃圾\n'), 'main');
});

test('collectSessions：扫描 project 子目录 jsonl，>maxBytes 记 skipped 不读内容', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'sess-scan-'));
  try {
    mkdirSync(path.join(root, 'proj-a'));
    mkdirSync(path.join(root, 'proj-b'));
    mkdirSync(path.join(root, 'empty-not-dir.jsonl')); // 文件冒充目录：不炸
    writeFileSync(path.join(root, 'proj-a', 'aaa.jsonl'), fixtureSession('分析 hub 仓库'));
    writeFileSync(path.join(root, 'proj-b', 'side.jsonl'), fixtureSession('子代理任务', { sidechain: true }));
    const big = path.join(root, 'proj-b', 'huge.jsonl');
    writeFileSync(big, 'x');
    const out = collectSessions(root, 0); // maxBytes=0：全部超限
    assert.equal(out.length, 3);
    const huge = out.find((x) => x.file === 'huge.jsonl');
    assert.equal(huge.skipped, 'too-large');
    assert.equal(out.find((x) => x.file === 'aaa.jsonl').projectKey, 'proj-a');
    const none = collectSessions(path.join(root, '不存在的目录'));
    assert.deepEqual(none, []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('buildIndexEntry：追加+保最近 N 条（INDEX_MAX_RUNS 上限）+超限会话入 skipped 清单', () => {
  const sessions = [
    { projectKey: 'pk', file: 'a.jsonl', bytes: 3, skipped: 'too-large' },
    { projectKey: 'pk', file: 'b.jsonl', bytes: 3, kind: 'main', firstPrompt: '首个提示词' },
  ];
  const prev = Array.from({ length: 500 }, (_, i) => ({ runId: String(i) }));
  const entry = buildIndexEntry(
    { workflow: 'request', issue: 35, runId: '777', phase: 'execute', archivedAt: 'T', sessions },
    prev,
  );
  assert.equal(entry.length, 500, '索引保最近上限条');
  assert.equal(entry.at(-1).runId, '777');
  assert.equal(entry.at(-1).sessionCount, 1);
  assert.equal(entry.at(-1).sid[0], 'b');
  assert.equal(entry.at(-1).firstPrompt, '首个提示词');
  assert.deepEqual(entry.at(-1).skipped, [{ projectKey: 'pk', file: 'a.jsonl', bytes: 3, reason: 'too-large' }]);
  assert.deepEqual(buildIndexEntry({ workflow: 'w', issue: 1, runId: '7', sessions: [] }, undefined), [
    { workflow: 'w', issue: 1, runId: '7', phase: '', archivedAt: undefined, sessionCount: 0, sid: [], sessions: [], skipped: [] },
  ]);
});

// ---------- CLI 端到端（临时 git 仓：archive 孤儿 commit → 再挂 append → restore 反向闭环） ----------

function runCli(args) {
  return execFileSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
}

test('CLI archive/restore：孤儿首提交、二次 append 有 parent、restore 原位回灌+选最新主会话', () => {
  // 远端 = 另一个空仓，使 fetch/push 真实走通（push claude-sessions 分支）
  const remote = mkdtempSync(path.join(tmpdir(), 'sess-remote-'));
  execFileSync('git', ['init', '-q', '--bare', remote]);
  const repo = mkdtempSync(path.join(tmpdir(), 'sess-repo-'));
  const src = mkdtempSync(path.join(tmpdir(), 'sess-src-'));
  const dest = mkdtempSync(path.join(tmpdir(), 'sess-dest-'));
  try {
    execFileSync('git', ['init', '-q', repo]);
    execFileSync('git', ['-C', repo, 'remote', 'add', 'origin', remote], { encoding: 'utf8' });

    // 会话源：主会话 a（早）+ 主会话 b（晚，mtime 必须更新——fs 时间戳分辨率内强制区分）
    mkdirSync(path.join(src, '-home-repo-docs'));
    writeFileSync(path.join(src, '-home-repo-docs', 'old-session.jsonl'), fixtureSession('提案分析', { sessionId: '11111111-1111-1111-1111-111111111111' }));
    mkdirSync(path.join(src, '-other-project'));
    writeFileSync(path.join(src, '-other-project', 'side.jsonl'), fixtureSession('子代理', { sidechain: true, sessionId: '22222222-2222-2222-2222-222222222222' }));
    for (const f of ['old-session.jsonl']) {
      const p = path.join(src, '-home-repo-docs', f);
      fs.utimesSync(p, new Date(1e6), new Date(1e6));
    }

    // run1 archive（propose）
    const out1 = runCli(['archive', '--src', src, '--workdir', repo, '--workflow', 'request', '--issue', '35', '--run-id', '100', '--phase', 'propose']);
    const r1 = JSON.parse(out1.trim().split('\n').at(-1));
    assert.equal(r1.pushed, true);
    assert.equal(r1.archived, 2, '两个会话文件全部归档（old-session + side）');

    // 工作树分毫不动：归档全程管道操作，工作区零落地文件
    assert.deepEqual(fs.readdirSync(repo).filter((x) => x !== '.git'), []);

    // run2 archive（execute）→ 有 parent、index.json 追加成两条；此前补建一个更晚的主会话
    const lateMain = path.join(src, '-home-repo-docs', 'new-session.jsonl');
    writeFileSync(lateMain, fixtureSession('执行收官', { sessionId: '33333333-3333-3333-3333-333333333333' }));
    fs.utimesSync(lateMain, new Date(5e6), new Date(5e6));
    const out2 = runCli(['archive', '--src', src, '--workdir', repo, '--workflow', 'request', '--issue', '35', '--run-id', '200', '--phase', 'execute']);
    const r2 = JSON.parse(out2.trim().split('\n').at(-1));
    assert.notEqual(r1.commit, r2.commit);
    assert.equal(r2.archived, 3);

    execFileSync('git', ['-C', repo, 'fetch', '-q', '--depth=1', 'origin', 'claude-sessions'], { encoding: 'utf8' });
    const baseSha = execFileSync('git', ['-C', repo, 'rev-parse', 'origin/claude-sessions'], { encoding: 'utf8' }).trim();
    const files = execFileSync('git', ['-C', repo, 'ls-tree', '-r', '--name-only', baseSha], { encoding: 'utf8' }).trim().split('\n');
    assert.ok(files.includes('request/index.json'), '索引在分支上');
    assert.ok(files.includes('request/issue-35/100/meta.json') && files.includes('request/issue-35/200/meta.json'), '两个 run 都在');
    const idx = JSON.parse(execFileSync('git', ['-C', repo, 'cat-file', 'blob', `${baseSha}:request/index.json`], { encoding: 'utf8' }));
    assert.deepEqual(
      idx.map((e) => `${e.phase}:${e.runId}`),
      ['propose:100', 'execute:200'],
    );
    // mtime 明细落索引（restore 复原时间序的依据），主会话/侧链形态随源文件
    const run200 = idx[1];
    const detail = run200.sessions.map((s) => ({ file: s.file, kind: s.kind })).sort((a, b) => (a.file < b.file ? -1 : 1));
    assert.deepEqual(detail, [
      { file: 'new-session.jsonl', kind: 'main' },
      { file: 'old-session.jsonl', kind: 'main' },
      { file: 'side.jsonl', kind: 'sidechain' },
    ]);
    const mtimes = Object.fromEntries(run200.sessions.map((s) => [s.file, s.mtimeMs]));
    assert.ok(mtimes['new-session.jsonl'] > mtimes['old-session.jsonl'], 'mtime 顺序随源文件');

    // restore：phase=execute 命中 run 200；主会话取 mtime 最新（new-session）
    const out = runCli(['restore', '--dest', dest, '--workdir', repo, '--workflow', 'request', '--issue', '35', '--phase', 'execute']);
    const r = JSON.parse(out.trim().split('\n').at(-1));
    assert.equal(r.runId, '200');
    assert.equal(r.restored, 3, 'run 200 的三个会话文件回灌');
    assert.equal(r.sessionId, 'new-session', '主会话取 mtime 最新（真实环境文件名即 sessionId）');
    const restored = readFileSync(path.join(dest, '-other-project', 'side.jsonl'), 'utf8');
    assert.ok(restored.includes('"isSidechain":true'), '侧链文件原样回灌');
    assert.ok(existsSync(path.join(dest, '-home-repo-docs', 'old-session.jsonl')), 'run 200 的老会话同样回灌');

    // phase 无匹配时兜底最新 run（execute 会话不存在的问题场景：只有 propose）
    const dest2 = mkdtempSync(path.join(tmpdir(), 'sess-dest2-'));
    try {
      const out2r = runCli(['restore', '--dest', dest2, '--workdir', repo, '--workflow', 'request', '--issue', '99', '--phase', 'execute']);
      const r2x = JSON.parse(out2r.trim().split('\n').at(-1));
      assert.equal(r2x.restored, 0);
      assert.match(r2x.note, /no-runs/, '无该 issue 数据正常空转');
    } finally {
      rmSync(dest2, { recursive: true, force: true });
    }

    // 限定 --fallback=false：phase 无匹配（design 从未归档过）→ 过滤后空转
    const dest3 = mkdtempSync(path.join(tmpdir(), 'sess-dest3-'));
    try {
      const out3 = runCli(['restore', '--dest', dest3, '--workdir', repo, '--workflow', 'request', '--issue', '35', '--phase', 'design', '--fallback', 'false']);
      const r3 = JSON.parse(out3.trim().split('\n').at(-1));
      assert.equal(r3.restored, 0);
      assert.match(r3.note, /phase-filtered/, 'phase 过滤后空转（不兜底）');
    } finally {
      rmSync(dest3, { recursive: true, force: true });
    }
  } finally {
    rmSync(remote, { recursive: true, force: true });
    rmSync(repo, { recursive: true, force: true });
    rmSync(src, { recursive: true, force: true });
    rmSync(dest, { recursive: true, force: true });
  }
});

test('CLI archive：无会话源正常空转（退出码 0），坏参数退出码 2', () => {
  const repo = mkdtempSync(path.join(tmpdir(), 'sess-empty-'));
  const empty = mkdtempSync(path.join(tmpdir(), 'sess-src-'));
  try {
    const out = runCli(['archive', '--src', empty, '--workdir', repo, '--workflow', 'request', '--issue', '35', '--run-id', '1']);
    assert.match(out, /no-sessions/);
    let code = 0;
    let threw = false;
    try {
      execFileSync(process.execPath, [SCRIPT, 'archive', '--workflow', 'x'], { encoding: 'utf8' });
    } catch (e) {
      threw = true;
      code = e.status;
    }
    assert.equal(threw, true);
    assert.equal(code, 2, '缺参退 2');
  } finally {
    rmSync(repo, { recursive: true, force: true });
    rmSync(empty, { recursive: true, force: true });
  }
});
