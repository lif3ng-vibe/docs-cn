/* Cookie consent init for the Keygraph marketing site.
   Uses vanilla-cookieconsent v3 (self-hosted under /public/vendor/cookieconsent/).
   One optional category, wired to Google Consent Mode v2 and a dataLayer flag:
     marketing -> ad_storage, ad_user_data, ad_personalization + cc_marketing
   analytics_storage and cc_analytics are always sent as denied/false: Google
   Analytics is retired (23 Nov 2026), and the site's analytics is cookie-free,
   server-side Plausible (src/worker.js), which the banner does not control.
   GTM (GTM-5V39ZK9V) reads those: the LinkedIn Insight tag requires ad_storage
   and ad_user_data, and the Leadpipe tag fires only when cc_marketing is true.
   The footer "Cookie 设置" link (data-cc="show-preferencesModal") reopens
   the preferences panel so consent can be changed or withdrawn at any time.

   Never add a category keyed "analytics". The previous version of this file
   read an "analytics" category as consent to analytics AND marketing, and
   browsers can keep that old file cached for up to 30 days on any page that
   still loads it without ?v=2. If analytics cookies come back, key the
   category "measurement" so a stale copy finds no "analytics" and denies
   everything. */
(function () {
  if (window.__kgEmbed) return;

  var REVISION = 1;
  var lastSynced = null;

  function gtag() {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(arguments);
  }

  function has(cookie, category) {
    return !!(cookie && cookie.categories && cookie.categories.indexOf(category) !== -1);
  }

  function syncConsent(cookie) {
    var marketing = has(cookie, 'marketing');
    var ads = marketing ? 'granted' : 'denied';
    gtag('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: ads,
      ad_user_data: ads,
      ad_personalization: ads
    });
    // GTM custom event so consent-gated non-Google tags (LinkedIn Insight,
    // Leadpipe) trigger on the visitor's choice in the same page view.
    window.dataLayer.push({
      event: 'cookie_consent_update',
      cc_analytics: false,
      cc_marketing: marketing
    });
    lastSynced = marketing ? 'm' : '';
    // Leadpipe also keeps its visitor ID in localStorage, which autoClear
    // (cookies only) cannot reach. Remove it whenever Marketing is off.
    if (!marketing) {
      try { localStorage.removeItem('dsb'); } catch (e) {}
    }
  }

  // The library builds the banner with its buttons before the 隐私政策
  // link, and Accept All before Only Required. Put the DOM in the order the
  // banner is read (隐私政策, Manage Preferences, Only Required,
  // Accept All) so keyboard focus follows the layout, and tag the two button
  // groups so cookie-consent.css can place them without relying on position.
  function orderBanner(modal) {
    var btns = modal.querySelector('.cm__btns');
    var footer = modal.querySelector('.cm__footer');
    if (!btns) return;
    var all = btns.querySelector('[data-role="all"]');
    var necessary = btns.querySelector('[data-role="necessary"]');
    var show = btns.querySelector('[data-role="show"]');
    var actions = all && all.parentNode;
    var prefs = show && show.parentNode;
    if (actions) {
      actions.classList.add('kg-cc-actions');
      if (necessary && necessary.parentNode === actions) actions.insertBefore(necessary, all);
    }
    if (prefs && prefs !== actions) {
      prefs.classList.add('kg-cc-prefs');
      btns.insertBefore(prefs, btns.firstChild);
    }
    if (footer) btns.parentNode.insertBefore(footer, btns);
  }

  // The library renders each category as a collapsed accordion. Open them
  // all, so every category's purpose is readable before the visitor decides
  // (they can still collapse one). The library marks a collapsed
  // description aria-hidden="true" and flips it to "false" when its own
  // toggle opens it, so do the same here, or screen readers skip the
  // descriptions that are visibly open.
  function expandSections(modal) {
    var sections = modal.querySelectorAll('.pm__section--expandable');
    for (var i = 0; i < sections.length; i++) {
      sections[i].classList.add('is-expanded');
      var title = sections[i].querySelector('.pm__section-title');
      if (title) title.setAttribute('aria-expanded', 'true');
      var desc = sections[i].querySelector('.pm__section-desc-wrapper');
      if (desc) desc.setAttribute('aria-hidden', 'false');
    }
  }

  // Leave consent denied if the vendor is blocked or fails to load.
  var retries = 0;
  function init() {
    if (typeof window.CookieConsent === 'undefined') {
      if (retries++ < 8) setTimeout(init, Math.min(1000, 50 * Math.pow(2, retries - 1)));
      return;
    }

    // Global Privacy Control: honor a browser-level opt-out for visitors who
    // haven't made an explicit choice yet (required in CA/CO). The banner is
    // never shown to them; required-only is recorded once run() has loaded
    // any stored choice. They can still opt in later from the footer
    // "Cookie 设置" link.
    var gpc = navigator.globalPrivacyControl === true;

    var ready = window.CookieConsent.run({
      autoShow: !gpc,
      // Bump when the categories change. A stored choice from an older
      // revision is treated as no choice, so the banner asks again. Revision 1
      // replaced the old combined "analytics" category (analytics + marketing)
      // with a single marketing category.
      revision: REVISION,
      guiOptions: {
        consentModal: {
          layout: 'box',
          position: 'bottom center',
          equalWeightButtons: true,
          flipButtons: false
        },
        preferencesModal: {
          layout: 'box',
          equalWeightButtons: true,
          flipButtons: false
        }
      },
      categories: {
        necessary: { readOnly: true, enabled: true },
        // On opt-out or withdrawal, autoClear erases the first-party cookies
        // these trackers already set, so withdrawing removes prior tracking
        // state, not just future tracking (syncConsent removes Leadpipe's
        // localStorage copy, which autoClear cannot reach). reloadPage reloads
        // once when Marketing is turned off after being accepted, so scripts
        // already running on the page (LinkedIn Insight, Leadpipe) stop.
        // Third-party cookies on other domains (linkedin.com, leadpipe.com)
        // cannot be cleared from here.
        marketing: {
          autoClear: {
            cookies: [
              { name: /^_ga/ },        // Google Analytics (retired; clears leftovers)
              { name: '_gid' },
              { name: /^_gat/ },
              { name: /^_gcl/ },       // Google Ads conversion linker
              { name: /^_lc2_fpi/ },   // LinkedIn Insight (LiveIntent, loaded by Leadpipe, uses it too)
              { name: '_li_ss' },
              { name: '_li_dcdm_c' },
              { name: /^bcookie$/ },
              { name: /^lidc$/ },
              { name: 'dsb' },         // Leadpipe visitor ID (1 year)
              { name: /^syft\./ }      // Vector (Syft) (retired; clears leftovers)
            ],
            reloadPage: true
          }
        }
      },
      language: {
        default: 'en',
        translations: {
          en: {
            consentModal: {
              label: 'Cookie 同意',
              title: '',
              description: '本站运行需要必需 Cookie。在你选择之后，我们还会使用营销 Cookie。',
              acceptAllBtn: '全部接受',
              acceptNecessaryBtn: '仅必需',
              showPreferencesBtn: '管理偏好',
              footer: '<a href="/docs-cn/shannon/privacy.html">隐私政策</a>'
            },
            preferencesModal: {
              title: 'Cookie 设置',
              acceptAllBtn: '全部接受',
              acceptNecessaryBtn: '仅必需',
              savePreferencesBtn: '保存选择',
              closeIconLabel: '关闭',
              sections: [
                {
                  description: '选择我们是否可以使用可选的营销 Cookie。必需 Cookie 因站点运行需要而保持开启。你随时可以在页脚的 Cookie 设置中更改选择。'
                },
                {
                  title: '必需',
                  description: '保持站点安全可用、记住你的 Cookie 选择，并运行支持聊天。始终开启。',
                  linkedCategory: 'necessary'
                },
                {
                  title: '营销',
                  description: '衡量我们的 LinkedIn 广告效果，识别访问我们的公司与人员，便于销售团队跟进。',
                  linkedCategory: 'marketing'
                },
                {
                  description: '阅读我们的 <a href="/docs-cn/shannon/privacy.html">隐私政策</a>，了解我们使用的工具，包括统计访问量的无 Cookie 分析（这些设置不覆盖它）。'
                }
              ]
            }
          }
        }
      },
      // onConsent fires on the first choice AND on later page loads while the
      // choice is valid. onChange fires when the visitor edits their choice.
      // Together they keep GTM's consent state in sync without double-firing.
      onConsent: function (d) { syncConsent(d.cookie); },
      onChange: function (d) { syncConsent(d.cookie); },
      onModalReady: function (d) {
        if (d.modalName === 'consentModal') orderBanner(d.modal);
        if (d.modalName === 'preferencesModal') expandSections(d.modal);
      }
    });

    Promise.resolve(ready).then(function () {
      if (gpc && !window.CookieConsent.validConsent()) {
        window.CookieConsent.acceptCategory([]);
      }
    });

    // Back/forward cache restores a page with the consent state it had when
    // the visitor left. If the stored choice changed on another page since
    // (including a first choice made after leaving this page with the banner
    // up), reload so the banner, GTM and any running tags match it.
    // getCookie() reads the stored cookie; validConsent() would only report
    // this page's in-memory state.
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      var cookie = window.CookieConsent.getCookie();
      var stored = cookie && cookie.categories && cookie.revision === REVISION;
      var now = stored ? (has(cookie, 'marketing') ? 'm' : '') : null;
      if (now !== lastSynced) location.reload();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
