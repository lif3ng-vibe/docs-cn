/* Morphing mega menu: one box behind the panels that resizes and slides from
   the menu you are leaving to the menu you are entering, instead of each panel
   popping in and out on its own. The panels keep their own contents and their
   own fade; only the surface (fill, border, corners) moves, which is what
   reads as the menu "growing" into the next shape.

   The panels give up their own surface only once this has run and tagged the
   document (html.kg-nav-morph), so with the script blocked the menus look and
   behave exactly as they did. */
(function () {
  var nav = document.getElementById('main-nav');
  if (!nav) return;
  var wraps = [].slice.call(nav.querySelectorAll('.nav-mega'));
  if (!wraps.length) return;

  var box = document.createElement('div');
  box.className = 'nav-mega-morph';
  box.setAttribute('aria-hidden', 'true');
  nav.appendChild(box);
  document.documentElement.classList.add('kg-nav-morph');

  var open = null, hideT = 0;

  function panelOf(w) { return w.querySelector('.nav-dropdown'); }
  function place(p) {
    /* The panels are laid out whether or not they are visible (they hide with
       visibility, not display), so the target rect is readable at any time. */
    var r = p.getBoundingClientRect();
    /* The panel slides down a few px as it opens, so the rect read on hover is
       still mid-slide. Take its vertical translate back out to land the box
       (and its bottom border) where the panel comes to rest. */
    var ty = 0;
    try { ty = new DOMMatrixReadOnly(getComputedStyle(p).transform).m42 || 0; } catch (e) {}
    box.style.width = r.width + 'px';
    box.style.height = r.height + 'px';
    box.style.left = r.left + 'px';
    box.style.top = (r.top - ty) + 'px';
  }
  // Hover and keyboard focus can point at different triggers. Only the most
  // recent interaction owns the surface, the panel and its expanded state.
  function close() {
    clearTimeout(hideT);
    if (!open) return;
    open.querySelector('.nav-dropdown-trigger').setAttribute('aria-expanded', 'false');
    box.classList.remove('is-open');
    open = null;
  }
  function show(w) {
    clearTimeout(hideT);
    if (open === w) return;
    var first = !open;
    close();
    open = w;
    w.querySelector('.nav-dropdown-trigger').setAttribute('aria-expanded', 'true');
    if (first) box.style.transition = 'none';
    place(panelOf(w));
    if (first) {
      void box.offsetHeight;
      box.style.transition = '';
    }
    box.classList.add('is-open');
  }
  function hideSoon() {
    clearTimeout(hideT);
    hideT = setTimeout(close, 100);
  }

  wraps.forEach(function (w) {
    var trigger = w.querySelector('.nav-dropdown-trigger'), panel = panelOf(w);
    panel.id = w.id + '-panel';
    trigger.setAttribute('aria-controls', panel.id);
    // These are disclosure buttons with ordinary links, not ARIA menus.
    trigger.removeAttribute('aria-haspopup');
    w.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'touch') show(w);
    });
    w.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'touch' && open === w && !panel.contains(document.activeElement)) hideSoon();
    });
    trigger.addEventListener('click', function (e) {
      // A mouse click follows pointerenter. Keep the menu it just opened.
      if (open === w && (e.detail === 0 || e.pointerType === 'touch')) close();
      else show(w);
    });
    trigger.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown') return;
      e.preventDefault();
      show(w);
      panel.querySelector('a').focus();
    });
    panel.addEventListener('focusin', function () { show(w); });
    w.addEventListener('focusout', function (e) {
      if (open === w && !w.contains(e.relatedTarget)) close();
    });
  });
  document.addEventListener('pointerdown', function (e) {
    if (open && !open.contains(e.target)) close();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !open) return;
    var trigger = open.querySelector('.nav-dropdown-trigger');
    close();
    trigger.focus({ preventScroll: true });
  });
  window.addEventListener('blur', close);
  function track() {
    if (!open) return;
    if (!open.offsetWidth) close();
    else place(panelOf(open));
  }
  window.addEventListener('resize', track, { passive: true });
  window.addEventListener('scroll', track, { passive: true });
  if (window.ResizeObserver) {
    var observer = new ResizeObserver(track);
    wraps.forEach(function (w) { observer.observe(panelOf(w)); });
  }

  var mobile = document.getElementById('nav-mobile-menu');
  var hamburger = document.getElementById('nav-hamburger');
  if (mobile && hamburger) {
    hamburger.setAttribute('aria-controls', mobile.id);
    mobile.setAttribute('role', 'navigation');
    mobile.setAttribute('aria-label', 'Mobile navigation');
    function route(url) { return url.pathname.replace(/(?:index)?\.html$/, '').replace(/\/$/, ''); }
    mobile.querySelectorAll('a[href]').forEach(function (link) {
      if (link.origin === location.origin && route(link) === route(location)) link.setAttribute('aria-current', 'page');
    });
    function sync() {
      var expanded = mobile.classList.contains('open');
      hamburger.setAttribute('aria-expanded', String(expanded));
      hamburger.setAttribute('aria-label', expanded ? 'Close menu' : 'Open menu');
    }
    sync();
    window.addEventListener('resize', function () {
      if (mobile.classList.contains('open') && !hamburger.getClientRects().length) closeMobile();
    });
    new MutationObserver(sync).observe(mobile, { attributes: true, attributeFilter: ['class'] });
    function closeMobile() {
      mobile.classList.remove('open');
      hamburger.classList.remove('open');
      sync();
    }
    // Let Tab move naturally. Close the overlay before it can obscure focus.
    document.addEventListener('focusin', function (e) {
      if (mobile.classList.contains('open') && !mobile.contains(e.target) && !hamburger.contains(e.target)) closeMobile();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !mobile.classList.contains('open')) return;
      closeMobile();
      hamburger.focus({ preventScroll: true });
    });
  }
})();

/* Header CTA: the two labels sit in the same grid cell and cross-fade as the
   bar condenses, so "Schedule a Technical Demo" fades out with the rest of the
   header and "Contact Sales" fades in rather than cutting. The button's width
   is set to whichever label is showing, so the pill eases between the two
   instead of snapping. */
(function () {
  var nav = document.getElementById('main-nav');
  if (!nav) return;
  var cta = nav.querySelector('.btn-primary');
  if (!cta) return;
  var top = cta.querySelector('.nav-cta-top'), scrolled = cta.querySelector('.nav-cta-scrolled');
  if (!top || !scrolled) return;
  document.documentElement.classList.add('kg-nav-cta-fade');
  function size() {
    var cs = getComputedStyle(cta);
    var pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) +
              parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
    var label = nav.classList.contains('is-condensed') ? scrolled : top;
    var w = label.getBoundingClientRect().width;
    if (w) cta.style.width = Math.ceil(w + pad) + 'px';
  }
  if (window.MutationObserver) {
    new MutationObserver(size).observe(nav, { attributes: true, attributeFilter: ['class'] });
  }
  window.addEventListener('resize', size, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  size();
})();
