#!/usr/bin/env node
/**
 * index-sort-lib.cjs — 入口页卡片排序的纯逻辑（无 DOM / 无 IO），两处共用一份源码：
 *   1. gen-index.cjs：require 本模块 → SORTS 生成设置弹窗单选组、sortDates 注入
 *      卡片 data-added / data-updated；
 *   2. 浏览器：gen-index 构建时把本文件源码原样内联进 app.js IIFE 顶部
 *      （{{SORT_LIB}} 占位），客户端排序走同一实现——构建期与运行期口径一致。
 *      末尾 module.exports 挂在 typeof 守卫下，浏览器侧无 module 自动跳过。
 *
 * 排序键口径（与 sites.json 既有语义对齐，见 scripts/check-upstream.mjs）：
 *   added   = meta.translatedAt（收录日：翻译交付完成日）
 *   updated = meta.updatedAt（更新日：git 站=上游 head 日期，HTML 站=交付日）；
 *             缺失时回落 added——只回落不虚构，排序侧永远有值，展示侧（metaLine）
 *             仍按字段原样缺段跳过。
 * 日期格式为 sites.json 既有的 YYYY-MM-DD（ISO），字典序即时间序，无需解析成
 * Date；异常值（非字符串/带空白）trim 后原样参与比较，非法值回落空串、空串
 * 恒排最后（与方向无关），保证缺数据卡片不插队到中间。
 */
'use strict';

// 排序注册表：id → { zh: 设置弹窗文案, key: 排序键（default 无键=保持原序）, dir: 1 升序 / -1 降序 }
var SORTS = {
	default:      { zh: '默认',   key: null,    dir: 0 },
	'added-asc':  { zh: '新增 ↑', key: 'added',   dir: 1 },
	'added-desc': { zh: '新增 ↓', key: 'added',   dir: -1 },
	'updated-asc':  { zh: '更新 ↑', key: 'updated', dir: 1 },
	'updated-desc': { zh: '更新 ↓', key: 'updated', dir: -1 },
};

// 白名单回落：localStorage / URL 里来的 id 一律先过这里，防脏值（含 __proto__
// 这类原型链键——必须用 hasOwnProperty 而非 in）。
function resolveSort(id) {
	return Object.prototype.hasOwnProperty.call(SORTS, id) ? id : 'default';
}

// 日期提取：只要字符串（trim），非字符串一律空串——不猜格式不造数据。
function normDate(v) {
	return typeof v === 'string' ? v.trim() : '';
}

// meta → 排序日期对。updated 缺失回落 added（回落只发生在排序键，不回写数据）。
function sortDates(meta) {
	var m = meta || {};
	var added = normDate(m.translatedAt);
	return { added: added, updated: normDate(m.updatedAt) || added };
}

function cmpStr(a, b) {
	return a < b ? -1 : a > b ? 1 : 0;
}

// 稳定排序：cards = [{ idx, dates: {added, updated} }]，其余字段留在元素上不参与。
// 同日期按初始索引（sites.json/DOM 原序）tiebreaker——默认序红线：default 分支
// 不比较、直接原序返回（slice 复制防调用方误改），绝不重排。
// 空串日期恒排最后（两侧同向）：cmpStr('','x') 为 -1 会让空串在升序排最前，
// 这里把空值视为最大统一沉底，缺数据卡片任何方向都不插队。
function sortCards(cards, sortId) {
	var conf = SORTS[resolveSort(sortId)];
	var out = cards.slice();
	if (!conf || !conf.key) return out;
	var key = conf.key;
	var dir = conf.dir;
	out.sort(function (a, b) {
		var va = (a.dates && a.dates[key]) || '';
		var vb = (b.dates && b.dates[key]) || '';
		var ea = va === '';
		var eb = vb === '';
		if (ea || eb) return (ea ? 1 : 0) - (eb ? 1 : 0); // 空值恒最后（与 dir 无关）
		var d = cmpStr(va, vb);
		if (d !== 0) return d * dir;
		return a.idx - b.idx;
	});
	return out;
}

if (typeof module !== 'undefined' && module.exports) {
	module.exports = { SORTS: SORTS, resolveSort: resolveSort, sortDates: sortDates, cmpStr: cmpStr, sortCards: sortCards };
}
