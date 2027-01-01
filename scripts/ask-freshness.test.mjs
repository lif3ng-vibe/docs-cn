import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pickState, buildNotes, buildSummary, run } from './ask-freshness.mjs';

// —— fixture：临时 git 仓库，master 上 A → B 两个提交 + 一个孤儿提交（非祖先）——
const SH = (file, args, opts = {}) =>
  execFileSync(file, args, { encoding: 'utf8', ...opts }).trim();

function initRepo() {
  const dir = mkdtempSync(join(tmpdir(), 'ask-freshness-'));
  const g = (args) => SH('git', ['-C', dir, ...args]);
  g(['init', '-q', '-b', 'main']);
  g(['config', 'user.email', 't@t']);
  g(['config', 'user.name', 't']);
  writeFileSync(join(dir, 'a.md'), '# A\n');
  g(['add', '.']);
  g(['commit', '-q', '-m', 'docs: base A']);
  const shaA = g(['rev-parse', 'HEAD']);
  writeFileSync(join(dir, 'a.md'), '# A2\n');
  g(['commit', '-qam', 'docs: B 修改 a.md']);
  const shaB = g(['rev-parse', 'HEAD']);
  // 孤儿提交：存在于对象库但不是 master 祖先（force-push 形态模拟）
  g(['checkout', '-q', '--orphan', 'scratch']);
  g(['commit', '-q', '--allow-empty', '-m', 'orphan C']);
  const shaOrphan = g(['rev-parse', 'HEAD']);
  g(['checkout', '-q', 'main']);
  g(['branch', '-q', '-D', 'scratch']);
  return { dir, g, shaA, shaB, shaOrphan };
}

// run() 默认 ref 是 origin/master，fixture 里没有 remote——统一传 --ref main
const runIn = (dir, base, extra = {}) =>
  run({ base, workdir: dir, outDir: join(dir, '.ask-state'), ref: 'main', ...extra });

test('pickState 纯函数：四态判定', () => {
  assert.equal(pickState({ base: '', head: 'h1' }).state, 'first');
  assert.equal(pickState({ base: 'aaaaaaa', head: 'aaaaaaa', exists: true, isAncestor: true }).state, 'same');
  assert.equal(pickState({ base: 'aaaaaab', head: 'aaaaaac', exists: true, isAncestor: true }).state, 'advanced');
  assert.equal(pickState({ base: 'aaaaaab', head: 'aaaaaac', exists: false, isAncestor: false }).state, 'stale');
  assert.equal(pickState({ base: 'aaaaaab', head: 'aaaaaac', exists: true, isAncestor: false }).state, 'stale');
  assert.equal(pickState({ base: 'not-a-sha!', head: 'bb', exists: false, isAncestor: false }).state, 'stale');
  assert.match(pickState({ base: 'not-a-sha!', head: 'x', exists: false, isAncestor: false }).reason, /格式非法/);
});

test('run：首问（无 base）→ first，只写 freshness-notes.md', () => {
  const f = initRepo();
  try {
    const r = runIn(f.dir, '');
    assert.equal(r.state, 'first');
    assert.equal(r.base, '');
    assert.equal(r.files.join(','), 'freshness-notes.md');
    const notes = readFileSync(join(f.dir, '.ask-state', 'freshness-notes.md'), 'utf8');
    assert.match(notes, /FRESH_STATE=first/);
    assert.match(notes, /首问/);
    assert.match(notes, /HEAD：`[0-9a-f]{40}`/);
    assert.equal(existsSync(join(f.dir, '.ask-state', 'changes-summary.md')), false);
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test('run：base == HEAD → same，无变更摘要', () => {
  const f = initRepo();
  try {
    const r = runIn(f.dir, f.shaB);
    assert.equal(r.state, 'same');
    assert.equal(existsSync(join(f.dir, '.ask-state', 'changes-summary.md')), false);
    const notes = readFileSync(join(f.dir, '.ask-state', 'freshness-notes.md'), 'utf8');
    assert.match(notes, /master 未前进/);
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test('run：master 前进 → advanced，变更摘要含提交与文件', () => {
  const f = initRepo();
  try {
    const r = runIn(f.dir, f.shaA);
    assert.equal(r.state, 'advanced');
    assert.equal(r.head, f.shaB);
    const summary = readFileSync(join(f.dir, '.ask-state', 'changes-summary.md'), 'utf8');
    assert.match(summary, /前进了 1 个提交/);
    assert.match(summary, /docs: B 修改 a\.md/);
    assert.match(summary, /a\.md/);
    assert.match(summary, /1 file changed|1 file changed, 1 insertion/);
    const notes = readFileSync(join(f.dir, '.ask-state', 'freshness-notes.md'), 'utf8');
    assert.match(notes, /FRESH_STATE=advanced/);
    assert.match(notes, /重读受影响/);
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test('run：base 不存在 / 非祖先 → stale 回落全量重析', () => {
  const f = initRepo();
  try {
    const ghost = 'f'.repeat(40);
    const r1 = runIn(f.dir, ghost);
    assert.equal(r1.state, 'stale');
    assert.match(r1.reason, /不存在/);
    const notes1 = readFileSync(join(f.dir, '.ask-state', 'freshness-notes.md'), 'utf8');
    assert.match(notes1, /base 已失效/);
    const r2 = runIn(f.dir, f.shaOrphan);
    assert.equal(r2.state, 'stale');
    assert.match(r2.reason, /不是当前 master 祖先|不是.*祖先/);
    assert.equal(existsSync(join(f.dir, '.ask-state', 'changes-summary.md')), false);
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test('run：marker sha 格式非法 → stale；git 树异常 → stale 兜底不抛错', () => {
  const f = initRepo();
  try {
    const r = runIn(f.dir, 'zzz!!');
    assert.equal(r.state, 'stale');
    assert.match(r.reason, /格式非法/);
    // git 树异常：workdir 不是 git 仓库 → HEAD 解析失败，stale 兜底
    const bad = mkdtempSync(join(tmpdir(), 'ask-freshness-bad-'));
    try {
      const r2 = run({ base: f.shaA, workdir: bad, outDir: join(bad, '.ask-state'), ref: 'main' });
      assert.equal(r2.state, 'stale');
      assert.match(r2.reason, /git 树异常/);
      assert.equal(readFileSync(join(bad, '.ask-state', 'freshness-notes.md'), 'utf8').length > 0, true);
    } finally {
      rmSync(bad, { recursive: true, force: true });
    }
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test('buildSummary：log/stat 双截断且保留汇总行', () => {
  const log = Array.from({ length: 120 }, (_, i) => `abcdef${String(i).padStart(6, '0')} commit ${i}`).join('\n');
  const stat = [
    ...Array.from({ length: 150 }, (_, i) => ` file${i}.md | 1 +`),
    ' 150 files changed, 150 insertions(+)',
  ].join('\n');
  const s = buildSummary({ base: 'a'.repeat(40), head: 'b'.repeat(40), log, stat, maxLog: 80, maxStat: 100 });
  assert.match(s, /前进了 120 个提交/);
  assert.match(s, /截断，共 120 个提交/);
  assert.match(s, /commit 78/); // 第 79 行仍在
  assert.doesNotMatch(s, /commit 79\n/);
  assert.match(s, /150 files changed, 150 insertions\(\+\)/); // 汇总行保留
  assert.match(s, /文件过多已截断/);
  // 短清单不截断
  const s2 = buildSummary({ base: 'a'.repeat(40), head: 'b'.repeat(40), log: 'a1 one', stat: ' f.md | 1 +\n 1 file changed, 1 insertion(+)' });
  assert.match(s2, /前进了 1 个提交/);
  assert.doesNotMatch(s2, /截断/);
});

test('buildNotes：四态骨架共享基线行，按态追加指引', () => {
  const first = buildNotes({ state: 'first', reason: 'r', base: '', head: 'h' });
  assert.match(first, /本次作答基线 = master HEAD：`h`/);
  assert.match(first, /全量分析作答/);
  const adv = buildNotes({ state: 'advanced', reason: 'r', base: 'b', head: 'h' });
  assert.match(adv, /机械 diff/);
  assert.match(adv, /逻辑是否变化/);
  const same = buildNotes({ state: 'same', reason: 'r', base: 'b', head: 'h' });
  assert.match(same, /相同的 master 版本/);
  const stale = buildNotes({ state: 'stale', reason: 'r', base: 'b', head: 'h' });
  assert.match(stale, /回落全量重析/);
});

test('CLI e2e：stdout 出 GITHUB_ENV 四行，文件落 out-dir', () => {
  const f = initRepo();
  const outDir = join(f.dir, 'ask-state-cli');
  try {
    const out = SH(process.execPath, [
      join(process.cwd(), 'scripts', 'ask-freshness.mjs'),
      '--base', f.shaA, '--workdir', f.dir, '--out-dir', outDir, '--ref', 'main',
    ]);
    const lines = Object.fromEntries(out.split('\n').map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
    assert.equal(lines.FRESH_STATE, 'advanced');
    assert.equal(lines.HEAD_SHA, f.shaB);
    assert.equal(lines.BASE_SHA, f.shaA);
    assert.match(lines.STATE_REASON, /master 已前进/);
    assert.ok(existsSync(join(outDir, 'changes-summary.md')));
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});
