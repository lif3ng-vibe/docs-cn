import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixCommentLinks, countGluedLinks, findFirstGlueIndex } from './fix-comment-links.mjs';
import { selectComments } from './comment-link-audit.mjs';

// ---- 引擎：修复（用例取自 issue #28 存量实锤的原文行）----

test('修复：增量同步模板粘连（实锤 c7644099212 原行）', () => {
  const line =
    '已自动合并进 master ✅ deploy-pages 部署已触发，几分钟后上线 https://lif3ng-vibe.github.io/docs-cn/impeccable-mirror/（本次为增量同步，仅变更页受影响）。部署验证通过后将自动打上 `synced` 标签。';
  const { text, fixes } = fixCommentLinks(line);
  assert.equal(fixes.length, 1);
  assert.equal(
    text,
    '已自动合并进 master ✅ deploy-pages 部署已触发，几分钟后上线 https://lif3ng-vibe.github.io/docs-cn/impeccable-mirror/ （本次为增量同步，仅变更页受影响）。部署验证通过后将自动打上 `synced` 标签。',
  );
});

test('修复：新站冷同步模板粘连（实锤 c7607564403 原行）', () => {
  const line =
    '已自动合并进 master ✅ deploy-pages 部署已触发，几分钟后上线 https://lif3ng-vibe.github.io/docs-cn/gpui/（新站首轮冷同步可能要 20 分钟）。部署验证通过后将自动打上 `deployed` 标签，并继续进行 docs-compare 对照登记（若 PAT 无 docs-compare 权限则回帖指引后跳过、留本地做）。';
  const { text, fixes } = fixCommentLinks(line);
  assert.equal(fixes.length, 1);
  assert.ok(text.includes('https://lif3ng-vibe.github.io/docs-cn/gpui/ （新站首轮冷同步可能要 20 分钟）。'));
});

test('修复：全角括号包裹 URL（实锤 c7161634719 原行）', () => {
  const line =
    '翻译完成 ✅ 阶段 A+B+C 已交付：**PR #2**，请 review 后合并（合并即触发部署上线 https://lif3ng-vibe.github.io/docs-cn/cli-anything/）。';
  const { text, fixes } = fixCommentLinks(line);
  assert.equal(fixes.length, 1);
  assert.equal(
    text,
    '翻译完成 ✅ 阶段 A+B+C 已交付：**PR #2**，请 review 后合并（合并即触发部署上线 https://lif3ng-vibe.github.io/docs-cn/cli-anything/ ）。',
  );
});

test('修复：URL 直接接句号', () => {
  const { text, fixes } = fixCommentLinks('上线 https://example.com/foo。');
  assert.equal(fixes.length, 1);
  assert.equal(text, '上线 https://example.com/foo 。');
});

test('修复：www. 裸链接尾粘连', () => {
  const { text, fixes } = fixCommentLinks('官网 www.example.com/docs（中文）上线。');
  assert.equal(fixes.length, 1);
  assert.equal(text, '官网 www.example.com/docs （中文）上线。');
});

test('修复：CJK 字母路径 + 全角标点粘连——URL 非 ASCII 字母部分保留（实锤形态 c7666597568 的去代码变体）', () => {
  const { text, fixes } = fixCommentLinks('详见 https://zh.wikipedia.org/wiki/软件测试，再补充。');
  assert.equal(fixes.length, 1);
  assert.equal(text, '详见 https://zh.wikipedia.org/wiki/软件测试 ，再补充。');
});

test('修复：query 串内层 URL 不被单独处理，只切外层 token 尾部', () => {
  const { text, fixes } = fixCommentLinks('访问 https://a.example.com/r?url=https://b.example.com/x（注） 完成。');
  assert.equal(fixes.length, 1);
  assert.equal(text, '访问 https://a.example.com/r?url=https://b.example.com/x （注） 完成。');
});

test('修复：一条评论多处粘连各自切分', () => {
  const body =
    '上线 https://a.example.com/x/（本次为增量同步）。\n\n另见 https://b.example.com/y/（新站首轮冷同步可能要 20 分钟）。';
  const { text, fixes } = fixCommentLinks(body);
  assert.equal(fixes.length, 2);
  assert.ok(text.includes('https://a.example.com/x/ （本次为增量同步）。'));
  assert.ok(text.includes('https://b.example.com/y/ （新站首轮冷同步可能要 20 分钟）。'));
});

test('修复：粘连段后的 emoji 与正文原样保留', () => {
  const { text, fixes } = fixCommentLinks('上线 https://example.com/foo/（本次为增量同步，仅变更页受影响）。部署就绪后基线已推进，下次检查该站应转 ✅。');
  assert.equal(fixes.length, 1);
  assert.ok(text.endsWith('下次检查该站应转 ✅。'));
});

// ---- 引擎：语境豁免（一律不动）----

test('豁免：行内代码包裹的 URL（实锤 c7666597568 原行）', () => {
  const line =
    '另请示：sites.json 的 orca `orig` 是否随域名迁移一并更新为 `https://orca.dev/docs`（该字段归 workflow 维护，我不擅动）。';
  const { fixes } = fixCommentLinks(line);
  assert.equal(fixes.length, 0);
});

test('豁免：围栏代码块内的 URL（实锤 c7161503327 的日志尾巴形态）', () => {
  const body = [
    '过程与边界：',
    '',
    '<details><summary>日志末尾（点击展开）</summary>',
    '',
    '```',
    '硬性边界全程遵守：只推 `translate/cli-anything`、未建 PR。上线 https://lif3ng-vibe.github.io/docs-cn/cli-anything/`。',
    '```',
    '</details>',
  ].join('\n');
  const { fixes } = fixCommentLinks(body);
  assert.equal(fixes.length, 0);
});

test('豁免：未闭合围栏按 GFM 语义 mask 到文末', () => {
  const body = '总结如下\n\n```\n状态同步 https://example.com/foo/（注）';
  const { fixes } = fixCommentLinks(body);
  assert.equal(fixes.length, 0);
});

test('豁免：**粗体** 配对包裹的 URL（实锤 c7758528014 原行）', () => {
  const line =
    'workflow 将按 auto 直接合入 master 并部署到 **https://lif3ng-vibe.github.io/docs-cn/gstack-site/**（与 /docs-cn/gstack/ 并行对照）。';
  const { fixes } = fixCommentLinks(line);
  assert.equal(fixes.length, 0);
});

test('豁免：<…> 自动链接', () => {
  const { fixes } = fixCommentLinks('见 <https://example.com/foo>（说明）。');
  assert.equal(fixes.length, 0);
});

test('豁免：行内 HTML 标签（img 属性里的 URL）', () => {
  const { fixes } = fixCommentLinks('<img src="https://raw.githubusercontent.com/o/r/translate/x/a.png" width="480">（截图）');
  assert.equal(fixes.length, 0);
});

test('豁免：HTML 注释里的 URL', () => {
  const { fixes } = fixCommentLinks('<!-- request-proposal -->\n<!-- url=https://github.com/x/issues/28#issuecomment-1 -->\n正文 https://example.com/foo（注）');
  assert.equal(fixes.length, 1);
  assert.ok(fixes[0].before.startsWith('https://example.com/foo'));
});

test('豁免：Markdown 链接目标 ](…) 不动，目标后正文不粘连（实锤 c7908964784 原行）', () => {
  const line =
    '- 已推送 `translate/pi`（`6ed39553` → `baa4f74b`），**STATUS=done**，[收官回帖](https://github.com/lif3ng-vibe/docs-cn/issues/25#issuecomment-7908946637)已发（含三主题成品截图），needs-input label 已清';
  const { fixes } = fixCommentLinks(line);
  assert.equal(fixes.length, 0);
});

test('豁免：全角括号里的 Markdown commit 链接（实锤 c7399508884 原行）', () => {
  const line = 'sync(aihero) B0 ✅ 增量基建完成（[2e8876e5](https://github.com/lif3ng-vibe/docs-cn/commit/2e8876e5)）';
  const { fixes } = fixCommentLinks(line);
  assert.equal(fixes.length, 0);
});

test('豁免：链接引用定义行不修', () => {
  const { fixes } = fixCommentLinks('[foo]: https://example.com/x（注）\n\n正文引用 [foo]。');
  assert.equal(fixes.length, 0);
});

test('豁免：合法 CJK 字母路径（无标点粘连）不动', () => {
  const { fixes } = fixCommentLinks('详见 https://zh.wikipedia.org/wiki/软件测试 。');
  assert.equal(fixes.length, 0);
});

test('豁免：URL 后已有空格/行尾不处理', () => {
  assert.equal(countGluedLinks('上线 https://example.com/foo 后看下文'), 0);
  assert.equal(countGluedLinks('上线 https://example.com/foo\n（下一行的括号不算粘连）'), 0);
});

test('豁免：前置字符守卫——query 参数内层 https:// 不处理', () => {
  // 外层被守卫拒绝后，整个 token 跳过（内层不得被二次命中切进 query）
  const { fixes } = fixCommentLinks('跳转 &url=https://a.example.com/x（注） 已配好');
  assert.equal(fixes.length, 0);
});

test('豁免：纯 ASCII 尾随标点交给 GFM 自己豁免，不画蛇添足', () => {
  assert.equal(countGluedLinks('见 https://example.com/foo. 看下'), 0);
  assert.equal(countGluedLinks('见 https://example.com/foo), 看下'), 0);
});

test('豁免：提案占位示例 URL 在行内代码里（实锤 c7978036862 原行）', () => {
  const line =
    '两个硬编码模板（`…上线 https://…/docs-cn/<slug>/（本次为增量同步…` 与 `…/（新站首轮冷同步可能要…`），每收录/同步一个站就复发一次；';
  const { fixes } = fixCommentLinks(line);
  assert.equal(fixes.length, 0);
});

// ---- 引擎：边界 ----

test('findFirstGlueIndex：定位首个粘连字符', () => {
  assert.equal(findFirstGlueIndex('https://x/foo/（注）'), 14);
  assert.equal(findFirstGlueIndex('https://x/foo/'), -1);
  assert.equal(findFirstGlueIndex(''), -1);
});

test('空文本 / 无 URL 文本', () => {
  assert.deepEqual(fixCommentLinks(''), { text: '', fixes: [] });
  assert.equal(countGluedLinks('纯中文正文，没有链接。'), 0);
});

test('真实整条评论回放：fail-body 形态（围栏日志 + 指引行，实锤 c7908964784 全文节选）', () => {
  const body = [
    '翻译中断 ⛔ 翻译进程正常退出，但收尾阶段失败（产物校验 / 兜底提交 / 合并或 PR 创建之一）',
    '',
    '常见三种：① 交付物问题——`/continue` 从断点续跑修复；② 合并冲突——`/continue` 后 claude 解冲突（双方条目并存）；③ 若日志见 GitHub Actions is not permitted to create or approve pull requests——仓库 Settings → Actions → General 取消勾选「Forbid GitHub Actions from creating or approving pull requests」后重跑。看 run 日志定位。',
    '',
    '<details><summary>日志末尾（点击展开）</summary>',
    '',
    '```',
    '本轮任务完成。总结：断点状态 RESUME=1 续跑——翻译批次 1–6 早已全部完成（未重做）；[收官回帖](https://github.com/lif3ng-vibe/docs-cn/issues/25#issuecomment-7908946637)已发（含三主题成品截图），needs-input',
    '```',
    '</details>',
  ].join('\n');
  const { fixes } = fixCommentLinks(body);
  assert.equal(fixes.length, 0);
});

// ---- 审计步：评论选取 ----

test('selectComments：作者 + 时间过滤 + 无 URL 预筛', () => {
  const comments = [
    { id: 1, user: { login: 'github-actions[bot]' }, created_at: '2026-12-23T01:00:00Z', body: '上线 https://x/foo/（注）' },
    { id: 2, user: { login: 'github-actions[bot]' }, created_at: '2026-12-22T01:00:00Z', body: '上线 https://x/foo/（注）' },
    { id: 3, user: { login: 'lif3ng' }, created_at: '2026-12-23T02:00:00Z', body: '上线 https://x/foo/（注）' },
    { id: 4, user: { login: 'github-actions[bot]' }, created_at: '2026-12-23T03:00:00Z', body: '纯文本评论，无链接' },
    { id: 5, user: { login: 'github-actions[bot]' }, created_at: '2026-12-23T04:00:00Z', body: '' },
  ];
  const picked = selectComments(comments, { author: 'github-actions[bot]', after: '2026-12-23T00:00:00Z' });
  assert.deepEqual(picked.map((c) => c.id), [1]);
  assert.equal(selectComments(comments, { author: '*' }).length, 3);
  assert.equal(selectComments(comments, {}).length, 2); // 默认 bot + 无时间过滤（id1/id2）
});
