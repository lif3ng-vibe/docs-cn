// static/onboard.js — THE SIGN-UP MODAL AND THE FUNNEL EVENTS (owner, 2026-10-12).
//
// WHY. About 6k people read the site and about 90 signed up. Every "Start free" sent them to the docs. Now every
// call to action (`data-cta="<id>"`) opens one sign-up modal: one line of value, "Continue with GitHub" and
// "Continue with Google", each a link straight to the console's real OAuth leg (`/gh-start`, `/g-start` on
// console.contextmode.ai; src/security/login-routes.ts in the gateway repo). After sign-in the console's own
// onboarding (one command, a copy button, "waiting for your first request") takes over. No new auth code here.
//
// The modal is a native <dialog> opened with showModal(): the page behind it is inert (the focus stays inside), Esc
// closes it, and the opener gets the focus back. A phone sees a bottom sheet, a wider screen a centred dialog (the
// CSS is in the landing's style block). Without JavaScript, or a browser without <dialog>, the link itself goes to
// the console's sign-in page, so no click is a dead end.
//
// THE EVENTS. One POST per event to the gateway's /__site-event, text/plain JSON, through navigator.sendBeacon:
//   { v: 2, e: <kind>, vid: <visitor id>, sid: <session id>, p: <path>, ...the fields of that kind }
// This is the v2 contract the gateway checks (src/audit/funnel.ts siteEventV2Of, docs/prd/site-events-v2-2026-10-12.md
// in mksglu/context-mode-sandbox): an event without vid or sid is refused there, so it is not sent here.
//   page_view       r?, us?, um?, uc?  (outside referrer host, utm source, medium, campaign)
//   cta_click       cta_id
//   signup_open     from             (the cta_id that opened the modal)
//   signup_start    provider, cta_id, slug?   (provider: "github" or "google")
//   blog_view       slug
//   blog_scroll     slug, depth      (25, 50, 75 or 100: each sent once per page view)
//   outbound_click  target, cta_id?  (the host of a link that leaves this host; cta_id: the link's data-install, the
//                                    place and the app of an install link, agents.mjs. The gateway keeps target only
//                                    for now; cta_id is a field its contract already names.)
// The visitor id is random (localStorage `cm_vid` and the first-party cookie `cm_vid` on the page's parent domain,
// Domain=contextmode.ai or Domain=context-mode.com,
// 90 days, which the console's OAuth callback reads), the session id too (sessionStorage `cm_sid`). Neither holds
// anything about the person; no IP, no full URL, no text from the page. A value the gateway would refuse (a space, a
// control character, too long) is left out, and an event missing a field it needs is not sent.
// The sign-in links carry the visitor id as `vid` (the gateway's VID_PARAM), plus `cm_cta` and `cm_slug`, and the attribution value as `cm_attr`
// (static/attribution.js), so the gateway can join a sign-up to the visit that led to it.
//
// No regular expressions. The pure part is `CMOnboard` (onboard.test.mjs runs it in Node); the rest runs on a page.
(function (root) {
  var BEACON_URL = "https://gateway.contextmode.ai/__site-event";
  var CONSOLE = "https://console.contextmode.ai";
  var START = { github: "/gh-start", google: "/g-start" };
  var APP = "/app/overview";   // the console's landing for a signed-in browser (ui login-page.tsx APP_LANDING)
  var KINDS = ["page_view", "cta_click", "signup_open", "signup_start", "blog_view", "blog_scroll", "outbound_click"];
  var DEPTHS = [25, 50, 75, 100];
  var ID_MIN = 8, ID_MAX = 64, TOKEN_MAX = 60;
  // The visitor id hand-off, as the gateway names it (src/audit/funnel-link.ts VID_COOKIE, VID_PARAM, VID_MAX_AGE_S).
  var VID_COOKIE = "cm_vid", VID_PARAM = "vid", VID_MAX_AGE_S = 7776000;
  // Our parent domains: the canonical one (owner, 2026-10-24), then the old one.
  var OWN_DOMAINS = ["contextmode.ai", "context-mode.com"];

  /** A field the gateway takes: trimmed, printable, no space, not too long; "" otherwise. */
  function clean(v, max) {
    if (typeof v !== "string") return "";
    var t = v.trim();
    if (!t || t.length > max) return "";
    for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); if (c < 33 || c === 127) return ""; }
    return t;
  }

  /** A short name (a cta id, a slug, a provider): letters, digits, "-" and "_" only; "" otherwise. */
  function token(v) {
    var t = clean(v, TOKEN_MAX);
    for (var i = 0; i < t.length; i++) {
      var ch = t.charAt(i);
      var ok = (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || (ch >= "0" && ch <= "9") || ch === "-" || ch === "_";
      if (!ok) return "";
    }
    return t;
  }

  /** A visitor or session id as the gateway takes it: 8 to 64 of a-z, A-Z, 0-9, "-" and "_"; "" otherwise. */
  function idOf(v) {
    var t = token(clean(v, ID_MAX));
    return t.length >= ID_MIN ? t : "";
  }

  /** The post slug of a blog path ("/blog/x" → "x"); "" for /blog itself or any other page. */
  function slugOf(path) {
    var p = String(path || "");
    if (p.indexOf("/blog/") !== 0) return "";
    var s = p.slice("/blog/".length);
    if (s.length > 5 && s.slice(-5) === ".html") s = s.slice(0, -5);
    if (s.indexOf("/") >= 0) return "";
    return token(s);
  }

  /** A random id: 16 hex characters from 8 random bytes. `bytes` is an array of 8 numbers 0..255. */
  function idFrom(bytes) {
    var hex = "0123456789abcdef", out = "";
    for (var i = 0; i < bytes.length; i++) { var b = bytes[i] & 255; out += hex.charAt(b >> 4) + hex.charAt(b & 15); }
    return out;
  }

  /**
   * The beacon body for one event, as a JSON string; "" when the kind is unknown or a field it needs is missing.
   * `base` = { p, vid, sid }; `f` = the kind's own fields.
   */
  function eventBody(kind, base, f) {
    if (KINDS.indexOf(kind) < 0) return "";
    base = base || {}; f = f || {};
    var p = clean(base.p, 200);
    if (!p || p.charAt(0) !== "/") return "";
    var vid = idOf(base.vid), sid = idOf(base.sid);
    if (!vid || !sid) return "";
    var b = { v: 2, e: kind, vid: vid, sid: sid, p: p };
    if (kind === "page_view") {
      var r = clean(f.r, 253), us = clean(f.us, 100), um = clean(f.um, 100), uc = clean(f.uc, 100);
      if (r) b.r = r;
      if (us) b.us = us;
      if (um) b.um = um;
      if (uc) b.uc = uc;
    } else if (kind === "cta_click") {
      var id = token(f.cta_id);
      if (!id) return "";
      b.cta_id = id;
    } else if (kind === "signup_open") {
      var from = token(f.from);
      if (!from) return "";
      b.from = from;
    } else if (kind === "signup_start") {
      var pr = token(f.provider);
      if (!START[pr]) return "";
      b.provider = pr;
      var cid = token(f.cta_id), sl = token(f.slug);
      if (cid) b.cta_id = cid;
      if (sl) b.slug = sl;
    } else if (kind === "blog_view") {
      var bs = token(f.slug);
      if (!bs) return "";
      b.slug = bs;
    } else if (kind === "blog_scroll") {
      var ss = token(f.slug);
      if (!ss || DEPTHS.indexOf(f.depth) < 0) return "";
      b.slug = ss;
      b.depth = f.depth;
    } else if (kind === "outbound_click") {
      var t = clean(f.target, 253);
      if (!t) return "";
      b.target = t;
      var oc = token(f.cta_id);
      if (oc) b.cta_id = oc;
    }
    return JSON.stringify(b);
  }

  /** The depths newly passed: `seen` is what was already sent, `ratio` how far the reader got (0..1). */
  function depthsPassed(ratio, seen) {
    var out = [];
    for (var i = 0; i < DEPTHS.length; i++) {
      var d = DEPTHS[i];
      if (ratio * 100 >= d - 0.5 && (seen || []).indexOf(d) < 0) out.push(d);
    }
    return out;
  }

  /**
   * The `cm_vid` cookie that hands the visitor id to the console's OAuth callback (gateway src/audit/funnel-link.ts
   * VID_COOKIE): first-party, on the parent domain, 90 days, like the attribution cookie. "" for an id the gateway
   * would refuse. The Domain is the parent domain of ours that `host` is under (a browser drops a cookie for any
   * other); a host under none of ours (a preview) gets a host-only cookie.
   */
  function vidCookie(vid, host) {
    var v = idOf(vid);
    if (!v) return "";
    var h = String(host || "").toLowerCase(), d = "";
    for (var i = 0; i < OWN_DOMAINS.length && !d; i++) {
      var o = OWN_DOMAINS[i];
      if (h === o || (h.length > o.length && h.slice(-(o.length + 1)) === "." + o)) d = o;
    }
    return VID_COOKIE + "=" + v + "; Path=/" + (d ? "; Domain=" + d : "") + "; Max-Age=" + VID_MAX_AGE_S + "; SameSite=Lax; Secure";
  }

  /** The value of cookie `name` in a document.cookie string, or "". No regex. */
  function cookieOf(all, name) {
    var parts = String(all || "").split(";");
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].trim(), eq = kv.indexOf("=");
      if (eq > 0 && kv.slice(0, eq) === name) return kv.slice(eq + 1);
    }
    return "";
  }

  /**
   * The console sign-in link for a provider, or "" for an unknown one. `o` = { cta, slug, vid, attr } where `attr`
   * is the attribution value as JSON (URLSearchParams encodes it once; the gateway reads it back whole).
   */
  function signInHref(provider, o) {
    if (!START[provider]) return "";
    o = o || {};
    var q = new URLSearchParams();
    var cta = token(o.cta), slug = token(o.slug), vid = idOf(o.vid);
    if (cta) q.set("cm_cta", cta);
    if (slug) q.set("cm_slug", slug);
    if (vid) q.set(VID_PARAM, vid);
    if (typeof o.attr === "string" && o.attr) q.set("cm_attr", o.attr);
    var s = q.toString();
    return CONSOLE + START[provider] + (s ? "?" + s : "");
  }

  /** The host a link leaves for, or "" when it stays on `here` or is not http(s). */
  function outboundHost(href, here) {
    var u;
    try { u = new URL(href, "https://" + here + "/"); } catch (e) { return ""; }
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    var h = u.hostname.toLowerCase();
    return h && h !== String(here || "").toLowerCase() ? h : "";
  }

  var api = { BEACON_URL: BEACON_URL, CONSOLE: CONSOLE, KINDS: KINDS, DEPTHS: DEPTHS, clean: clean, token: token, slugOf: slugOf,
    idFrom: idFrom, idOf: idOf, eventBody: eventBody, depthsPassed: depthsPassed, signInHref: signInHref, vidCookie: vidCookie, cookieOf: cookieOf, VID_COOKIE: VID_COOKIE, VID_PARAM: VID_PARAM, outboundHost: outboundHost };
  root.CMOnboard = api;

  // ── on a page ──
  var doc = root.document, loc = root.location, nav = root.navigator;
  if (!doc || !loc) return;

  function randomId() {
    var a = [0, 0, 0, 0, 0, 0, 0, 0];
    try { var u = new Uint8Array(8); root.crypto.getRandomValues(u); for (var i = 0; i < 8; i++) a[i] = u[i]; }
    catch (e) { for (var j = 0; j < 8; j++) a[j] = Math.floor(Math.random() * 256); }
    return idFrom(a);
  }
  function stored(store, key) {
    try {
      var s = root[store], v = s && s.getItem(key);
      if (v && idOf(v) === v) return v;
      v = randomId();
      if (s) s.setItem(key, v);
      return v;
    } catch (e) { return randomId(); }
  }
  // The visitor id: the cookie first (it is shared by the apex and www.), then local storage, else a new one.
  // Both are written back, so the console's OAuth callback reads the same id the events carry.
  var fromCookie = "";
  try { fromCookie = idOf(cookieOf(doc.cookie, VID_COOKIE)); } catch (e) { fromCookie = ""; }
  if (fromCookie) { try { root.localStorage.setItem("cm_vid", fromCookie); } catch (e) { /* no storage */ } }
  var vid = fromCookie || stored("localStorage", "cm_vid"), sid = stored("sessionStorage", "cm_sid");
  try { var vc = vidCookie(vid, loc.hostname); if (vc && fromCookie !== vid) doc.cookie = vc; } catch (e) { /* no cookies */ }
  var path = loc.pathname, slug = slugOf(path);
  function signedIn() {
    try { return cookieOf(doc.cookie, "cm_signed") === "1"; } catch (e) { return false; }
  }

  function send(kind, f) {
    try {
      var body = eventBody(kind, { p: path, vid: vid, sid: sid }, f);
      if (body && nav && typeof nav.sendBeacon === "function") nav.sendBeacon(BEACON_URL, body);
    } catch (e) { /* never in the way of the page */ }
  }

  function referrerHost() {
    try {
      var h = new URL(doc.referrer).hostname.toLowerCase();
      return h && h !== loc.hostname.toLowerCase() ? h : "";
    } catch (e) { return ""; }
  }
  var q = new URLSearchParams(loc.search || "");
  send("page_view", { r: referrerHost(), us: q.get("utm_source"), um: q.get("utm_medium"), uc: q.get("utm_campaign") });

  // ── blog: the view and how far the reader got ──
  if (slug) {
    send("blog_view", { slug: slug });
    var seen = [], ticking = false;
    var measure = function () {
      ticking = false;
      var art = doc.querySelector("article.blog") || doc.body;
      var r = art.getBoundingClientRect(), h = root.innerHeight || 0;
      var ratio = r.height > 0 ? (h - r.top) / r.height : 1;
      var fresh = depthsPassed(ratio, seen);
      for (var i = 0; i < fresh.length; i++) { seen.push(fresh[i]); send("blog_scroll", { slug: slug, depth: fresh[i] }); }
      if (seen.length === DEPTHS.length) root.removeEventListener("scroll", onScroll);
    };
    var onScroll = function () { if (!ticking) { ticking = true; root.requestAnimationFrame(measure); } };
    root.addEventListener("scroll", onScroll, { passive: true });
  }

  // ── the modal ──
  var dlg = doc.getElementById("cm-signup");
  var canModal = !!(dlg && typeof dlg.showModal === "function");
  var opener = null, openCta = "";

  function attrJson() {
    try {
      var A = root.CMAttr;
      var v = A && A.parse(A.cookieValue(doc.cookie, A.COOKIE));
      return v ? JSON.stringify(v) : "";
    } catch (e) { return ""; }
  }

  function open(cta, ctaSlug, from) {
    openCta = cta;
    var links = dlg.querySelectorAll("a[data-provider]");
    for (var i = 0; i < links.length; i++) {
      var pr = links[i].getAttribute("data-provider");
      var href = signInHref(pr, { cta: cta, slug: ctaSlug, vid: vid, attr: attrJson() });
      if (href) links[i].setAttribute("href", href);
      links[i].setAttribute("data-slug", ctaSlug || "");
    }
    opener = from || null;
    doc.documentElement.classList.add("cm-modal-open");
    dlg.showModal();
    var first = dlg.querySelector("a[data-provider]");
    if (first) first.focus();
    send("signup_open", { from: cta });
  }

  if (canModal) {
    dlg.addEventListener("close", function () {
      doc.documentElement.classList.remove("cm-modal-open");
      if (opener && typeof opener.focus === "function") opener.focus();
      opener = null;
    });
    // A click on the backdrop (the dialog box itself, outside its panel) closes it.
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    var x = dlg.querySelector("[data-close]");
    if (x) x.addEventListener("click", function () { dlg.close(); });
  }

  doc.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || typeof t.closest !== "function") return;
    // A Copy button on an install command (agents.mjs): counted as cta_click "copy-<place>-<app>[-login|-setup]",
    // the one detail field the gateway keeps for a click on the page. No modal; site.js does the copy.
    var cp = t.closest("button[data-install]");
    if (cp) { var ci = token(cp.getAttribute("data-install")); if (ci) send("cta_click", { cta_id: "copy-" + ci }); return; }
    // A plain-link CTA (the free Engine install, its source): counted as cta_click, then the browser follows the
    // link; an outbound one is also counted as outbound_click below. No modal.
    var lk = t.closest("a[data-cta-link]");
    if (lk) { var li = token(lk.getAttribute("data-cta-link")); if (li) send("cta_click", { cta_id: li }); }
    var cta = lk ? null : t.closest("[data-cta]");
    if (cta) {
      var id = token(cta.getAttribute("data-cta"));
      send("cta_click", { cta_id: id });
      // A browser already signed in to the console (`cm_signed=1`, written by the console on sign-in, gateway
      // src/security/signed-hint.ts) goes straight to the app: the sign-in page would only redirect it after loading.
      if (id && signedIn() && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) {
        e.preventDefault();
        loc.assign(CONSOLE + APP);
        return;
      }
      if (canModal && id && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) {
        e.preventDefault();
        open(id, token(cta.getAttribute("data-slug")) || slug, cta);
      }
      return;
    }
    var a = lk || t.closest("a[href]");
    if (!a) return;
    var pr = a.getAttribute("data-provider");
    if (pr) { send("signup_start", { provider: pr, cta_id: openCta, slug: a.getAttribute("data-slug") }); return; }
    var host = outboundHost(a.getAttribute("href"), loc.hostname);
    if (host) send("outbound_click", { target: host, cta_id: a.getAttribute("data-install") });
  });
})(typeof window !== "undefined" ? window : globalThis);
