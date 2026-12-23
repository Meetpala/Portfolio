/* =========================================
   CONTACT FORM
   Inline validation + a single insert into
   Supabase. Nothing here can read messages
   back: the anon key only has INSERT rights
   (see supabase/schema.sql).
========================================= */
(function () {
  'use strict';

  /* ---------- CONFIG ----------
     Create a Supabase project, run supabase/schema.sql in the SQL editor,
     then paste the Project URL and the anon public key here.
     Project Settings -> API -> Project URL / anon public key. */
  var SUPABASE_URL = 'https://vdyehpnhaqvcqnexbcuk.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_LcfmdYsmfPDoSx97w2SMKw_NkM_n1C7';
  var TABLE = 'contact_messages';

  var openedAt = new Date().toISOString();
  var form = document.getElementById('contact-form');
  if (!form) return;

  var statusEl = document.getElementById('cf-status');
  var submitBtn = document.getElementById('cf-submit');
  var touched = false;

  /* ---------- DEVICE FINGERPRINT ----------
     ThumbmarkJS (MIT) hashes a few browser signals into a stable id, so two
     messages from the same device can be spotted in the Supabase table. It is
     loaded on its own, after the page, with a hard time limit: if the CDN is
     slow, blocked, or the library throws, the form still sends, just without
     an id.
     It replaced FingerprintJS v4, which was the first pick but ships under the
     Business Source Licence 1.1 with no extra use grant, so production use
     needed a paid licence. Do not swap back without checking that. */
  var FINGERPRINT_SRC = 'https://cdn.jsdelivr.net/npm/@thumbmarkjs/thumbmarkjs/dist/thumbmark.umd.js';
  var FINGERPRINT_TIMEOUT_MS = 2500;
  var visitorId = null;

  (function startFingerprint() {
    var settled = false;
    var timer = setTimeout(function () { settled = true; }, FINGERPRINT_TIMEOUT_MS);

    function done(id) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      visitorId = id || null;
    }

    var script = document.createElement('script');
    script.async = true;
    script.src = FINGERPRINT_SRC;
    script.onload = function () {
      try {
        var tm = window.ThumbmarkJS;
        if (!tm || !tm.Thumbmark) return done(null);
        // logging and collect_beacon are opt-out telemetry in this library;
        // both stay off so nothing leaves the visitor's browser but the id.
        new tm.Thumbmark({ logging: false, collect_beacon: false })
          .get()
          .then(function (result) { done(result && result.thumbmark); })
          .catch(function () { done(null); });
      } catch (err) {
        done(null);
      }
    };
    script.onerror = function () { done(null); };
    document.head.appendChild(script);
  })();

  var fields = {
    name: {
      el: document.getElementById('cf-name'),
      err: document.getElementById('cf-name-error'),
      check: function (v) {
        if (!v) return 'Please enter your name.';
        if (v.length < 2) return 'That name looks too short.';
        if (v.length > 80) return 'Please keep the name under 80 characters.';
        return '';
      }
    },
    email: {
      el: document.getElementById('cf-email'),
      err: document.getElementById('cf-email-error'),
      check: function (v) {
        if (!v) return 'Please enter your email.';
        if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v)) return 'That email address does not look right.';
        if (v.length > 120) return 'Please keep the email under 120 characters.';
        return '';
      }
    },
    phone: {
      el: document.getElementById('cf-phone'),
      err: document.getElementById('cf-phone-error'),
      check: function (v) {
        if (!v) return 'Please enter your phone number.';
        if (!/^[+()\d][\d\s().-]*$/.test(v)) return 'Use digits, spaces, +, -, ( ) only.';
        var digits = v.replace(/\D/g, '');
        if (digits.length < 7 || digits.length > 15) return 'Enter a phone number with 7 to 15 digits.';
        return '';
      }
    },
    message: {
      el: document.getElementById('cf-message'),
      err: document.getElementById('cf-message-error'),
      check: function (v) {
        if (!v) return 'Please write a short message.';
        if (v.length < 10) return 'A little more detail, please (at least 10 characters).';
        if (v.length > 1000) return 'Please keep the message under 1000 characters.';
        return '';
      }
    }
  };

  function value(el) {
    return (el.value || '').trim();
  }

  function showError(field, message) {
    field.el.classList.toggle('invalid', !!message);
    field.el.setAttribute('aria-invalid', message ? 'true' : 'false');
    field.err.textContent = message;
    field.err.classList.toggle('show', !!message);
    return !message;
  }

  function validateField(key) {
    var field = fields[key];
    return showError(field, field.check(value(field.el)));
  }

  function validateAll() {
    var firstInvalid = null;
    Object.keys(fields).forEach(function (key) {
      var ok = validateField(key);
      if (!ok && !firstInvalid) firstInvalid = fields[key].el;
    });
    return firstInvalid;
  }

  function setStatus(text, kind) {
    statusEl.textContent = text;
    statusEl.className = 'form-status' + (kind ? ' ' + kind : '');
  }

  function isConfigured() {
    return SUPABASE_URL.trim() !== '' && SUPABASE_ANON_KEY.trim() !== '';
  }

  Object.keys(fields).forEach(function (key) {
    var field = fields[key];
    field.el.addEventListener('blur', function () {
      if (touched) validateField(key);
    });
    field.el.addEventListener('input', function () {
      if (touched && field.el.classList.contains('invalid')) validateField(key);
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    touched = true;
    setStatus('', '');

    var firstInvalid = validateAll();
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    var payload = {
      name: value(fields.name.el),
      email: value(fields.email.el),
      phone: value(fields.phone.el) || null,
      message: value(fields.message.el),
      hp: (document.getElementById('cf-website') || {}).value || null,
      opened_at: openedAt
    };

    if (visitorId) payload.visitor_id = visitorId;

    if (!isConfigured()) {
      setStatus('The form is not connected to a database yet. Please email me directly for now.', 'error');
      if (window.trackEvent) window.trackEvent('contact_form_submit', { status: 'not_configured' });
      return;
    }

    var originalLabel = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Sending...';

    function insert(body) {
      return fetch(SUPABASE_URL.replace(/\/+$/, '') + '/rest/v1/' + TABLE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON_KEY.trim(),
          'Authorization': 'Bearer ' + SUPABASE_ANON_KEY.trim(),
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(body)
      });
    }

    insert(payload)
      .then(function (response) {
        if (response.ok) return response;
        // visitor_id is added by the migration in supabase/schema.sql. Until
        // that has been run the insert is rejected, so retry once without it
        // rather than losing the message.
        if (response.status === 400 && payload.visitor_id) {
          return response.text().then(function (text) {
            if (text.indexOf('visitor_id') === -1) throw new Error('HTTP 400');
            delete payload.visitor_id;
            return insert(payload).then(function (retry) {
              if (!retry.ok) throw new Error('HTTP ' + retry.status);
              return retry;
            });
          });
        }
        throw new Error('HTTP ' + response.status);
      })
      .then(function () {
        form.reset();
        touched = false;
        Object.keys(fields).forEach(function (key) {
          showError(fields[key], '');
        });
        setStatus('Thanks! Your message is in - I will get back to you soon.', 'success');
        if (window.trackEvent) window.trackEvent('contact_form_submit', { status: 'success' });
      })
      .catch(function (error) {
        setStatus('Something went wrong sending that. Please try again, or email me directly.', 'error');
        if (window.trackEvent) {
          window.trackEvent('contact_form_submit', { status: 'error', reason: String((error && error.message) || error) });
        }
      })
      .then(function () {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalLabel;
      });
  });
})();
