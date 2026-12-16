// /open-source/stats: context-mode npm downloads, GitHub cloners and GitHub stars, by day, week, month and year.
//
// One ES module, two users. stats.mjs (the build) imports the pure functions below and draws every chart and
// table into the HTML, so the page reads with JavaScript off. In the browser the same functions draw again after
// the page adds the days newer than the snapshot: npm downloads from api.npmjs.org (it answers any origin), the
// star total from /api/reach.json, the clone days and star totals from the daily history file of the context-mode
// repo (HISTORY_URL, raw.githubusercontent.com answers any origin). The bottom part runs the tabs (arrow keys, #daily deep links) and the readout
// (hover, touch, or focus and arrow keys on a chart). Hand-made SVG, no chart library, no regex.

export const VIEWS = [["stars", "Stars"], ["cloners", "GitHub clones"], ["daily", "Daily"], ["weekly", "Weekly"], ["monthly", "Monthly"], ["yearly", "Yearly"]];
export const HEADS = {
  stars: "GitHub stars, total by day", cloners: "GitHub clones and unique cloners, per day", daily: "npm downloads per day", weekly: "npm downloads per week",
  monthly: "npm downloads per month", yearly: "npm downloads per year",
};
/** The daily history file (build/readme-stats.mjs --history in the context-mode repo): GitHub traffic, stars, npm counts. */
export const HISTORY_URL = "https://raw.githubusercontent.com/mksglu/context-mode/main/docs/assets/readme/data/adoption-history.json";
export const HISTORY_PAGE = "https://github.com/mksglu/context-mode/blob/main/docs/assets/readme/data/adoption-history.json";
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_MS = 86400000;

export const addDays = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * DAY_MS).toISOString().slice(0, 10);
/** Big counts in K, as on the rest of the site: 999, 4.8K, 33K, 683K. */
export const kFmt = (n) => (n < 1000 ? String(n) : n < 10000 ? Math.floor(n / 100) / 10 + "K" : Math.floor(n / 1000) + "K");
/** 683261 -> "683,261" (the tables keep the exact value). */
export const full = (n) => {
  const s = String(n);
  let o = "";
  for (let i = 0; i < s.length; i++) o += (i && (s.length - i) % 3 === 0 ? "," : "") + s[i];
  return o;
};
const dm = (d) => Number(d.slice(8)) + " " + MON[Number(d.slice(5, 7)) - 1];
const dmy = (d) => dm(d) + " " + d.slice(0, 4);
const monday = (d) => addDays(d, -((new Date(d + "T00:00:00Z").getUTCDay() + 6) % 7));
const monthEnd = (d) => {
  const y = Number(d.slice(0, 4)), m = Number(d.slice(5, 7));
  return addDays((m === 12 ? y + 1 + "-01" : y + "-" + String(m + 1).padStart(2, "0")) + "-01", -1);
};
const KEY = { daily: (d) => d, weekly: monday, monthly: (d) => d.slice(0, 7), yearly: (d) => d.slice(0, 4) };

/** [[day, n]] -> [{ k, v, from, to }]: the sum per period (npm), or with `last` the period's last value (a running total). */
export function group(days, unit, last = false) {
  const out = [];
  for (const [d, n] of days) {
    const k = KEY[unit](d), p = out[out.length - 1];
    if (p && p.k === k) { p.v = last ? n : p.v + n; p.to = d; } else out.push({ k, v: n, from: d, to: d });
  }
  return out;
}

/** One name per period for the readout and the tables; a part period shows its days. */
export function periodText(r, view) {
  if (view === "stars" || view === "daily" || view === "cloners") return dmy(r.from);
  if (view === "weekly") return dm(r.from) + " to " + dmy(r.to);
  if (view === "monthly") {
    const whole = r.from.slice(8) === "01" && r.to === monthEnd(r.to);
    return MON[Number(r.k.slice(5)) - 1] + " " + r.k.slice(0, 4) + (whole ? "" : " (" + dm(r.from) + " to " + dm(r.to) + ")");
  }
  return r.k + " (" + dm(r.from) + " to " + dm(r.to) + ")";
}

/** Per-package day lists -> one list, summed by day, oldest first. */
export function sumDays(lists) {
  const m = new Map();
  for (const l of lists) for (const [d, n] of l) m.set(d, (m.get(d) || 0) + n);
  return [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

/**
 * npm downloads per day from `from` to `to` for every package, summed: api.npmjs.org/downloads/range in chunks of
 * 365 days (the API serves 18 months a call). The newest day reads 0 until npm counts it, so trailing zeros drop.
 */
export async function npmDays(packages, from, to, getJson) {
  if (from > to) return [];
  const lists = [];
  for (const p of packages) {
    const l = [];
    for (let a = from; a <= to; a = addDays(a, 365)) {
      const b = addDays(a, 364) < to ? addDays(a, 364) : to;
      const j = await getJson("https://api.npmjs.org/downloads/range/" + a + ":" + b + "/" + p);
      if (!j || !Array.isArray(j.downloads)) throw new Error("npm downloads range " + p + " " + a + ":" + b);
      for (const r of j.downloads) l.push([r.day, r.downloads]);
    }
    lists.push(l);
  }
  const out = sumDays(lists);
  while (out.length && out[out.length - 1][1] === 0) out.pop();
  return out;
}

/**
 * Add the daily history file to the page data: clone days by day (the file wins its day), the star totals after the
 * last star day, and the newest 14-day window ([read day, clones, unique cloners]). Returns a new object.
 */
export function withHistory(data, h) {
  if (!h || !Array.isArray(h.github_clones)) throw new Error("adoption history has no github_clones list");
  const m = new Map((data.clones || []).map((r) => [r[0], r]));
  for (const r of h.github_clones) m.set(r[0], r);
  const last = data.stars.length ? data.stars[data.stars.length - 1][0] : "";
  const w = Array.isArray(h.github_clones_14d) ? h.github_clones_14d[h.github_clones_14d.length - 1] : null;
  return {
    ...data,
    clones: [...m.values()].sort((a, b) => (a[0] < b[0] ? -1 : 1)),
    stars: [...data.stars, ...(Array.isArray(h.stars) ? h.stars : []).filter((r) => r[0] > last)],
    c14: w && (!data.c14 || w[0] >= data.c14[0]) ? w : data.c14,
    uc: Array.isArray(h.v1_marketplace) ? h.v1_marketplace.map((r) => [r[0], r[1]]) : data.uc || [],
    ver: Array.isArray(h.npm_versions_last_week) ? h.npm_versions_last_week[h.npm_versions_last_week.length - 1] : data.ver || null,
    refs: Array.isArray(h.github_referrers) ? h.github_referrers[h.github_referrers.length - 1] : data.refs || null,
    refsAll: Array.isArray(h.github_referrers) ? h.github_referrers : data.refsAll || null,
    v14: Array.isArray(h.github_views_14d) ? h.github_views_14d[h.github_views_14d.length - 1] : data.v14 || null,
  };
}

/** Totals for the answer line: npm sum, newest star total, first and last day, the 14-day clone window. */
export function totals(data) {
  const c = data.c14 || ["", 0, 0];
  return { npm: data.npm.reduce((s, r) => s + r[1], 0), stars: data.stars[data.stars.length - 1][1], from: data.npm[0][0], to: data.npm[data.npm.length - 1][0],
    clones: c[1], cloners: c[2], c14day: c[0] };
}

// The chart frame, in SVG units; the SVG scales to its box.
// Ten units per pixel of the 640 px design and whole numbers only, so no coordinate reads like a stray figure.
export const W = 6400, H = 2200, L = 400, R = 80, T = 120, B = 240;
const IW = W - L - R, IH = H - T - B;
const r1 = (x) => Math.round(x);
const niceMax = (v) => {
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 4, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
};
export function geom(rows) {
  const max = niceMax(Math.max(1, ...rows.map((r) => r.v))), bw = IW / rows.length;
  return { max, bw, n: rows.length, base: T + IH, x: (i) => L + i * bw, cx: (i) => L + (i + 0.5) * bw, y: (v) => T + IH - (v / max) * IH };
}
export function bar(g, i, v) {
  const w = Math.min(400, g.bw > 40 ? g.bw * 0.75 : g.bw > 20 ? g.bw - 4 : g.bw), y = r1(g.y(v));
  return { x: r1(g.x(i) + (g.bw - w) / 2), y, w: r1(w), h: r1(g.base - y) };
}
/** The rows of a chart; npm rows carry their feed gap days (`gaps`), and a daily gap row `gap: true` (no data, not 0). */
export const rowsOf = (view, data) => {
  if (view === "stars") return group(data.stars, "daily", true);
  if (view === "cloners") return data.clones.map(([d, c, u]) => ({ k: d, v: c, u, from: d, to: d }));
  const gaps = data.gaps || npmGaps(data.npm), per = new Map();
  for (const [d] of data.npm) if (gaps.has(d)) per.set(KEY[view](d), (per.get(KEY[view](d)) || 0) + 1);
  return group(data.npm, view).map((r) => ({ ...r, gaps: per.get(r.k) || 0, gap: view === "daily" && per.has(r.k) }));
};
const noData = (n) => ` <small class="st-nd">${n} ${n === 1 ? "day" : "days"} no data</small>`;
const xLabel = (rows, i, view) => {
  const r = rows[i];
  if (view === "yearly") return r.k;
  if (view === "monthly") return MON[Number(r.k.slice(5)) - 1];
  return i > 0 && r.from.slice(5, 7) !== rows[i - 1].from.slice(5, 7) ? MON[Number(r.from.slice(5, 7)) - 1] : "";
};

export function chartSvg(rows, view) {
  const g = geom(rows);
  let s = `<svg class="st-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${HEADS[view]}, ${dmy(rows[0].from)} to ${dmy(rows[rows.length - 1].to)}. The table below holds every value.">`;
  for (const t of [0, g.max / 2, g.max]) {
    const y = r1(g.y(t));
    s += `<line class="st-grid" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/><text class="st-tick" x="${L - 60}" y="${y + 30}" text-anchor="end">${kFmt(t)}</text>`;
  }
  rows.forEach((_, i) => {
    const lab = xLabel(rows, i, view);
    if (lab) s += `<text class="st-tick" x="${r1(g.cx(i))}" y="${H - 60}" text-anchor="middle">${lab}</text>`;
  });
  if (view === "stars") {
    const pts = rows.map((r, i) => r1(g.cx(i)) + " " + r1(g.y(r.v))).join("L");
    s += `<path class="st-area" d="M${r1(g.cx(0))} ${g.base}L${pts}L${r1(g.cx(rows.length - 1))} ${g.base}Z"/><path class="st-line" d="M${pts}"/>`;
  } else {
    let d = "", gap = "";
    rows.forEach((r, i) => {
      const b = bar(g, i, r.v);
      // An npm feed gap day: an empty, marked slot the height of the chart, never a bar at 0.
      if (r.gap) gap += `<rect class="st-gap" x="${b.x}" y="${T}" width="${Math.max(b.w, 10)}" height="${IH}"/>`;
      else d += `M${b.x} ${b.y}h${b.w}V${g.base}h-${b.w}Z`;
    });
    s += gap + `<path class="st-b" d="${d}"/>`;
    if (view === "cloners") s += `<path class="st-line" d="M${rows.map((r, i) => r1(g.cx(i)) + " " + r1(g.y(r.u))).join("L")}"/>`;
  }
  return s + "</svg>";
}

/** The same data as a table: every day (npm and stars), stars at each week's end, or npm per period. */
export function tableHtml(view, data) {
  let head, body = "";
  if (view === "daily") {
    const stars = new Map(data.stars), npm = new Map(data.npm), gaps = data.gaps || npmGaps(data.npm);
    const days = [...new Set([...npm.keys(), ...stars.keys()])].sort();
    head = "<th>Day</th><th>npm downloads</th><th>GitHub stars, total</th>";
    for (const d of days) body += `<tr><td>${d}</td><td${gaps.has(d) ? " class=\"st-nd\"" : ""}>${!npm.has(d) ? "" : gaps.has(d) ? "no data" : full(npm.get(d))}</td><td>${stars.has(d) ? full(stars.get(d)) : ""}</td></tr>`;
  } else if (view === "cloners") {
    head = "<th>Day</th><th>Clones</th><th>Unique cloners</th>";
    for (const [d, c, u] of data.clones) body += `<tr><td>${d}</td><td>${full(c)}</td><td>${full(u)}</td></tr>`;
  } else if (view === "stars") {
    head = "<th>Week</th><th>GitHub stars at the end of the week</th>";
    for (const r of group(data.stars, "weekly", true)) body += `<tr><td>${periodText(r, "weekly")}</td><td>${full(r.v)}</td></tr>`;
  } else {
    head = `<th>${view === "weekly" ? "Week" : view === "monthly" ? "Month" : "Year"}</th><th>npm downloads</th>`;
    for (const r of rowsOf(view, data)) body += `<tr><td>${periodText(r, view)}</td><td>${full(r.v)}${r.gaps ? noData(r.gaps) : ""}</td></tr>`;
  }
  return `<div class="tablewrap st-tw" tabindex="0" role="region" aria-label="${HEADS[view]}, table"><table class="st-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/** One line under each chart heading: where its numbers come from and which days it shows. */
export function sourceLine(view, data) {
  const rows = rowsOf(view, data), span = dmy(rows[0].from) + " to " + dmy(rows[rows.length - 1].to) + ".";
  if (view === "stars") return "Source: GitHub GraphQL API, then the daily read of the GitHub REST API. " + span;
  if (view === "cloners") return `Source: GitHub REST API traffic/clones, saved each day to <a href="${HISTORY_PAGE}">adoption-history.json</a>. Bars: clones. Line: unique cloners. ` + span;
  return "Source: npm downloads API, package context-mode. " + span;
}

export const panelBody = (view, data) => {
  if (!rowsOf(view, data).length) {
    const g = ghAt(data, data.win ? data.win.to : "9999"), first = (data.allClones || data.clones)[0];
    return `<p class="st-src">Clone days from ${first ? dmy(first[0]) : "20 Oct 2026"}; pick a later end day.${g ? " The nearest count: " + full(g.v) + " unique cloners, 14 days ending " + dmy(g.day) + "." : ""}</p>`;
  }
  return `<p class="st-src">${sourceLine(view, data)}</p>` + chartSvg(rowsOf(view, data), view) + tableHtml(view, data);
};

// ---- Investor view (owner, 2026-11-03: "data-oriented ... korelasyon ve matrix ... buyumeyi gostermeli") ----
// Pure functions; the build draws them into the page. Rules: npm days that read 0 after the first download are npm feed
// gaps (the days around them hold thousands), so they stay out of every average; no two windows are ever added.

/** Days the npm feed answered 0 after downloads began: gaps, not zero downloads. */
export function npmGaps(npm) {
  const g = new Set();
  let started = false;
  for (const [d, n] of npm) { if (n > 0) started = true; else if (started) g.add(d); }
  return g;
}
export const at = (series, day) => { let v = null; for (const [d, n] of series) if (d <= day) v = n; else break; return v; };
const pct = (a, b) => (b ? (a / b - 1) * 100 : null);

/** One row per month: npm on data days, npm per data day and its change, new stars, stars at month end, GitHub unique cloners (14 days) at month end. */
export function months(data, from = "", to = "9999") {
  const gaps = npmGaps(data.npm), out = [];
  for (const [d, n] of data.npm) {
    if (d < from || d > to) continue;
    const k = d.slice(0, 7);
    let m = out[out.length - 1];
    if (!m || m.k !== k) { m = { k, npm: 0, days: 0, gaps: 0, to: d }; out.push(m); }
    m.to = d;
    if (gaps.has(d)) m.gaps++; else { m.npm += n; m.days++; }
  }
  let prevStars = out.length ? at(data.stars, addDays(out[0].to.slice(0, 8) + "01", -1) < from ? addDays(from, -1) : addDays(out[0].to.slice(0, 8) + "01", -1)) || 0 : 0, prevPer = null;
  for (const m of out) {
    m.part = m.days + m.gaps < Number(monthEnd(m.to).slice(8));
    m.perDay = m.days ? m.npm / m.days : 0;
    m.change = prevPer ? pct(m.perDay, prevPer) : null;
    prevPer = m.perDay;
    m.stars = at(data.stars, m.to);
    m.newStars = m.stars - prevStars;
    prevStars = m.stars;
    m.machines = data.uc && data.uc.length ? at(data.uc, m.to) : null;
  }
  return out;
}

/** Compound monthly growth between two months of the table (both full months). */
export function cmgr(rows, from, to, key) {
  const a = rows.find((r) => r.k === from), b = rows.find((r) => r.k === to);
  const n = rows.indexOf(b) - rows.indexOf(a);
  return a && b && n > 0 && a[key] > 0 ? ((b[key] / a[key]) ** (1 / n) - 1) * 100 : null;
}

/** Full weeks (Monday to Sunday) from the first Monday of the first full month: npm per data day x 7, GitHub unique cloners at week end, new stars. */
export function weeks(data, from = "2026-03-02", to = data.npm[data.npm.length - 1][0]) {
  const gaps = npmGaps(data.npm), last = to, out = [];
  if (monday(from) !== from) from = addDays(monday(from), 7);
  for (let m = from; addDays(m, 6) <= last; m = addDays(m, 7)) {
    const end = addDays(m, 6), days = data.npm.filter((r) => r[0] >= m && r[0] <= end && !gaps.has(r[0]));
    if (!days.length) continue;
    out.push({ k: m, npm: days.reduce((s, r) => s + r[1], 0) / days.length * 7, machines: at(data.uc || [], end), stars: at(data.stars, end), newStars: at(data.stars, end) - (at(data.stars, addDays(m, -1)) || 0) });
  }
  return out;
}

/** Pearson r of two equal-length lists. */
export function corr(x, y) {
  const n = x.length, mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n;
  let a = 0, b = 0, c = 0;
  for (let i = 0; i < n; i++) { a += (x[i] - mx) * (y[i] - my); b += (x[i] - mx) ** 2; c += (y[i] - my) ** 2; }
  return b && c ? a / Math.sqrt(b * c) : 0;
}

/** CSV of the monthly table and the weekly series (the numbers the page shows). */
export function csv(data) {
  const m = months(data), w = weeks(data);
  let s = "month,npm_downloads_on_data_days,data_days,npm_feed_gap_days,npm_per_data_day,new_github_stars,github_stars_at_month_end,github_unique_cloners_14d_at_month_end\n";
  for (const r of m) s += [r.k, r.npm, r.days, r.gaps, Math.round(r.perDay), r.newStars, r.stars, r.machines ?? ""].join(",") + "\n";
  s += "\nweek_start,npm_weekly_rate,github_unique_cloners_14d_at_week_end,new_github_stars\n";
  for (const r of w) s += [r.k, Math.round(r.npm), r.machines ?? "", r.newStars].join(",") + "\n";
  return s;
}

/** The full daily dataset, one row per day: npm (gap days flagged), the star total, GitHub clones and unique cloners where GitHub kept them. */
export function dailyCsv(data) {
  const gaps = npmGaps(data.npm), npm = new Map(data.npm), cl = new Map((data.clones || []).map((r) => [r[0], r])), uc = new Map(data.uc || []);
  const days = [...new Set([...npm.keys(), ...data.stars.map((r) => r[0]), ...cl.keys()])].sort();
  let s = "day,npm_downloads,npm_feed_gap,github_stars_total,github_clones,github_unique_cloners_day,github_unique_cloners_14d\n";
  for (const d of days) {
    const n = npm.has(d), c = cl.get(d) || [];
    s += [d, n ? npm.get(d) : "", n ? (gaps.has(d) ? 1 : 0) : "", at(data.stars, d) ?? "", c[1] ?? "", c[2] ?? "", uc.get(d) ?? ""].join(",") + "\n";
  }
  return s;
}

/** A small trend line for a tile or a total: the values scaled to the box, the last point marked by the line end. */
export function sparkSvg(vals, label) {
  const v = vals.filter((x) => typeof x === "number"), w = 120, h = 32, p = 2;
  const lo = Math.min(...v), span = Math.max(...v) - lo || 1;
  const x = (i) => p + (v.length < 2 ? 0 : i * (w - 2 * p) / (v.length - 1)), y = (n) => h - p - (n - lo) / span * (h - 2 * p);
  const d = v.map((n, i) => x(i).toFixed(1) + " " + y(n).toFixed(1)).join("L");
  return `<svg class="iv-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="${label}">${v.length ? `<path class="iv-area" d="M${p} ${h}L${d}L${x(v.length - 1).toFixed(1)} ${h}Z"/><path class="iv-sp" d="M${d}"/>` : ""}</svg>`;
}

// ---- The window picker (owner, 2026-11-03: "bu sayfanin tamaminda dinamik olsun last 7, last 30, 60, 90 ... geriye gidebilsin") ----
// One state for the page: a range and an end day, kept in the URL (?range=30d&end=2026-10-15). Every block reads the
// window and the window of the same length just before it. npm and stars have every day; GitHub reports unique cloners
// only as 14-day counts (a read on day R counts the 14 days before R), so GitHub shows the 14-day count ending on the
// end day, or the nearest one before, and says which. Unique counts never add across days.

export const RANGES = [["7d", 7], ["30d", 30], ["60d", 60], ["90d", 90], ["180d", 180], ["all", 0]];
export const DEFAULT_RANGE = "30d";
/** Days in a range ("all": 0); also the step of the back and forward buttons. */
export const stepDays = (r) => (RANGES.find((x) => x[0] === r) || ["", 0])[1];
const isDay = (d) => {
  try { return typeof d === "string" && d.length === 10 && addDays(d, 0) === d; } catch { return false; }
};

/** ?range=..&end=.. -> { range, end }; a bad range is the default, a bad day the newest, an end outside the data the nearest edge. */
export function readRange(search, first, last) {
  const q = new URLSearchParams(search || ""), r = q.get("range"), e = q.get("end");
  const range = RANGES.some((x) => x[0] === r) ? r : DEFAULT_RANGE;
  let end = isDay(e) ? e : last;
  if (end > last) end = last;
  if (end < first) end = first;
  return { range, end };
}

/** { range, end } -> the query string; the default range and the newest day stay out of the link. */
export function rangeSearch(state, last) {
  const p = [];
  if (state.range !== DEFAULT_RANGE) p.push("range=" + state.range);
  if (state.end !== last) p.push("end=" + state.end);
  return p.length ? "?" + p.join("&") : "";
}

/** The window (from..to, n days) and the window of the same length just before it (null when the data does not reach). */
export function windowOf(state, first) {
  const len = stepDays(state.range), to = state.end;
  let from = len ? addDays(to, 1 - len) : first;
  if (from < first) from = first;
  const n = Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS) + 1, prevFrom = addDays(from, -n);
  const ok = len > 0 && prevFrom >= first;
  return { range: state.range, n, from, to, prevFrom: ok ? prevFrom : null, prevTo: ok ? addDays(from, -1) : null };
}

/** npm in a window: downloads on data days, data days, feed gap days, downloads per data day. */
export function npmIn(npm, from, to) {
  const gaps = npmGaps(npm);
  let v = 0, days = 0, g = 0;
  for (const [d, n] of npm) if (d >= from && d <= to) { if (gaps.has(d)) g++; else { v += n; days++; } }
  return { v, days, gaps: g, perDay: days ? v / days : 0 };
}

/** Stars in a window: the total on the end day and the stars added in the window. */
export function starsIn(stars, from, to) {
  const total = at(stars, to) || 0;
  return { total, added: total - (at(stars, addDays(from, -1)) || 0) };
}

/** GitHub unique cloners: the 14-day count ending on `day`, or the nearest before; the exact 14-day read wins its day. */
export function ghAt(data, day) {
  let best = null;
  const take = (read, v, exact) => {
    const end = addDays(read, -1);
    if (!(v > 0) || end > day) return;
    if (!best || end > best.day || (end === best.day && exact)) best = { v, day: end };
  };
  for (const r of data.uc || []) take(r[0], r[1], false);
  if (data.c14) take(data.c14[0], data.c14[2], true);
  return best;
}

/** Change against the value before, in percent; nothing to compare with gives null. */
export const delta = (a, b) => (a === null || a === undefined || !b ? null : (a / b - 1) * 100);

/** The GitHub 14-day count whose 14 days end on `e`: the exact 14-day read wins its day, else the newest read ending in e-13..e. */
export function ghBlock(data, e) {
  if (data.c14 && addDays(data.c14[0], -1) === e) return data.c14[2];
  const lo = addDays(e, -14);
  let v = null;
  for (const [r, n] of data.uc || []) { const d = addDays(r, -1); if (n > 0 && d <= e && d > lo) v = n; }
  return v;
}

/**
 * GitHub unique cloners for a window of `n` days ending on `end`: unique cloners do not add across days, so the window
 * holds non-overlapping 14-day blocks ending on the end day, one 14-day count each (under 14 days: one block).
 * `skip` blocks back gives the same blocks before. { v, k blocks, got, day: last day, from: first day }.
 */
export function ghIn(data, end, n, skip = 0) {
  const k = n < 14 ? 1 : Math.floor(n / 14), day = addDays(end, -14 * skip);
  let v = 0, got = 0;
  for (let i = 0; i < k; i++) { const b = ghBlock(data, addDays(day, -14 * i)); if (b !== null) { v += b; got++; } }
  return got ? { v, k, got, day, from: addDays(day, 1 - 14 * k) } : null;
}

/** GitHub clones (full clones, they add up) in a window: the sum, the clone days held, the first and last of them. */
export function pullsIn(clones, from, to) {
  const r = (clones || []).filter((c) => c[0] >= from && c[0] <= to);
  return r.length ? { v: r.reduce((a, c) => a + c[1], 0), days: r.length, from: r[0][0], to: r[r.length - 1][0] } : null;
}

/** Every number a window needs, and the same numbers for the window before. */
export function windowStats(data, state) {
  const win = windowOf(state, data.npm[0][0]), p = win.prevFrom !== null;
  const npm = npmIn(data.npm, win.from, win.to), npmPrev = p ? npmIn(data.npm, win.prevFrom, win.prevTo) : null;
  const stars = starsIn(data.stars, win.from, win.to), starsPrev = p ? starsIn(data.stars, win.prevFrom, win.prevTo) : null;
  // Unique cloners do not add across 14-day blocks (one cloner can count in each), so every window shows GitHub's own
  // 14-day count at its end day, against the 14 days before it (owner, 2026-11-09: honest numbers for investors).
  const gh = ghIn(data, win.to, 1), ghPrev = gh ? ghIn(data, win.to, 1, 1) : null;
  const pulls = pullsIn(data.clones, win.from, win.to), pullsPrev = p ? pullsIn(data.clones, win.prevFrom, win.prevTo) : null;
  const whole = (x) => x && x.days === win.n;
  return {
    win, npm, npmPrev, npmDelta: npmPrev ? delta(npm.perDay, npmPrev.perDay) : null,
    stars, starsPrev, starsDelta: starsPrev ? delta(stars.added, starsPrev.added) : null,
    gh, ghPrev, ghDelta: gh && ghPrev && gh.got === gh.k && ghPrev.got === ghPrev.k ? delta(gh.v, ghPrev.v) : null,
    gh14: ghAt(data, win.to),
    pulls, pullsPrev, pullsDelta: whole(pulls) && whole(pullsPrev) ? delta(pulls.v, pullsPrev.v) : null,
    npmTotal: data.npm.reduce((s, r) => (r[0] <= win.to ? s + r[1] : s), 0),
  };
}

/** The data cut to the window, for the charts and tables (the star total on the first day starts the line). */
export function windowData(data, win) {
  const inW = (r) => r[0] >= win.from && r[0] <= win.to;
  const stars = data.stars.filter(inW), s0 = at(data.stars, win.from);
  if (s0 !== null && (!stars.length || stars[0][0] > win.from)) stars.unshift([win.from, s0]);
  // The gap days come from all the days: a window that starts on a gap day still reads "no data" there.
  return { ...data, npm: data.npm.filter(inW), gaps: npmGaps(data.npm), stars, clones: (data.clones || []).filter(inW), allClones: data.clones || [], win };
}

/** The newest day any source holds. */
export const asOf = (data) => [data.npm[data.npm.length - 1][0], data.stars[data.stars.length - 1][0], data.c14 ? data.c14[0] : ""].sort().pop();

/** The picker: one link per range (a URL that keeps the choice), the end day, a step back and forward, the data date. */
export function pickInner(state, first, last, asof) {
  const win = windowOf(state, first), n = stepDays(state.range), keep = state.end !== last ? "&amp;end=" + state.end : "";
  const links = RANGES.map(([r]) => `<a href="?range=${r}${keep}" data-range="${r}"${r === state.range ? " aria-current=\"true\"" : ""}>${r === "all" ? "All" : r}</a>`).join("");
  return `<span class="iv-seg">${links}</span><span class="iv-end">` +
    `<button type="button" data-step="-1" aria-label="${n ? n + " days back" : "Back"}"${!n || win.from <= first ? " disabled" : ""}>‹</button>` +
    `<label>ending <input type="date" name="end" value="${state.end}" min="${first}" max="${last}"></label>` +
    `<button type="button" data-step="1" aria-label="${n ? n + " days forward" : "Forward"}"${!n || state.end >= last ? " disabled" : ""}>›</button></span>` +
    `<span class="iv-span">${dm(win.from)} to ${dmy(win.to)}</span><span class="iv-asof">Data as of ${dmy(asof)}</span>`;
}

// ---- The blocks of the data room, drawn by the build and again in the browser for each window ----
const sign = (v, d = 1) => (v === null || v === undefined ? "–" : (v >= 0 ? "+" : "") + v.toFixed(d) + "%");
const rf = (v) => (v >= 0 ? "" : "−") + Math.abs(v).toFixed(2);
const mon = (k) => MON[Number(k.slice(5, 7)) - 1];
/** Heatmap shade from the growth against the month before: h0 a fall, h1 to h4 faster growth. */
const shade = (g) => (g === null ? "" : " " + (g < 0 ? "iv-h0" : g < 10 ? "iv-h1" : g < 30 ? "iv-h2" : g < 60 ? "iv-h3" : "iv-h4"));
const span = (w) => dm(w.win.from) + " to " + dmy(w.win.to);
const lenText = (w) => (w.win.range === "all" ? "all days" : w.win.n + " days");
const vsText = (w) => " vs " + w.win.n + " days before";
const num = (v) => (v === null || v === undefined ? "–" : full(v));
const badge = (txt, v) => `<span class="iv-delta ${v === null || v === undefined || v >= 0 ? "iv-up" : "iv-dn"}">${txt}</span>`;
const inWin = (w) => (r) => r[0] >= w.win.from && r[0] <= w.win.to;
/** GitHub 14-day counts whose 14 days end inside the window, oldest first; the exact read wins its day. */
function ghLine(data, w) {
  const m = new Map();
  for (const r of data.uc || []) { const e = addDays(r[0], -1); if (r[1] > 0 && e >= w.win.from && e <= w.win.to) m.set(e, r[1]); }
  if (data.c14) { const e = addDays(data.c14[0], -1); if (e >= w.win.from && e <= w.win.to) m.set(e, data.c14[2]); }
  return [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map((r) => r[1]);
}
/** What the GitHub number counts, and over which days. */
const ghSpan = (w) => !w.gh ? "GitHub counts start 24 Feb 2026"
  : w.win.n < 14 ? "14-day count ending " + dmy(w.gh.day)
  : w.gh.k === 1 ? "14 days ending " + dmy(w.gh.day)
  : w.gh.k + " counts of 14 days, " + dm(w.gh.from) + " to " + dmy(w.gh.day);
const ghWin = (w) => ghSpan(w);
/** The weekly blocks need 9 weeks: a shorter window says so. */
const short = (w) => (w.win.range !== "all" && w.win.n < 63 ? ": the window is under 9 weeks, so the chart shows the 9 weeks to its end day" : "");
/** Full weeks for the weekly blocks: the window, or the 9 weeks before its end when the window is shorter. */
function weeksIn(data, w) {
  const back = addDays(w.win.to, -62);
  return weeks(data, w.win.from < back ? w.win.from : back, w.win.to).filter((r) => r.machines !== null);
}
/** Milestones from the context-mode README (Adoption): [first day, last day or null, label]. */
export const MILESTONES = [["2026-02-28", null, "Hacker News front page"], ["2026-04-24", "2026-10-17", "GitHub Trending, 14 days"]];
/** Growth together: each weekly series at 100 in the first week (npm per week, GitHub unique cloners, stars total). */
function growthSvg(rows) {
  const keys = [["npm", "npm downloads per week"], ["machines", "GitHub unique cloners, 14 days"], ["stars", "GitHub stars"]].filter(([k]) => rows.length && rows[0][k] > 0);
  const GW = 640, GH = 260, GL = 44, GR = 12, GT = 44, GB = 28, iw = GW - GL - GR, ih = GH - GT - GB;
  const idx = (m, k) => m[k] / rows[0][k] * 100;
  const max = Math.max(200, Math.ceil(Math.max(...rows.flatMap((m) => keys.map(([k]) => idx(m, k)))) / 100) * 100);
  const x = (i) => GL + (rows.length === 1 ? 0 : i * iw / (rows.length - 1)), y = (v) => GT + ih - v / max * ih;
  const end = (k) => Math.round(idx(rows[rows.length - 1], k));
  let s = `<svg class="iv-svg" viewBox="0 0 ${GW} ${GH}" role="img" aria-label="Growth from the week of ${dmy(rows[0].k)}, indexed to 100: ${keys.map(([k, n]) => n + " " + end(k)).join(", ")}.">`;
  for (const t of [100, max / 2, max]) s += `<line class="st-grid" x1="${GL}" x2="${GW - GR}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}"/><text class="iv-tick" x="${GL - 6}" y="${(y(t) + 4).toFixed(1)}" text-anchor="end">${t}</text>`;
  rows.forEach((m, i) => { if (i === 0 || m.k.slice(5, 7) !== rows[i - 1].k.slice(5, 7)) s += `<text class="iv-tick" x="${x(i).toFixed(1)}" y="${GH - 8}" text-anchor="${i ? "middle" : "start"}">${mon(m.k)}</text>`; });
  keys.forEach(([k], j) => { s += `<path class="iv-ln iv-ln${["npm", "machines", "stars"].indexOf(k)}" d="M${rows.map((m, i) => x(i).toFixed(1) + " " + y(idx(m, k)).toFixed(1)).join("L")}"/>`; });
  // Milestones on the chart's weeks: a day as a point between week starts; only the ones that touch the chart.
  const t0 = Date.parse(rows[0].k), t1 = Date.parse(addDays(rows[rows.length - 1].k, 6)), step = rows.length > 1 ? iw / (rows.length - 1) / 7 : 0;
  const px = (d) => (GL + Math.max(0, Math.min(iw, (Date.parse(d) - t0) / DAY_MS * step))).toFixed(1);
  for (const [a, b, label] of MILESTONES) {
    if (Date.parse(b || a) < t0 || Date.parse(a) > t1) continue;
    const xa = px(a);
    s += b
      ? `<g class="iv-ms"><rect class="iv-msb" x="${xa}" y="20" width="${(px(b) - xa).toFixed(1)}" height="5" rx="2"/><text class="iv-mst" x="${px(b)}" y="14" text-anchor="end">${label}, ${dm(a)} to ${dm(b)}</text></g>`
      : `<g class="iv-ms"><line class="iv-msl" x1="${xa}" x2="${xa}" y1="20" y2="${GT + ih}"/><text class="iv-mst" x="${(Number(xa) + 6).toFixed(1)}" y="38">${label}, ${dm(a)}</text></g>`;
  }
  return s + "</svg>" + `<p class="iv-key">${keys.map(([k, n]) => `<span class="iv-k"><i class="iv-sw iv-sw${["npm", "machines", "stars"].indexOf(k)}"></i>${n} <b>${end(k)}</b></span>`).join("")}</p>`;
}

/** Each block's inner HTML for a window: the page holds <el data-iv="name"> and the browser fills it again. */
export const IV = {
  lede: (data, w) => `${kFmt(w.npmTotal)} npm downloads, ${w.gh14 ? kFmt(w.gh14.v) : "–"} unique GitHub cloners in 14 days, ${kFmt(w.stars.total)} GitHub stars`,
  kpis: (data, w) => {
    const gaps = npmGaps(data.npm), days = data.npm.filter(inWin(w)), len = lenText(w);
    const tile = (label, v, b, spark, win) => `<div class="iv-kpi"><span class="iv-l">${label}</span><b>${num(v)}</b>${b}${spark}<span class="iv-win">${win}</span></div>`;
    const gh = w.gh, exact = gh && gh.k === 1 && data.c14 && addDays(data.c14[0], -1) === gh.day;
    const c0 = (data.allClones || data.clones || [])[0], pulls = w.pulls;
    return [
      tile("npm downloads, " + len, w.npm.v, badge(w.npmPrev ? sign(w.npmDelta) + vsText(w) : full(Math.round(w.npm.perDay)) + " a day", w.npmDelta),
        sparkSvg(days.filter((r) => !gaps.has(r[0])).map((r) => r[1]), "npm downloads per day, " + span(w)),
        span(w) + (w.npm.gaps ? " · " + w.npm.gaps + " days no data" : "") + (w.npmPrev ? " · " + w.win.n + " days before: " + w.npmPrev.days + " of " + w.win.n + " with data" : "") + " · all time to " + dmy(w.win.to) + ": " + full(w.npmTotal)),
      tile("GitHub unique cloners, 14 days", gh ? gh.v : null,
        badge(w.ghDelta !== null ? sign(w.ghDelta) + " vs the 14 days before" : "14-day count", w.ghDelta),
        sparkSvg(ghLine(data, w), "GitHub unique cloners, 14 days, " + span(w)),
        ghWin(w) + (w.ghPrev ? " · before: " + full(w.ghPrev.v) : "") + (w.ghPrev || (gh && !exact) ? " · rounded to 100" : "")),
      tile("GitHub stars added, " + len, w.stars.added, badge(w.starsPrev ? sign(w.starsDelta) + vsText(w) : "+" + full(w.stars.added) + " in " + len, w.starsDelta),
        sparkSvg(data.stars.filter(inWin(w)).map((r) => r[1]), "GitHub stars total, " + span(w)), "total on " + dmy(w.win.to) + ": " + full(w.stars.total)),
      tile("GitHub clones, " + len, pulls ? pulls.v : null,
        badge(w.pullsDelta !== null ? sign(w.pullsDelta) + vsText(w) : pulls ? pulls.days + " of " + w.win.n + " days with clone data" : "clone days from " + (c0 ? dm(c0[0]) : "20 Oct"), w.pullsDelta),
        sparkSvg((data.clones || []).filter(inWin(w)).map((r) => r[1]), "GitHub clones per day, " + span(w)),
        pulls ? dm(pulls.from) + " to " + dmy(pulls.to) : "Clone days from " + (c0 ? dmy(c0[0]) : "20 Oct 2026")),
    ].join("\n");
  },
  mx: (data, w) => {
    const gaps = npmGaps(data.npm), pulls = w.pulls;
    return `<tr><td>Total, ${lenText(w)}</td><td><a href="#cloners"><b>${pulls ? full(pulls.v) : "–"}</b></a><span class="iv-win">clones${pulls ? ", " + dm(pulls.from) + " to " + dmy(pulls.to) : ""}</span>` +
      `<span class="iv-win">${w.gh ? full(w.gh.v) : "–"} unique cloners, ${ghWin(w)}</span>${sparkSvg((data.clones || []).filter(inWin(w)).map((r) => r[1]), "GitHub clones per day, " + span(w))}</td>` +
      `<td><a href="#daily"><b>${full(w.npm.v)}</b></a><span class="iv-win">downloads, ${span(w)}</span>${sparkSvg(data.npm.filter(inWin(w)).filter((r) => !gaps.has(r[0])).map((r) => r[1]), "npm downloads per day, " + span(w))}</td></tr>`;
  },
  funnel: (data, w) => {
    const v14 = data.v14, vEnd = v14 ? addDays(v14[0], -1) : "", seen = v14 && vEnd >= w.win.from && vEnd <= w.win.to;
    const panes = [["Attention", [["Repository visitors", seen ? v14[2] : null, "unique visitors, 14 days ending " + (vEnd && dmy(vEnd))], ["Stars added", w.stars.added, "new stars, " + span(w)]]],
      ["Downloads and clones", [["GitHub unique cloners", w.gh ? w.gh.v : null, "unique cloners, " + ghSpan(w)], ["npm downloads", w.npm.v, "downloads, " + span(w) + " · " + w.npm.days + " of " + w.win.n + " days with npm data"]]]];
    const bars = (list) => { const l = list.filter((b) => b[1] !== null), mx = Math.max(1, ...l.map((b) => b[1]));
      return l.map(([n, v, t]) => `<li class="iv-bar"><span class="iv-bl">${n}<small>${t}</small></span><span class="iv-tr"><span class="iv-fill" style="width:${(v / mx * 100).toFixed(1)}%"></span></span><b>${full(v)}</b></li>`).join(""); };
    const note = v14 && !seen ? `<p class="iv-win">Repository visitors: ${full(v14[2])}, 14 days ending ${dmy(vEnd)}.</p>` : "";
    return panes.map(([stage, l], i) => `<div class="iv-pane"><span class="iv-stage">${stage}</span><ul class="iv-bars">${bars(l)}</ul>${i ? "" : note}</div>`).join("");
  },
  heat: (data, w) => {
    const back = addDays(w.win.to, -150), from = (w.win.from < back ? w.win.from : back).slice(0, 8) + "01";
    const M = months(data, from, w.win.to), fm = M.filter((m) => !m.part);
    const g = fm.length > 1 ? ["perDay", "stars", "machines"].map((k) => cmgr(M, fm[0].k, fm[fm.length - 1].k, k)) : null;
    const rows = M.map((m, i) => {
      const p = M[i - 1], sh = (v) => (m.part || !p ? "" : shade(v));
      const inside = m.k >= w.win.from.slice(0, 7) && m.k <= w.win.to.slice(0, 7);
      return `<tr><td class="iv-mon${inside ? " iv-in" : ""}">${mon(m.k)} ${m.k.slice(0, 4)}${m.part ? ` <small>${m.days + m.gaps} days</small>` : ""}</td>` +
        `<td class="iv-h${sh(m.change)}">${full(Math.round(m.perDay))}${m.gaps ? ` <span class="iv-gap">${m.gaps} ${m.gaps === 1 ? "day" : "days"} no data</span>` : ""}</td>` +
        `<td class="iv-h${sh(m.change)}">${sign(m.change)}</td>` +
        `<td class="iv-h${sh(p ? delta(m.newStars, p.newStars) : null)}">${full(m.newStars)}</td>` +
        `<td class="iv-h${sh(p ? delta(m.stars, p.stars) : null)}">${full(m.stars)}</td>` +
        `<td class="iv-h${sh(p && m.machines !== null ? delta(m.machines, p.machines) : null)}">${num(m.machines)}</td></tr>`;
    }).join("");
    return `<div class="tablewrap iv-tw" tabindex="0" role="region" aria-label="Growth by month"><table class="iv-heat"><thead><tr><th>Month</th><th>npm per day</th><th>Change</th><th>New stars</th><th>Stars total</th><th>GitHub unique cloners, 14 days to month end</th></tr></thead><tbody>${rows}</tbody>` +
      (g ? `<tfoot><tr><td>Compound monthly growth, ${mon(fm[0].k)} to ${mon(fm[fm.length - 1].k)}</td><td>${sign(g[0])}</td><td></td><td></td><td>${sign(g[1])}</td><td>${sign(g[2])}</td></tr></tfoot>` : "") +
      `</table></div><p class="iv-scale" aria-hidden="true"><span class="iv-h iv-h0"></span><span class="iv-h iv-h1"></span><span class="iv-h iv-h2"></span><span class="iv-h iv-h3"></span><span class="iv-h iv-h4"></span> slower to faster growth</p>`;
  },
  together: (data, w) => {
    const Wk = weeksIn(data, w);
    return Wk.length ? growthSvg(Wk) + (short(w) ? `<p class="iv-win">Weeks of ${dm(Wk[0].k)} to ${dmy(Wk[Wk.length - 1].k)}${short(w)}.</p>` : "") : "";
  },
  corr: (data, w) => {
    const Wk = weeksIn(data, w), col = (k) => Wk.map((x) => x[k]);
    const r = { nm: corr(col("npm"), col("machines")), ns: corr(col("npm"), col("newStars")), ms: corr(col("machines"), col("newStars")) };
    const names = ["npm downloads", "GitHub unique cloners", "New stars"], Rm = [[1, r.nm, r.ns], [r.nm, 1, r.ms], [r.ns, r.ms, 1]];
    const rc = (v) => `<td class="iv-r iv-r${Math.round(Math.abs(v) * 4)}${v < 0 ? " iv-neg" : ""}">${rf(v)}</td>`;
    const dif = (k) => Wk.slice(1).map((x, i) => x[k] - Wk[i][k]), rd = corr(dif("npm"), dif("machines"));
    const wk = Wk.length ? dmy(Wk[0].k) + " to " + dmy(addDays(Wk[Wk.length - 1].k, 6)) : "";
    return `<div class="tablewrap iv-tw"><table class="iv-corr"><thead><tr><th></th>${names.map((n) => `<th>${n}</th>`).join("")}</tr></thead><tbody>${Rm.map((row, i) => `<tr><th scope="row">${names[i]}</th>${row.map(rc).join("")}</tr>`).join("")}</tbody></table></div>` +
      `<p class="iv-cap"><b>npm downloads and GitHub unique cloners: r ${rf(r.nm)}.</b> <span class="iv-win">n = ${Wk.length} weeks, ${wk}. On week-to-week changes r ${rd.toFixed(2)}.</span></p>`;
  },
};

// ---- Browser ----

function start(root) {
  const blob = document.getElementById("st-data");
  if (!blob) return;
  let data = JSON.parse(blob.textContent);
  const packages = (root.getAttribute("data-packages") || "context-mode").split(",");
  const tip = document.createElement("div");
  tip.className = "st-tip";
  tip.hidden = true;
  tip.setAttribute("aria-hidden", "true");
  root.append(tip);

  const nav = root.querySelector(".st-tabs");
  nav.setAttribute("role", "tablist");
  const tabs = [...nav.querySelectorAll("a")];
  const panels = tabs.map((t) => root.querySelector("#" + t.getAttribute("data-view")));
  const select = (i, focus, keep) => {
    tabs.forEach((t, j) => {
      t.setAttribute("aria-selected", j === i ? "true" : "false");
      t.tabIndex = j === i ? 0 : -1;
      panels[j].hidden = j !== i;
    });
    if (focus) tabs[i].focus();
    if (keep) history.replaceState(null, "", location.pathname + location.search + "#" + tabs[i].getAttribute("data-view"));
  };
  tabs.forEach((t, i) => {
    t.setAttribute("role", "tab");
    t.setAttribute("aria-controls", panels[i].id);
    panels[i].setAttribute("role", "tabpanel");
    panels[i].setAttribute("aria-labelledby", t.id);
    t.addEventListener("click", (e) => { e.preventDefault(); select(i, false, true); });
    t.addEventListener("keydown", (e) => {
      const n = tabs.length, k = e.key;
      const j = k === "ArrowRight" ? (i + 1) % n : k === "ArrowLeft" ? (i + n - 1) % n : k === "Home" ? 0 : k === "End" ? n - 1 : -1;
      if (j >= 0) { e.preventDefault(); select(j, true, true); }
    });
  });
  const fromHash = () => Math.max(0, tabs.findIndex((t) => "#" + t.getAttribute("data-view") === location.hash));
  select(fromHash(), false, false);
  if (location.hash && fromHash() > 0) root.scrollIntoView({ block: "start" });
  addEventListener("hashchange", () => select(fromHash(), false, false));

  const NS = "http://www.w3.org/2000/svg";
  const set = (e, a) => { for (const k in a) e.setAttribute(k, a[k]); };
  const wire = (svg, view, wd) => {
    if (!svg) return;
    const rows = rowsOf(view, wd), g = geom(rows), n = rows.length;
    const mk = (tag, cls) => { const e = document.createElementNS(NS, tag); set(e, { class: cls, visibility: "hidden" }); svg.append(e); return e; };
    const marks = view === "stars" ? [mk("line", "st-cur"), mk("circle", "st-dot")] : [mk("rect", "st-hi")];
    set(svg, { role: "slider", tabindex: "0", "aria-label": HEADS[view] + ", arrow keys step through each value", "aria-valuemin": "0", "aria-valuemax": String(n - 1) });
    let at = n - 1;
    const show = (i) => {
      at = Math.max(0, Math.min(n - 1, i));
      const r = rows[at], text = periodText(r, view) + ": " + (r.gap ? "no data" : kFmt(r.v)) + (r.gap ? "" :
        (view === "stars" ? " GitHub stars" : view === "cloners" ? " clones, " + kFmt(r.u) + " unique cloners" : " npm downloads"));
      if (view === "stars") {
        set(marks[0], { x1: r1(g.cx(at)), x2: r1(g.cx(at)), y1: T, y2: g.base, visibility: "visible" });
        set(marks[1], { cx: r1(g.cx(at)), cy: r1(g.y(r.v)), r: 35, visibility: "visible" });
      } else {
        const b = bar(g, at, r.v);
        set(marks[0], r.gap ? { x: b.x, y: T, width: Math.max(b.w, 10), height: IH, visibility: "visible" } : { x: b.x, y: Math.min(b.y, g.base - 10), width: b.w, height: Math.max(b.h, 10), visibility: "visible" });
      }
      set(svg, { "aria-valuenow": String(at), "aria-valuetext": text });
      tip.textContent = text;
      tip.hidden = false;
      const sb = svg.getBoundingClientRect(), rb = root.getBoundingClientRect(), k = sb.width / W, half = tip.offsetWidth / 2;
      tip.style.left = Math.max(half + 4, Math.min(rb.width - half - 4, sb.left - rb.left + g.cx(at) * k)) + "px";
      tip.style.top = sb.top - rb.top + g.y(r.v) * k - 8 + "px";
    };
    const hide = () => { tip.hidden = true; marks.forEach((m) => m.setAttribute("visibility", "hidden")); };
    const point = (e) => { const sb = svg.getBoundingClientRect(); show(Math.floor(((e.clientX - sb.left) / sb.width * W - L) / g.bw)); };
    svg.addEventListener("pointermove", point);
    svg.addEventListener("pointerdown", point);
    svg.addEventListener("pointerleave", () => { if (document.activeElement !== svg) hide(); });
    svg.addEventListener("focus", () => show(at));
    svg.addEventListener("blur", hide);
    svg.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 }[e.key];
      const to = step ? at + step : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
      if (to !== null) { e.preventDefault(); show(to); }
    });
  };

  // The window picker: one state for the whole page, kept in the URL (?range=30d&end=2026-10-15).
  const pick = document.querySelector(".iv-pick");
  const first = data.npm[0][0];
  let last = data.npm[data.npm.length - 1][0], state = readRange(location.search, first, last), pinned = state.end !== last;
  const draw = () => {
    const w = windowStats(data, state), wd = windowData(data, w.win);
    if (pick) {
      const a = document.activeElement, inPick = a && pick.contains(a);
      const sel = !inPick ? null : a.getAttribute("data-range") ? "[data-range=\"" + a.getAttribute("data-range") + "\"]" : a.getAttribute("data-step") ? "[data-step=\"" + a.getAttribute("data-step") + "\"]" : "input";
      pick.innerHTML = pickInner(state, first, last, asOf(data));
      const b = sel && pick.querySelector(sel);
      if (b) (b.disabled ? pick.querySelector("input") : b).focus();
    }
    for (const e of document.querySelectorAll("[data-iv]")) { const f = IV[e.getAttribute("data-iv")]; if (f) e.innerHTML = f(data, w); }
    for (const [v] of VIEWS) {
      const body = root.querySelector("#" + v + " .st-body");
      body.innerHTML = panelBody(v, wd);
      wire(body.querySelector(".st-svg"), v, wd);
    }
  };
  const go = (next) => {
    state = readRange(rangeSearch(next, last), first, last);
    pinned = state.end !== last;
    history.replaceState(null, "", location.pathname + rangeSearch(state, last) + location.hash);
    draw();
  };
  if (pick) {
    pick.addEventListener("click", (e) => {
      const a = e.target.closest("[data-range]"), b = e.target.closest("[data-step]");
      if (a) { e.preventDefault(); go({ range: a.getAttribute("data-range"), end: state.end }); }
      else if (b && !b.disabled) go({ range: state.range, end: addDays(state.end, Number(b.getAttribute("data-step")) * stepDays(state.range)) });
    });
    pick.addEventListener("change", (e) => { if (e.target.name === "end" && e.target.value) go({ range: state.range, end: e.target.value }); });
  }
  if (rangeSearch(state, last)) draw();
  else { const wd = windowData(data, windowOf(state, first)); for (const [v] of VIEWS) wire(root.querySelector("#" + v + " .st-svg"), v, wd); }

  const getJson = async (u) => { const r = await fetch(u); return r.ok ? r.json() : null; };
  (async () => {
    let changed = false;
    const today = new Date().toISOString().slice(0, 10);
    try {
      const add = await npmDays(packages, addDays(last, 1), addDays(today, -1), getJson);
      if (add.length) { data = { ...data, npm: [...data.npm, ...add] }; changed = true; }
    } catch (e) { /* the snapshot stays on the page */ }
    try {
      const h = await getJson(HISTORY_URL);
      if (h) {
        const next = withHistory(data, h);
        if (next.clones.length !== data.clones.length || next.stars.length !== data.stars.length || next.uc.length !== (data.uc || []).length || (next.c14 && String(next.c14) !== String(data.c14))) changed = true;
        data = next;
      }
    } catch (e) { /* the copy on the page stays */ }
    try {
      const r = await getJson("/api/reach.json");
      const day = r && typeof r.read_at === "string" ? r.read_at.slice(0, 10) : "";
      if (r && Number.isInteger(r.stars) && day > data.stars[data.stars.length - 1][0]) { data = { ...data, stars: [...data.stars, [day, r.stars]] }; changed = true; }
    } catch (e) { /* the snapshot stays on the page */ }
    if (changed) {
      last = data.npm[data.npm.length - 1][0];
      if (!pinned) state = { range: state.range, end: last };
      draw();
    }
    // The CSV buttons: with the newer days read, build the file here from the same data; else the dated file downloads.
    if (changed && data.uc && data.uc.length) for (const b of document.querySelectorAll("a[data-csv]")) {
      b.addEventListener("click", (e) => {
        const kind = b.getAttribute("data-csv"), text = kind === "daily" ? dailyCsv(data) : csv(data);
        const u = URL.createObjectURL(new Blob([text], { type: "text/csv" })), a = document.createElement("a");
        a.href = u; a.download = "context-mode-adoption-" + kind + "-" + today + ".csv";
        document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000);
        e.preventDefault();
      });
    }
  })();
}

if (typeof document !== "undefined") {
  const root = document.querySelector("[data-st]");
  if (root) start(root);
}
