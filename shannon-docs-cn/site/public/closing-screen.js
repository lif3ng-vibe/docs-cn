/* Closing screen: at the very bottom of the page the closing call to action,
   the footer and the big wordmark fill the whole window. When they come up
   short (a tall window), the call to action grows until its top reaches the
   top of the window. When they are already taller, nothing changes. */
(function () {
  if (window.__kgEmbed || document.documentElement.classList.contains('kg-embed')) return;
  /* A drawn closing scene grows as one piece; the older plate grows its padding. */
  var scene = document.querySelector('.kc');
  var plates = document.querySelectorAll('.p2-final .p2-plate');
  var plate = scene || plates[plates.length - 1];
  if (!plate) return;
  var extra = 0;
  function fit() {
    if (scene) {
      scene.style.minHeight = '';
      var h = scene.getBoundingClientRect(), gap = window.innerHeight - (document.documentElement.scrollHeight - (h.top + window.scrollY));
      if (gap > 0) scene.style.minHeight = (h.height + gap + 1) + 'px';
      return;
    }
    plate.style.paddingTop = plate.style.paddingBottom = '';
    var cs = getComputedStyle(plate), top = parseFloat(cs.paddingTop), bottom = parseFloat(cs.paddingBottom);
    var nav = document.getElementById('main-nav');
    var bar = nav ? nav.offsetHeight : 0;
    var below = document.documentElement.scrollHeight - (plate.getBoundingClientRect().top + window.scrollY);
    extra = Math.max(0, window.innerHeight - below);
    if (extra) extra += 1; /* never leave a rounding hairline of the section above */
    if (!extra) return;
    /* The copy centers in the part of the plate the header does not cover. */
    var shift = Math.min(bar, extra) / 2;
    plate.style.paddingTop = (top + extra / 2 + shift) + 'px';
    plate.style.paddingBottom = (bottom + extra / 2 - shift) + 'px';
  }
  var queued = false;
  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; fit(); });
  }
  window.addEventListener('resize', queue, { passive: true });
  window.addEventListener('load', queue);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
  var footer = document.querySelector('body > footer');
  if (footer && window.ResizeObserver) new ResizeObserver(queue).observe(footer);
  fit();
})();
