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
  /* Mixpanel's library does not create window.mixpanel on its own: it fills in the
     stub that Mixpanel's own snippet installs, and the stub is what fetches the
     library. The previous code loaded the library from cdn.mixpanel.com, a host
     that does not resolve, and without the stub, so Mixpanel never loaded at all.
     This is Mixpanel's documented snippet, unmodified, followed by the same init
     call as before. Calls made before the library arrives are queued by the stub. */
  if (cfg.mixpanel && has(cfg.mixpanel.token)) {
    var mpToken = cfg.mixpanel.token.trim();
    (function (f, b) { if (!b.__SV) { var e, g, i, h; window.mixpanel = b; b._i = []; b.init = function (e, f, c) { function g(a, d) { var b = d.split("."); 2 == b.length && ((a = a[b[0]]), (d = b[1])); a[d] = function () { a.push([d].concat(Array.prototype.slice.call(arguments, 0))); }; } var a = b; "undefined" !== typeof c ? (a = b[c] = []) : (c = "mixpanel"); a.people = a.people || []; a.toString = function (a) { var d = "mixpanel"; "mixpanel" !== c && (d += "." + c); a || (d += " (stub)"); return d; }; a.people.toString = function () { return a.toString(1) + ".people (stub)"; }; i = "disable time_event track track_pageview track_links track_forms track_with_groups add_group set_group remove_group register register_once alias unregister identify name_tag set_config reset opt_in_tracking opt_out_tracking has_opted_in_tracking has_opted_out_tracking clear_opt_in_out_tracking start_batch_senders people.set people.set_once people.unset people.increment people.append people.union people.track_charge people.clear_charges people.delete_user people.remove".split( " "); for (h = 0; h < i.length; h++) g(a, i[h]); var j = "set set_once union unset remove delete".split(" "); a.get_group = function () { function b(c) { d[c] = function () { call2_args = arguments; call2 = [c].concat(Array.prototype.slice.call(call2_args, 0)); a.push([e, call2]); }; } for ( var d = {}, e = ["get_group"].concat( Array.prototype.slice.call(arguments, 0)), c = 0; c < j.length; c++) b(j[c]); return d; }; b._i.push([e, f, c]); }; b.__SV = 1.2; e = f.createElement("script"); e.type = "text/javascript"; e.async = !0; e.src = "undefined" !== typeof MIXPANEL_CUSTOM_LIB_URL ? MIXPANEL_CUSTOM_LIB_URL : "file:" === f.location.protocol && "//cdn.mxpnl.com/libs/mixpanel-2-latest.min.js".match(/^\/\//) ? "https://cdn.mxpnl.com/libs/mixpanel-2-latest.min.js" : "//cdn.mxpnl.com/libs/mixpanel-2-latest.min.js"; g = f.getElementsByTagName("script")[0]; g.parentNode.insertBefore(e, g); } })(document, window.mixpanel || []);
    if (window.mixpanel && window.mixpanel.init) {
      window.mixpanel.init(mpToken, { track_pageview: true, persistence: 'localStorage' });
    }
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
