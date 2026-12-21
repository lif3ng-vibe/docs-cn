// site/static/engine-docs.js: the controls for the demos on /docs/engine/*. The demos are plain HTML that reads without
// this file; here we add a picker row, a slider, Back/Next and a Run button, and move a class. No network calls.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; };
  const range = (n, v, label, fn) => {
    const r = el("input", "eng-r"); r.type = "range"; r.min = "0"; r.max = String(n); r.value = String(v); r.setAttribute("aria-label", label);
    r.addEventListener("input", () => fn(+r.value));
    return r;
  };
  const seen = (e, on) => new IntersectionObserver((x) => on(x[0].isIntersecting), { threshold: 0.3 }).observe(e);

  // Bytes: a slider over the table rows; the bars show raw output and what entered the context.
  function bytes(r) {
    const rows = [...r.querySelectorAll("tbody tr")];
    const name = el("p", "eng-bytes-name"), val = el("p", "eng-bytes-val");
    const sz = el("div", "x-sz");
    const bar = (label) => { const d = el("div"); const i = el("i"); const b = el("b"); d.append(el("span", "", label), i, b); sz.append(d); return [i, b]; };
    const [rawI, rawB] = bar("Output"), [inI, inB] = bar("Entered the context");
    rawI.classList.add("o");
    const show = (k) => {
      const row = rows[k], raw = +row.dataset.raw, inn = +row.dataset.in;
      name.textContent = row.cells[0].textContent;
      rawI.style.setProperty("--w", "100%");
      inI.style.setProperty("--w", Math.max(inn / raw * 100, 1.5) + "%");
      rawB.textContent = raw.toFixed(1) + " KB";
      inB.textContent = inn.toFixed(1) + " KB";
      val.textContent = raw.toFixed(1) + " KB of output, " + inn.toFixed(1) + " KB entered the context (" + row.cells[3].textContent + " saved)";
      rows.forEach((x, j) => x.setAttribute("aria-current", String(j === k)));
      slider.value = String(k);
    };
    const slider = range(rows.length - 1, 0, "Pick a tool output", show);
    const box = el("div", "eng-bytes-box");
    box.setAttribute("aria-live", "polite");
    box.append(slider, name, sz, val);
    r.insertBefore(box, r.firstChild);
    rows.forEach((row, k) => row.addEventListener("click", () => show(k)));
    show(0);
  }

  // Tool call: Back, Next and Play step through the list; Play stops at the last step, on a click or off screen.
  function flow(r) {
    const steps = [...r.querySelectorAll(".eng-flow-s")];
    const ctl = el("div", "eng-flow-ctl"), label = el("span", "eng-flow-n");
    label.setAttribute("aria-live", "polite");
    let i = 0, timer = 0;
    const stop = () => { clearInterval(timer); timer = 0; play.textContent = "Play"; };
    const go = (n) => {
      i = Math.max(0, Math.min(steps.length - 1, n));
      steps.forEach((s, k) => { s.classList.toggle("on", k === i); s.classList.toggle("done", k < i); });
      label.textContent = "Step " + (i + 1) + ": " + steps[i].querySelector(".eng-flow-h").textContent;
      back.disabled = i === 0;
      next.disabled = i === steps.length - 1;
    };
    const back = btn("eng-btn", "Back", () => { stop(); go(i - 1); });
    const next = btn("eng-btn", "Next", () => { stop(); go(i + 1); });
    const play = btn("eng-btn", "Play", () => {
      if (timer) return stop();
      if (i === steps.length - 1) go(0);
      play.textContent = "Pause";
      timer = setInterval(() => { go(i + 1); if (i === steps.length - 1) stop(); }, 1600);
    });
    ctl.append(back, label, next);
    if (!still) { ctl.append(play); seen(r, (on) => { if (!on) stop(); }); }
    ctl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { stop(); go(i + 1); } else if (e.key === "ArrowLeft") { stop(); go(i - 1); }
    });
    r.querySelector(".eng-flow-steps").after(ctl);
    go(0);
  }

  // Session: the slider reveals turns; past the compaction row, the logged turns light up as the source of the state block.
  function session(r) {
    const rows = [...r.querySelectorAll(".eng-sess-t li")], state = r.querySelector(".eng-sess-state");
    const c = rows.findIndex((li) => li.dataset.kind === "compact");
    const logged = ["prompt", "edit", "command", "error", "decision"];
    const show = (n) => {
      rows.forEach((li, k) => {
        li.classList.toggle("on", k < n);
        li.classList.toggle("src", n > c && k < c && logged.includes(li.dataset.kind));
      });
      state.classList.toggle("on", n > c + 1);
    };
    const s = range(rows.length, rows.length, "Move through the session", show);
    s.min = "1";
    r.insertBefore(s, r.firstChild);
    show(rows.length);
  }

  // Doctor: Run clears the marks and ticks each row in order.
  function doctor(r) {
    const rows = [...r.querySelectorAll(".eng-doc-l li")];
    let timer = 0;
    r.append(btn("eng-btn", "Run the sample", () => {
      clearInterval(timer);
      rows.forEach((li) => li.classList.add("wait"));
      if (still) return rows.forEach((li) => li.classList.remove("wait"));
      let k = 0;
      timer = setInterval(() => { rows[k++].classList.remove("wait"); if (k === rows.length) clearInterval(timer); }, 150);
    }));
  }

  const kinds = { bytes, flow, session, doctor };
  for (const r of document.querySelectorAll("[data-eng-demo]")) {
    const f = kinds[r.dataset.engDemo];
    if (!f) continue;
    f(r);
    r.classList.add("js-on");
  }
})();
