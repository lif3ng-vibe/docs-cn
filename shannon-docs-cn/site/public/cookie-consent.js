/* Cookie consent init for the Keygraph marketing site.
   Uses vanilla-cookieconsent v3 (self-hosted under /public/vendor/cookieconsent/).
   One optional category, wired to Google Consent Mode v2 and a dataLayer flag:
     marketing -> ad_storage, ad_user_data, ad_personalization + cc_marketing
   analytics_storage and cc_analytics are always sent as denied/false: Google
   Analytics is retired (23 Nov 2026), and the site's analytics is cookie-free,
   server-side Plausible (src/worker.js), which the banner does not control.
   GTM (GTM-5V39ZK9V) reads those: the LinkedIn Insight tag requires ad_storage
   and ad_user_data, and the Leadpipe tag fires only when cc_marketing is true.
   The footer "Cookie Settings" link (data-cc="show-preferencesModal") reopens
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

  // The library builds the banner with its buttons before the Privacy Policy
  // link, and Accept All before Only Required. Put the DOM in the order the
  // banner is read (Privacy Policy, Manage Preferences, Only Required,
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
    // "Cookie Settings" link.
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
              label: 'Cookie consent',
              title: '',
              description: 'We use required cookies to run this site. With your choice, we also use marketing cookies.',
              acceptAllBtn: 'Accept All',
              acceptNecessaryBtn: 'Only Required',
              showPreferencesBtn: 'Manage Preferences',
              footer: '<a href="/privacy.html">Privacy Policy</a>'
            },
            preferencesModal: {
              title: 'Cookie Settings',
              acceptAllBtn: 'Accept All',
              acceptNecessaryBtn: 'Only Required',
              savePreferencesBtn: 'Save Choices',
              closeIconLabel: 'Close',
              sections: [
                {
                  description: 'Choose whether we can use optional marketing cookies. Required cookies stay on because the site needs them. You can change your choice at any time from Cookie Settings in the footer.'
                },
                {
                  title: 'Required',
                  description: 'Keep the site secure and working, remember your cookie choice, and run the support chat. Always on.',
                  linkedCategory: 'necessary'
                },
                {
                  title: 'Marketing',
                  description: 'Measure our LinkedIn ads and identify the companies and people who visit, so our sales team can follow up.',
                  linkedCategory: 'marketing'
                },
                {
                  description: 'Read our <a href="/privacy.html">Privacy Policy</a> for the tools we use, including the cookie-free analytics that counts visits, which these settings do not cover.'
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
