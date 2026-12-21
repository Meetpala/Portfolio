/* =========================================
   ANALYTICS LOADER
   Reads analytics-config.js and loads only
   the tools that have an ID filled in.
   Also exposes window.trackEvent(name, props)
   so the rest of the site can fire events at
   whichever tools are active.
========================================= */
(function () {
  'use strict';

  var cfg = window.ANALYTICS_CONFIG || {};

  function has(value) {
    return typeof value === 'string' && value.trim() !== '';
  }

  function addScript(src) {
    var el = document.createElement('script');
    el.async = true;
    el.src = src;
    document.head.appendChild(el);
    return el;
  }

  /* ---------- Google Analytics 4 ---------- */
  if (cfg.ga4 && has(cfg.ga4.measurementId)) {
    var gaId = cfg.ga4.measurementId.trim();
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', gaId, { anonymize_ip: true });
    addScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gaId));
  }

  /* ---------- Microsoft Clarity ---------- */
  if (cfg.clarity && has(cfg.clarity.projectId)) {
    (function (c, l, a, r, i) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      var t = l.createElement(r);
      t.async = 1;
      t.src = 'https://www.clarity.ms/tag/' + i;
      var y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', cfg.clarity.projectId.trim());
  }

  /* ---------- Mixpanel ---------- */
  if (cfg.mixpanel && has(cfg.mixpanel.token)) {
    var mpToken = cfg.mixpanel.token.trim();
    var mpScript = addScript('https://cdn.mixpanel.com/mixpanel-2-latest.min.js');
    mpScript.onload = function () {
      if (window.mixpanel && window.mixpanel.init) {
        window.mixpanel.init(mpToken, { track_pageview: true, persistence: 'localStorage' });
      }
    };
  }

  /* ---------- PostHog ---------- */
  if (cfg.posthog && has(cfg.posthog.apiKey)) {
    var phKey = cfg.posthog.apiKey.trim();
    var phHost = (cfg.posthog.apiHost || 'https://us.i.posthog.com').replace(/\/+$/, '');
    var phAssets = phHost.replace('.i.posthog.com', '-assets.i.posthog.com');
    var phScript = addScript(phAssets + '/static/array.js');
    phScript.onload = function () {
      if (window.posthog && window.posthog.init) {
        window.posthog.init(phKey, { api_host: phHost, person_profiles: 'identified_only' });
      }
    };
  }

  /* ---------- Shared event helper ---------- */
  window.trackEvent = function (name, props) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, props || {});
      if (typeof window.clarity === 'function') window.clarity('event', name);
      if (window.mixpanel && typeof window.mixpanel.track === 'function') window.mixpanel.track(name, props || {});
      if (window.posthog && typeof window.posthog.capture === 'function') window.posthog.capture(name, props || {});
    } catch (err) {
      /* analytics must never break the page */
    }
  };
})();
