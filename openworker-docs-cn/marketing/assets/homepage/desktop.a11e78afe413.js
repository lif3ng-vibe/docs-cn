(() => {
  const menu = document.querySelector('.products-menu');
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
  const dialog = document.querySelector('dialog');
  const video = dialog.querySelector('video');
  let opener;
  document.querySelectorAll('[data-open-video]').forEach(b => b.addEventListener('click', () => { opener = b; dialog.showModal(); video.play().catch(() => {}); document.body.classList.add('modal-open'); }));
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { video.pause(); document.body.classList.remove('modal-open'); opener?.focus(); });
  dialog.addEventListener('click', e => { if(e.target === dialog) dialog.close(); });
  // Preserve the existing cookieless analytics, without recording local previews.
  if (['openworker.com', 'www.openworker.com'].includes(location.hostname)) {
    window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };
    window.plausible.init = window.plausible.init || function (options) { window.plausible.o = options || {}; };
    window.plausible.init();
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://plausible.io/js/pa-W_36DCAzUwdYv0A4quqzH.js';
    document.head.append(script);
  }
})();
