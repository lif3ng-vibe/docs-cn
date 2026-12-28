import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SORTS, resolveSort, sortDates, cmpStr, sortCards } from './index-sort-lib.cjs';

// —— SORTS 注册表 ——
test('SORTS：恰 5 项，default 无键，其余 4 项键合法、方向 ±1、文案齐全', () => {
  assert.deepEqual(
    Object.keys(SORTS).sort(),
    ['added-asc', 'added-desc', 'default', 'updated-asc', 'updated-desc']
  );
  assert.equal(SORTS.default.key, null);
  for (const [id, c] of Object.entries(SORTS)) {
    if (id === 'default') continue;
    assert.ok(c.key === 'added' || c.key === 'updated', `${id}.key 非法`);
    assert.ok(c.dir === 1 || c.dir === -1, `${id}.dir 非法`);
    assert.equal(typeof c.zh, 'string');
    assert.ok(c.zh.length > 0, `${id} 缺文案`);
  }
  // 新增/更新成对出现，升降序方向相反
  assert.equal(SORTS['added-asc'].dir, -SORTS['added-desc'].dir);
  assert.equal(SORTS['updated-asc'].dir, -SORTS['updated-desc'].dir);
});

// —— resolveSort 白名单回落 ——
test('resolveSort：合法 id 原样通过', () => {
  for (const id of Object.keys(SORTS)) assert.equal(resolveSort(id), id);
});

test('resolveSort：脏值/原型链键一律回落 default', () => {
  assert.equal(resolveSort('bogus'), 'default');
  assert.equal(resolveSort(''), 'default');
  assert.equal(resolveSort(undefined), 'default');
  assert.equal(resolveSort(null), 'default');
  assert.equal(resolveSort('__proto__'), 'default'); // hasOwnProperty 守卫，不被原型链骗过
  assert.equal(resolveSort('constructor'), 'default');
  assert.equal(resolveSort('toString'), 'default');
});

// —— sortDates 提取与回落 ——
test('sortDates：齐全 meta 原样提取', () => {
  assert.deepEqual(sortDates({ translatedAt: '2026-12-01', updatedAt: '2026-12-15' }), {
    added: '2026-12-01',
    updated: '2026-12-15',
  });
});

test('sortDates：updatedAt 缺失回落 added（只回落不虚构）', () => {
  assert.deepEqual(sortDates({ translatedAt: '2026-12-01' }), {
    added: '2026-12-01',
    updated: '2026-12-01',
  });
});

test('sortDates：非字符串 updatedAt 视为缺失（回落，不猜格式）', () => {
  assert.deepEqual(sortDates({ translatedAt: '2026-12-01', updatedAt: 42 }), {
    added: '2026-12-01',
    updated: '2026-12-01',
  });
  assert.deepEqual(sortDates({ translatedAt: '2026-12-01', updatedAt: null }), {
    added: '2026-12-01',
    updated: '2026-12-01',
  });
});

test('sortDates：translatedAt 缺失 → 双空串（data-* 落空值，不造日期）', () => {
  assert.deepEqual(sortDates({ updatedAt: '2026-12-15' }), { added: '', updated: '2026-12-15' });
  assert.deepEqual(sortDates({}), { added: '', updated: '' });
  assert.deepEqual(sortDates(undefined), { added: '', updated: '' });
});

test('sortDates：字符串日期 trim（容忍数据尾随空白），不改变年月日', () => {
  assert.deepEqual(sortDates({ translatedAt: ' 2026-12-01 ', updatedAt: '2026-12-15 ' }), {
    added: '2026-12-01',
    updated: '2026-12-15',
  });
});

// —— cmpStr ——
test('cmpStr：ISO 日期字典序即时间序', () => {
  assert.equal(cmpStr('2026-11-30', '2026-12-01'), -1);
  assert.equal(cmpStr('2026-12-01', '2026-12-01'), 0);
  assert.equal(cmpStr('2027-01-01', '2026-12-31'), 1);
});

// —— sortCards ——
// 造卡片的助手：idx 即入参数组下标
const card = (id, dates, idx) => ({ idx, id, dates });

test('sortCards：default 严格保持原序（验收红线——现状顺序零变化）且不改动入参', () => {
  const input = [card('a', { added: '2027-01-01', updated: '2026-01-01' }, 0), card('b', { added: '2020-01-01', updated: '2025-01-01' }, 1), card('c', { added: '', updated: '' }, 2)];
  const out = sortCards(input, 'default');
  assert.deepEqual(out.map((c) => c.id), ['a', 'b', 'c']);
  // 入参数组本身不被重排
  assert.deepEqual(input.map((c) => c.id), ['a', 'b', 'c']);
});

test('sortCards：unknown id 回落 default 原序', () => {
  const input = [card('a', { added: '2020-01-01' }, 0), card('b', { added: '2026-01-01' }, 1)];
  assert.deepEqual(sortCards(input, 'bogus').map((c) => c.id), ['a', 'b']);
});

test('sortCards：新增升序/降序', () => {
  const input = [
    card('mid', { added: '2026-06-01' }, 0),
    card('new', { added: '2026-12-01' }, 1),
    card('old', { added: '2025-01-01' }, 2),
  ];
  assert.deepEqual(sortCards(input, 'added-asc').map((c) => c.id), ['old', 'mid', 'new']);
  assert.deepEqual(sortCards(input, 'added-desc').map((c) => c.id), ['new', 'mid', 'old']);
});

test('sortCards：更新升序/降序（键互不串扰）', () => {
  const input = [
    card('a', { added: '2026-01-01', updated: '2026-03-01' }, 0),
    card('b', { added: '2026-03-01', updated: '2026-01-01' }, 1),
  ];
  assert.deepEqual(sortCards(input, 'updated-asc').map((c) => c.id), ['b', 'a']);
  assert.deepEqual(sortCards(input, 'updated-desc').map((c) => c.id), ['a', 'b']);
});

test('sortCards：同日期按初始索引稳定，不跳序（降序也不翻转同日期组）', () => {
  const input = [
    card('first', { added: '2026-05-01' }, 0),
    card('sameA', { added: '2026-01-01' }, 1),
    card('sameB', { added: '2026-01-01' }, 2),
    card('sameC', { added: '2026-01-01' }, 3),
    card('last', { added: '2025-01-01' }, 4),
  ];
  assert.deepEqual(sortCards(input, 'added-asc').map((c) => c.id), [
    'last', 'sameA', 'sameB', 'sameC', 'first',
  ]);
  assert.deepEqual(sortCards(input, 'added-desc').map((c) => c.id), [
    'first', 'sameA', 'sameB', 'sameC', 'last',
  ]);
});

test('sortCards：缺日期（空串）恒排最后，升降序同向沉底', () => {
  const input = [
    card('empty', { added: '', updated: '' }, 0),
    card('mid', { added: '2026-06-01' }, 1),
    card('old', { added: '2025-01-01' }, 2),
  ];
  assert.deepEqual(sortCards(input, 'added-asc').map((c) => c.id), ['old', 'mid', 'empty']);
  assert.deepEqual(sortCards(input, 'added-desc').map((c) => c.id), ['mid', 'old', 'empty']);
});

test('sortCards：dates 缺失/键缺失容错（脏卡片不炸排序）', () => {
  const input = [{ idx: 0, id: 'noDates' }, { idx: 1, id: 'ok', dates: { added: '2026-01-01' } }];
  assert.deepEqual(sortCards(input, 'added-asc').map((c) => c.id), ['ok', 'noDates']);
});

test('sortCards：过滤后重排不污染 items 主数组（返回新数组）', () => {
  const input = [card('a', { added: '2026-02-01' }, 0), card('b', { added: '2026-01-01' }, 1)];
  const out = sortCards(input, 'added-asc');
  assert.deepEqual(out.map((c) => c.id), ['b', 'a']);
  assert.deepEqual(input.map((c) => c.id), ['a', 'b']);
  assert.notEqual(out, input);
});
