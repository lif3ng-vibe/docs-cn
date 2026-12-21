// The Home "Headless CI" card: job and model switches. No animation: every change shows at once.
// Data is in the element's data-rows (written by ci-bench.mjs from the data file). Without this file the first state still reads.
(function () {
  var box = document.querySelector("[data-ci-block]");
  if (!box) return;
  var rows, texts;
  try { rows = JSON.parse(box.getAttribute("data-rows")); texts = JSON.parse(box.getAttribute("data-texts")); } catch (x) { return; }
  var models = box.querySelector("[data-f=models]");
  var ins = box.querySelectorAll("input"), i;
  for (i = 0; i < ins.length; i++) ins[i].disabled = false;
  function f(k) { return box.querySelector("[data-f=" + k + "]"); }
  function on(name) { return box.querySelector("input[name=" + name + "]:checked"); }
  function pick(use, model) { for (var j = 0; j < rows.length; j++) if (rows[j].use === use && rows[j].model === model) return rows[j]; return null; }
  function show() {
    var use = on("job").value, r = pick(use, on("model").value), both = 0, j;
    for (j = 0; j < rows.length; j++) if (rows[j].use === use) both++;
    if (!r) { box.querySelector("input[name=model]").checked = true; r = pick(use, on("model").value); }
    models.hidden = both < 2;
    f("pct").textContent = r.pct.toFixed(1) + "%";
    f("use").textContent = texts[use];
    f("fine").textContent = r.model + " · " + r.n + " paired runs · 95% range " + r.lo.toFixed(1) + " to " + r.hi.toFixed(1) + "%";
  }
  box.addEventListener("change", show);
})();
