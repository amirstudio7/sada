/* SADA — timetable, plan builder, clashes, share, print */
(function () {
  'use strict';
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  ready(function () {
    var S = window.SADA;
    if (!S) return;
    var listEl = document.getElementById('plan-list');
    if (!listEl) return;

    var summaryEls = document.querySelectorAll('[data-plan-summary]');
    var printEl = document.getElementById('print-plan-list');
    var day = 1;

    var DAYNAMES = {
      ar: ['', 'الخميس ١١ مارس', 'الجمعة ١٢ مارس', 'السبت ١٣ مارس'],
      en: ['', 'Thu 11 Mar', 'Fri 12 Mar', 'Sat 13 Mar']
    };
    var STAGENAMES = {
      main: ['الصدى الرئيسي', 'MAIN ECHO'],
      dune: ['الكثبان', 'THE DUNE'],
      room: ['غرفة ٠٧', 'ROOM 07']
    };

    function label(pair) {
      return pair[S.lang() === 'en' ? 1 : 0];
    }

    /* ----- day tabs ----- */
    function setDay(n) {
      day = n;
      document.querySelectorAll('[data-day-tab]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-day-tab')) === String(n) ? 'true' : 'false');
      });
      document.querySelectorAll('.tt__slot').forEach(function (slot) {
        slot.style.display = String(slot.getAttribute('data-day')) === String(n) ? '' : 'none';
      });
    }

    document.querySelectorAll('[data-day-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        setDay(b.getAttribute('data-day-tab'));
        history.replaceState(null, '', '#day-' + b.getAttribute('data-day-tab'));
      });
    });

    document.querySelectorAll('.tt__slot').forEach(function (slot) {
      slot.addEventListener('click', function () {
        S.openAct(slot.getAttribute('data-act-slot'));
      });
    });

    /* ----- plan render ----- */
    function renderPlan(ids) {
      var acts = ids.map(S.byId).filter(Boolean);
      acts.sort(function (a, b) {
        if (a.day !== b.day) return a.day - b.day;
        return S.minutes(a.start) - S.minutes(b.start);
      });

      if (!acts.length) {
        listEl.innerHTML = '<p class="plan-list__empty">' +
          S.t('لا شيء بعد. اضغط على أي حفلة في الجدول، أو على + في البرنامج.',
              'Nothing yet. Tap any set in the timetable, or + in the lineup.') + '</p>';
      } else {
        var html = '';
        var clashPairs = [];
        acts.forEach(function (a) {
          var clash = S.clashesFor(a.id, ids);
          if (clash.length) clashPairs.push(a.id);
          html += '<div class="plan-item' + (clash.length ? ' plan-item--clash' : '') + '">' +
            '<div><div class="plan-item__name">' + (S.lang() === 'en' ? a.en : a.ar) + '</div>' +
            '<div class="plan-item__meta">' + (S.lang() === 'en' ? DAYNAMES.en[a.day] : DAYNAMES.ar[a.day]) +
            ' · ' + label(STAGENAMES[a.stage]) + ' · <span dir="ltr">' + a.start + '–' + a.end + '</span></div></div>' +
            '<button class="plan-item__rm" type="button" data-remove="' + a.id + '" aria-label="' +
            (S.lang() === 'en' ? 'Remove ' + a.en : 'إزالة ' + a.ar) + '">✕</button>' +
            '</div>';
        });
        if (clashPairs.length) {
          html += '<p class="plan-alert">' + S.t(
            'عندك تعارض: ' + S.toArabicDigits(clashPairs.length) + ' حفلات تتقاطع في الوقت نفسه.',
            'You have a clash: ' + clashPairs.length + ' sets overlap in time.') + '</p>';
        }
        listEl.innerHTML = html;
      }

      summaryEls.forEach(function (el) {
        el.textContent = S.lang() === 'en'
          ? ids.length + (ids.length === 1 ? ' act' : ' acts')
          : S.toArabicDigits(ids.length) + (ids.length === 1 ? ' فنان' : ' فنانًا');
      });

      /* timetable highlight */
      document.querySelectorAll('.tt__slot').forEach(function (slot) {
        var on = ids.indexOf(slot.getAttribute('data-act-slot')) !== -1;
        slot.classList.toggle('is-inplan', on);
      });

      /* print list */
      if (printEl) {
        var byDay = { 1: [], 2: [], 3: [] };
        acts.forEach(function (a) { byDay[a.day].push(a); });
        var out = '';
        [1, 2, 3].forEach(function (d) {
          if (!byDay[d].length) return;
          out += '<h3 style="font-size:15px;margin:16px 0 6px">' + (S.lang() === 'en' ? DAYNAMES.en[d] : DAYNAMES.ar[d]) + '</h3>';
          byDay[d].forEach(function (a) {
            out += '<p style="margin:0 0 4px;font-size:13px"><span dir="ltr">' + a.start + '–' + a.end + '</span> · ' +
              (S.lang() === 'en' ? a.en : a.ar) + ' · ' + label(STAGENAMES[a.stage]) + '</p>';
          });
        });
        printEl.innerHTML = out || '<p style="font-size:13px">' + S.t('الخطة فارغة.', 'The plan is empty.') + '</p>';
      }
    }

    listEl.addEventListener('click', function (e) {
      var rm = e.target.closest('[data-remove]');
      if (!rm) return;
      var id = rm.getAttribute('data-remove');
      var ids = S.getPlan().filter(function (x) { return x !== id; });
      S.setPlan(ids);
      S.toast(S.t('أُزيل من خطتك', 'Removed from your plan'));
    });

    /* ----- share ----- */
    var shareBtn = document.getElementById('share-plan');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        var ids = S.getPlan();
        if (!ids.length) {
          S.toast(S.t('الخطة فارغة. أضف حفلة أولًا.', 'Your plan is empty. Add a set first.'));
          return;
        }
        var url = location.origin + location.pathname + '?plan=' + encodeURIComponent(ids.join(','));
        function done() { S.toast(S.t('نُسخ رابط الخطة', 'Plan link copied')); }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(done, function () { fallback(url); });
        } else { fallback(url); }
        function fallback(u) {
          var ta = document.createElement('textarea');
          ta.value = u;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); done(); } catch (e) { window.prompt('Copy this link', u); }
          document.body.removeChild(ta);
        }
      });
    }

    /* ----- print ----- */
    var printBtn = document.getElementById('print-plan');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        if (!S.getPlan().length) {
          S.toast(S.t('الخطة فارغة. أضف حفلة أولًا.', 'Your plan is empty. Add a set first.'));
          return;
        }
        window.print();
      });
    }

    /* ----- clear ----- */
    var clearBtn = document.getElementById('clear-plan');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!S.getPlan().length) return;
        if (window.confirm(S.t('مسح كل الخطة؟', 'Clear the whole plan?'))) {
          S.setPlan([]);
          S.toast(S.t('مُسحت الخطة', 'Plan cleared'));
        }
      });
    }

    /* ----- shared plan in URL ----- */
    var params = new URLSearchParams(location.search);
    var shared = params.get('plan');
    var bar = document.getElementById('share-bar');
    if (shared && bar) {
      var ids = shared.split(',').filter(function (id) { return !!S.byId(id); });
      var current = S.getPlan().join(',');
      if (ids.length && ids.join(',') !== current) {
        bar.hidden = false;
        document.getElementById('load-shared').addEventListener('click', function () {
          S.setPlan(ids);
          bar.hidden = true;
          S.toast(S.t('حُمّلت الخطة المشتركة', 'Shared plan loaded'));
        });
        document.getElementById('dismiss-shared').addEventListener('click', function () { bar.hidden = true; });
      }
    }

    /* ----- boot ----- */
    var hash = (location.hash || '').match(/day-(\d)/);
    setDay(hash ? hash[1] : 1);
    S.onChange(renderPlan);
  });
})();
