(function () {
  var GW = "https://gateway.contextmode.ai", AN = "https://api.anthropic.com", CON = "https://console.contextmode.ai";
  // List price, Claude Sonnet 5.5, per million tokens: input 2, cache read 0.1, cache write 1h 4 (5m 2.5), output 10.
  var P = { inp: 2, read: 0.1, w1h: 4, w5m: 2.5, out: 10 };
  // Three different recorded tasks per job (real claude -p runs). Task A pays the cold prefix, B and C read what A wrote.
  var JOBS = {
    "ci-fix": ["requests", "express", "koa"],
    "triage": ["godot-124950", "zed-66189", "tauri-16340"],
    "mention-fix": ["loguru", "gin", "fd"]
  };
  // The recorded jobs are published in the public lab repo. The page loads a job from GitHub at this commit only when
  // Run is pressed, checks the sha256 of every file, and reads the local copy only when GitHub fails. The small
  // table below (size, source, hash) is all the page needs to describe a job before that.
  var PIN = "00b98260a23f8dac44e9d6ba2c48b29c2a534d37", RAW = "https://raw.githubusercontent.com/contextmode/ci-agent-bench/", BLOB = "https://github.com/contextmode/ci-agent-bench/blob/";
  var FILES = {
 "ci-fix--express": {
  "sha": "6eb91d0694f4c5c496c3ee88b2010115618bd12ff9efb301c544ec41ab4ad372",
  "up": "expressjs/express#7459",
  "url": "https://github.com/expressjs/express/pull/7459",
  "req": 6,
  "bytes": 332740,
  "tok": [
   18182,
   18922,
   19667,
   20174,
   20354,
   20697
  ],
  "stable": 14530,
  "outsum": 940
 },
 "ci-fix--koa": {
  "sha": "23ea1e6d034995d5709ef9fcb5dd34bbd2a41c5cb2fd4add8f831fb404c0e2f0",
  "up": "koajs/koa#2025",
  "url": "https://github.com/koajs/koa/pull/2025",
  "req": 6,
  "bytes": 328030,
  "tok": [
   18184,
   18869,
   19725,
   20076,
   20530,
   20953
  ],
  "stable": 14530,
  "outsum": 1464
 },
 "ci-fix--requests": {
  "sha": "c9fe1d30f6ca9b6b64a15a375a0379d2ac58a4bd2d3ba6af775dd0139b70831c",
  "up": "psf/requests#7205",
  "url": "https://github.com/psf/requests/pull/7205",
  "req": 4,
  "bytes": 223634,
  "tok": [
   18199,
   19806,
   21175,
   21605
  ],
  "stable": 14529,
  "outsum": 1127
 },
 "mention-fix--fd": {
  "sha": "5d6d3b3dfb134c2b45be51f6ca86898de417f2641747848b2c5ae74fd62ccba8",
  "up": "sharkdp/fd#2192",
  "url": "https://github.com/sharkdp/fd/issues/2192",
  "req": 8,
  "bytes": 540785,
  "tok": [
   19685,
   20864,
   23085,
   24008,
   24252,
   25685,
   25937,
   26147
  ],
  "stable": 14529,
  "outsum": 4313
 },
 "mention-fix--gin": {
  "sha": "0dda6552fe95c6c50b5af795a8c928fa2eb78e758cea088ba86c96387ba51e97",
  "up": "gin-gonic/gin#4851",
  "url": "https://github.com/gin-gonic/gin/issues/4851",
  "req": 9,
  "bytes": 528767,
  "tok": [
   19590,
   20714,
   22352,
   23257,
   10349,
   23425,
   23635,
   24314,
   24720
  ],
  "stable": 14529,
  "outsum": 2615
 },
 "mention-fix--loguru": {
  "sha": "03a63c6ff36b33d3de61642b190cd2fffe6bb099ca38e16af9987143f94c61b7",
  "up": "Delgan/loguru#1501",
  "url": "https://github.com/Delgan/loguru/issues/1501",
  "req": 5,
  "bytes": 313108,
  "tok": [
   20732,
   21423,
   23147,
   23612,
   23823
  ],
  "stable": 14529,
  "outsum": 2248
 },
 "triage--godot-124950": {
  "sha": "e165acc687b56ed6ebf4adc4265d25c250e92ffb6f7d81078a634412457c423d",
  "up": "godotengine/godot#124950",
  "url": "https://github.com/godotengine/godot/issues/124950",
  "req": 2,
  "bytes": 97519,
  "tok": [
   16803,
   18142
  ],
  "stable": 12382,
  "outsum": 179
 },
 "triage--tauri-16340": {
  "sha": "395d148422bbccc709a0356892bd1bda2d0dc9218bc1a9c1c4e3b169626ceb60",
  "up": "tauri-apps/tauri#16340",
  "url": "https://github.com/tauri-apps/tauri/issues/16340",
  "req": 2,
  "bytes": 101982,
  "tok": [
   16806,
   19651
  ],
  "stable": 12382,
  "outsum": 233
 },
 "triage--zed-66189": {
  "sha": "9d586fa76fedbd558324159c7378d8f11940b41960960e4e6cffa79696e1eda1",
  "up": "zed-industries/zed#66189",
  "url": "https://github.com/zed-industries/zed/issues/66189",
  "req": 2,
  "bytes": 108981,
  "tok": [
   16804,
   22068
  ],
  "stable": 12382,
  "outsum": 177
 }
};
  var MARGIN = 1.2;
  var $ = function (id) { return document.getElementById(id); };
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  // The site's own visitor id (onboard.js: cookie cm_vid, then localStorage), so try events join the funnel.
  function cookie(n) { var c = document.cookie.split("; "); for (var i = 0; i < c.length; i++) if (c[i].indexOf(n + "=") === 0) return decodeURIComponent(c[i].slice(n.length + 1)); return ""; }
  function stored(store, n) { try { return window[store].getItem(n) || ""; } catch (x) { return ""; } }
  var vid = cookie("cm_vid") || stored("localStorage", "cm_vid") || ((window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + String(Math.random()).slice(2));
  var sid = stored("sessionStorage", "cm_sid") || vid;
  var cache = {}, last = null, keyTold = false, running = false, pass = null, timer = 0;

  function beacon(e, extra) {
    var b = { v: 2, e: e, vid: vid, sid: sid, p: "/try" };
    for (var k in extra) b[k] = extra[k];
    try { fetch(GW + "/__site-event", { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify(b), keepalive: true }).catch(function () {}); } catch (x) {}
  }
  function usd(n) { return "$" + n.toFixed(n < 1 ? 4 : 2); }
  function cost(u) {
    var cc = u.cache_creation || {}, w1 = cc.ephemeral_1h_input_tokens, w5 = cc.ephemeral_5m_input_tokens;
    var w = u.cache_creation_input_tokens || 0, wc;
    if (typeof w1 === "number" || typeof w5 === "number") wc = (w1 || 0) * P.w1h + (w5 || 0) * P.w5m; else wc = w * P.w1h;
    return ((u.input_tokens || 0) * P.inp + (u.cache_read_input_tokens || 0) * P.read + wc) / 1e6;
  }
  // The signed-in pass (console /__try-pass): it lifts only the daily run limit. If the endpoint is missing or the
  // visitor is signed out, nothing changes and nothing is shown.
  function getPass() {
    return fetch(CON + "/__try-pass", { credentials: "include" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      pass = d && typeof d.pass === "string" && d.pass && (!d.exp || d.exp > Date.now() + 30000) ? d : null;
    }).catch(function () { pass = null; });
  }
  function sha256(text) {
    if (!(window.crypto && crypto.subtle)) return Promise.reject(new Error("no digest"));
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)).then(function (b) {
      var h = "", u = new Uint8Array(b); for (var i = 0; i < u.length; i++) h += (u[i] < 16 ? "0" : "") + u[i].toString(16); return h;
    });
  }
  function fetchChecked(url, want) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); }).then(function (t) {
      return sha256(t).then(function (h) { if (h !== want) throw new Error("sha256 differs"); return JSON.parse(t); });
    });
  }
  function loadOne(job, t) {
    var id = job + "--" + t, f = FILES[id];
    return fetchChecked(RAW + PIN + "/try/jobs/" + id + ".json", f.sha).catch(function () { return fetchChecked("/try/jobs/" + id + ".json", f.sha); });
  }
  // The big job JSON: only on Run.
  function load(job) {
    if (cache[job]) return Promise.resolve(cache[job]);
    return Promise.all(JOBS[job].map(function (t) { return loadOne(job, t); })).then(function (a) { cache[job] = a; return a; });
  }

  // ---- the published bar for the picked job (data-* on the <option>, written from the data file at build time)
  function cur() {
    var o = $("t-job").selectedOptions[0], d = o.dataset;
    return { id: o.value, name: o.textContent, pct: +d.pct, lo: +d.lo, hi: +d.hi, n: +d.n, model: d.model, text: d.text };
  }
  function count(el, to) {
    cancelAnimationFrame(timer);
    if (still) { el.textContent = to.toFixed(1) + "%"; return; }
    var t0 = 0;
    (function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3);
      el.textContent = (to * e).toFixed(1) + "%";
      if (k < 1) timer = requestAnimationFrame(step);
    })(performance.now());
  }
  function bars(el, a, b) {
    var i = el.querySelectorAll("i");
    if (!still) { i[0].style.setProperty("--w", "0%"); i[1].style.setProperty("--w", "0%"); }
    requestAnimationFrame(function () { requestAnimationFrame(function () { i[0].style.setProperty("--w", a + "%"); i[1].style.setProperty("--w", b + "%"); }); });
  }
  function published() {
    var j = cur();
    $("t-pd").textContent = "100%"; $("t-pg").textContent = j.pct.toFixed(1) + "% lower";
    bars($("t-pbars"), 100, Math.max(1, Math.round((100 - j.pct) * 10) / 10));
    count($("t-ppct"), j.pct);
    $("t-puse").textContent = j.text;
    $("t-pfine").textContent = j.model + " \u00b7 " + j.n + " paired runs \u00b7 95% range " + j.lo.toFixed(1) + " to " + j.hi.toFixed(1) + "%";
  }

  function link(href, text, cta) { var a = document.createElement("a"); a.href = href; a.textContent = text; a.setAttribute("data-cta-link", cta); return a; }
  function line(parts) { var p = document.createElement("p"); p.className = "try-note"; parts.forEach(function (x) { p.appendChild(typeof x === "string" ? document.createTextNode(x) : x); }); return p; }
  // "What runs": the public files at the pinned commit, with their hashes. Built from the table above, no download.
  function panel(job) {
    var box = $("t-what"); box.innerHTML = "";
    JOBS[job].forEach(function (t, i) {
      var id = job + "--" + t, f = FILES[id];
      box.appendChild(line(["Task " + "ABC".charAt(i) + (i === 0 ? " (cold): " : " (warm): "), link(f.url, f.up, "try-source"), ", " + f.req + " requests, ", link(BLOB + PIN + "/try/jobs/" + id + ".json", "exact JSON at the pinned commit", "try-source"), ", sha256 " + f.sha.slice(0, 12) + ", checked before it runs."]));
    });
    var d = line(["Direct: ", document.createElement("code"), " with your key."]); d.children[0].textContent = "api.anthropic.com/v1/messages"; box.appendChild(d);
    var g = line(["Gateway: ", document.createElement("code"), " with your key and the CI headers x-cm-ci-repo, x-cm-ci-ref, x-cm-ci-run."]); g.children[0].textContent = "gateway.contextmode.ai/v1/messages"; box.appendChild(g);
  }
  // Cost to you before Run. Each request goes out with max_tokens 1, so only input tokens are charged. Per task, from the
  // token counts in FILES (counted on the exact bodies, see try/tokens.json in the lab): task A writes its prefix once;
  // tasks B and C read the shared prefix (stable) and write only their own new tokens; every later request reads the
  // request before it and writes only what is new. The recorded output is added at list price. Both routes cost the
  // same, so the estimate is twice one route, with a 20% margin. The real cost appears in the table as it runs.
  function taskCost(f, cold) {
    var c = 0, t = f.tok;
    for (var i = 0; i < t.length; i++) {
      var r = i === 0 ? (cold ? 0 : f.stable) : 0;
      for (var k = 0; k < i; k++) if (t[k] <= t[i] && t[k] > r) r = t[k];
      c += (r * P.read + (t[i] - r) * P.w5m) / 1e6;
    }
    return c + f.outsum * P.out / 1e6;
  }
  function estimate() {
    var j = cur(), one = 0, n = 0;
    JOBS[j.id].forEach(function (t, i) { var f = FILES[j.id + "--" + t]; one += taskCost(f, i === 0); n += f.req; });
    var up = 2 * one * MARGIN;
    $("t-est").textContent = "Cost to you: up to " + usd(up) + " for both routes, 3 tasks, " + n + " requests in all. Only input tokens are charged; no answer is generated. The real cost appears in the table as it runs.";
    panel(j.id);
  }
  function pick() { published(); estimate(); $("t-result").classList.add("try-off"); }
  function left() {
    fetch(GW + "/__try-runs-left").then(function (r) { return r.json(); }).then(function (d) {
      var el = $("t-left");
      if (pass) { el.textContent = "You are signed in, so the daily run limit does not apply."; return; }
      el.textContent = d.left < 0 ? "" : d.left === 0 ? "Today's free try runs are used. Sign in to keep going." : "Free try runs left today: " + d.left + " (one run is one task).";
    }).catch(function () {});
  }
  function ready() { $("t-run").disabled = running || $("t-key").value.indexOf("sk-ant-") !== 0; }

  function send(route, body, key, n, runId) {
    var h = { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" };
    if (route === "direct") h["anthropic-dangerous-direct-browser-access"] = "true";
    else {
      h["x-cm-ci-repo"] = "contextmode-try/" + n; h["x-cm-ci-ref"] = "try"; h["x-cm-ci-run"] = runId; h["x-context-mode-banner"] = "off";
      if (pass) h["x-cm-try-pass"] = pass.pass;
    }
    // The recordings keep two fields the Messages API refuses from a plain client: a per-message output_config, and
    // stream (the page reads one JSON answer). Both are dropped here, the same way on both routes.
    var b = {}; for (var k in body) if (k !== "stream") b[k] = body[k];
    b.messages = body.messages.map(function (m) { var o = {}; for (var x in m) if (x !== "output_config") o[x] = m[x]; return o; });
    return fetch((route === "direct" ? AN : GW) + "/v1/messages", { method: "POST", headers: h, body: JSON.stringify(b) }).then(function (r) {
      return r.text().then(function (t) {
        var d = null; try { d = JSON.parse(t); } catch (x) {}
        if (!r.ok || !d || !d.usage) {
          var m = d && d.error && d.error.message ? d.error.message : "HTTP " + r.status;
          var err = new Error(r.status === 429 ? "Today's free try runs are used. Sign in to keep going." : m); err.status = r.status; throw err;
        }
        return d.usage;
      });
    });
  }
  // One route: the tasks one after the other, each task's requests one after the other. One run id per task, as in a real CI run.
  // Output tokens are the recorded ones of the real run, priced the same on both routes.
  function route(name, tasks, key, jobId, cells) {
    var costs = [], p = Promise.resolve();
    tasks.forEach(function (t, ti) {
      p = p.then(function () {
        var total = 0, q = Promise.resolve(), runId = String(Date.now()) + "-" + ti;
        t.requests.forEach(function (rq, i) {
          q = q.then(function () { return send(name, rq, key, jobId, runId); }).then(function (u) {
            total += cost(u) + (t.out[i] || 0) * P.out / 1e6;
            cells[ti].textContent = usd(total) + " (" + (i + 1) + "/" + t.requests.length + ")";
          });
        });
        return q.then(function () { costs.push(total); cells[ti].textContent = usd(total); });
      });
    });
    return p.then(function () { return costs; });
  }
  function addRow(label) { var tb = $("t-table").tBodies[0], r = tb.insertRow(); r.insertCell().textContent = label; r.insertCell().textContent = "..."; r.insertCell().textContent = "..."; return r; }
  function sum(a, from) { var t = 0; for (var i = from; i < a.length; i++) t += a[i]; return t; }

  function run() {
    var key = $("t-key").value.trim(), j = cur();
    running = true; ready(); $("t-result").classList.add("try-off"); $("t-msg").textContent = "Running. Two routes, three tasks each, about a minute."; $("t-steps").classList.remove("try-off"); $("t-table").tBodies[0].innerHTML = "";
    beacon("try_run_started", { job: j.id });
    getPass().then(function () { return load(j.id); }).then(function (tasks) {
      var rows = tasks.map(function (t, i) { return addRow("Task " + "ABC".charAt(i) + " (" + t.task + ")" + (i === 0 ? ", cold" : ", warm")); });
      var dc = rows.map(function (r) { return r.cells[1]; }), gc = rows.map(function (r) { return r.cells[2]; });
      return Promise.all([route("direct", tasks, key, j.id, dc), route("gateway", tasks, key, j.id, gc)]).then(function (a) {
        var d = a[0], g = a[1];
        var wd = sum(d, 1), wg = sum(g, 1), ad = sum(d, 0), ag = sum(g, 0);
        var w = addRow("Warm total (tasks B and C)"); w.cells[1].textContent = usd(wd); w.cells[2].textContent = usd(wg);
        var al = addRow("All tasks"); al.cells[1].textContent = usd(ad); al.cells[2].textContent = usd(ag);
        var pct = (wd - wg) / wd * 100, pctAll = (ad - ag) / ad * 100;
        last = { d: wd, g: wg, pct: pct, job: j };
        $("t-msg").textContent = "";
        $("t-big").textContent = pct.toFixed(1) + "%";
        $("t-yours").textContent = "Your saving on this job";
        $("t-pub").textContent = "Published for this job: " + j.pct.toFixed(1) + "% (95% range " + j.lo.toFixed(1) + " to " + j.hi.toFixed(1) + "%, " + j.n + " paired runs). All three of your tasks together: " + pctAll.toFixed(1) + "%. Your number is three recorded tasks, so it can differ.";
        var top = Math.max(j.pct, pct, 1);
        $("t-cmp").querySelector("[data-f=pub]").textContent = j.pct.toFixed(1) + "%"; $("t-cmp").querySelector("[data-f=you]").textContent = pct.toFixed(1) + "%";
        $("t-result").classList.remove("try-off"); month();
        bars($("t-cmp"), Math.max(0, j.pct / top * 100), Math.max(0, pct / top * 100));
        var q = pct < 0 ? "pct_n" + Math.round(-pct) : "pct_" + Math.round(pct);
        beacon("try_run_done", { job: j.id, saving: q });
      });
    }).catch(function (e) { $("t-msg").textContent = "Stopped: " + e.message; }).then(function () { running = false; ready(); left(); });
  }
  function month() {
    if (!last) return;
    var n = Number($("t-rpd").value) || 0, m = (last.d - last.g) * n * 30;
    $("t-month").textContent = "= about " + usd(m) + " a month saved (" + usd(last.d - last.g) + " per run, 30 days).";
  }

  $("t-job").addEventListener("change", pick);
  $("t-key").addEventListener("input", function () { ready(); if (!keyTold && $("t-key").value.indexOf("sk-ant-") === 0) { keyTold = true; beacon("try_key_entered", {}); } });
  $("t-run").addEventListener("click", run);
  $("t-rpd").addEventListener("input", month);
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest ? ev.target.closest("a[data-cta],a[data-install],a[data-cta-link]") : null;
    if (a) beacon("try_cta_click", { cta_id: a.getAttribute("data-cta") || a.getAttribute("data-cta-link") || a.getAttribute("data-install") });
  });
  pick(); getPass().then(left); beacon("try_view", {});
})();
