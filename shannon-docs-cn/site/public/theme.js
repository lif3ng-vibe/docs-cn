/* Load before the body so navigation never paints the other theme first. */
(function () {
  const key = 'kg-theme';
  function readTheme() {
    try {
      const match = document.cookie.match(/(?:^|;\s*)kg-theme=(light|dark)(?:;|$)/);
      if (match) return match[1];
    } catch { /* Storage can be disabled. */ }
    try { return localStorage.getItem(key) === 'light' ? 'light' : 'dark'; }
    catch { return 'dark'; }
  }
  function saveTheme(theme) {
    // The only shared value is the display preference selected in the footer.
    const domain = location.hostname.match(/^(?:(?:www|cve-mcp|scanner)\.)?(keygraph\.(?:io|net))$/);
    if ((domain && location.protocol === 'https:') || location.hostname === 'localhost') {
      const scope = domain ? '; Domain=' + domain[1] + '; Secure' : '';
      try { document.cookie = key + '=' + theme + '; Path=/; Max-Age=31536000; SameSite=Lax' + scope; }
      catch { /* Keep the local fallback. */ }
    }
    try { localStorage.setItem(key, theme); } catch { /* This tab can still switch. */ }
  }
  const root = document.documentElement;
  let control;
  function apply(value) {
    const theme = value === 'light' ? 'light' : 'dark';
    const light = theme === 'light';
    root.dataset.theme = theme;
    if (control) control.setAttribute('aria-checked', String(light));
    const color = document.querySelector('meta[name="theme-color"]');
    if (color) color.content = light ? '#F2ECE0' : '#121110';
    const scheme = document.querySelector('meta[name="color-scheme"]');
    if (scheme) scheme.content = theme;
    window.dispatchEvent(new Event('kg-themechange'));
  }
  function restore() {
    apply(readTheme());
  }
  // Use the operating system setting as a floor. Changing the preference
  // also stops canvases already on screen, without reloading the page.
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let motionButton;
  let requested = false;
  try { requested = localStorage.getItem('kg-reduce-motion') === 'true'; } catch {}
  function syncMotion() {
    const limited = requested || reduce.matches;
    root.dataset.motion = limited ? 'reduce' : 'full';
    if (motionButton) {
      motionButton.setAttribute('aria-checked', String(limited));
      motionButton.disabled = reduce.matches;
      motionButton.textContent = reduce.matches ? 'Reduced motion (system)' : 'Reduce motion';
    }
    window.dispatchEvent(new Event('kg-motionchange'));
  }
  syncMotion();
  reduce.addEventListener('change', syncMotion);
  restore();
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) restore();
    if (event.key === 'kg-reduce-motion' || event.key === null) {
      requested = event.newValue === 'true';
      syncMotion();
    }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) restore();
  });
  document.addEventListener('DOMContentLoaded', () => {
    // Starlight links to its heading. Give the skip target keyboard focus too.
    const title = document.querySelector('main h1#_top');
    if (title) title.tabIndex = -1;

    // Tables and long code examples need keyboard access only when they scroll.
    const updateScroll = element => {
      const style = getComputedStyle(element);
      const canScroll = (overflow, extent) => /auto|scroll/.test(overflow) && extent > 1;
      if (canScroll(style.overflowX, element.scrollWidth - element.clientWidth) ||
          canScroll(style.overflowY, element.scrollHeight - element.clientHeight)) {
        element.tabIndex = 0;
      } else element.removeAttribute('tabindex');
    };
    const scrollAreas = document.querySelectorAll('pre:not([tabindex]), .blog-table-wrap, .blog-figure, .lg-table, .table-scroll, .kf-links, .kf-line, .sx-scan .sx-cols, .sx-steps .sx-cols, .en-ci ul, .sl-markdown-content table');
    const resize = new ResizeObserver(entries => entries.forEach(({ target }) => updateScroll(target)));
    scrollAreas.forEach(element => {
      updateScroll(element);
      resize.observe(element);
      element.querySelectorAll('img').forEach(img => img.addEventListener('load', () => updateScroll(element)));
    });

    // A small typographic probe follows user styles as well as zoom changes.
    const probe = document.createElement('span');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;left:0;top:0;width:max-content;white-space:nowrap;font-size:16px';
    probe.textContent = 'Spacing test';
    document.body.append(probe);
    new ResizeObserver(() => {
      const style = getComputedStyle(probe);
      const em = parseFloat(style.fontSize);
      root.toggleAttribute('data-wide-spacing', parseFloat(style.letterSpacing) >= .08 * em || parseFloat(style.wordSpacing) >= .12 * em);
    }).observe(probe);

    const socials = document.querySelector('footer .kf-side .footer-socials');
    if (!socials) return;
    control = document.createElement('button');
    control.className = 'footer-link kg-theme-switch';
    control.type = 'button';
    control.setAttribute('role', 'switch');
    control.setAttribute('aria-checked', String(root.dataset.theme === 'light'));
    control.textContent = 'Light mode';
    control.addEventListener('click', () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      // Cross-fade the whole page between themes. Reduced motion and older
      // browsers keep the instant switch.
      if (document.startViewTransition && root.dataset.motion !== 'reduce') {
        document.startViewTransition(() => apply(next));
      } else apply(next);
      saveTheme(next);
    });
    motionButton = document.createElement('button');
    motionButton.type = 'button';
    motionButton.className = 'footer-link kg-motion-switch';
    motionButton.setAttribute('role', 'switch');
    motionButton.addEventListener('click', () => {
      requested = !requested;
      try { localStorage.setItem('kg-reduce-motion', String(requested)); } catch {}
      syncMotion();
    });
    syncMotion();
    const preferences = document.createElement('div');
    preferences.className = 'kg-display-preferences';
    preferences.append(control, motionButton);
    socials.after(preferences);
  });
})();
