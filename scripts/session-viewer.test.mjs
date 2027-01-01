import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { escapeHtml, textOf, classifyEntry, renderEntry, gatherWorkflows, buildViewer, extractBranchTree } from './session-viewer.mjs';

const SCRIPT = new URL('./session-viewer.mjs', import.meta.url).pathname;

// 会话 JSONL 行装配（同 session-archive.test 的形态 + 富内容行）
function fixtureLines({ prompt = '分析仓库', rich = false, sidechain = false } = {}) {
  const sid = '11111111-2222-3333-4444-555555555555';
  const lines = [
    JSON.stringify({ type: 'assistant', isSidechain: sidechain, sessionId: sid }),
    JSON.stringify({ type: 'user', isSidechain: sidechain, sessionId: sid, timestamp: '2026-12-28T16:06:16.000Z', message: { content: prompt } }),
    JSON.stringify({ type: 'user', isSidechain: sidechain, sessionId: sid, message: { content: [{ type: 'tool_result', tool_use_id: 't1', content: 'stdout 一段输出\n<svg onload=alert(1)>' }] } }),
  ];
  if (rich) {
    lines.push(
      JSON.stringify({
        type: 'assistant',
        sessionId: sid,
        message: {
          content: [
            { type: 'thinking', thinking: '内部思考过程' },
            { type: 'tool_use', id: 't1', name: 'Bash', input: { command: 'ls -la', description: '列目录' } },
            { type: 'text', text: '结论：一切正常' },
          ],
        },
      }),
      JSON.stringify({ type: 'system', subtype: 'init', sessionId: sid, apiKeySource: 'none' }),
      JSON.stringify('不是对象的垃圾行'),
      '这行根本不是 JSON',
    );
  }
  return lines.join('\n') + '\n';
}

// 归档树 fixture（session-archive 落分支的目录形态）
function fixtureTree(root, { workflows = ['request'], runs = 2 } = {}) {
  for (const wf of workflows) {
    const entries = [];
    for (let i = 1; i <= runs; i++) {
      const runId = String(i * 100);
      const issue = 35;
      const dir = path.join(root, wf, `issue-${issue}`, runId);
      mkdirSync(path.join(dir, '-home-repo-docs'), { recursive: true });
      mkdirSync(path.join(dir, '-side-project'), { recursive: true });
      writeFileSync(path.join(dir, '-home-repo-docs', `main-${runId}.jsonl`), fixtureLines({ prompt: `${wf} 提示词 ${runId}`, rich: true }));
      writeFileSync(path.join(dir, '-side-project', `side.jsonl`), fixtureLines({ prompt: '子代理任务', sidechain: true }));
      const sessions = [
        { projectKey: '-home-repo-docs', file: `main-${runId}.jsonl`, bytes: 2048, kind: 'main', mtimeMs: 1798474600000 + i, firstPrompt: `${wf} 提示词 ${runId}` },
        { projectKey: '-side-project', file: 'side.jsonl', bytes: 512, kind: 'sidechain', mtimeMs: 1798474700000 + i, firstPrompt: '子代理任务' },
      ];
      entries.push({ workflow: wf, issue, runId, phase: i === runs ? 'execute' : 'propose', archivedAt: `2026-12-28T1${i}:00:00Z`, sessionCount: 2, sid: sessions.map((s) => s.file.replace(/\.jsonl$/, '')), sessions, skipped: [], firstPrompt: sessions[0].firstPrompt });
    }
    writeFileSync(path.join(root, wf, 'index.json'), JSON.stringify(entries, null, 2));
  }
  return root;
}

// ---------- 纯函数 ----------

test('escapeHtml：五字符全转义，script 无法逃逸', () => {
  assert.equal(escapeHtml(`<script>alert('x&y')</script>`), '&lt;script&gt;alert(&#39;x&amp;y&#39;)&lt;/script&gt;');
});

test('textOf：字符串直取，块数组拼 text 块，其他空串', () => {
  assert.equal(textOf('你好'), '你好');
  assert.equal(textOf([{ type: 'text', text: 'a' }, { type: 'tool_use', id: 'x' }, { type: 'text', text: 'b' }]), 'a\nb');
  assert.equal(textOf([{ type: 'tool_result', content: 'x' }]), '');
  assert.equal(textOf(undefined), '');
  assert.equal(textOf(42), '');
});

test('classifyEntry：user 文本/工具结果/助手文本/思考/工具调用/其他 六类', () => {
  assert.equal(classifyEntry({ type: 'user', message: { content: '问题' } }), 'user');
  assert.equal(classifyEntry({ type: 'user', message: { content: [{ type: 'tool_result', content: 'x' }] } }), 'tool-result');
  assert.equal(classifyEntry({ type: 'assistant', message: { content: [{ type: 'text', text: '答' }] } }), 'assistant');
  assert.equal(classifyEntry({ type: 'assistant', message: { content: [{ type: 'thinking', thinking: '想' }] } }), 'thinking');
  assert.equal(classifyEntry({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Bash', input: {} }] } }), 'tool-use');
  assert.equal(classifyEntry({ type: 'system', subtype: 'init' }), 'other');
  assert.equal(classifyEntry(null), 'other');
  assert.equal(classifyEntry({ type: 'assistant', message: { content: [] } }), 'other');
});

test('renderEntry：用户/助手气泡含转义文本；思考/工具/结果进 details；script 注入被转义', () => {
  const user = renderEntry({ type: 'user', message: { content: '<b>加粗？</b>' } });
  assert.equal(renderEntry({ type: 'assistant', sessionId: 'x' }), null, '无消息内容的 assistant 行不渲染');
  assert.equal(renderEntry('字符串行'), null, '非对象行不渲染');
  assert.match(user, /class="msg user"/);
  assert.ok(user.includes('&lt;b&gt;加粗？&lt;/b&gt;'));
  assert.ok(!user.includes('<b>'));

  const asst = renderEntry({ type: 'assistant', message: { content: [{ type: 'text', text: '回答内容' }], } , timestamp: '2026-12-28T16:06:16Z' });
  assert.match(asst, /class="msg assistant"/);
  assert.match(asst, /回答内容/);
  assert.match(asst, /2026-12-28 16:06:16 UTC/);

  const think = renderEntry({ type: 'assistant', message: { content: [{ type: 'thinking', thinking: '内心戏' }] } });
  assert.match(think, /<details class="blk think">/);
  assert.match(think, /内心戏/);

  const tool = renderEntry({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Bash', input: { command: 'git push' } }] } });
  assert.match(tool, /<details class="blk tool">/);
  assert.match(tool, /工具调用 · Bash/);
  assert.match(tool, /git push/);

  const result = renderEntry({ type: 'user', message: { content: [{ type: 'tool_result', content: '<svg onload=alert(1)>' }] } });
  assert.match(result, /<details class="blk result">/);
  assert.ok(!result.includes('<svg'), '工具结果里的标签必须转义');
  assert.ok(result.includes('&lt;svg onload=alert(1)&gt;'));

  const sys = renderEntry({ type: 'system', subtype: 'init' });
  assert.match(sys, /<details class="blk sys">/);
});

// ---------- gatherWorkflows + buildViewer（--src 形态） ----------

test('gatherWorkflows：读 index.json + 收 run 目录；无索引目录跳过', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'sessv-gather-'));
  try {
    fixtureTree(root, { workflows: ['request', 'translate'], runs: 2 });
    mkdirSync(path.join(root, 'orphan')); // 无 index.json：整体跳过
    const wfs = gatherWorkflows(root);
    assert.deepEqual(wfs.map((w) => w.name), ['request', 'translate']);
    const req = wfs.find((w) => w.name === 'request');
    assert.equal(req.entries.length, 2);
    assert.ok(req.dirs.has('request/issue-35/100') && req.dirs.has('request/issue-35/200'));
    assert.deepEqual(gatherWorkflows(path.join(root, '不存在')), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('buildViewer：列表页/run 页/会话页齐备；相对链接成立；HTML 注入不逃逸；空态页', () => {
  const src = mkdtempSync(path.join(tmpdir(), 'sessv-src-'));
  const out = mkdtempSync(path.join(tmpdir(), 'sessv-out-'));
  try {
    fixtureTree(src, { workflows: ['request'], runs: 2 });
    const r = buildViewer({ src, out, log: () => {} });
    assert.equal(r.empty, false);
    assert.equal(r.renderedRuns, 2);
    assert.equal(r.sessions, 4, '2 run × 2 会话');

    // 列表页：两 run 都在，phase 徽章、预览链接
    const list = readFileSync(path.join(out, 'index.html'), 'utf8');
    assert.match(list, /CI Claude 会话预览/);
    assert.match(list, /2 个 run/);
    assert.match(list, /100/);
    assert.match(list, /200/);
    assert.match(list, /execute/);
    assert.ok(list.includes('href="request/issue-35/200/index.html"'), '相对链接指向 run 页');

    assert.match(list, /时间按浏览器所在时区显示/, '时区说明（不得出现「本地时区」字样）');
    assert.match(list, /querySelectorAll\('time\[data-ts\]'\)/, '时区改写脚本内联');
    assert.ok(!list.includes('本地时区'), '页面全文无「本地时区」字样');

    // 实时版入口 + live.html 产出（issue #35 修改：异步拉取分支 raw 现场渲染，免部署）
    assert.match(list, /href="live\.html"/, '列表页带实时版入口');
    const live = readFileSync(path.join(out, 'live.html'), 'utf8');
    assert.ok(!live.includes('{{'), '模板占位符全部替换');
    assert.match(live, /https:\/\/raw\.githubusercontent\.com\/lif3ng-vibe\/docs-cn\/claude-sessions/, 'RAW_BASE 指向分支 raw');
    assert.match(live, /https:\/\/github\.com\/lif3ng-vibe\/docs-cn/, 'REPO_URL 注入');
    assert.match(live, /\.msg\.assistant/, '静态页同款 CSS 注入');
    assert.match(live, /renderEntry/, '消息渲染器在位');
    const scripts = [...live.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    assert.ok(scripts.length >= 1, 'live.html 含内联脚本');
    for (const src of scripts) new Function(src), '内联脚本语法可解析';

    // run 页：主会话 + 子代理徽章与链接
    const run = readFileSync(path.join(out, 'request/issue-35/200/index.html'), 'utf8');
    assert.match(run, /run 200/);
    assert.match(run, /子代理/);
    assert.match(run, /href="-home-repo-docs\/main-200\.html"/, 'run 页相对链接指向会话页');

    // 各会话独立更新时间（issue #35 修改）：run 页表格「更新」列，mtime 逐会话独立
    assert.match(run, /<th>更新<\/th>/);
    assert.match(run, /data-ts="1798474600002"/, '主会话 mtime 进 data-ts');
    assert.match(run, /data-ts="1798474700002"/, '子代理会话各自的 mtime 进 data-ts');

    // 会话页：消息渲染 + 侧链标注 + 截断说明 + 分支原文链接
    const sess = readFileSync(path.join(out, 'request/issue-35/200/-home-repo-docs/main-200.jsonl'.replace('.jsonl', '.html')), 'utf8');
    assert.match(sess, /更新 <time data-ts="1798474600002"/, '会话页头部显示自身更新时间');
    assert.match(sess, /<time data-ts="/, '消息时间同走时区化');
    assert.match(sess, /提示词 200/);
    assert.match(sess, /工具调用 · Bash/);
    assert.match(sess, /内部思考过程/, 'thinking 与 text/tool_use 同条消息时也渲染');
    assert.match(sess, /结论：一切正常/);
    assert.match(sess, /工具结果/);
    assert.match(sess, /系统 · system/);
    assert.match(sess, /共 4 条消息/, '空 assistant 行不计入，垃圾行入「无法解析」');
    assert.match(sess, /另跳过 1 行无法解析/, 'JSON 字符串行可解析但不渲染不计，非 JSON 行计 malformed');
    assert.ok(sess.includes('blob/claude-sessions/request/issue-35/200/-home-repo-docs/main-200.jsonl'), '分支原文链接');

    const side = readFileSync(path.join(out, 'request/issue-35/200/-side-project/side.html'), 'utf8');
    assert.match(side, /子代理会话/);

    // 空态：空目录 → 单页空态
    const emptyOut = path.join(out, '..', 'sessv-empty-out');
    const r2 = buildViewer({ src: path.join(src, 'request'), out: emptyOut, log: () => {} });
    assert.equal(r2.empty, true);
    const emptyHtml = readFileSync(path.join(emptyOut, 'index.html'), 'utf8');
    assert.match(emptyHtml, /还没有任何会话归档/);
    rmSync(emptyOut, { recursive: true, force: true });
  } finally {
    rmSync(src, { recursive: true, force: true });
    rmSync(out, { recursive: true, force: true });
  }
});

test('buildViewer：maxRuns 只渲染最近 N 个 run，其余走分支链接；maxHtmlBytes 截断并注明', () => {
  const src = mkdtempSync(path.join(tmpdir(), 'sessv-cap-'));
  const out = mkdtempSync(path.join(tmpdir(), 'sessv-capout-'));
  try {
    fixtureTree(src, { workflows: ['request'], runs: 3 });
    const r = buildViewer({ src, out, maxRuns: 1, log: () => {} });
    assert.equal(r.renderedRuns, 1, '只渲染最近 1 个 run');
    assert.ok(!existsSync(path.join(out, 'request/issue-35/100/index.html')), '老 run 无 run 页');
    const list = readFileSync(path.join(out, 'index.html'), 'utf8');
    assert.ok(list.includes('issue-35/100'), '老 run 仍在列表');
    assert.ok(list.includes('tree/claude-sessions/request/issue-35/100'), '老 run 走分支链接');

    // 会话页预算：预算压到极小 → 截断说明出现
    const tight = mkdtempSync(path.join(tmpdir(), 'sessv-tight-'));
    try {
      const r2 = buildViewer({ src, out: tight, maxRuns: 1, maxHtmlBytes: 600, log: () => {} });
      assert.equal(r2.sessions > 0, true);
      const sess = readFileSync(path.join(tight, 'request/issue-35/300/-home-repo-docs/main-300.html'), 'utf8');
      assert.match(sess, /仅渲染 \d+\/\d+ 条消息/, '截断说明必须出现');
    } finally {
      rmSync(tight, { recursive: true, force: true });
    }
  } finally {
    rmSync(src, { recursive: true, force: true });
    rmSync(out, { recursive: true, force: true });
  }
});

// ---------- CLI 端到端：真 git 分支抽取（archive 产分支 → viewer 抽取渲染） ----------

function runCli(args) {
  return execFileSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
}

test('CLI build：从 claude-sessions 分支 git 抽取渲染；分支缺失出空态页退出 0', () => {
  const remote = mkdtempSync(path.join(tmpdir(), 'sessv-remote-'));
  execFileSync('git', ['init', '-q', '--bare', remote]);
  const repo = mkdtempSync(path.join(tmpdir(), 'sessv-repo-'));
  const src = mkdtempSync(path.join(tmpdir(), 'sessv-archsrc-'));
  const archiveScript = new URL('./session-archive.mjs', import.meta.url).pathname;
  try {
    execFileSync('git', ['init', '-q', repo]);
    execFileSync('git', ['-C', repo, 'remote', 'add', 'origin', remote]);
    // 用 session-archive 真实产一条归档（propose 一 run）
    mkdirSync(path.join(src, '-home-repo-docs'));
    writeFileSync(path.join(src, '-home-repo-docs', 'real-session.jsonl'), fixtureLines({ prompt: '端到端提示' }));
    execFileSync(process.execPath, [archiveScript, 'archive', '--src', src, '--workdir', repo, '--workflow', 'request', '--issue', '35', '--run-id', '900', '--phase', 'propose'], { encoding: 'utf8' });

    const out = mkdtempSync(path.join(tmpdir(), 'sessv-e2eout-'));
    try {
      const j = JSON.parse(runCli(['build', '--out', out, '--workdir', repo]).trim().split('\n').at(-1));
      assert.equal(j.empty, false);
      assert.equal(j.workflows, 1);
      assert.equal(j.renderedRuns, 1);
      const list = readFileSync(path.join(out, 'index.html'), 'utf8');
      assert.match(list, /run 900|900/);
      assert.ok(existsSync(path.join(out, 'request/issue-35/900/index.html')), 'run 页由分支抽取渲染');
      assert.ok(existsSync(path.join(out, 'request/issue-35/900/-home-repo-docs/real-session.html')), '会话页由分支抽取渲染');
      const sess = readFileSync(path.join(out, 'request/issue-35/900/-home-repo-docs/real-session.html'), 'utf8');
      assert.match(sess, /端到端提示/);
    } finally {
      rmSync(out, { recursive: true, force: true });
    }

    // extractBranchTree 直接调用：临时目录清理责任在调用方（CLI 内已清）
    const t = extractBranchTree({ workdir: repo, maxRuns: 5 });
    assert.ok(t && t.src);
    assert.ok(existsSync(path.join(t.src, 'request', 'index.json')));
    rmSync(t.src, { recursive: true, force: true });

    // 分支缺失：空态页 + 退出 0
    const bare = mkdtempSync(path.join(tmpdir(), 'sessv-bare-'));
    const out2 = mkdtempSync(path.join(tmpdir(), 'sessv-emptyout-'));
    try {
      execFileSync('git', ['init', '-q', bare]);
      const o = runCli(['build', '--out', out2, '--workdir', bare]);
      assert.match(o.trim().split('\n')[0], /空态页/);
      assert.match(readFileSync(path.join(out2, 'index.html'), 'utf8'), /还没有任何会话归档/);
    } finally {
      rmSync(bare, { recursive: true, force: true });
      rmSync(out2, { recursive: true, force: true });
    }
  } finally {
    rmSync(remote, { recursive: true, force: true });
    rmSync(repo, { recursive: true, force: true });
    rmSync(src, { recursive: true, force: true });
  }
});

test('CLI build：大体量归档（>1MB）照常抽取渲染——git archive 必须落盘不走管道（2026-12-28 线上空态事故回归）', () => {
  const remote = mkdtempSync(path.join(tmpdir(), 'sessv-big-remote-'));
  execFileSync('git', ['init', '-q', '--bare', remote]);
  const repo = mkdtempSync(path.join(tmpdir(), 'sessv-big-repo-'));
  const src = mkdtempSync(path.join(tmpdir(), 'sessv-big-src-'));
  const archiveScript = new URL('./session-archive.mjs', import.meta.url).pathname;
  try {
    execFileSync('git', ['init', '-q', repo]);
    execFileSync('git', ['-C', repo, 'remote', 'add', 'origin', remote]);
    // 单条会话 >1MB（旧实现管道 maxBuffer=1MB 必杀，表现为恒空态页）
    mkdirSync(path.join(src, '-home-repo-docs'));
    const huge = 'x'.repeat(2 * 1024 * 1024);
    writeFileSync(
      path.join(src, '-home-repo-docs', 'big-session.jsonl'),
      JSON.stringify({ type: 'assistant', sessionId: '1' }) + '\n' +
        JSON.stringify({ type: 'user', sessionId: '1', message: { content: huge } }) + '\n',
    );
    execFileSync(process.execPath, [archiveScript, 'archive', '--src', src, '--workdir', repo, '--workflow', 'request', '--issue', '35', '--run-id', '950', '--phase', 'execute'], { encoding: 'utf8' });

    const out = mkdtempSync(path.join(tmpdir(), 'sessv-bigout-'));
    try {
      const j = JSON.parse(runCli(['build', '--out', out, '--workdir', repo]).trim().split('\n').at(-1));
      assert.equal(j.empty, false, '>1MB 归档必须渲染成功（不能落空态）');
      assert.equal(j.renderedRuns, 1);
      const sess = readFileSync(path.join(out, 'request/issue-35/950/-home-repo-docs/big-session.html'), 'utf8');
      assert.match(sess, /截断，完整内容见分支原始 JSONL/, '2MB 单条消息被块级 cap 截断并注明');
      assert.match(sess, /共 1 条消息/, '块级截断不算页级截断（rendered == total；无消息体 assistant 行不计入）');
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  } finally {
    rmSync(remote, { recursive: true, force: true });
    rmSync(repo, { recursive: true, force: true });
    rmSync(src, { recursive: true, force: true });
  }
});

test('live.html 运行时冒烟：stub DOM/fetch 驱动页面 IIFE——列表/run 视图与消息渲染语义', async () => {
  const src = mkdtempSync(path.join(tmpdir(), 'sessv-livesrc-'));
  const out = mkdtempSync(path.join(tmpdir(), 'sessv-liveout-'));
  try {
    fixtureTree(src, { workflows: ['request'], runs: 1 });
    buildViewer({ src, out, log: () => {} });
    const live = readFileSync(path.join(out, 'live.html'), 'utf8');
    const appSrc = [...live.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).at(-1);

    // stub DOM / location / history / fetch（索引：request 一条 + translate 404；会话 JSONL 用 fixture）
    const els = {};
    const fetchedUrls = [];
    const bodyKids = [];
    const scrollHandlers = [];
    const makeEl = () => ({ innerHTML: '', textContent: '', listeners: {}, addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }, offsetTop: 100000, querySelectorAll() { return []; }, insertAdjacentHTML(_pos, html) { this.innerHTML += html; }, appendChild(el) { (this.kids ||= []).push(el); return el; } });
    let hashHandler = null;
    const location = { hash: '' };
    let replacedUrl = '';
    const entry = { workflow: 'request', issue: 35, runId: '200', phase: 'execute', archivedAt: '2026-12-28T11:00:00Z', sessionCount: 1, firstPrompt: '实时提示词', sessions: [{ projectKey: '-home-repo-docs', file: 'main-200.jsonl', bytes: 2048, kind: 'main', mtimeMs: 1798474600002, firstPrompt: '实时提示词' }], skipped: [] };
    const docBody = makeEl();
    els['to-top'] = null; // ensureTopBtn 的存在性检查依赖 getElementById 返回 null
    global.document = {
      getElementById: (id) => (id in els ? els[id] : (els[id] = makeEl())),
      createElement: () => makeEl(),
      body: docBody,
      appendChild(el) { bodyKids.push(el); },
      querySelectorAll: () => [],
      documentElement: { scrollTop: 0 },
    };
    global.window = {
      addEventListener(t, f) { if (t === 'hashchange') hashHandler = f; else if (t === 'scroll') scrollHandlers.push(f); },
      pageYOffset: 0, innerHeight: 1000, scrollTo(x, y) { this._scrolled = [x, y]; },
    };
    global.history = { replaceState(a, b, u) { replacedUrl = u; } };
    global.location = location;
    global.fetch = (url) => {
      const u = String(url);
      fetchedUrls.push(u);
      if (u.endsWith('/request/index.json')) return Promise.resolve({ ok: true, json: () => Promise.resolve([entry]) });
      if (u.endsWith('/index.json')) return Promise.resolve({ ok: false, status: 404 });
      return Promise.resolve({ ok: true, text: () => Promise.resolve(fixtureLines({ prompt: '实时提示词', rich: true })) });
    };
    new Function(appSrc)(); // IIFE 立即 render()：hash 空 → 列表视图
    await new Promise((r) => setTimeout(r, 20));
    const listHtml = els.app.innerHTML;
    assert.match(listHtml, /CI Claude 会话（实时）/, '列表标题（实时版）');
    assert.match(listHtml, /（1 个 run）/, 'request 索引渲染');
    assert.match(listHtml, /实时提示词/, 'firstPrompt 展示');
    assert.match(listHtml, /href="#request\/issue-35\/200"/, 'run 深链');

    // 深链进 run 视图：会话清单（href 深链）+ 自动加载主会话（地址栏 replaceState 成会话 URL）
    location.hash = '#request/issue-35/200';
    await hashHandler();
    await new Promise((r) => setTimeout(r, 30));
    const runHtml = els.app.innerHTML;
    assert.match(runHtml, /run 200/, 'run 标题');
    assert.match(runHtml, /主会话/, '会话清单徽章');
    assert.match(runHtml, /<th>更新<\/th>/, '更新列');
    assert.match(runHtml, /实时提示词/, '会话 firstPrompt');
    assert.match(runHtml, /href="#request\/issue-35\/200\/-home-repo-docs\/main-200"/, '会话级 hash 深链');
    assert.ok(!runHtml.includes('issue-issue-'), 'run 视图不出现重复 issue- 前缀（2026-12-30 JSONL 拉取失败根因）');

    // run 级 URL 自动落到具体会话：replaceState 成主会话深链 + 主会话内容自动装载
    const sessView = els['sess-view'];
    assert.ok(sessView, 'run 视图带 sess-view 容器');
    assert.equal(replacedUrl, '#request/issue-35/200/-home-repo-docs/main-200', '地址栏已 replaceState 成具体会话 URL');
    await new Promise((r) => setTimeout(r, 30));
    const sessHtml = sessView.innerHTML;
    assert.match(sessHtml, /主会话<\/span>/, '会话页头部');
    assert.match(sessHtml, /-home-repo-docs/, '项目目录');
    const sessBlocks = els['vblocks'].innerHTML;
    assert.match(sessBlocks, /class="msg user"/, '主会话自动装载（用户气泡）');
    assert.match(sessBlocks, /工具调用 · Bash/, '工具折叠渲染');
    assert.match(sessBlocks, /结论：一切正常/, '文本块渲染');
    const jsonlUrl = fetchedUrls.find((u) => u.endsWith('.jsonl'));
    assert.equal(
      jsonlUrl,
      'https://raw.githubusercontent.com/lif3ng-vibe/docs-cn/claude-sessions/request/issue-35/200/-home-repo-docs/main-200.jsonl',
      'JSONL 拉取 URL 形态正确（不带 issue-issue- 重复前缀）',
    );

    // 消息类型筛选（issue #35 修改）：多选（全部 + 任意多个类型，并集显示）、chips 带计数
    const ftBar = els['ft-bar'];
    assert.ok(ftBar, '筛选条容器就位');
    assert.match(ftBar.innerHTML, /全部 6/, '「全部」chip 带计数');
    assert.match(ftBar.innerHTML, /工具调用 1/, '各类型 chip 带计数');
    const mount = global.window.__sess.mount();
    assert.ok(mount && mount.setFilter, '滚动/筛选控制器句柄');
    assert.ok((ftBar.listeners.click || []).length >= 1, 'chips 点击事件已绑定（2026-12-31「点击无筛选作用」根因回归）');
    assert.match(live, /\.ft-bar \{ position: sticky/, '筛选条吸顶');

    mount.setFilter('user');
    await new Promise((r) => setTimeout(r, 10));
    assert.deepEqual(mount.selected(), ['user']);
    assert.match(els['vblocks'].innerHTML, /class="msg user"/, '选中「用户」显示用户气泡');
    assert.ok(!els['vblocks'].innerHTML.includes('工具调用 · Bash'), '未选类型不显示');

    mount.setFilter('tool-use');
    await new Promise((r) => setTimeout(r, 10));
    assert.deepEqual(mount.selected(), ['user', 'tool-use'], '任意多选');
    assert.match(els['vblocks'].innerHTML, /class="msg user"/, '多选并集：用户气泡保留');
    assert.match(els['vblocks'].innerHTML, /工具调用 · Bash/, '多选并集：工具块显示');

    mount.setFilter('user');
    await new Promise((r) => setTimeout(r, 10));
    assert.deepEqual(mount.selected(), ['tool-use'], '再点一次取消选中');
    assert.ok(!els['vblocks'].innerHTML.includes('class="msg user"'), '取消后用户气泡消失');
    assert.match(els['vblocks'].innerHTML, /工具调用 · Bash/, '仍选中的类型保留');

    mount.setFilter('all');
    await new Promise((r) => setTimeout(r, 10));
    assert.deepEqual(mount.selected(), [], '「全部」清空选择');
    assert.match(els['vblocks'].innerHTML, /class="msg user"/, '全部：用户气泡恢复');
    assert.match(els['vblocks'].innerHTML, /工具调用 · Bash/, '全部：工具块恢复');
    assert.match(els['ft-bar'].innerHTML, /class="ft-chip on" data-ft="all"/, '「全部」chip 激活态');

    // 回到顶部按钮（issue #35 修改）：滚动超一屏出现、点击回顶
    const toTop = (docBody.kids || bodyKids).filter((el) => el.id === 'to-top')[0];
    assert.ok(toTop, '回顶按钮已挂到 body');
    assert.equal(toTop.hidden, true, '初始隐藏');
    global.window.pageYOffset = 5000;
    for (const f of scrollHandlers) f();
    assert.equal(toTop.hidden, false, '滚动超一屏显示');
    toTop.listeners.click[0]();
    assert.deepEqual(global.window._scrolled, [0, 0], '点击回顶 scrollTo(0,0)');
    global.window.pageYOffset = 0;
    for (const f of scrollHandlers) f();
    assert.equal(toTop.hidden, true, '回到顶部后隐藏');

    // 消息渲染语义（renderEntry 移植版）：气泡/折叠/转义/时区
    const dbg = global.window.__sess;
    const userHtml = dbg.renderEntry({ type: 'user', timestamp: '2026-12-28T11:00:00Z', message: { content: '<b>加粗？</b>' } });
    assert.match(userHtml, /class="msg user"/);
    assert.ok(userHtml.includes('&lt;b&gt;加粗？&lt;/b&gt;'), '内容转义');
    assert.ok(userHtml.includes('2026-12-28') && !userHtml.includes('UTC</time>'), '时间按访问者时区直出（title 才有 UTC）');
    const toolHtml = dbg.renderEntry({ type: 'assistant', message: { content: [{ type: 'thinking', thinking: '内心戏' }, { type: 'tool_use', name: 'Bash', input: { command: 'git push' } }, { type: 'text', text: '结论' }] } });
    assert.match(toolHtml, /思考/);
    assert.match(toolHtml, /工具调用 · Bash/);
    assert.match(toolHtml, /结论/);
    assert.equal(dbg.renderEntry({ type: 'assistant', sessionId: 'x' }), null);
  } finally {
    rmSync(src, { recursive: true, force: true });
    rmSync(out, { recursive: true, force: true });
  }
});

test('live.html 会话级深链 + 虚拟滚动：5 段 hash 直达指定 JSONL、初始 CHUNK 增量、滚动加载补全', async () => {
  const src = mkdtempSync(path.join(tmpdir(), 'sessv-vsrc-'));
  const out = mkdtempSync(path.join(tmpdir(), 'sessv-vout-'));
  try {
    fixtureTree(src, { workflows: ['request'], runs: 1 });
    buildViewer({ src, out, log: () => {} });
    const live = readFileSync(path.join(out, 'live.html'), 'utf8');
    const appSrc = [...live.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).at(-1);

    const els = {};
    const fetchedUrls = [];
    const bodyKids = [];
    const makeEl = () => ({ innerHTML: '', textContent: '', listeners: {}, addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }, offsetTop: 100000, querySelectorAll() { return []; }, insertAdjacentHTML(_pos, html) { this.innerHTML += html; } });
    const location = { hash: '' };
    const scrollHandlers = [];
    const entry = { workflow: 'request', issue: 35, runId: '200', phase: 'execute', archivedAt: '2026-12-28T11:00:00Z', sessionCount: 2, firstPrompt: '实时提示词', sessions: [
      { projectKey: '-home-repo-docs', file: 'main-200.jsonl', bytes: 2048, kind: 'main', mtimeMs: 1798474600002, firstPrompt: '实时提示词' },
      { projectKey: '-side-project', file: 'side.jsonl', bytes: 512, kind: 'sidechain', mtimeMs: 1798474700002, firstPrompt: '子代理任务' },
    ], skipped: [] };
    global.document = {
      getElementById: (id) => (id in els ? els[id] : (els[id] = makeEl())),
      createElement: () => makeEl(),
      body: { appendChild(el) { bodyKids.push(el); } },
      appendChild(el) { bodyKids.push(el); },
      querySelectorAll: () => [],
      documentElement: { scrollTop: 0 },
    };
    global.window = { addEventListener(t, f) { if (t === 'scroll') scrollHandlers.push(f); }, pageYOffset: 0, innerHeight: 1000 };
    global.history = { replaceState() {} };
    global.location = location;
    global.fetch = (url) => {
      const u = String(url);
      fetchedUrls.push(u);
      if (u.endsWith('/request/index.json')) return Promise.resolve({ ok: true, json: () => Promise.resolve([entry]) });
      if (u.endsWith('/index.json')) return Promise.resolve({ ok: false, status: 404 });
      if (u.endsWith('/-home-repo-docs/main-200.jsonl')) {
        const lines = Array.from({ length: 300 }, (_, i) => JSON.stringify({ type: 'user', timestamp: '2026-12-28T11:00:00Z', message: { content: '第 ' + i + ' 条消息' } }));
        return Promise.resolve({ ok: true, text: () => Promise.resolve(lines.join('\n') + '\n') });
      }
      return Promise.resolve({ ok: true, text: () => Promise.resolve(fixtureLines({ prompt: '子代理任务', sidechain: true })) });
    };

    // 会话级 5 段 hash 直达：不落 run 视图，直接拉取指定 JSONL 渲染
    location.hash = '#request/issue-35/200/-side-project/side';
    new Function(appSrc)();
    await new Promise((r) => setTimeout(r, 30));
    const appHtml = els.app.innerHTML;
    assert.match(appHtml, /<h1>side<\/h1>/, '会话页标题');
    assert.match(appHtml, /chips-bar/, '会话切换条（同 run 全部会话）');
    assert.match(appHtml, /子代理 side/, '切换条含子代理项');
    assert.ok((els['ft-bar'].listeners.click || []).length >= 1, '筛选条点击委托已绑定');
    const sideUrl = fetchedUrls.find((u) => u.endsWith('.jsonl'));
    assert.equal(
      sideUrl,
      'https://raw.githubusercontent.com/lif3ng-vibe/docs-cn/claude-sessions/request/issue-35/200/-side-project/side.jsonl',
      '会话级深链按 URL 拉取指定 JSONL',
    );

    // 虚拟滚动：300 条消息的会话 → 初始只渲染 CHUNK（80）条，滚动近底部增量补全
    location.hash = '#request/issue-35/200/-home-repo-docs/main-200';
    els['vblocks'] = undefined; els['vprog'] = undefined; els['vsentinel'] = undefined;
    delete els['vblocks']; delete els['vprog']; delete els['vsentinel'];
    window.__sess.render();
    await new Promise((r) => setTimeout(r, 30));
    const vblocks = els['vblocks'];
    const vprog = els['vprog'];
    const vsentinel = els['vsentinel'];
    assert.ok(vblocks && vprog && vsentinel, '虚拟滚动容器就位');
    const initialCount = (vblocks.innerHTML.match(/class="msg user"/g) || []).length;
    assert.equal(initialCount, 80, `初始只渲染 ${80} 条（CHUNK），实际 ${initialCount}`);
    assert.match(vprog.textContent, /已渲染 80\/300 条消息/, '进度注记');
    assert.match(vprog.textContent, /向下滚动加载更多/, '虚拟滚动提示');

    // 滚动近底部（stub offsetTop → 0）→ scroll 事件增量补全到全量
    vsentinel.offsetTop = 0;
    for (const f of scrollHandlers) f();
    await new Promise((r) => setTimeout(r, 120));
    const finalCount = (vblocks.innerHTML.match(/class="msg user"/g) || []).length;
    assert.equal(finalCount, 300, `滚动加载后补全到全量 300 条，实际 ${finalCount}`);
    assert.match(vprog.textContent, /共 300 条消息/, '终态进度');
  } finally {
    rmSync(src, { recursive: true, force: true });
    rmSync(out, { recursive: true, force: true });
  }
});

test('CLI build：缺 --out 退 2', () => {
  let code = 0;
  let threw = false;
  try {
    execFileSync(process.execPath, [SCRIPT, 'build'], { encoding: 'utf8' });
  } catch (e) {
    threw = true;
    code = e.status;
  }
  assert.equal(threw, true);
  assert.equal(code, 2);
});
