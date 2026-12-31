/* Native Plain chat for approved Keygraph marketing domains. */
(() => {
  'use strict';
  const allowedHosts = new Set(['localhost', '127.0.0.1', '[::1]', 'keygraph.net', 'www.keygraph.net', 'keygraph.io', 'www.keygraph.io']);
  if (!allowedHosts.has(window.location.hostname)) return;
  if (document.querySelector('[data-keygraph-plain-sdk]')) return;

  const script = document.createElement('script');
  script.src = 'https://chat.cdn-plain.com/index.js';
  script.async = true;
  const threadPrefix = ['keygraph.io', 'www.keygraph.io'].includes(location.hostname) ? 'kg-marketing' : 'kg-preview';
  script.dataset.keygraphPlainSdk = '';
  script.onload = () => {
    if (!window.Plain?.init) return;
    // A fixed launcher uses the layout viewport, which can extend past the visible window.
    const viewport = window.visualViewport;
    if (viewport) {
      const root = document.documentElement;
      function positionChat() {
        const right = root.clientWidth - viewport.offsetLeft - viewport.width;
        const bottom = root.clientHeight - viewport.offsetTop - viewport.height;
        root.style.setProperty('--kg-chat-right', Math.max(0, right) + 'px');
        root.style.setProperty('--kg-chat-bottom', Math.max(0, bottom) + 'px');
      }
      positionChat();
      viewport.addEventListener('resize', positionChat);
      viewport.addEventListener('scroll', positionChat);
    }
    window.Plain.init({
      appId: 'liveChatApp_01M4905BW6HXR9AN6S8TQK6K9E',
      requireAuthentication: true,
      theme: 'dark',
      hideLauncher: false,
      hideBranding: true,
      entryPoint: { type: 'default' },
      style: {
        brandColor: '#F2ECE0',
        brandBackgroundColor: '#1D1C19',
        launcherBackgroundColor: '#F2ECE0',
        launcherIconColor: '#121110',
      },
      logo: { url: new URL('/public/keygraph-k-cream.svg', window.location.origin).href, alt: 'Keygraph' },
      position: {
        right: 'calc(max(16px, env(safe-area-inset-right)) + var(--kg-chat-right, 0px))',
        bottom: 'calc(max(16px, env(safe-area-inset-bottom)) + var(--kg-chat-bottom, 0px))',
        zIndex: '900',
      },
      threadDetails: { priority: 3, externalId: `${threadPrefix}:${crypto.randomUUID()}` },
      chatButtons: [
        { text: 'Talk to sales', icon: 'support' },
        { text: 'Ask a question', icon: 'chat' },
        { text: 'Share feedback', icon: 'bulb' },
      ],
    });
  };
  // Chat is optional: a blocked vendor script must not affect navigation or CTAs.
  script.onerror = () => script.remove();
  // The vendor script is the largest file on the page and holds up a slow
  // computer while it starts, so it waits until the page has loaded and settled.
  const add = () => document.head.append(script);
  const later = () => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(add, { timeout: 2000 }) : add()), 2500);
  if (document.readyState === 'complete') later();
  else window.addEventListener('load', later, { once: true });
})();
