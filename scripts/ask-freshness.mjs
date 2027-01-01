#!/usr/bin/env node
// ask-on-issue 管线的新鲜度检测（issue #50 方案2）：
//   每次问答 run 的回答首行嵌机器标记 <!-- ask:base=<master sha> -->（HTML 注释不渲染，
//   request-proposal 同款先例）；追问 run 在门禁里从 issue 评论解析出上次回答的 base sha
//   传入本脚本，与检出的最新 master 对比产出四态判定，并把注入 claude prompt 的笔记 /
//   变更摘要写到 out-dir。机械 diff 归 workflow（本脚本），「逻辑是否变化」的判断归
//   claude（对照 summary 重读受影响文件后再作答）。
//
//   四态：
//     first    —— 无可用 base（首问，或线程还没有含 marker 的回答）：全量分析作答
//     same     —— base == master HEAD：master 未前进，注明与上次回答同一版本
//     advanced —— base 是 HEAD 祖先且不等：master 前进，产出 base..HEAD 的
//                 git log --oneline（≤ maxLog 行）+ git diff --stat（≤ maxStat 行）摘要
//     stale    —— base 对象不存在 / 不是 HEAD 祖先 / marker sha 格式非法
//                 （force-push 重写等罕见形态）：回落全量重析并注明
//
//   纯 Node 无依赖；git 只走本地只读子进程（fetch --unshallow 由 workflow 步先行完成——
//   脚本保持零网络，单测用临时 git 仓库 fixture 即可跑）。分类绝不抛错挡问答：git 失败
//   一律回落 stale/first，最坏退化全量重析。CLI 与库一体供 node --test。
//
// 用法：
//   node scripts/ask-freshness.mjs --base <sha|空> [--workdir <仓库>] [--out-dir .ask-state]
//        [--ref origin/master] [--max-log 80] [--max-stat 100]
// stdout（GITHUB_ENV 可直接追加）：FRESH_STATE / HEAD_SHA / BASE_SHA / STATE_REASON 各一行

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const STATES = ['first', 'same', 'advanced', 'stale'];
// marker 里允许的 sha 形态：7-40 位十六进制（回答契约要求完整 40 位，短形态容忍手工补测）
const SHA_RE = /^[0-9a-f]{7,40}$/;

/** git 只读查询：{ ok, out }——失败/超时一律 ok:false，不抛错 */
function git(args, workdir) {
  const r = spawnSync('git', args, { cwd: workdir, encoding: 'utf8', timeout: 60000 });
  const ok = r.status === 0 && !r.error;
  return { ok, out: String(r.stdout || '').trim() };
}

/**
 * 四态判定（纯函数）。exists = base 对象在 git 库中存在；isAncestor = base 是 head 祖先。
 * @returns {{state: string, reason: string}}
 */
export function pickState({ base, head, exists, isAncestor }) {
  if (!base) {
    return { state: 'first', reason: '线程尚无含 ask:base= 标记的回答（首问）——全量分析作答' };
  }
  if (!SHA_RE.test(base)) {
    return { state: 'stale', reason: `上次回答 marker 的 sha「${base}」格式非法——marker 不可用，回落全量重析并注明` };
  }
  if (!exists) {
    return { state: 'stale', reason: `上次回答 base ${base} 在本地 git 对象库中不存在（浅克隆未补全或 force-push 移除）——回落全量重析并注明` };
  }
  if (!isAncestor) {
    return { state: 'stale', reason: `上次回答 base ${base} 不是当前 master 祖先（force-push 重写等罕见形态）——回落全量重析并注明` };
  }
  if (base === head) {
    return { state: 'same', reason: 'master 未前进（base 与 HEAD 一致）——基于与上次回答相同的版本作答' };
  }
  return { state: 'advanced', reason: `master 已前进（base ${base} → HEAD ${head}）——对照变更摘要重读受影响文件后再作答` };
}

/**
 * 组装注入 claude prompt 的新鲜度笔记（四态共用骨架 + 按态追加指引）。
 */
export function buildNotes({ state, reason, base, head }) {
  const lines = [
    `- 本次作答基线 = master HEAD：\`${head}\``,
    `- 新鲜度判定 FRESH_STATE=${state} —— ${reason}`,
  ];
  if (state === 'advanced') {
    lines.push(`- 上次回答 base：\`${base}\`。下方「变更摘要」是机械 diff——「逻辑是否变化」的判断归你：对照摘要**重读受影响的文件/模块**后再作答，回答里明确说明哪些既有结论因哪些提交失效、哪些仍然成立。`);
  }
  if (state === 'same') {
    lines.push('- 回答里注明「基于与上次回答相同的 master 版本」，重点回答用户新问题本身。');
  }
  if (state === 'stale') {
    lines.push('- 回答里注明上次回答的 base 已失效、本次已回落全量重析。');
  }
  if (state === 'first') {
    lines.push('- 首问：直接全量分析作答。');
  }
  return lines.join('\n') + '\n';
}

/** 截断行数保数组：超限取前 max-1 行 + 省略提示（末行摘要行由调用方单独保留） */
function capLines(text, max, note) {
  const lines = String(text ?? '').split('\n').filter((l) => l.length > 0);
  if (lines.length <= max) return { lines, count: lines.length, truncated: false };
  return { lines: [...lines.slice(0, max - 1), note], count: lines.length, truncated: true };
}

/**
 * 组装 advanced 态的变更摘要 Markdown（git log --oneline + git diff --stat，均封顶截断）。
 * @param {{base: string, head: string, log: string, stat: string, maxLog: number, maxStat: number}} i
 */
export function buildSummary({ base, head, log, stat, maxLog = 80, maxStat = 100 }) {
  const commits = capLines(log, maxLog, `…（截断，共 ${capLines(log, Number.MAX_SAFE_INTEGER, '').count} 个提交）`);
  const lines = [
    `### master 自上次回答以来前进了 ${commits.count} 个提交（\`${base}\` → \`${head}\`）`,
    '',
    '提交清单（`git log --oneline base..HEAD`）：',
    '',
    '```',
    ...commits.lines,
    '```',
    '',
    '文件级变更（`git diff --stat base..HEAD`）：',
    '',
    '```',
  ];
  // --stat 的最后一行是「N files changed, …」汇总——截断时也要保留
  const statLines = String(stat ?? '').split('\n').filter((l) => l.length > 0);
  const statTail = statLines.length > 0 ? statLines[statLines.length - 1] : '';
  const body = statLines.slice(0, -1).join('\n');
  const capped = capLines(body, maxStat - 1, '…（文件过多已截断）');
  lines.push(...capped.lines);
  if (capped.truncated && statTail) lines.push(`…（共 ${statLines.length - 1} 个文件，已截断）`);
  if (statTail) lines.push(statTail);
  lines.push('```', '');
  return lines.join('\n');
}

export function parseArgs(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i]?.startsWith('--') || argv[i + 1] === undefined) {
      console.error('用法：--base <sha|空> [--workdir <仓库>] [--out-dir .ask-state] [--ref origin/master] [--max-log 80] [--max-stat 100]（参数均须成对）');
      process.exit(2);
    }
    a[argv[i].slice(2)] = argv[i + 1];
  }
  return a;
}

/**
 * 主流程：分类 → 写 freshness-notes.md（四态都写）/ changes-summary.md（advanced 才写）→
 * stdout 输出 GITHUB_ENV 行。任何 git 失败都回落，绝不抛错（问答管线不被新鲜度检测挡住）。
 * @returns {{state: string, reason: string, head: string, base: string, files: string[]}}
 */
export function run({ base = '', workdir = process.cwd(), outDir = '.ask-state', ref = 'origin/master', maxLog = 80, maxStat = 100 }) {
  const head = git(['rev-parse', ref], workdir).out;
  if (!/^[0-9a-f]{7,40}$/.test(head)) {
    // 检出的 git 树异常（未 checkout 等）——按 stale 处理，笔记说明环境问题
    const reason = `无法解析 ${ref} 的 HEAD（git 树异常）——回落全量重析并注明`;
    const notes = buildNotes({ state: 'stale', reason, base: '', head: 'unknown' });
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'freshness-notes.md'), notes);
    return { state: 'stale', reason, head: 'unknown', base: '', files: ['freshness-notes.md'] };
  }
  const baseNorm = String(base || '').trim().toLowerCase();
  let exists = false;
  let isAncestor = false;
  if (baseNorm) {
    exists = git(['cat-file', '-e', `${baseNorm}^{commit}`], workdir).ok;
    if (exists) {
      isAncestor = git(['merge-base', '--is-ancestor', baseNorm, head], workdir).ok;
    }
  }
  let log = '';
  let stat = '';
  if (baseNorm && exists && isAncestor && baseNorm !== head) {
    log = git(['log', '--oneline', '--decorate=no', `${baseNorm}..${head}`], workdir).out;
    stat = git(['diff', '--stat', `${baseNorm}..${head}`], workdir).out;
  }
  const verdict = pickState({ base: baseNorm, head, exists, isAncestor });
  fs.mkdirSync(outDir, { recursive: true });
  const files = [];
  fs.writeFileSync(path.join(outDir, 'freshness-notes.md'), buildNotes({ ...verdict, base: baseNorm, head }));
  files.push('freshness-notes.md');
  if (verdict.state === 'advanced') {
    fs.writeFileSync(path.join(outDir, 'changes-summary.md'), buildSummary({ base: baseNorm, head, log, stat, maxLog, maxStat }));
    files.push('changes-summary.md');
  }
  return { ...verdict, head, base: baseNorm, files };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const a = parseArgs(process.argv.slice(2));
  const r = run({
    base: a.base || '',
    workdir: a.workdir || process.cwd(),
    outDir: a['out-dir'] || '.ask-state',
    ref: a.ref || 'origin/master',
    maxLog: a['max-log'] ? Number(a['max-log']) : 80,
    maxStat: a['max-stat'] ? Number(a['max-stat']) : 100,
  });
  console.error(`[ask-freshness] state=${r.state} head=${r.head.slice(0, 10)} base=${r.base || '无'} files=${r.files.join(',')}`);
  // GITHUB_ENV 可直接追加的行（STATE_REASON 单行，含空格合法）
  process.stdout.write(`FRESH_STATE=${r.state}\nHEAD_SHA=${r.head}\nBASE_SHA=${r.base}\nSTATE_REASON=${r.reason}\n`);
}
