// static/attribution.js — WHERE A VISITOR CAME FROM, first party only (owner, 2026-10-08).
//
// One cookie, `cm_attr`, on the parent domain of the page: `.contextmode.ai` on the canonical site (owner, 2026-10-24),
// `.context-mode.com` on the old host (so the console on the same domain reads it at sign-up), 90 days,
// SameSite=Lax, Secure. No third-party tracker, no IP, no full referrer URL: the referrer is a HOST, the landing page
// a PATH. Links to the console also carry the value as `?cm_attr=`, for a browser that drops a script cookie early.
//
// THE VALUE (v1), the same in the gateway's src/audit/attribution.ts:
//   encodeURIComponent(JSON.stringify({ v: 1, f: <first touch>, l: <last touch> }))
//   touch = { s: utm_source, m: utm_medium, c: utm_campaign, t: utm_term, n: utm_content,
//             r: referrer host, p: landing path, a: time (ms), x?: [names of fields refused] }
// A field too long, or holding a control character, is REFUSED and named in `x`, never cut.
// A visit is a touch when it has a utm field or an outside referrer, or when the browser has no value yet.
// FIRST touch is kept for good; LAST touch is replaced by each later campaign or outside referrer.
//
// No regular expressions. The pure part is `CMAttr` (site.test.mjs runs it in Node); the last lines run it on a page.
(function (root) {
  var COOKIE = "cm_attr";
  var PARAM = "cm_attr";
  // Our parent domains: the canonical one first, then the old one. A host under neither is a preview: host-only cookie.
  var DOMAINS = ["contextmode.ai", "context-mode.com"];
  var MAX_AGE_S = 90 * 86400;
  var RAW_MAX = 3800;
  var CONSOLE_HOST = "console.contextmode.ai";
  // The old host still answers with a 301 to the new one (owner, 2026-10-29: .ai is the one address); old links keep their tag.
  var CONSOLE_HOSTS = [CONSOLE_HOST, "console.context-mode.com"];
  var UTM = [["utm_source", "s"], ["utm_medium", "m"], ["utm_campaign", "c"], ["utm_term", "t"], ["utm_content", "n"]];
  var KEYS = ["s", "m", "c", "t", "n", "r", "p"];
  var MAX = { s: 100, m: 100, c: 100, t: 100, n: 100, r: 253, p: 200 };

  function printable(v) {
    for (var i = 0; i < v.length; i++) { var c = v.charCodeAt(i); if (c < 32 || c === 127) return false; }
    return true;
  }

  /** A touch from loose fields: kept whole, or refused and named in `x`. */
  function touch(fields, at, refused) {
    var out = {}, x = (refused || []).slice();
    for (var i = 0; i < KEYS.length; i++) {
      var k = KEYS[i], raw = fields[k];
      if (raw === undefined || raw === null) continue;
      if (typeof raw !== "string") { if (x.indexOf(k) < 0) x.push(k); continue; }
      var v = raw.trim();
      if (!v) continue;
      if (v.length > MAX[k] || !printable(v)) { if (x.indexOf(k) < 0) x.push(k); continue; }
      out[k] = v;
    }
    out.a = at;
    if (x.length) out.x = x;
    return out;
  }

  /** The parent domain of ours that host `h` is, or is under; "" when it is none of ours. */
  function ownDomain(h) {
    h = String(h || "").toLowerCase();
    for (var i = 0; i < DOMAINS.length; i++) {
      var d = DOMAINS[i];
      if (h === d || (h.length > d.length && h.slice(-(d.length + 1)) === "." + d)) return d;
    }
    return "";
  }

  function isOwnHost(h) {
    return ownDomain(h) !== "";
  }

  /** The referrer's host, "" when absent, not http(s), or ours. */
  function referrerHost(ref) {
    if (!ref) return "";
    var u;
    try { u = new URL(ref); } catch (e) { return ""; }
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    var h = u.hostname.toLowerCase();
    return h && !isOwnHost(h) ? h : "";
  }

  /** The touch this page view makes, or null (no campaign, no outside referrer). */
  function visitTouch(search, path, referrer, at) {
    var q = new URLSearchParams(search || ""), f = {}, campaign = false;
    for (var i = 0; i < UTM.length; i++) {
      var v = q.get(UTM[i][0]);
      if (v !== null && v.trim()) { f[UTM[i][1]] = v; campaign = true; }
    }
    // A plain ?ref= (a partner or a post) is the campaign when the link has no utm_campaign.
    var ref = q.get("ref");
    if (f.c === undefined && ref !== null && ref.trim()) { f.c = ref; campaign = true; }
    var r = referrerHost(referrer);
    if (!campaign && !r) return null;
    if (r) f.r = r;
    if (path) f.p = path;
    return touch(f, at);
  }

  function checkTouch(o) {
    if (!o || typeof o !== "object" || Array.isArray(o)) return null;
    if (typeof o.a !== "number" || !isFinite(o.a) || o.a <= 0) return null;
    var prior = [];
    if (Array.isArray(o.x)) for (var i = 0; i < o.x.length; i++) if (KEYS.indexOf(o.x[i]) >= 0 && prior.indexOf(o.x[i]) < 0) prior.push(o.x[i]);
    return touch(o, Math.floor(o.a), prior);
  }

  /** The cookie value back, checked; null when absent or not v1. Takes it encoded or already decoded. */
  function parse(raw) {
    if (!raw || raw.length > RAW_MAX) return null;
    var text = raw;
    if (raw.charAt(0) !== "{") { try { text = decodeURIComponent(raw); } catch (e) { return null; } }
    var o;
    try { o = JSON.parse(text); } catch (e) { return null; }
    if (!o || o.v !== 1) return null;
    var f = checkTouch(o.f), l = checkTouch(o.l);
    if (!f && !l) return null;
    return { v: 1, f: f || l, l: l || f };
  }

  function serialize(a) { return encodeURIComponent(JSON.stringify(a)); }

  /**
   * The value after this page view. `prior` is the parsed cookie (or null). A plain visit with no prior value is a
   * "direct" touch, so a later sign-up is never unknown just because the visitor typed the address.
   */
  function next(prior, search, path, referrer, now) {
    var t = visitTouch(search, path, referrer, now);
    if (!prior) return { v: 1, f: t || touch({ p: path }, now), l: t || touch({ p: path }, now) };
    if (!t) return prior;
    return { v: 1, f: prior.f, l: t };
  }

  function cookieValue(header, name) {
    var parts = String(header || "").split(";");
    for (var i = 0; i < parts.length; i++) {
      var j = parts[i].indexOf("=");
      if (j < 0) continue;
      if (parts[i].slice(0, j).trim() === name) return parts[i].slice(j + 1).trim();
    }
    return "";
  }

  /** The Set-Cookie string for `document.cookie`: the parent domain on our hosts, host-only elsewhere (a preview). */
  function cookieString(a, host) {
    var d = ownDomain(host);
    return COOKIE + "=" + serialize(a) + "; Path=/; Max-Age=" + MAX_AGE_S + (d ? "; Domain=" + d : "") + "; SameSite=Lax; Secure";
  }

  /** A link to the console with `?cm_attr=` set (replacing any older one); any other link unchanged. */
  function decorate(href, value) {
    var u;
    try { u = new URL(href); } catch (e) { return href; }
    if (CONSOLE_HOSTS.indexOf(u.hostname) < 0) return href;
    u.searchParams.set(PARAM, value);
    return u.toString();
  }

  // ── THE VIEW BEACON MOVED (owner, 2026-10-12) ──
  // static/onboard.js sends the one page_view per page, with the visitor and session ids. This script sent its own
  // "view" beacon before; it no longer does, so a page load counts once.
  function clean(v, max) {
    if (typeof v !== "string") return "";
    var t = v.trim();
    if (!t || t.length > max) return "";
    for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); if (c < 33 || c === 127) return ""; }
    return t;
  }

  // ── THE INSTALL COMMAND CARRIES THE REF ──
  // A visit with ?ref= (else utm_campaign, else utm_source) shows `CONTEXT_MODE_REF=<ref> npx @context-mode/cli`, so
  // the CLI's sign-in link says where the user came from. An environment variable, not --ref, so a CLI older than
  // the flag still runs. Only plain refs (letters, digits, "-", "_", ".") are shown: the command is pasted into a shell.
  var CLI_CMD = "npx @context-mode/cli";
  function refOf(search) {
    var q = new URLSearchParams(search || ""), names = ["ref", "utm_campaign", "utm_source"];
    for (var i = 0; i < names.length; i++) {
      var v = clean(q.get(names[i]), 100);
      if (!v) continue;
      for (var j = 0; j < v.length; j++) {
        var ch = v.charAt(j);
        var ok = (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || (ch >= "0" && ch <= "9") || ch === "-" || ch === "_" || ch === ".";
        if (!ok) return "";
      }
      return v;
    }
    return "";
  }
  /** The install command text with the ref; any other text unchanged. */
  function withRef(text, ref) {
    if (!ref || String(text).trim() !== CLI_CMD) return text;
    return "CONTEXT_MODE_REF=" + ref + " " + CLI_CMD;
  }

  var api = { COOKIE: COOKIE, PARAM: PARAM, MAX_AGE_S: MAX_AGE_S, CONSOLE_HOST: CONSOLE_HOST, touch: touch, isOwnHost: isOwnHost, ownDomain: ownDomain, referrerHost: referrerHost,
    visitTouch: visitTouch, parse: parse, serialize: serialize, next: next, cookieValue: cookieValue, cookieString: cookieString, decorate: decorate,
    refOf: refOf, withRef: withRef };
  root.CMAttr = api;

  // ── on a page ──
  var doc = root.document, loc = root.location;
  if (!doc || !loc) return;
  try {
    var prior = parse(cookieValue(doc.cookie, COOKIE));
    var value = next(prior, loc.search, loc.pathname, doc.referrer, Date.now());
    var raw = serialize(value);
    if (!prior || serialize(prior) !== raw) doc.cookie = cookieString(value, loc.hostname);
    // On a link the value is the JSON itself: URLSearchParams encodes it once, and the console reads it back whole.
    var json = JSON.stringify(value);
    // Links to the console carry the value too, so the console has it even when the cookie is gone.
    var mark = function () {
      var links = doc.querySelectorAll("a[href]");
      for (var i = 0; i < links.length; i++) {
        var h = links[i].getAttribute("href");
        var d = decorate(h, json);
        if (d !== h) links[i].setAttribute("href", d);
      }
    };
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", mark); else mark();
  } catch (e) { /* never in the way of the page */ }
  try {
    var ref = refOf(loc.search);
    if (ref) {
      var showRef = function () {
        var codes = doc.querySelectorAll("code");
        for (var i = 0; i < codes.length; i++) {
          var t = codes[i].textContent, d = withRef(t, ref);
          if (d !== t) codes[i].textContent = d;
        }
      };
      if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", showRef); else showRef();
    }
  } catch (e) { /* never in the way of the page */ }
})(typeof window !== "undefined" ? window : globalThis);
