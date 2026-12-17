/* SADA — shared site behaviour: language, nav, countdown, plan store */
(function () {
  'use strict';

  var KEY = 'sada.plan.v1';
  var LANGKEY = 'sada.lang';
  var actsCache = null;

  function acts() {
    if (actsCache) return actsCache;
    var el = document.getElementById('acts-data');
    actsCache = el ? JSON.parse(el.textContent) : [];
    return actsCache;
  }

  function byId(id) {
    return acts().filter(function (a) { return a.id === id; })[0] || null;
  }

  function lang() {
    return document.documentElement.lang === 'en' ? 'en' : 'ar';
  }

  function t(ar, en) {
    return lang() === 'en' ? en : ar;
  }

  /* ---------- plan store ---------- */
  var listeners = [];

  function getPlan() {
    try {
      var raw = localStorage.getItem(KEY);
      var v = raw ? JSON.parse(raw) : [];
      return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }) : [];
    } catch (e) { return []; }
  }

  function setPlan(ids) {
    var clean = ids.filter(function (id, i, a) { return a.indexOf(id) === i && byId(id); });
    try { localStorage.setItem(KEY, JSON.stringify(clean)); } catch (e) {}
    emit();
  }

  function emit() {
    var ids = getPlan();
    listeners.forEach(function (fn) { try { fn(ids); } catch (e) {} });
    updateBadges(ids);
  }

  function onChange(fn) { listeners.push(fn); fn(getPlan()); }

  function toggle(id) {
    var ids = getPlan();
    var i = ids.indexOf(id);
    if (i === -1) ids.push(id); else ids.splice(i, 1);
    setPlan(ids);
    return i === -1;
  }

  function isIn(id) { return getPlan().indexOf(id) !== -1; }

  function updateBadges(ids) {
    document.querySelectorAll('[data-plan-count]').forEach(function (el) {
      el.textContent = lang() === 'en' ? String(ids.length) : toArabicDigits(ids.length);
    });
    document.querySelectorAll('[data-add]').forEach(function (btn) {
      var on = ids.indexOf(btn.getAttribute('data-add')) !== -1;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = on ? '✓' : '+';
      var card = btn.closest('.act-card');
      if (card) card.classList.toggle('is-inplan', on);
    });
    var bar = document.getElementById('mobile-plan-bar');
    if (bar) bar.setAttribute('data-visible', ids.length ? 'true' : 'false');
  }

  function toArabicDigits(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  /* ---------- time helpers ---------- */
  function minutes(hhmm) {
    var p = hhmm.split(':');
    return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
  }

  function span(a) {
    var s = minutes(a.start);
    var e = minutes(a.end);
    if (e <= s) e += 24 * 60; // crosses midnight
    return [s, e];
  }

  function clashesFor(id, ids) {
    var a = byId(id);
    if (!a) return [];
    var sa = span(a);
    return (ids || getPlan()).filter(function (other) {
      if (other === id) return false;
      var b = byId(other);
      if (!b || b.day !== a.day) return false;
      var sb = span(b);
      return sa[0] < sb[1] && sb[0] < sa[1];
    });
  }

  /* ---------- toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.setAttribute('data-show', 'true');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.setAttribute('data-show', 'false'); }, 2600);
  }

  /* ---------- language ---------- */
  function applyLang(next, persist) {
    var l = next === 'en' ? 'en' : 'ar';
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    if (persist !== false) { try { localStorage.setItem(LANGKEY, l); } catch (e) {} }
    document.querySelectorAll('.lang-toggle button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === l ? 'true' : 'false');
    });
    var root = document.documentElement;
    var title = l === 'en' ? root.getAttribute('data-title-en') : root.getAttribute('data-title-ar');
    var desc = l === 'en' ? root.getAttribute('data-desc-en') : root.getAttribute('data-desc-ar');
    if (title) document.title = title;
    var md = document.querySelector('meta[name="description"]');
    if (md && desc) md.setAttribute('content', desc);
    document.querySelectorAll('[data-aria-ar]').forEach(function (el) {
      var v = l === 'en' ? el.getAttribute('data-aria-en') : el.getAttribute('data-aria-ar');
      if (v) el.setAttribute('aria-label', v);
    });
    emit();
    document.dispatchEvent(new CustomEvent('sada:lang'));
  }

  /* ---------- countdown ---------- */
  function initCountdown() {
    var el = document.getElementById('countdown');
    if (!el) return;
    var target = new Date(el.getAttribute('data-target')).getTime();
    var out = {
      days: el.querySelector('[data-cd="days"]'),
      hours: el.querySelector('[data-cd="hours"]'),
      minutes: el.querySelector('[data-cd="minutes"]'),
      seconds: el.querySelector('[data-cd="seconds"]')
    };
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function tick() {
      var diff = target - Date.now();
      if (diff <= 0) {
        el.setAttribute('data-live', 'true');
        Object.keys(out).forEach(function (k) { if (out[k]) out[k].textContent = lang() === 'en' ? '00' : '٠٠'; });
        return;
      }
      var s = Math.floor(diff / 1000);
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      var vals = { days: pad(d), hours: pad(h), minutes: pad(m), seconds: pad(s) };
      Object.keys(vals).forEach(function (k) {
        if (!out[k]) return;
        var v = vals[k];
        out[k].textContent = lang() === 'en' ? v : toArabicDigits(v);
      });
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- dialogs ---------- */
  function initDialogs() {
    document.querySelectorAll('dialog').forEach(function (dlg) {
      dlg.addEventListener('click', function (e) {
        if (e.target === dlg) dlg.close();
      });
    });
    document.addEventListener('click', function (e) {
      var closer = e.target.closest('[data-close-dialog]');
      if (closer) {
        var d = closer.closest('dialog');
        if (d) d.close();
      }
    });
  }

  /* ---------- nav ---------- */
  function initNav() {
    var burger = document.getElementById('burger');
    var nav = document.getElementById('site-nav');
    if (burger && nav) {
      burger.addEventListener('click', function () {
        var open = nav.getAttribute('data-open') === 'true';
        nav.setAttribute('data-open', open ? 'false' : 'true');
        burger.setAttribute('aria-expanded', open ? 'false' : 'true');
      });
      nav.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') {
          nav.setAttribute('data-open', 'false');
          burger.setAttribute('aria-expanded', 'false');
        }
      });
    }
    document.querySelectorAll('.lang-toggle button').forEach(function (b) {
      b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang')); });
    });
  }

  /* ---------- act dialog ---------- */
  function openAct(id) {
    var dlg = document.getElementById('act-dialog');
    var body = document.getElementById('act-dialog-body');
    if (!dlg || !body) return;
    var a = byId(id);
    if (!a) return;
    var L = lang();
    var name = L === 'en' ? a.en : a.ar;
    var genre = L === 'en' ? a.gen : a.gar;
    var origin = L === 'en' ? a.oen : a.oar;
    var bio = L === 'en' ? a.bioen : a.bioar;
    var stageNames = { main: ['الصدى الرئيسي', 'MAIN ECHO'], dune: ['الكثبان', 'THE DUNE'], room: ['غرفة ٠٧', 'ROOM 07'] };
    var stage = stageNames[a.stage][L === 'en' ? 1 : 0];
    var dayLabels = ['', 'الخميس ١١ مارس', 'الجمعة ١٢ مارس', 'السبت ١٣ مارس'];
    var dayLabelsEn = ['', 'Thu 11 Mar', 'Fri 12 Mar', 'Sat 13 Mar'];
    var inPlan = isIn(id);
    var clash = clashesFor(id);
    var media = a.img
      ? '<div class="act-detail__media" style="--tint:var(--stage-' + a.stage + ')"><img src="assets/img/' + a.img + '.jpg" alt=""></div>'
      : '<div class="act-detail__media act-detail__media--type" style="--tint:var(--stage-' + a.stage + ')"><span class="glyph">' + (L === 'en' ? a.en : a.ar) + '</span></div>';
    var clashHtml = '';
    if (clash.length) {
      var names = clash.map(function (cid) { var c = byId(cid); return L === 'en' ? c.en : c.ar; }).join(L === 'en' ? ', ' : '، ');
      clashHtml = '<div class="clash-note"><strong>' + t('تعارض في الوقت', 'Time clash') + ':</strong> ' +
        t('يتعارض مع ', 'overlaps with ') + names + '</div>';
    }
    body.innerHTML = media +
      '<div class="act-detail__inner">' +
        '<h3 class="act-detail__name">' + name + '</h3>' +
        '<p class="act-detail__sub">' + genre + ' · ' + origin + '</p>' +
        '<dl class="factlist">' +
          '<div><dt>' + t('المسرح', 'Stage') + '</dt><dd>' + stage + '</dd></div>' +
          '<div><dt>' + t('اليوم', 'Day') + '</dt><dd>' + (L === 'en' ? dayLabelsEn[a.day] : dayLabels[a.day]) + '</dd></div>' +
          '<div><dt>' + t('الوقت', 'Time') + '</dt><dd dir="ltr">' + a.start + '–' + a.end + '</dd></div>' +
        '</dl>' +
        clashHtml +
        '<p style="font-size:16px;line-height:1.6">' + bio + '</p>' +
        '<div class="dialog-actions">' +
          '<button class="btn ' + (inPlan ? 'btn--ghost' : 'btn--coral') + '" type="button" data-toggle="' + id + '">' +
            (inPlan ? t('إزالة من خطتي', 'REMOVE FROM MY PLAN') : t('أضف إلى خطتي', 'ADD TO MY PLAN')) +
          '</button>' +
          '<button class="btn btn--ghost" type="button" data-close-dialog>' + t('إغلاق', 'CLOSE') + '</button>' +
        '</div>' +
      '</div>';
    if (!dlg.open) dlg.showModal();
    body.querySelector('[data-toggle]').addEventListener('click', function (ev) {
      var added = toggle(id);
      toast(added ? t('أُضيف إلى خطتك', 'Added to your plan') : t('أُزيل من خطتك', 'Removed from your plan'));
      openAct(id);
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    applyLang(document.documentElement.lang, false);
    initNav();
    initDialogs();
    initCountdown();
    updateBadges(getPlan());
    document.addEventListener('click', function (e) {
      var add = e.target.closest('[data-add]');
      if (add) {
        e.preventDefault();
        var added = toggle(add.getAttribute('data-add'));
        toast(added ? t('أُضيف إلى خطتك', 'Added to your plan') : t('أُزيل من خطتك', 'Removed from your plan'));
        return;
      }
      var open = e.target.closest('[data-open]');
      if (open) {
        e.preventDefault();
        openAct(open.getAttribute('data-open'));
      }
    });
  }

  window.SADA = {
    acts: acts, byId: byId, lang: lang, t: t, getPlan: getPlan, setPlan: setPlan,
    toggle: toggle, isIn: isIn, onChange: onChange, clashesFor: clashesFor,
    toast: toast, openAct: openAct, applyLang: applyLang, toArabicDigits: toArabicDigits,
    minutes: minutes, span: span
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else { boot(); }
})();
