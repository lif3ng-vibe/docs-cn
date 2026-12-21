// site/static/site.js — the small behaviours every page shares (owner, 2026-10-08). The pages work without it:
// demos stay clickable, the hero diagram stays on its first step.
(() => {
  // Footer: the status page's own summary, e.g. "All systems operational". CORS is open on that JSON.
  const st = document.querySelector(".x-foot-status");
  if (st && window.fetch) {
    fetch("https://status.contextmode.ai/api/status.json").then((r) => (r.ok ? r.json() : null)).then((j) => {
      const s = j && j.status;
      if (!s || s.indicator === "unknown" || typeof s.description !== "string") return;
      st.dataset.level = s.indicator;
      st.querySelector("span").textContent = s.description;
    }).catch(() => {});
  }

  // Phone menu: a <details>, so it opens without this file. This closes it on Escape, when a link inside is followed
  // (a same-page link would otherwise leave it covering the page), and when the window grows past the phone layout.
  const mob = document.querySelector(".topnav-mob");
  if (mob) {
    const close = () => { mob.open = false; };
    mob.addEventListener("click", (e) => { if (e.target.closest(".topnav-mob-panel a")) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && mob.open) { close(); mob.querySelector("summary").focus(); } });
    matchMedia("(min-width: 861px)").addEventListener("change", (e) => { if (e.matches) close(); });
  }

  // Copy buttons ([data-copy]): on every page, so the install commands in docs and demos copy too.
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-copy]");
    if (!b || !navigator.clipboard) return;
    const text = b.dataset.copy || b.parentElement.querySelector("code").textContent;
    navigator.clipboard.writeText(text).then(() => {
      b.textContent = "Copied";
      b.dataset.done = "";
      setTimeout(() => { b.textContent = "Copy"; delete b.dataset.done; }, 1600);
    });
  });

  // Agent install picker ([data-epk], agents.mjs enginePicker): one panel at a time; #agent-<id> deep-links a panel and
  // the last choice stays in localStorage. With JavaScript off every panel shows and each tab links to its panel.
  for (const pk of document.querySelectorAll("[data-epk]")) {
    const tabs = [...pk.querySelectorAll(".epk-tab")];
    const panels = [...pk.querySelectorAll(".epk-p")];
    if (panels.length < 2) continue;
    pk.classList.add("js-epk");
    pk.querySelector(".epk-nav").setAttribute("role", "tablist");
    const show = (id, keep) => {
      if (!panels.some((p) => p.id === "agent-" + id)) id = panels[0].id.slice(6);
      for (const t of tabs) {
        const on = t.dataset.agent === id;
        t.setAttribute("role", "tab");
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.setAttribute("aria-controls", "agent-" + t.dataset.agent);
        t.tabIndex = on ? 0 : -1;
      }
      for (const p of panels) { p.hidden = p.id !== "agent-" + id; p.setAttribute("role", "tabpanel"); }
      if (keep) try { localStorage.setItem("cm-agent", id); } catch {}
    };
    let saved = "";
    try { saved = localStorage.getItem("cm-agent") || ""; } catch {}
    const fromHash = () => location.hash.startsWith("#agent-") ? location.hash.slice(7) : "";
    show(fromHash() || saved, false);
    pk.addEventListener("click", (e) => {
      const t = e.target.closest(".epk-tab");
      if (!t) return;
      e.preventDefault();
      show(t.dataset.agent, true);
      history.replaceState(null, "", "#agent-" + t.dataset.agent);
    });
    pk.addEventListener("keydown", (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0 || !["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      const n = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      tabs[n].focus();
      show(tabs[n].dataset.agent, true);
    });
    addEventListener("hashchange", () => { const h = fromHash(); if (h) show(h, true); });
  }

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seen = (el, on) => new IntersectionObserver((e) => on(e[0].isIntersecting), { threshold: 0.3 }).observe(el);

  // Demos: step through the options while on screen, until the reader picks one.
  for (const pick of document.querySelectorAll(".x-pick")) {
    const ins = [...pick.querySelectorAll(":scope > input")];
    const labels = [...pick.querySelectorAll(".x-pick-opts label")];
    // On a phone the tab row can be wider than its box. Keep the active tab in view by scrolling the row itself (never
    // the page), and mark the side that has more tabs so the CSS can fade it.
    const row = pick.querySelector(".x-pick-opts");
    const edges = () => {
      const more = row.scrollWidth - row.clientWidth;
      row.classList.toggle("fl", more > 1 && row.scrollLeft > 1);
      row.classList.toggle("fr", more > 1 && row.scrollLeft < more - 1);
    };
    const reveal = (smooth) => {
      const on = labels.find((l) => l.classList.contains("on"));
      if (!on || row.scrollWidth <= row.clientWidth) return;
      const r = on.getBoundingClientRect(), b = row.getBoundingClientRect();
      const left = row.scrollLeft + (r.left - b.left) - (row.clientWidth - r.width) / 2;
      row.scrollTo({ left, behavior: smooth && !still ? "smooth" : "auto" });
    };
    let ready = false;
    const mark = () => {
      labels.forEach((l, i) => l.classList.toggle("on", ins[i].checked));
      if (row) { reveal(ready); edges(); }
    };
    if (row) {
      row.addEventListener("scroll", edges, { passive: true });
      if (window.ResizeObserver) new ResizeObserver(edges).observe(row);
    }
    let timer = 0, user = false;
    const next = () => {
      const i = ins.findIndex((x) => x.checked);
      ins[(i + 1) % ins.length].checked = true;
      mark();
      pick.classList.remove("tick"); void pick.offsetWidth; pick.classList.add("tick");
    };
    ins.forEach((x) => x.addEventListener("change", () => { mark(); }));
    pick.addEventListener("pointerdown", () => { user = true; clearInterval(timer); pick.classList.remove("auto"); });
    pick.addEventListener("keydown", () => { user = true; clearInterval(timer); pick.classList.remove("auto"); });
    mark();
    ready = true;
    // A picker marked data-still (the plan table on /pricing) changes only when the reader picks.
    if (still || ins.length < 2 || pick.hasAttribute("data-still")) continue;
    seen(pick, (on) => {
      clearInterval(timer);
      if (on && !user) { pick.classList.add("auto", "tick"); timer = setInterval(next, 4200); }
      else pick.classList.remove("auto");
    });
  }

  // Hero diagram: one request at a time. The lane is the agent, the box is the group, and the box names the feature.
  const hx = document.querySelector(".hx");
  if (hx && !still) {
    const evs = [...hx.querySelectorAll(".hx-ev")], subs = [...hx.querySelectorAll(".hx-f small")];
    let step = 0, timer = 0;
    const show = () => {
      const e = evs[step];
      for (const x of evs) x.classList.toggle("on", x === e);
      hx.dataset.l = e.dataset.lane; hx.dataset.f = e.dataset.group;
      if (e.hasAttribute("data-block")) hx.dataset.block = ""; else delete hx.dataset.block;
      subs.forEach((s, k) => { s.textContent = String(k) === e.dataset.group ? e.dataset.feat : ""; });
      hx.classList.remove("run"); void hx.offsetWidth; hx.classList.add("run");
    };
    const go = () => { step = (step + 1) % evs.length; show(); };
    seen(hx, (on) => { clearInterval(timer); if (on) { hx.classList.add("run"); timer = setInterval(go, 3200); } });
  }

  // Engine reach: refresh each [data-reach] number from /api/reach.json (src/worker.js, cached 6 h). The build already
  // wrote the same figures, so a slow or failed read leaves the page as it is.
  const reach = document.querySelectorAll("[data-reach]");
  if (reach.length && window.fetch) {
    fetch("/api/reach.json").then((r) => (r.ok ? r.json() : null)).then((j) => {
      if (!j) return;
      const k = (n) => (n >= 1000 ? Math.floor(n / 1000) + "K" : String(n));
      for (const el of reach) {
        const v = j[el.getAttribute("data-reach")];
        if (Number.isInteger(v)) el.textContent = k(v);
      }
    }).catch(() => {});
  }

})();
