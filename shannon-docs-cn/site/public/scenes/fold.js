/* Rows that fold open (questions, docs groups) open and close smoothly. In a
   group where only one row is open at a time, the old answer closes while the
   new one opens, at the same speed, so nothing jumps. Without this script the
   rows still work, they just switch. */
(function () {
  if (!document.createElement('div').animate) return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)'), live = new WeakMap(), EASE = 'cubic-bezier(0.32, 0, 0.12, 1)', TOP = 92;
  function px(v) { return parseFloat(v) || 0; }
  /* The browser closes the other rows of a named group in one step, so the
     group is kept here instead. */
  function group(d) { if (d.hasAttribute('name')) { d.setAttribute('data-fold', d.getAttribute('name')); d.removeAttribute('name'); } return d.getAttribute('data-fold'); }
  function body(d, s) { return Array.prototype.filter.call(d.children, function (c) { return c !== s; }); }
  function floats(els) { return els.some(function (e) { var p = getComputedStyle(e).position; return p === 'absolute' || p === 'fixed'; }); }
  function stop(d) { var a = live.get(d); if (a) { live.delete(d); a.forEach(function (x) { x.cancel(); }); } }
  function plan(d, open) {
    var s = d.querySelector(':scope > summary'), from = d.getBoundingClientRect().height; stop(d);
    if (open) { d.open = true; d.classList.remove('is-closing'); } else d.classList.add('is-closing');
    var c = getComputedStyle(d), m = getComputedStyle(s), edge = px(c.borderTopWidth) + px(c.borderBottomWidth) + px(c.paddingTop) + px(c.paddingBottom),
      to = open ? d.getBoundingClientRect().height : s.getBoundingClientRect().height + px(m.marginTop) + px(m.marginBottom) + edge;
    return { d: d, s: s, open: open, from: from, to: to, less: c.boxSizing === 'border-box' ? 0 : edge, els: body(d, s) };
  }
  function play(r, ms) {
    var d = r.d, over = floats(r.els), seen = r.open ? Math.min(1, Math.max(0, (r.from - r.s.offsetHeight) / Math.max(1, r.to - r.s.offsetHeight))) : 1, a = [];
    if (!over) { d.style.overflow = 'clip'; a.push(d.animate([{ height: r.from - r.less + 'px' }, { height: r.to - r.less + 'px' }], { duration: ms, easing: EASE })); }
    r.els.forEach(function (e) { a.push(e.animate(r.open ? [{ opacity: seen }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: r.open ? ms : ms * 0.6, easing: 'ease-out', fill: r.open ? 'none' : 'forwards' })); });
    live.set(d, a); var main = a[0] || null;
    function done() { if (live.get(d) !== a) return; if (!r.open) d.open = false; d.classList.remove('is-closing'); stop(d); d.style.overflow = ''; }
    if (main) main.onfinish = done; else done();
  }
  function turn(s, d) {
    var open = !d.open || d.classList.contains('is-closing'), g = group(d), set = [];
    if (open && g) document.querySelectorAll('details[data-fold="' + g + '"], details[name="' + g + '"]').forEach(function (o) { group(o); if (o !== d && o.open && !o.classList.contains('is-closing')) set.push(plan(o, false)); });
    set.unshift(plan(d, open));
    var far = Math.max.apply(null, set.map(function (r) { return Math.abs(r.to - r.from); })), ms = (still.matches || document.documentElement.dataset.motion === 'reduce') ? 1 : Math.round(340 + Math.min(280, far * 0.4)), end = performance.now() + ms + 60;
    set.forEach(function (r) { play(r, ms); });
    /* A long answer closing above would carry the row you clicked off the top
       of the window: hold it just under the header instead. */
    if (set.length > 1) (function hold() { var t = s.getBoundingClientRect().top; if (t < TOP) window.scrollBy({ top: t - TOP, behavior: 'instant' }); if (performance.now() < end) requestAnimationFrame(hold); })();
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || !e.target.closest) return;
    var s = e.target.closest('summary'), d = s && s.parentElement; if (!d || d.tagName !== 'DETAILS' || (e.target.closest('a, button, input') && s.contains(e.target.closest('a, button, input')))) return;
    e.preventDefault(); turn(s, d);
  });
  document.querySelectorAll('details[name]').forEach(group);
})();
